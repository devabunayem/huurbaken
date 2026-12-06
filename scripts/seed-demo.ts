/**
 * Seeds 40 clearly fictional demo leads (source = 'demo') into MongoDB.
 * Usage: npm run seed:demo
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { MongoClient } from "mongodb";
import { computeIndicativeEstimate } from "../src/lib/estimate";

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

const CITIES = [
  { city: "Amsterdam", street: "Keizersgracht", pc: "1015CW" },
  { city: "Rotterdam", street: "Witte de Withstraat", pc: "3012BL" },
  { city: "Utrecht", street: "Oudegracht", pc: "3511AL" },
  { city: "Den Haag", street: "Lange Voorhout", pc: "2514EA" },
  { city: "Apeldoorn", street: "Loolaan", pc: "7314AD" },
  { city: "Eindhoven", street: "Stratumseind", pc: "5611EN" },
  { city: "Haarlem", street: "Grote Houtstraat", pc: "2011SR" },
];

const FIRST_NAMES = [
  "Sander",
  "Lotte",
  "Bram",
  "Anouk",
  "Daan",
  "Fleur",
  "Thijs",
  "Noor",
  "Jesse",
  "Mila",
];
const LAST_NAMES = [
  "Bakker",
  "Visser",
  "Smit",
  "Meijer",
  "Mulder",
  "De Boer",
  "Jansen",
  "Van Dijk",
];

const TYPES = ["house", "apartment", "building"] as const;
const STATUSES = ["new", "contacted", "closed"] as const;
const LOCALES = ["nl", "nl", "nl", "en"] as const;
const REF_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function makeRef(idx: number): string {
  const bytes = crypto.randomBytes(4);
  let tail = "";
  for (let i = 0; i < 4; i++) {
    tail += REF_ALPHABET[bytes[i] % REF_ALPHABET.length];
  }
  return `HB-${String(idx + 10).slice(-2)}${tail}`;
}

async function main() {
  const client = new MongoClient(uri!);
  await client.connect();
  const db = client.db(dbName);
  const now = Date.now();

  const leads = Array.from({ length: 40 }, (_, i) => {
    const loc = CITIES[i % CITIES.length];
    const first = FIRST_NAMES[i % FIRST_NAMES.length];
    const last = LAST_NAMES[(i * 3) % LAST_NAMES.length];
    const name = `${first} ${last}`;
    const propertyType = TYPES[i % TYPES.length];
    const status = STATUSES[i % STATUSES.length];
    const isRented = i % 6 !== 0;
    const rent = isRented ? 950 + ((i * 135) % 2600) : null;
    const est = computeIndicativeEstimate(propertyType, isRented, rent);
    const daysAgo = Math.floor((i / 40) * 45);
    const createdAt = new Date(now - daysAgo * 86400000 - (i % 8) * 3600000);
    const id = crypto.randomUUID();
    const houseNumber = String(10 + i * 3);

    return {
      id,
      reference: makeRef(i),
      created_at: createdAt.toISOString(),
      updated_at: createdAt.toISOString(),
      contacted_at:
        status !== "new"
          ? new Date(createdAt.getTime() + 18 * 3600000).toISOString()
          : null,
      consent_at: createdAt.toISOString(),
      locale: LOCALES[i % LOCALES.length],
      postcode: loc.pc,
      house_number: houseNumber,
      street: loc.street,
      city: loc.city,
      address: `${houseNumber} · ${loc.street}, ${loc.city}`,
      property_type: propertyType,
      unit_count: propertyType === "building" ? 3 + (i % 6) : null,
      is_rented: isRented,
      tenant_status: isRented ? "rented" : "empty",
      monthly_rent: rent,
      lease_type: isRented ? (i % 2 === 0 ? "indefinite" : "fixed") : null,
      estimate_min: est?.min ?? null,
      estimate_max: est?.max ?? null,
      name,
      email: `${first.toLowerCase()}.${last.toLowerCase().replace(/\s+/g, "")}${i}@example.com`,
      phone: `06-0000${String(1000 + i).slice(-4)}`,
      role: i % 5 === 0 ? "heir" : "owner",
      best_time: i % 3 === 0 ? "morning" : "afternoon",
      message: i % 2 === 0 ? "Demo inquiry for testing dashboard filters." : null,
      notes: null,
      consent: true,
      status,
      source: "demo",
    };
  });

  await db.collection("leads").insertMany(leads);
  await db.collection("lead_events").insertMany(
    leads.map((l) => ({
      id: crypto.randomUUID(),
      lead_id: l.id,
      type: "created",
      from_status: null,
      to_status: l.status,
      note: null,
      actor_email: "seed-demo",
      created_at: l.created_at,
    }))
  );

  console.log(`Inserted ${leads.length} fictional demo leads.`);
  await client.close();
}

void main();
