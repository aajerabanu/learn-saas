import { NextRequest, NextResponse } from 'next/server';
import { createHash } from 'node:crypto';
import { signature } from '../../session';
export async function POST(req: NextRequest) {
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.DATABASE_URL ||
    process.env.VERCEL ||
    !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.get('host') || '') ||
    !req.headers.get('content-type')?.startsWith('application/json')
  )
    return new Response(null, { status: 403 });
  const { username, password } = await req.json();
  if (!process.env.DEMO_SECRET || !process.env.DEMO_LOGIN_HASH)
    return new Response(null, { status: 503 });
  if (
    createHash('sha256')
      .update(username + ':' + password)
      .digest('hex') !== process.env.DEMO_LOGIN_HASH
  )
    return new Response(null, { status: 401 });
  const id = req.cookies.get('cp_demo')?.value || crypto.randomUUID();
  const expires = String(Date.now() + 86400000);
  const response = NextResponse.json({ ok: true });
  response.cookies.set('cp_demo', id, {
    httpOnly: true,
    sameSite: 'strict',
    maxAge: 31536000,
  });
  response.cookies.set('cp_login', expires + '.' + signature(id, expires), {
    httpOnly: true,
    sameSite: 'strict',
    maxAge: 86400,
  });
  return response;
}
export function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete('cp_login');
  return response;
}
