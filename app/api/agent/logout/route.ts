import { NextResponse } from 'next/server';
import { AGENT_SESSION_COOKIE } from '@/lib/agent-auth';

export async function POST() {
  const response = NextResponse.json({ success: true, message: 'Logout berhasil' });
  response.cookies.set({
    name: AGENT_SESSION_COOKIE,
    value: '',
    httpOnly: true,
    expires: new Date(0),
    path: '/',
  });
  return response;
}
