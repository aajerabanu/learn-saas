import { PGlite } from '@electric-sql/pglite';
import { MongoClient } from 'mongodb';
import { isDeepStrictEqual } from 'node:util';
import { access } from 'node:fs/promises';

await access('.cloudpath/PG_VERSION');
const source = new PGlite('.cloudpath');
const client = new MongoClient(process.env.MONGODB_URI);
const db = client.db(process.env.MONGODB_DB || 'cloudpath');
try {
  const records = (
    await source.query('select * from cloudpath.records')
  ).rows.map((row) => ({ ...row, _id: row.id }));
  const attempts = (
    await source.query('select payload from cloudpath.attempts')
  ).rows.map(({ payload }) => ({ ...payload, _id: payload.id }));
  for (const [name, docs] of [
    ['records', records],
    ['attempts', attempts],
  ]) {
    const collection = db.collection(name);
    if (docs.length)
      await collection.bulkWrite(
        docs.map((doc) => ({
          updateOne: {
            filter: { _id: doc._id },
            update: { $setOnInsert: doc },
            upsert: true,
          },
        })),
      );
    const saved = new Map(
      (
        await collection
          .find({ _id: { $in: docs.map((d) => d._id) } })
          .toArray()
      ).map((doc) => [doc._id, doc]),
    );
    const differences = docs.filter(
      (doc) => !isDeepStrictEqual(doc, saved.get(doc._id)),
    );
    console.log(
      name,
      docs.length,
      'compared,',
      differences.length,
      'differences',
    );
    if (differences.length) process.exitCode = 1;
  }
} catch (error) {
  console.error('Migration failed', error.name, error.code);
  process.exitCode = 1;
} finally {
  await source.close();
  await client.close();
}
