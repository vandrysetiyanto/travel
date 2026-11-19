import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { catatAudit } from '@/lib/permissions';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';

export async function POST(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.ok) return auth.response;
  if (!auth.user || auth.user.role !== 'OWNER') {
    return NextResponse.json({ success: false, message: 'Hanya Owner / Direktur yang memiliki wewenang untuk mereset data transaksi.' }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { password } = body;

    if (!password) {
      return NextResponse.json({ success: false, message: 'Password verifikasi diperlukan' }, { status: 400 });
    }

    const userRow = db.prepare('SELECT password FROM users WHERE id = ?').get(auth.user.uid) as any;
    if (!userRow) {
      return NextResponse.json({ success: false, message: 'Akun tidak ditemukan' }, { status: 400 });
    }

    const match = await bcrypt.compare(String(password), String(userRow.password));
    if (!match) {
      return NextResponse.json({ success: false, message: 'Password verifikasi salah' }, { status: 401 });
    }

    const backupDir = '/root/.hermes/backups/pre-reset';
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupPath = path.join(backupDir, `travel.db.${timestamp}`);
    fs.copyFileSync(path.join(process.cwd(), 'data/travel.db'), backupPath);

    const wipe = db.transaction(() => {
      db.exec('DELETE FROM payment_history;');
      db.exec('DELETE FROM ledger;');
      db.exec('DELETE FROM commissions;');
      db.exec('DELETE FROM commission_payments;');
      db.exec('DELETE FROM booking_jamaah;');
      db.exec('DELETE FROM inventory_handover;');
      db.exec('DELETE FROM rooming_list;');
      db.exec('DELETE FROM transactions;');
    });

    wipe();

    catatAudit({
      user: auth.user,
      action: 'DELETE',
      module: 'system',
      recordId: 0,
      notes: 'RESET_TRANSACTIONS (Backup at ' + backupPath + ')',
    });

    return NextResponse.json({
      success: true,
      message: 'Seluruh data transaksi berhasil di-reset. Salinan cadangan aman tersimpan di folder backup.',
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
