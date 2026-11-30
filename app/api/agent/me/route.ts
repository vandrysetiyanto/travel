import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAgent } from '@/lib/agent-auth';

export async function GET(request: Request) {
  const auth = await requireAgent(request);
  if (!auth.ok) return auth.response;

  try {
    const agent = db.prepare('SELECT * FROM agents WHERE id = ?').get(auth.agent!.agentId);
    
    const registrations = db.prepare(`
      SELECT mj.full_name as pilgrim_name, mj.nik, t.id as transaction_id, t.booking_code,
             t.total_amount, t.paid_amount, t.payment_status, t.created_at,
             c.id as commission_id, c.nominal as commission_amount, c.status as commission_status
        FROM transactions t
        JOIN master_jamaah mj ON mj.id = t.jamaah_id
        LEFT JOIN commissions c ON c.transaction_id = t.id
       WHERE t.agent_id = ?
       ORDER BY t.id DESC
    `).all(auth.agent!.agentId);

    const stats = db.prepare(`
      SELECT 
        COUNT(t.id) as total_leads,
        SUM(CASE WHEN t.payment_status = 'LUNAS' THEN 1 ELSE 0 END) as total_closing,
        COALESCE(SUM(c.nominal), 0) as total_potential_commission,
        COALESCE(SUM(CASE WHEN c.status = 'PENDING' THEN c.nominal ELSE 0 END), 0) as pending_commission,
        COALESCE(SUM(CASE WHEN c.status = 'ELIGIBLE' THEN c.nominal ELSE 0 END), 0) as available_commission,
        COALESCE(SUM(CASE WHEN c.status = 'PAID' THEN c.nominal ELSE 0 END), 0) as paid_commission
      FROM transactions t
      LEFT JOIN commissions c ON c.transaction_id = t.id
      WHERE t.agent_id = ?
    `).get(auth.agent!.agentId);

    return NextResponse.json({
      success: true,
      agent,
      stats,
      registrations,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
