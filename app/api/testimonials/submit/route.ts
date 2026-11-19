import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { phone, rating, comment, booking_code } = body;

    if (!phone || !rating || !comment) {
      return NextResponse.json({ success: false, message: 'Nomor WhatsApp, rating, dan ulasan wajib diisi' }, { status: 400 });
    }

    const cleanPhone = phone.trim();

    // Cari data jamaah berdasarkan nomor WhatsApp
    const pilgrimQuery = `
      SELECT j.id as jamaah_id, j.full_name, j.phone, t.id as transaction_id, t.booking_code, p.name as package_name, b.batch_name, j.address
        FROM master_jamaah j
        JOIN booking_jamaah bj ON j.id = bj.jamaah_id
        JOIN transactions t ON bj.transaction_id = t.id
        JOIN batches b ON t.batch_id = b.id
        JOIN packages p ON b.package_id = p.id
       WHERE j.phone LIKE ?
       ORDER BY t.created_at DESC
    `;

    const matches = db.prepare(pilgrimQuery).all(`%${cleanPhone}%`) as any[];

    if (matches.length === 0) {
      return NextResponse.json({ 
        success: false, 
        message: 'Nomor WhatsApp tidak ditemukan dalam data resmi jamaah. Pastikan nomor yang dimasukkan sesuai saat pendaftaran.' 
      }, { status: 400 });
    }

    // Jika jamaah memiliki lebih dari 1 booking (repeat pilgrim) dan belum memilih booking_code
    if (matches.length > 1 && !booking_code) {
      return NextResponse.json({ 
        success: true, 
        multiple_bookings: true,
        bookings: matches.map(m => ({ booking_code: m.booking_code, package_name: m.package_name, batch_name: m.batch_name }))
      });
    }

    // Pilih booking yang sesuai (jika >1 pilih yang match booking_code, jika 1 ambil index 0)
    const selected = (booking_code ? matches.find(m => m.booking_code === booking_code) : matches[0]) || matches[0];

    // Simpan testimoni
    db.prepare(`
      INSERT INTO testimonials (booking_code, pilgrim_name, city, package_name, rating, comment, status)
      VALUES (?, ?, ?, ?, ?, ?, 'PENDING')
    `).run(
      selected.booking_code, 
      selected.full_name, 
      selected.address || 'Indonesia', 
      selected.package_name, 
      Number(rating) || 5, 
      comment
    );

    return NextResponse.json({ success: true, message: 'Testimoni resmi berhasil dikirim dan menunggu moderasi' });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
