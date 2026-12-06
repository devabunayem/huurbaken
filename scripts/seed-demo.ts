/**
 * Seeds 40 clearly fictional demo leads (source = 'demo') into Supabase.
 * Usage: npx tsx scripts/seed-demo.ts
 */
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const CITIES = [
  { city: "Amsterdam", street: "Keizersgracht", pc: "1015 CW" },
  { city: "Rotterdam", street: "Witte de Withstraat", pc: "3012 BL" },
  { city: "Utrecht", street: "Oudegracht", pc: "3511 AL" },
  { city: "Den Haag", street: "Lange Voorhout", pc: "2514 EA" },
  { city: "Apeldoorn", street: "Loolaan", pc: "7314 AD" },
  { city: "Eindhoven", street: "Stratumseind", pc: "5611 EN" },
  { city: "Haarlem", street: "Grote Houtstraat", pc: "2011 SR" },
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

async function main() {
  const now = Date.now();
  const rows = Array.from({ length: 40 }, (_, i) => {
    const loc = CITIES[i % CITIES.length];
    const first = FIRST_NAMES[i % FIRST_NAMES.length];
    const last = LAST_NAMES[(i * 3) % LAST_NAMES.length];
    const name = `${first} ${last}`;
    const propertyType = TYPES[i % TYPES.length];
    const status = STATUSES[i % STATUSES.length];
    const rented = i % 6 !== 0;
    const rent = rented ? 950 + ((i * 135) % 2600) : null;
    const estMin = rent ? Math.round((rent * 12 * 14) / 1000) * 1000 : null;
    const estMax = rent ? Math.round((rent * 12 * 16.5) / 1000) * 1000 : null;
    const daysAgo = Math.floor((i / 40) * 45);
    const createdAt = new Date(now - daysAgo * 86400000 - (i % 8) * 3600000);

    return {
      created_at: createdAt.toISOString(),
      updated_at: createdAt.toISOString(),
      contacted_at:
        status !== "new"
          ? new Date(createdAt.getTime() + 18 * 3600000).toISOString()
          : null,
      consent_at: createdAt.toISOString(),
      locale: LOCALES[i % LOCALES.length],
      address: `${10 + i * 3} · ${loc.street}, ${loc.city}`,
      postcode: loc.pc,
      property_type: propertyType,
      unit_count: propertyType === "building" ? 3 + (i % 6) : null,
      tenant_status: rented ? "rented" : "empty",
      monthly_rent: rent,
      lease_type: rented ? (i % 2 === 0 ? "indefinite" : "fixed") : null,
      estimate_min: estMin,
      estimate_max: estMax,
      name,
      email: `${first.toLowerCase()}.${last.toLowerCase().replace(/\s+/g, "")}${i}@example.com`,
      phone: `06-0000${String(1000 + i).slice(-4)}`,
      role: i % 5 === 0 ? "heir" : "owner",
      best_time: i % 3 === 0 ? "morning" : "afternoon",
      message: i % 2 === 0 ? "Demo inquiry for testing dashboard filters." : null,
      consent: true,
      status,
      source: "demo",
    };
  });

  const { data, error } = await supabase
    .from("leads")
    .insert(rows)
    .select("id, created_at, status");

  if (error) {
    console.error("Failed to seed demo leads:", error.message);
    process.exit(1);
  }

  if (data && data.length > 0) {
    await supabase.from("lead_events").insert(
      data.map((lead) => ({
        lead_id: lead.id,
        type: "created",
        to_status: lead.status,
        actor_email: "seed-demo",
        created_at: lead.created_at,
      }))
    );
  }

  console.log(`Inserted ${data?.length ?? 0} fictional demo leads.`);
}

void main();
