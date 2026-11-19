import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { catatAudit } from '@/lib/permissions';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const activeOnly = searchParams.get('active') === 'true';

    if (activeOnly) {
      const faqs = db.prepare('SELECT * FROM faqs WHERE is_active = 1 ORDER BY sort_order ASC, id ASC').all();
      return NextResponse.json({ success: true, faqs });
    }

    const auth = await requireAdmin(request);
    if (!auth.ok) return auth.response;

    const faqs = db.prepare('SELECT * FROM faqs ORDER BY sort_order ASC, id ASC').all();
    return NextResponse.json({ success: true, faqs });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const { action, question, answer, id, sort_order } = body;

    if (action === 'ADD_FAQ') {
      if (!question || !answer) return NextResponse.json({ success: false, message: 'Pertanyaan dan jawaban wajib diisi' }, { status: 400 });
      db.prepare('INSERT INTO faqs (question, answer, is_active, sort_order) VALUES (?, ?, 1, ?)').run(question, answer, Number(sort_order) || 0);
      catatAudit({ user: auth.user, action: 'CREATE', module: 'faqs', recordId: question.slice(0, 20) });
      return NextResponse.json({ success: true, message: 'FAQ berhasil ditambahkan' });
    }

    if (action === 'DELETE_FAQ') {
      db.prepare('DELETE FROM faqs WHERE id = ?').run(id);
      catatAudit({ user: auth.user, action: 'DELETE', module: 'faqs', recordId: Number(id) });
      return NextResponse.json({ success: true, message: 'FAQ berhasil dihapus' });
    }

    return NextResponse.json({ success: false, message: 'Aksi tidak dikenal' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
