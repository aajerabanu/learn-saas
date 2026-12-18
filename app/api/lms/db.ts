import postgres from 'postgres';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
type Query = (sql: string, args?: string[]) => Promise<any[]>;
async function connect() {
  if (process.env.DATABASE_URL) {
    const sql = postgres(process.env.DATABASE_URL, { prepare: false, max: 4 });
    return async (callback: (query: Query) => Promise<unknown>) =>
      sql.begin(async (tx) =>
        callback(async (s, a = []) => Array.from(await tx.unsafe(s, a))),
      );
  }
  if (process.env.NEXT_PUBLIC_SUPABASE_URL)
    throw Error('Configure DATABASE_URL and apply supabase/v2.sql');
  const db = new PGlite('.cloudpath');
  await db.exec(await readFile('supabase/v2.sql', 'utf8'));
  await db.exec(await readFile('supabase/v3.sql', 'utf8'));
  return async (callback: (query: Query) => Promise<unknown>) =>
    db.transaction((tx) =>
      callback(async (s, a = []) => (await tx.query(s, a)).rows),
    );
}
const cache = globalThis as typeof globalThis & {
  learningDB?: ReturnType<typeof connect>;
};
export async function transaction(
  callback: (query: Query) => Promise<unknown>,
) {
  const run = await (cache.learningDB ??= connect());
  return run(callback);
}
