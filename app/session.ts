import { midnight } from './festival';
import { createHmac } from 'node:crypto';
export const production = process.env.VERCEL_ENV === 'production';
export const ownerId = '115bef18-f1cf-47f6-86a7-732a3d6b5e01';
export const learnerId = '31dcd6e5-7cac-4e36-81ef-353c7af4eb73';
const secret = production
  ? process.env.CLOUDPATH_SESSION_SECRET
  : process.env.DEMO_SECRET;
export function loginEnabled(host: string | null) {
  if (process.env.DATABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL)
    return false;
  if (production)
    return !!(
      process.env.MONGODB_URI &&
      secret &&
      secret.length >= 32 &&
      process.env.CLOUDPATH_LOGIN_HASH
    );
  return (
    !process.env.VERCEL && /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host || '')
  );
}
export function signature(id: string, expires: string) {
  return createHmac('sha256', secret!)
    .update(id + ':' + expires)
    .digest('hex');
}
export function signedIn(id?: string, session?: string) {
  const [expires, token] = session?.split('.') || [];
  return !!(
    id &&
    secret &&
    /^[a-f0-9-]{36}$/.test(id) &&
    Number(expires) > Date.now() &&
    Number(expires) <= midnight() &&
    token === signature(id, expires)
  );
}
