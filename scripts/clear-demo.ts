/**
 * Removes all fictional demo leads (source = 'demo') from Supabase.
 * Usage: npx tsx scripts/clear-demo.ts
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

async function main() {
  const { error, count } = await supabase
    .from("leads")
    .delete({ count: "exact" })
    .eq("source", "demo");

  if (error) {
    console.error("Failed to clear demo leads:", error.message);
    process.exit(1);
  }

  console.log(`Deleted ${count ?? 0} demo leads.`);
}

void main();
