import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { phone_or_booking, rating, comment } = body;

    if (!phone_or_booking || !comment) {
      return NextResponse.json({ success: false, message: 'Nomor WhatsApp/Kode Booking dan ulasan wajib diisi' }, { status: 400 });
    }

    // Verifikasi apakah nomor HP atau kode booking terdaftar di database jamaah
    const query = `
      SELECT j.full_name, j.phone, t.booking_code, p.name as package_name, j.address
        FROM master_jamaah j
        JOIN booking_jamaah bj ON j.id = bj.jamaah_id
        JOIN transactions t ON bj.transaction_id = t.id
        JOIN batches b ON t.batch_id = b.id
        JOIN packages p ON b.package_id = p.id
       WHERE j.phone LIKE ? OR t.booking_code = ?
       LIMIT 1
    `;

    const cleanInput = phone_or_booking.trim();
    const pilgrim = db.prepare(query).get(`%${cleanInput}%`, cleanInput) as any;

    if (!pilgrim) {
      return NextResponse.json({ 
        success: false, 
        message: 'Nomor WhatsApp atau Kode Booking tidak ditemukan dalam data resmi jamaah Al-Barakah. Pastikan nomor yang dimasukkan sesuai saat pendaftaran.' 
      }, { status: 400 });
    }

    // Simpan testimoni resmi terverifikasi
    db.prepare(`
      INSERT INTO testimonials (booking_code, pilgrim_name, city, package_name, rating, comment, status)
      VALUES (?, ?, ?, ?, ?, ?, 'PENDING')
    `).run(
      pilgrim.booking_code || cleanInput, 
      pilgrim.full_name, 
      pilgrim.address || 'Indonesia', 
      pilgrim.package_name || 'Paket Umroh Al-Barakah', 
      Number(rating) || 5, 
      comment
    );

    return NextResponse.json({ success: true, message: 'Testimoni resmi berhasil dikirim dan menunggu moderasi' });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
