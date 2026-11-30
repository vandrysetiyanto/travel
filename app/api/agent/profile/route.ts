import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAgent } from '@/lib/agent-auth';

export async function GET(request: Request) {
  const auth = await requireAgent(request);
  if (!auth.ok) return auth.response;

  try {
    const agent = db.prepare('SELECT id, code, name, type, phone, email, bank_name, bank_account_no, bank_holder_name FROM agents WHERE id = ?').get(auth.agent!.agentId);
    return NextResponse.json({ success: true, agent });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAgent(request);
  if (!auth.ok) return auth.response;

  try {
    const { name, phone, email, bank_name, bank_account_no, bank_holder_name, current_pin, new_pin } = await request.json();

    const agent = db.prepare('SELECT * FROM agents WHERE id = ?').get(auth.agent!.agentId) as any;
    if (!agent) return NextResponse.json({ success: false, message: 'Agen tidak ditemukan' }, { status: 404 });

    let pinToSave = agent.pin || '1234';
    if (new_pin) {
      if (!current_pin || String(current_pin) !== String(pinToSave)) {
        return NextResponse.json({ success: false, message: 'PIN Lama salah' }, { status: 400 });
      }
      pinToSave = String(new_pin);
    }

    db.prepare(`
      UPDATE agents
         SET name = COALESCE(?, name),
             phone = COALESCE(?, phone),
             email = COALESCE(?, email),
             bank_name = COALESCE(?, bank_name),
             bank_account_no = COALESCE(?, bank_account_no),
             bank_holder_name = COALESCE(?, bank_holder_name),
             pin = ?
       WHERE id = ?
    `).run(name, phone, email, bank_name, bank_account_no, bank_holder_name, pinToSave, auth.agent!.agentId);

    return NextResponse.json({ success: true, message: 'Profil dan rekening berhasil diperbarui' });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
