import { NextResponse } from 'next/server';
import db from '@/lib/db';

function samarkanNama(nama: string): string {
  return String(nama || '')
    .split(/\s+/)
    .filter(Boolean)
    .map((k) => (k.length <= 1 ? k : k[0] + '*'.repeat(Math.min(k.length - 1, 8))))
    .join(' ');
}

function samarkanHp(hp: string): string {
  const d = String(hp || '').replace(/\D/g, '');
  if (d.length < 7) return d ? '*'.repeat(d.length) : '';
  return d.slice(0, 4) + '*'.repeat(Math.max(0, d.length - 7)) + d.slice(-3);
}

function samarkanKwitansi(no: string): string {
  const s = String(no || '');
  if (s.length <= 4) return '****';
  return s.slice(0, 3) + '*'.repeat(Math.max(0, s.length - 5)) + s.slice(-2);
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const query = String(searchParams.get('code') || searchParams.get('q') || '').trim();
    const verifikasi = String(searchParams.get('verify') || '').replace(/\D/g, '');
    const specificBooking = String(searchParams.get('booking_code') || '').trim();

    if (!query) {
      return NextResponse.json({ success: false, message: 'Kode booking atau nomor WhatsApp wajib diisi.' }, { status: 400 });
    }

    const isPhone = /^\+?[0-9]{7,15}$/.test(query);

    let txList: any[] = [];
    if (isPhone) {
      const cleanPhone = query.replace(/\D/g, '');
      txList = db.prepare(`
        SELECT t.id, t.booking_code, t.total_amount, t.paid_amount, t.remaining_amount, t.status,
                t.total_pilgrims, t.created_at,
                j.full_name, j.phone,
                b.batch_name, b.departure_date, b.return_date,
                p.name AS package_name, p.category, p.duration_days,
                p.airline, p.hotel_makkah, p.hotel_madinah, p.price AS unit_price
           FROM transactions t
           JOIN master_jamaah j ON t.jamaah_id = j.id
           JOIN batches b ON t.batch_id = b.id
           JOIN packages p ON b.package_id = p.id
          WHERE j.phone LIKE ?
          ORDER BY t.created_at DESC
      `).all(`%${cleanPhone}%`) as any[];
    } else {
      if (query.length < 4 || query.length > 40 || !/^[A-Za-z0-9-]+$/.test(query)) {
        return NextResponse.json({ success: false, message: 'Format kode booking tidak valid.' }, { status: 400 });
      }
      const tx = db.prepare(`
        SELECT t.id, t.booking_code, t.total_amount, t.paid_amount, t.remaining_amount, t.status,
                t.total_pilgrims, t.created_at,
                j.full_name, j.phone,
                b.batch_name, b.departure_date, b.return_date,
                p.name AS package_name, p.category, p.duration_days,
                p.airline, p.hotel_makkah, p.hotel_madinah, p.price AS unit_price
           FROM transactions t
           JOIN master_jamaah j ON t.jamaah_id = j.id
           JOIN batches b ON t.batch_id = b.id
           JOIN packages p ON b.package_id = p.id
          WHERE t.booking_code = ?
      `).get(query) as any;
      if (tx) txList = [tx];
    }

    if (txList.length === 0) {
      return NextResponse.json({ success: false, message: 'Data pendaftaran tidak ditemukan berdasarkan pencarian tersebut.' }, { status: 404 });
    }

    if (isPhone && txList.length > 1 && !specificBooking) {
      return NextResponse.json({
        success: true,
        multiple: true,
        registrations: txList.map(t => ({
          booking_code: t.booking_code,
          package_name: t.package_name,
          batch_name: t.batch_name,
          created_at: t.created_at,
          status: t.status
        }))
      });
    }

    const tx = specificBooking ? txList.find(t => t.booking_code === specificBooking) || txList[0] : txList[0];

    const hp = String(tx.phone || '').replace(/\D/g, '');
    const terverifikasi = verifikasi.length === 4 && hp.length >= 4 && hp.endsWith(verifikasi);

    const payments = db.prepare(`
      SELECT receipt_number, amount, status, payment_phase, created_at
        FROM payment_history WHERE transaction_id = ? ORDER BY created_at DESC
    `).all(tx.id) as any[];

    const totalTagihan = Number(tx.total_amount) || 0;
    const dibayar = payments
      .filter((p) => String(p.status).toUpperCase() === 'APPROVED')
      .reduce((t, p) => t + (Number(p.amount) || 0), 0);

    return NextResponse.json({
      success: true,
      terverifikasi,
      registration: {
        booking_code: tx.booking_code,
        created_at: tx.created_at,
        payment_status: tx.status,
        total_pilgrims: Number(tx.total_pilgrims) || 1,
        name: terverifikasi ? tx.full_name : samarkanNama(tx.full_name),
        applicant_name: terverifikasi ? tx.full_name : samarkanNama(tx.full_name),
        phone: terverifikasi ? hp : samarkanHp(hp),
        package_name: tx.package_name,
        category: tx.category,
        batch_name: tx.batch_name,
        departure_date: tx.departure_date,
        return_date: tx.return_date,
        duration_days: tx.duration_days,
        airline: tx.airline,
        hotel_makkah: tx.hotel_makkah,
        hotel_madinah: tx.hotel_madinah,
        total_amount: totalTagihan,
        paid_amount: dibayar,
        remaining_amount: Math.max(0, totalTagihan - dibayar),
      },
      payments: payments.map((p) => {
        const status = String(p.status || '').toUpperCase();
        return {
          payment_number: terverifikasi ? p.receipt_number : samarkanKwitansi(p.receipt_number),
          amount: Number(p.amount) || 0,
          status: status === 'REJECTED' ? 'REJECTED' : status === 'PENDING' || status === 'WAITING_APPROVAL' ? 'PENDING' : 'APPROVED',
          payment_phase: p.payment_phase,
          created_at: p.created_at,
        };
      }),
      catatan: terverifikasi ? null : 'Nama dan nomor HP disamarkan. Masukkan 4 digit terakhir nomor HP yang dipakai saat mendaftar untuk membuka rincian.',
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: 'Terjadi kesalahan saat memuat data.' }, { status: 500 });
  }
}
