import { midnight } from '../../festival';
import { NextRequest, NextResponse } from 'next/server';
import { learnerCredential, learnerName } from '../lms/storage';
import { promisify } from 'node:util';
import { createHash, scrypt, timingSafeEqual } from 'node:crypto';
import {
  signature,
  production,
  ownerId,
  signedIn,
  learnerId,
  loginEnabled,
} from '../../session';
export async function POST(req: NextRequest) {
  if (
    !loginEnabled(req.headers.get('host')) ||
    !req.headers.get('content-type')?.startsWith('application/json')
  )
    return new Response(null, { status: 403 });
  const input = await req.json();
  const username =
    typeof input.username === 'string'
      ? input.username.trim().toLowerCase()
      : '';
  const password = input.password;
  const hash = production
    ? process.env.CLOUDPATH_LOGIN_HASH
    : process.env.DEMO_LOGIN_HASH;
  if (!hash || (!production && !process.env.DEMO_SECRET))
    return new Response(null, { status: 503 });
  if (typeof username !== 'string' || typeof password !== 'string')
    return new Response(null, { status: 401 });
  if (!username || username.length > 60 || password.length > 256)
    return new Response(null, { status: 401 });
  const owner =
    createHash('sha256')
      .update(username + ':' + password)
      .digest('hex') === hash;
  let id: string;
  if (owner) {
    const [previous, proof] =
      req.cookies.get('cp_local_owner')?.value.split('.') || [];
    const legacy = req.cookies.get('cp_demo')?.value;
    if (production) id = ownerId;
    else if (previous && proof === signature(previous, 'local-owner'))
      id = previous;
    else if (
      legacy &&
      legacy !== learnerId &&
      signedIn(legacy, req.cookies.get('cp_login')?.value) &&
      (!process.env.MONGODB_URI || !(await learnerName(legacy)))
    )
      id = legacy;
    else id = crypto.randomUUID();
  } else {
    const record = process.env.MONGODB_URI
      ? await learnerCredential(username)
      : null;
    const derived = (await promisify(scrypt)(
      password,
      record?.salt || 'unavailable',
      64,
    )) as Buffer;
    if (!record || !timingSafeEqual(derived, Buffer.from(record.hash, 'hex')))
      return new Response(null, { status: 401 });
    id = record._id;
  }
  const expires = String(midnight());
  const response = NextResponse.json({ ok: true });
  if (owner && !production)
    response.cookies.set(
      'cp_local_owner',
      id + '.' + signature(id, 'local-owner'),
      {
        httpOnly: true,
        sameSite: 'strict',
        maxAge: 31536000,
      },
    );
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
    expires: new Date(Number(expires)),
  });
  return response;
}
export function DELETE(req: NextRequest) {
  if (req.headers.get('x-workspace-user') !== req.cookies.get('cp_demo')?.value)
    return new Response(null, { status: 409 });
  const response = NextResponse.json({ ok: true });
  response.cookies.delete('cp_login');
  return response;
}
