import { NextResponse } from 'next/server';
import * as jose from 'jose';

export const AGENT_SESSION_COOKIE = 'agent_session';
export const AGENT_SESSION_MAX_AGE = 60 * 60 * 12; // 12 jam

const SECRET = new TextEncoder().encode(
  process.env.AUTH_SECRET || 'al-barakah-travel-dev-secret-change-me-please-32b'
);

const produksi = process.env.NODE_ENV === 'production';
const paksa = process.env.COOKIE_SECURE;

export const agentCookieOptions = {
  httpOnly: true,
  sameSite: 'lax' as const,
  path: '/',
  maxAge: AGENT_SESSION_MAX_AGE,
  secure: paksa === 'false' ? false : paksa === 'true' ? true : produksi,
};

export interface AgentSession {
  agentId: number;
  code: string;
  name: string;
}

export function readAgentCookie(cookieHeader: string | null): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    if (part.slice(0, idx).trim() === AGENT_SESSION_COOKIE) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return null;
}

export async function verifyAgentToken(token: string): Promise<AgentSession | null> {
  try {
    const { payload } = await jose.jwtVerify(token, SECRET);
    if (!payload || payload.agentId === undefined) return null;
    return {
      agentId: Number(payload.agentId),
      code: String(payload.code || ''),
      name: String(payload.name || ''),
    };
  } catch {
    return null;
  }
}

export async function createAgentToken(session: AgentSession): Promise<string> {
  return await new jose.SignJWT({
    agentId: Number(session.agentId),
    code: session.code,
    name: session.name,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${AGENT_SESSION_MAX_AGE}s`)
    .sign(SECRET);
}

export async function requireAgent(request: Request): Promise<{ ok: boolean; agent?: AgentSession; response?: NextResponse }> {
  const cookieHeader = request.headers.get('cookie');
  const token = readAgentCookie(cookieHeader);
  if (!token) {
    return { ok: false, response: NextResponse.json({ success: false, message: 'Autentikasi agen diperlukan' }, { status: 401 }) };
  }
  const agent = await verifyAgentToken(token);
  if (!agent) {
    return { ok: false, response: NextResponse.json({ success: false, message: 'Sesi agen tidak valid atau kedaluwarsa' }, { status: 401 }) };
  }
  return { ok: true, agent };
}
