import { boards } from './boards';
import { mergeTime } from '../../study-time';
import { MongoClient, MongoServerError } from 'mongodb';
import { randomBytes, randomUUID, scrypt } from 'node:crypto';
import { promisify } from 'node:util';
import type { Attempt, Entry } from '../../catalog';
import type { Profile } from '../../model';
import { seed } from '../../../curriculum/seed.mjs';
import { transaction } from './db';

type Storage = {
  board?: (owner: string, input: Record<string, unknown>) => Promise<unknown>;
  member: () => Promise<string>;
  records: (questions: boolean) => Promise<Entry[]>;
  attempts: (all: boolean) => Promise<Attempt[]>;
  write: (
    id: string,
    owner: string,
    kind: string,
    status: string,
    data: Entry['data'],
  ) => Promise<void>;
  persist: (a: Attempt) => Promise<void>;
  remove: (id: string) => Promise<void>;
  profile?: (
    initial?: Profile,
    revision?: number,
    timeOnly?: boolean,
  ) => Promise<{ profile: Profile | null; revision: number }>;
};

const cache = globalThis as typeof globalThis & {
  cloudMongo?: Promise<MongoClient>;
};
async function connect() {
  const client = new MongoClient(process.env.MONGODB_URI!, {
    serverSelectionTimeoutMS: 10000,
    maxPoolSize: 12,
  });
  try {
    await client.connect();
    const db = client.db(process.env.MONGODB_DB || 'cloudpath');
    await db.collection('records').createIndex({ owner: 1, updated: -1 });
    await db.collection('attempts').createIndex({ owner: 1, finished: 1 });
    await db
      .collection('notebook_boards')
      .createIndex({ owner: 1, id: 1 }, { unique: true });
    await db.collection('profiles').createIndex({ updated: -1 });
    return client;
  } catch (error) {
    await client.close();
    delete cache.cloudMongo;
    throw error;
  }
}

async function credentials() {
  const client = await (cache.cloudMongo ??= connect());
  return client
    .db(process.env.MONGODB_DB || 'cloudpath')
    .collection<{
      _id: string;
      username: string;
      salt: string;
      hash: string;
    }>('learnerCredentials');
}

export async function learnerCredential(username: string) {
  return (await credentials()).findOne({ username });
}

export async function learnerName(id: string) {
  const account = await (
    await credentials()
  ).findOne({ _id: id }, { projection: { username: 1 } });
  return account?.username;
}

export async function listLearners() {
  return (await credentials())
    .find({}, { projection: { username: 1 } })
    .sort({ username: 1 })
    .toArray();
}

export async function createLearner(username: string, password: string) {
  const accounts = await credentials();
  await accounts.createIndex({ username: 1 }, { unique: true });
  const salt = randomBytes(16).toString('hex');
  const hash = (await promisify(scrypt)(password, salt, 64)) as Buffer;
  try {
    await accounts.insertOne({
      _id: randomUUID(),
      username,
      salt,
      hash: hash.toString('hex'),
    });
    return true;
  } catch (error) {
    if (error instanceof MongoServerError && error.code === 11000) return false;
    throw error;
  }
}

