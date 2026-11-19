import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { catatAudit } from '@/lib/permissions';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const activeOnly = searchParams.get('active') === 'true';

    if (activeOnly) {
      const partners = db.prepare('SELECT * FROM partners WHERE is_active = 1 ORDER BY id ASC').all();
      return NextResponse.json({ success: true, partners });
    }

    const auth = await requireAdmin(request);
    if (!auth.ok) return auth.response;

    const partners = db.prepare('SELECT * FROM partners ORDER BY id ASC').all();
    return NextResponse.json({ success: true, partners });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const { action, name, type, id } = body;

    if (action === 'ADD_PARTNER') {
      if (!name) return NextResponse.json({ success: false, message: 'Nama mitra wajib diisi' }, { status: 400 });
      db.prepare('INSERT INTO partners (name, type, is_active) VALUES (?, ?, 1)').run(name, type || 'AIRLINE');
      catatAudit({ user: auth.user, action: 'CREATE', module: 'partners', recordId: name });
      return NextResponse.json({ success: true, message: 'Mitra berhasil ditambahkan' });
    }

    if (action === 'DELETE_PARTNER') {
      db.prepare('DELETE FROM partners WHERE id = ?').run(id);
      catatAudit({ user: auth.user, action: 'DELETE', module: 'partners', recordId: Number(id) });
      return NextResponse.json({ success: true, message: 'Mitra berhasil dihapus' });
    }

    return NextResponse.json({ success: false, message: 'Aksi tidak dikenal' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
