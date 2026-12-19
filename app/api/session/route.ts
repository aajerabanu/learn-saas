import { NextRequest, NextResponse } from 'next/server';
import { learnerCredential } from '../lms/storage';
import { promisify } from 'node:util';
import { createHash, scrypt, timingSafeEqual } from 'node:crypto';
import {
  signature,
  production,
  learnerId,
  ownerId,
  loginEnabled,
} from '../../session';
export async function POST(req: NextRequest) {
  if (
    !loginEnabled(req.headers.get('host')) ||
    !req.headers.get('content-type')?.startsWith('application/json')
  )
    return new Response(null, { status: 403 });
  const { username, password } = await req.json();
  const hash = production
    ? process.env.CLOUDPATH_LOGIN_HASH
    : process.env.DEMO_LOGIN_HASH;
  if (!hash || (!production && !process.env.DEMO_SECRET))
    return new Response(null, { status: 503 });
  if (typeof username !== 'string' || typeof password !== 'string')
    return new Response(null, { status: 401 });
  let id: string;
  if (username === 'kerthik' && process.env.MONGODB_URI) {
    const record = await learnerCredential(learnerId, username);
    if (
      !record ||
      !timingSafeEqual(
        (await promisify(scrypt)(password, record.salt, 64)) as Buffer,
        Buffer.from(record.hash, 'hex'),
      )
    )
      return new Response(null, { status: 401 });
    id = learnerId;
  } else {
    if (
      createHash('sha256')
        .update(username + ':' + password)
        .digest('hex') !== hash
    )
      return new Response(null, { status: 401 });
    const previous = req.cookies.get('cp_demo')?.value;
    id = production
      ? ownerId
      : previous && previous !== learnerId
        ? previous
        : crypto.randomUUID();
  }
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
