import { MongoClient, Db } from 'mongodb';

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB ?? 'mercator';

if (!uri) throw new Error('MONGODB_URI is not set');

// one client per process, reused across server components and server actions
const globalForMongo = globalThis as unknown as { _mongo?: Promise<MongoClient> };

const clientPromise =
  globalForMongo._mongo ??
  (globalForMongo._mongo = new MongoClient(uri, { maxPoolSize: 10 }).connect());

export async function getDb(): Promise<Db> {
  const client = await clientPromise;
  return client.db(dbName);
}
