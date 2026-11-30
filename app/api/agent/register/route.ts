import { NextResponse } from 'next/server';
import db, { initDB } from '@/lib/db';
import { requireAgent } from '@/lib/agent-auth';
import { generateBookingCode } from '@/lib/utils';
import { buatKomisiPending } from '@/lib/commission';

initDB();

export async function POST(req: Request) {
  const auth = await requireAgent(req);
  if (!auth.ok) return auth.response;

  try {
    const data = await req.json();
    const { batch_id, applicant_name, applicant_phone, applicant_email, pilgrims, notes } = data;

    if (!batch_id || !applicant_name || !applicant_phone || !Array.isArray(pilgrims) || pilgrims.length === 0) {
      return NextResponse.json({ success: false, message: 'Data pendaftaran belum lengkap.' }, { status: 400 });
    }

    for (let i = 0; i < pilgrims.length; i++) {
      const p = pilgrims[i] || {};
      if (!p.full_name || !p.nik) {
        return NextResponse.json({ success: false, message: `Nama Lengkap dan NIK jemaah #${i + 1} wajib diisi.` }, { status: 400 });
      }
    }

    const batch = db.prepare('SELECT b.*, p.price, p.name as package_name FROM batches b JOIN packages p ON b.package_id = p.id WHERE b.id = ?').get(batch_id) as any;
    if (!batch) {
      return NextResponse.json({ success: false, message: 'Batch keberangkatan tidak ditemukan.' }, { status: 404 });
    }

    const totalPilgrims = pilgrims.length;
    const totalAmount = batch.price * totalPilgrims;
    const bookingCode = generateBookingCode();

    const insertJamaah = db.prepare(`
      INSERT INTO master_jamaah (nik, no_kk, full_name, gender, birth_place, birth_date, phone, address, passport_number, passport_expiry)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const linkJamaah = db.prepare(`
      INSERT INTO booking_jamaah (booking_code, jamaah_id, status) VALUES (?, ?, 'TERDAFTAR')
    `);

    let firstJamaahId: number | null = null;

    const transaction = db.transaction(() => {
      for (let i = 0; i < pilgrims.length; i++) {
        const p = pilgrims[i];
        const res = insertJamaah.run(
          p.nik, p.no_kk || '', p.full_name, p.gender || 'L',
          p.birth_place || '', p.birth_date || '', p.phone || applicant_phone,
          p.address || '', p.passport_number || '', p.passport_expiry || ''
        );
        const jId = Number(res.lastInsertRowid);
        if (i === 0) firstJamaahId = jId;
        linkJamaah.run(bookingCode, jId);
      }

      const insTrx = db.prepare(`
        INSERT INTO transactions (booking_code, batch_id, jamaah_id, total_pilgrims, total_amount, paid_amount, payment_status, status, registration_type, agent_id, notes)
        VALUES (?, ?, ?, ?, ?, 0, 'BELUM_BAYAR', 'PENDING', 'AGEN', ?, ?)
      `);
      const trxRes = insTrx.run(bookingCode, batch_id, firstJamaahId, totalPilgrims, totalAmount, auth.agent!.agentId, notes || `Didaftarkan oleh Agen ${auth.agent!.code}`);
      const trxId = Number(trxRes.lastInsertRowid);

      // Buat komisi pending untuk agen
      try {
        buatKomisiPending(db, trxId, auth.agent!.agentId, firstJamaahId!);
      } catch (commErr) {
        console.error('Gagal membuat komisi pending:', commErr);
      }

      return trxId;
    });

    const transactionId = transaction();

    return NextResponse.json({
      success: true,
      message: 'Pendaftaran jemaah berhasil diajukan oleh agen!',
      booking_code: bookingCode,
      total_amount: totalAmount,
      transaction_id: transactionId,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
