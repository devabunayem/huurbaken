/**
 * Deletes all fictional demo leads (source = 'demo') from MongoDB.
 * Usage: npm run clear:demo
 */
import fs from "node:fs";
import path from "node:path";
import { MongoClient } from "mongodb";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=(.*)$/);
    if (m && !process.env[m[1]]) {
      process.env[m[1]] = m[2].trim();
    }
  }
}

loadEnvLocal();

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "huurbaken";

if (!uri) {
  console.error("Missing MONGODB_URI in .env.local");
  process.exit(1);
}

async function main() {
  const client = new MongoClient(uri!);
  await client.connect();
  const db = client.db(dbName);

  const demoLeads = await db
    .collection("leads")
    .find({ source: "demo" }, { projection: { _id: 0, id: 1 } })
    .toArray();
  const ids = demoLeads.map((d) => d.id as string);

  if (ids.length > 0) {
    await db.collection("lead_events").deleteMany({ lead_id: { $in: ids } });
  }
  const res = await db.collection("leads").deleteMany({ source: "demo" });
  console.log(`Deleted ${res.deletedCount} demo leads.`);
  await client.close();
}

void main();
