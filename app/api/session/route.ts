import { NextRequest, NextResponse } from 'next/server';
import { createHash } from 'node:crypto';
import { signature, production, ownerId, loginEnabled } from '../../session';
export async function POST(req: NextRequest) {
  if (
    !loginEnabled(req.headers.get('host')) ||
    !req.headers.get('content-type')?.startsWith('application/json')
  )
    return new Response(null, { status: 403 });
  const { username, password } = await req.json();
  const hash = production ? process.env.CLOUDPATH_LOGIN_HASH : process.env.DEMO_LOGIN_HASH;
  if (!hash || (!production && !process.env.DEMO_SECRET))
    return new Response(null, { status: 503 });
  if (
    typeof username !== 'string' || typeof password !== 'string' ||
    createHash('sha256')
      .update(username + ':' + password)
      .digest('hex') !== hash
  )
    return new Response(null, { status: 401 });
  const id = production ? ownerId : req.cookies.get('cp_demo')?.value || crypto.randomUUID();
  const expires = String(Date.now() + 86400000);
  const response = NextResponse.json({ ok: true });
  response.cookies.set('cp_demo', id, {
    httpOnly: true,
    secure: production,
    sameSite: 'strict',
    maxAge: 31536000,
  });
  response.cookies.set('cp_login', expires + '.' + signature(id, expires), {
    httpOnly: true,
    secure: production,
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