export async function withStorage(
  user: string,
  shared: string,
  name: string,
  callback: (store: Storage) => Promise<unknown>,
) {
  const account = 'user:' + user;
  const marker = shared + ':v3';
  if (!process.env.MONGODB_URI)
    return transaction(async (query) =>
      callback({
        async member() {
          await query(
            "insert into cloudpath.records(id,owner,kind,status,data) values($1,$2,'users','learner',$3) on conflict do nothing",
            [account, shared, JSON.stringify({ title: name })],
          );
          const [row] = await query(
            'select status from cloudpath.records where id=$1 and owner=$2 for update',
            [account, shared],
          );
          return row.status;
        },
        async records() {
          const inserted = await query(
            "insert into cloudpath.records(id,owner,kind,status,data) values($1,$2,'installation','private',$3) on conflict do nothing returning id",
            [marker, shared, JSON.stringify({ version: 'clf-v3' })],
          );
          if (inserted.length)
            await query(
              "insert into cloudpath.records(id,owner,kind,status,data) select id,$1,kind,'published',data from jsonb_to_recordset($2::jsonb) as r(id text,kind text,data jsonb) on conflict do nothing",
              [shared, JSON.stringify(seed(shared))],
            );
          return query(
            'select * from cloudpath.records where owner in ($1,$2) order by updated desc',
            [user, shared],
          );
        },
        async attempts(all) {
          return (
            await query(
              "select payload from cloudpath.attempts where owner=$1 or $2='yes' for update",
              [user, all ? 'yes' : 'no'],
            )
          ).map((r) => r.payload);
        },
        async write(id, owner, kind, status, data) {
          await query(
            'insert into cloudpath.records values($1,$2,$3,$4,$5,now()) on conflict(id) do update set status=excluded.status,data=excluded.data,updated=now() where records.owner=excluded.owner and records.kind=excluded.kind',
            [id, owner, kind, status, JSON.stringify(data)],
          );
        },
        async persist(a) {
          await query(
            'insert into cloudpath.attempts values($1,$2,$3) on conflict(id) do update set payload=excluded.payload',
            [a.id, a.owner, JSON.stringify(a)],
          );
        },
        async remove(id) {
          await query(
            'delete from cloudpath.records where id=$1 and owner=$2',
            [id, user],
          );
        },
      }),
    );
  const client = await (cache.cloudMongo ??= connect());
  const db = client.db(process.env.MONGODB_DB || 'cloudpath');
  const records = db.collection<Entry & { _id: string; updated: Date }>(
    'records',
  );
  const attempts = db.collection<Attempt & { _id: string }>('attempts');
  const profiles = db.collection<{
    _id: string;
    profile: Profile;
    revision: number;
    updated: Date;
  }>('profiles');
  // Concurrent initial visits can race on the same installation or member key.
  for (let retry = 0; ; retry++) {
    try {
      return await client.withSession((session) =>
        session.withTransaction(
          async () =>
            callback({
              board: (owner, input) => boards(db, session, owner, input),
              async member() {
                const existing = await records.findOne(
                  { _id: account, owner: shared },
                  { session },
                );
                if (existing) return existing.status;
                await records.insertOne(
                  {
                    _id: account,
                    id: account,
                    owner: shared,
                    kind: 'users',
                    status: 'learner',
                    data: { title: name },
                    updated: new Date(),
                  },
                  { session },
                );
                return 'learner';
              },
              async profile(initial, revision, timeOnly) {
                const current = await profiles.findOne(
                  { _id: user },
                  { session },
                );
                if (initial && (!current || revision !== undefined)) {
                  if ((current?.revision ?? 0) !== (revision ?? 0))
                    return { profile: null, revision: -1 };
                  const next = {
                    _id: user,
                    // Timer ticks never invalidate an open form. A later form save
                    // retains any timer updates made since the form loaded.
                    profile: {
                      ...initial,
                      progressResetAt: current?.profile.progressResetAt ?? 0,
                      sessions: mergeTime(
                        initial.sessions,
                        current?.profile.sessions || [],
                      ),
                    },
                    revision: (current?.revision ?? 0) + (timeOnly ? 0 : 1),
                    updated: new Date(),
                  };
                  await profiles.replaceOne({ _id: user }, next, {
                    session,
                    upsert: true,
                  });
                  return next;
                }
                return current || { profile: null, revision: 0 };
              },
              async records(questions) {
                if (!(await records.findOne({ _id: marker }, { session }))) {
                  const updated = new Date();
                  await records.insertOne(
                    {
                      _id: marker,
                      id: marker,
                      owner: shared,
                      kind: 'installation',
                      status: 'private',
                      data: { version: 'clf-v3' },
                      updated,
                    },
                    { session },
                  );
                  await records.insertMany(
                    seed(shared).map((row) => ({
                      ...row,
                      _id: row.id,
                      owner: shared,
                      status: 'published',
                      updated,
                    })),
                    { session },
                  );
                }
                return records
                  .find(
                    {
                      owner: { $in: [user, shared] },
                      ...(questions ? {} : { kind: { $ne: 'questions' } }),
                    },
                    { session, projection: { _id: 0 } },
                  )
                  .sort({ updated: -1, id: 1 })
                  .toArray();
              },
              async attempts(all) {
                return attempts
                  .find(
                    all
                      ? {
                          $or: [
                            { owner: user },
                            { score: null, finished: { $gt: 0 } },
                          ],
                        }
                      : { owner: user },
                    { session, projection: { _id: 0 } },
                  )
                  .toArray();
              },
              async write(id, owner, kind, status, data) {
                await records.updateOne(
                  { _id: id, owner, kind },
                  { $set: { id, status, data, updated: new Date() } },
                  { upsert: true, session },
                );
              },
              async persist(a) {
                // Serialize concurrent starts for one learner so retries observe the active attempt.
                if (a.revision === 1)
                  await records.updateOne(
                    { _id: account },
                    { $inc: { starts: 1 } },
                    { session },
                  );
                await attempts.replaceOne(
                  { _id: a.id, owner: a.owner },
                  { ...a },
                  { upsert: true, session },
                );
              },
              async remove(id) {
                await records.deleteOne({ _id: id, owner: user }, { session });
              },
            }),
          {
            readConcern: { level: 'snapshot' },
            writeConcern: { w: 'majority' },
          },
        ),
      );
    } catch (error) {
      if (
        retry >= 1 ||
        !(error instanceof Error && 'code' in error && error.code === 11000)
      )
        throw error;
    }
  }
}
