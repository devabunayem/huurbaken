import "server-only";
import { MongoClient, type Db } from "mongodb";
import { getServerEnv } from "@/lib/env";

declare global {
  var __hbMongoClientPromise: Promise<MongoClient> | undefined;
  var __hbMongoIndexesReady: boolean | undefined;
}

export async function getMongoClient(): Promise<MongoClient> {
  const { MONGODB_URI } = getServerEnv();

  if (!globalThis.__hbMongoClientPromise) {
    const client = new MongoClient(MONGODB_URI, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 8000,
    });
    globalThis.__hbMongoClientPromise = client.connect();
  }

  return globalThis.__hbMongoClientPromise;
}

export async function getDb(): Promise<Db> {
  const { MONGODB_DB } = getServerEnv();
  const client = await getMongoClient();
  const db = client.db(MONGODB_DB);

  if (!globalThis.__hbMongoIndexesReady) {
    globalThis.__hbMongoIndexesReady = true;
    await Promise.all([
      db.collection("leads").createIndex({ reference: 1 }, { unique: true }),
      db.collection("leads").createIndex({ created_at: -1 }),
      db.collection("leads").createIndex({ status: 1 }),
      db.collection("leads").createIndex({ postcode: 1 }),
      db
        .collection("lead_events")
        .createIndex({ lead_id: 1, created_at: -1 }),
      db.collection("rate_limits").createIndex({ key: 1 }, { unique: true }),
      db
        .collection("rate_limits")
        .createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    ]).catch(() => {
      globalThis.__hbMongoIndexesReady = false;
    });
  }

  return db;
}

export async function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): Promise<boolean> {
  const db = await getDb();
  const col = db.collection<{
    key: string;
    windowStart: Date;
    expiresAt: Date;
    count: number;
  }>("rate_limits");

  const now = new Date();
  const windowCutoff = new Date(now.getTime() - windowMs);
  const expiresAt = new Date(now.getTime() + windowMs);

  const existing = await col.findOne({ key });

  if (!existing || existing.windowStart < windowCutoff) {
    await col.updateOne(
      { key },
      {
        $set: {
          key,
          windowStart: now,
          expiresAt,
          count: 1,
        },
      },
      { upsert: true }
    );
    return true;
  }

  if (existing.count >= maxRequests) {
    return false;
  }

  await col.updateOne({ key }, { $inc: { count: 1 } });
  return true;
}
