import { createHmac } from 'node:crypto';
export function signature(id: string, expires: string) {
  return createHmac('sha256', process.env.DEMO_SECRET!)
    .update(id + ':' + expires)
    .digest('hex');
}
export function signedIn(id?: string, session?: string) {
  const [expires, token] = session?.split('.') || [];
  return !!(
    id &&
    process.env.DEMO_SECRET &&
    Number(expires) > Date.now() &&
    token === signature(id, expires)
  );
}
