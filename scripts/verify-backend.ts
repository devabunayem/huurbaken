/**
 * End-to-end backend, auth, rate-limit, CSV export, and client-bundle secret scan.
 * Usage: npx tsx scripts/verify-backend.ts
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

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const MONGODB_URI = process.env.MONGODB_URI!;
const MONGODB_DB = process.env.MONGODB_DB || "huurbaken";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL!;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD!;
const RATE_LIMIT_SALT = process.env.RATE_LIMIT_SALT!;

interface ResultRow {
  id: number;
  name: string;
  status: "PASS" | "FAIL";
  detail: string;
}

const results: ResultRow[] = [];
function record(id: number, name: string, ok: boolean, detail: string) {
  results.push({ id, name, status: ok ? "PASS" : "FAIL", detail });
}

function scanDirForSecrets(dir: string, secrets: string[]): string[] {
  const hits: string[] = [];
  if (!fs.existsSync(dir)) return hits;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      hits.push(...scanDirForSecrets(full, secrets));
    } else if (entry.isFile() && /\.(js|css|json|html)$/.test(entry.name)) {
      const txt = fs.readFileSync(full, "utf8");
      for (const s of secrets) {
        if (s && s.length >= 8 && txt.includes(s)) {
          hits.push(full);
        }
      }
    }
  }
  return hits;
}

async function main() {
  const client = new MongoClient(MONGODB_URI);
  await client.connect();
  const db = client.db(MONGODB_DB);
  const createdRefs: string[] = [];

  try {
    // 1. Unauthenticated /api/admin/leads & /admin blocked
    const unauthApi = await fetch(`${BASE_URL}/api/admin/leads`);
    const unauthPage = await fetch(`${BASE_URL}/admin`, { redirect: "manual" });
    record(
      1,
      "Logged-out /admin and /api/admin/* blocked",
      unauthApi.status === 401 &&
        (unauthPage.status === 307 || unauthPage.status === 302),
      `API=${unauthApi.status}, Page=${unauthPage.status}`
    );

    // 2. Non-POST /api/leads returns 405
    const getLeads = await fetch(`${BASE_URL}/api/leads`);
    record(
      2,
      "Non-POST /api/leads returns 405",
      getLeads.status === 405,
      `status=${getLeads.status}`
    );

    // 3. Valid NL submission returns 201 + locale nl + consent_at
    const nlRes = await fetch(`${BASE_URL}/api/leads`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "203.0.113.10" },
      body: JSON.stringify({
        locale: "nl",
        postcode: "1015 cw",
        houseNumber: "210",
        street: "Keizersgracht",
        city: "Amsterdam",
        propertyType: "house",
        isRented: true,
        monthlyRent: 2000,
        leaseType: "indefinite",
        name: "Test NL Owner",
        email: "test-nl@example.com",
        phone: "+31 6 12345678",
        consent: true,
        honeypot: "",
      }),
    });
    const nlJson = (await nlRes.json()) as {
      ok?: boolean;
      reference?: string;
      estimate?: { min: number; max: number } | null;
    };
    if (nlJson.reference) createdRefs.push(nlJson.reference);
    const nlRow = nlJson.reference
      ? await db.collection("leads").findOne({ reference: nlJson.reference })
      : null;
    record(
      3,
      "Valid NL submission -> 201, locale=nl, consent_at set",
      nlRes.status === 201 &&
        nlRow?.locale === "nl" &&
        Boolean(nlRow?.consent_at),
      `status=${nlRes.status}, ref=${nlJson.reference}`
    );

    // 4. Valid EN submission + server-side estimate check (tampered client estimate ignored)
    const enRes = await fetch(`${BASE_URL}/api/leads`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "203.0.113.11" },
      body: JSON.stringify({
        locale: "en",
        postcode: "3012 BL",
        houseNumber: "12-A",
        street: "Witte de Withstraat",
        city: "Rotterdam",
        propertyType: "apartment",
        isRented: true,
        monthlyRent: 1000,
        estimate_min: 9999999,
        estimate_max: 9999999,
        name: "=HYPERLINK(\"http://evil.com\",\"Test EN\")",
        email: "test-en@example.com",
        phone: "0612345678",
        consent: true,
        honeypot: "",
      }),
    });
    const enJson = (await enRes.json()) as {
      reference?: string;
      estimate?: { min: number; max: number };
    };
    if (enJson.reference) createdRefs.push(enJson.reference);
    // apartment 1000 * 12 * [11, 14] = [132000, 168000]
    record(
      4,
      "Valid EN submission -> 201 + server-computed estimate",
      enRes.status === 201 &&
        enJson.estimate?.min === 132000 &&
        enJson.estimate?.max === 168000,
      `status=${enRes.status}, est=${enJson.estimate?.min}-${enJson.estimate?.max}`
    );

    // 5. Invalid submission returns field error codes
    const badRes = await fetch(`${BASE_URL}/api/leads`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "203.0.113.12" },
      body: JSON.stringify({
        locale: "nl",
        postcode: "INVALID",
        houseNumber: "",
        street: "",
        city: "",
        propertyType: "house",
        isRented: false,
        name: "",
        email: "bad-email",
        phone: "123",
        consent: false,
      }),
    });
    const badJson = (await badRes.json()) as {
      error?: string;
      fieldErrors?: Record<string, string>;
    };
    record(
      5,
      "Invalid submission returns stable field error codes",
      badRes.status === 400 &&
        badJson.fieldErrors?.postcode === "invalid_postcode" &&
        badJson.fieldErrors?.email === "invalid_email",
      `status=${badRes.status}, codes=${Object.values(badJson.fieldErrors || {}).join(",")}`
    );

    // 6. Honeypot returns 200 and inserts nothing
    const beforeHpCount = await db.collection("leads").countDocuments({});
    const hpRes = await fetch(`${BASE_URL}/api/leads`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "203.0.113.13" },
      body: JSON.stringify({
        locale: "en",
        postcode: "1015CW",
        houseNumber: "1",
        street: "Dam",
        city: "Amsterdam",
        propertyType: "house",
        isRented: false,
        name: "Bot",
        email: "bot@example.com",
        phone: "+31612345678",
        consent: true,
        honeypot: "http://spam.example",
      }),
    });
    const afterHpCount = await db.collection("leads").countDocuments({});
    record(
      6,
      "Honeypot returns 200 and inserts nothing",
      hpRes.status === 200 && beforeHpCount === afterHpCount,
      `status=${hpRes.status}, delta=${afterHpCount - beforeHpCount}`
    );

    // 7. 6th submission from same IP returns 429
    let sixthStatus = 0;
    for (let i = 0; i < 6; i++) {
      const r = await fetch(`${BASE_URL}/api/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "203.0.113.99" },
        body: JSON.stringify({
          locale: "en",
          postcode: "1015CW",
          houseNumber: String(i + 1),
          street: "Dam",
          city: "Amsterdam",
          propertyType: "house",
          isRented: false,
          name: `Rate Test ${i}`,
          email: `rate${i}@example.com`,
          phone: "+31612345678",
          consent: true,
        }),
      });
      if (r.status === 201) {
        const j = (await r.json()) as { reference?: string };
        if (j.reference) createdRefs.push(j.reference);
      }
      if (i === 5) sixthStatus = r.status;
    }
    record(
      7,
      "6th submission in 1 hour from same IP returns 429",
      sixthStatus === 429,
      `6th status=${sixthStatus}`
    );

    // 8. Wrong-password login shows generic error & rate limits after 5 tries
    let wrongMsg = "";
    let loginLimitStatus = 0;
    for (let i = 0; i < 6; i++) {
      const lr = await fetch(`${BASE_URL}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "198.51.100.77" },
        body: JSON.stringify({
          email: ADMIN_EMAIL,
          password: "wrong-password-123",
        }),
      });
      const lj = (await lr.json()) as { error?: string };
      if (i === 0) wrongMsg = lj.error || "";
      if (i === 5) loginLimitStatus = lr.status;
    }
    record(
      8,
      "Wrong-password generic error + rate limit after 5 tries",
      wrongMsg === "Invalid email or password" && loginLimitStatus === 429,
      `msg="${wrongMsg}", 6th=${loginLimitStatus}`
    );

    // 9. Valid admin login + read/update/note/events + CSV export + formula neutralization
    const loginRes = await fetch(`${BASE_URL}/api/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "198.51.100.88" },
      body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
    });
    const setCookie = loginRes.headers.get("set-cookie") || "";
    const cookiePair = setCookie.split(";")[0];

    const adminListRes = await fetch(`${BASE_URL}/api/admin/leads`, {
      headers: { Cookie: cookiePair },
    });
    const adminListJson = (await adminListRes.json()) as {
      leads?: Array<{ id: string; reference: string }>;
    };
    const targetLead = adminListJson.leads?.find(
      (l) => l.reference === enJson.reference
    );

    let eventCreated = false;
    if (targetLead) {
      const patchRes = await fetch(
        `${BASE_URL}/api/admin/leads/${targetLead.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: cookiePair,
          },
          body: JSON.stringify({
            status: "contacted",
            notes: "Verified note",
          }),
        }
      );
      const patchJson = (await patchRes.json()) as {
        events?: Array<{ type: string }>;
      };
      eventCreated =
        patchRes.ok &&
        Boolean(patchJson.events?.some((e) => e.type === "status_change")) &&
        Boolean(patchJson.events?.some((e) => e.type === "note_updated"));
    }

    const csvRes = await fetch(`${BASE_URL}/api/admin/export`, {
      headers: { Cookie: cookiePair },
    });
    const csvText = await csvRes.text();
    const formulaNeutralized = csvText.includes(`"'=HYPERLINK`);

    record(
      9,
      "Admin login, status/note update + events, CSV export formula neutralization",
      loginRes.status === 200 &&
        adminListRes.status === 200 &&
        eventCreated &&
        csvRes.status === 200 &&
        formulaNeutralized,
      `login=${loginRes.status}, events=${eventCreated}, csvFormulaSafe=${formulaNeutralized}`
    );

    // 10. Secret scan in .next/static
    const staticDir = path.join(process.cwd(), ".next", "static");
    let mongoPassword = "";
    try {
      mongoPassword = decodeURIComponent(new URL(MONGODB_URI).password);
    } catch {
      mongoPassword = "";
    }
    const secretHits = scanDirForSecrets(
      staticDir,
      [MONGODB_URI, mongoPassword, ADMIN_PASSWORD, RATE_LIMIT_SALT].filter(
        Boolean
      )
    );
    record(
      10,
      "No server secrets in .next/static client bundle",
      secretHits.length === 0,
      secretHits.length === 0 ? "0 hits" : `hits=${secretHits.join(",")}`
    );
  } finally {
    // Clean up all test leads, events, and test rate_limit entries
    if (createdRefs.length > 0) {
      const testLeads = await db
        .collection("leads")
        .find({ reference: { $in: createdRefs } }, { projection: { id: 1 } })
        .toArray();
      const ids = testLeads.map((l) => l.id as string);
      if (ids.length > 0) {
        await db.collection("lead_events").deleteMany({ lead_id: { $in: ids } });
      }
      await db.collection("leads").deleteMany({ reference: { $in: createdRefs } });
    }
    await db.collection("rate_limits").deleteMany({});
    await client.close();
  }

  console.table(results);
  const failed = results.filter((r) => r.status === "FAIL");
  if (failed.length > 0) {
    process.exit(1);
  }
}

void main();
