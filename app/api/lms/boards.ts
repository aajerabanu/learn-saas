import type { Db, ClientSession } from 'mongodb';

type Drawing = { owner: string; id: string; version: string; body: string };
const uuid = (s: unknown): s is string =>
  typeof s === 'string' &&
  /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(s);

export async function boards(
  db: Db,
  session: ClientSession,
  owner: string,
  input: Record<string, unknown>,
) {
  const collection = db.collection<Drawing>('notebook_boards');
  const { action, id, base, version } = input;
  if (action === 'list') {
    return {
      items: await collection
        .find({ owner }, { session, projection: { _id: 0, id: 1, version: 1 } })
        .toArray(),
    };
  }
  if (!uuid(id)) throw Error('Invalid board');
  const key = { owner, id };
  const current = await collection.findOne(key, { session });
  if (action === 'get')
    return {
      board: current
        ? { ...JSON.parse(current.body), cloud: current.version }
        : null,
    };
  if (action === 'delete' && uuid(base)) {
    if (current && current.version !== base) return { conflict: true };
    await collection.deleteOne({ ...key, version: base }, { session });
    return { ok: true };
  }
  if (action !== 'put' || !uuid(version)) throw Error('Invalid operation');
  if (current?.version === version) return { ok: true };
  if ((current?.version ?? null) !== base) return { conflict: true };
  const { title, scene, favorite, updated, revision } = input.board as Record<
    string,
    unknown
  >;
  if (
    typeof title !== 'string' ||
    title.length > 512 ||
    !scene ||
    typeof scene !== 'object' ||
    !('elements' in scene) ||
    !Array.isArray(scene.elements) ||
    typeof favorite !== 'boolean' ||
    !Number.isSafeInteger(updated) ||
    !Number.isSafeInteger(revision)
  )
    throw Error('Invalid drawing');
  const body = JSON.stringify({
    id,
    title,
    scene,
    favorite,
    updated,
    revision,
  });
  if (Buffer.byteLength(body) > 15 * 1024 * 1024) return { tooLarge: true };
  await collection.replaceOne(
    key,
    { ...key, version, body },
    { session, upsert: true },
  );
  return { ok: true };
}
