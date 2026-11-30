import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAgent } from '@/lib/agent-auth';

export async function POST(request: Request) {
  const auth = await requireAgent(request);
  if (!auth.ok) return auth.response;

  try {
    const { amount } = await request.json();
    const withdrawAmount = Number(amount);
    if (!withdrawAmount || withdrawAmount <= 0) {
      return NextResponse.json({ success: false, message: 'Jumlah penarikan tidak valid' }, { status: 400 });
    }

    const stats = db.prepare(`
      SELECT COALESCE(SUM(CASE WHEN status = 'ELIGIBLE' THEN nominal ELSE 0 END), 0) as available
      FROM commissions WHERE agent_id = ?
    `).get(auth.agent!.agentId) as any;

    if (withdrawAmount > Number(stats.available)) {
      return NextResponse.json({ success: false, message: 'Jumlah penarikan melebihi saldo komisi yang tersedia (ELIGIBLE)' }, { status: 400 });
    }

    const agent = db.prepare('SELECT * FROM agents WHERE id = ?').get(auth.agent!.agentId) as any;

    db.prepare(`
      INSERT INTO agent_withdrawals (agent_id, amount, bank_name, bank_account_no, bank_holder_name, status)
      VALUES (?, ?, ?, ?, ?, 'PENDING')
    `).run(auth.agent!.agentId, withdrawAmount, agent.bank_name, agent.bank_account_no, agent.bank_holder_name);

    return NextResponse.json({ success: true, message: 'Permintaan pencairan komisi berhasil diajukan ke Admin' });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
