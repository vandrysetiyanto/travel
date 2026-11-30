import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { createAgentToken, agentCookieOptions, AGENT_SESSION_COOKIE } from '@/lib/agent-auth';

export async function POST(request: Request) {
  try {
    const { code, pin } = await request.json();
    if (!code || !pin) {
      return NextResponse.json({ success: false, message: 'Kode Mitra dan PIN wajib diisi' }, { status: 400 });
    }

    const agent = db.prepare('SELECT * FROM agents WHERE code = ? AND status = ?').get(code.trim().toUpperCase(), 'AKTIF') as any;
    if (!agent) {
      return NextResponse.json({ success: false, message: 'Kode Mitra tidak ditemukan atau tidak aktif' }, { status: 401 });
    }

    const agentPin = agent.pin || '1234';
    if (String(pin) !== String(agentPin)) {
      return NextResponse.json({ success: false, message: 'PIN Mitra salah' }, { status: 401 });
    }

    const token = await createAgentToken({
      agentId: agent.id,
      code: agent.code,
      name: agent.name,
    });

    const response = NextResponse.json({ success: true, message: 'Login berhasil', agent: { name: agent.name, code: agent.code } });
    response.cookies.set(AGENT_SESSION_COOKIE, token, agentCookieOptions);

    return response;
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
