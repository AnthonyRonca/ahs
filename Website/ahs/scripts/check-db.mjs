import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createClient } from "@supabase/supabase-js";

// Read this branch's local credentials in memory. A shell or .env file may point elsewhere.
const env = JSON.parse(
  execFileSync(
    "supabase",
    ["stack", "status", "--stack", "local", "--env", "--output-format", "json"],
    { encoding: "utf8" },
  ),
);
for (const url of [env.DB_URL, env.API_URL]) {
  assert.equal(new URL(url).hostname, "127.0.0.1", "Expected the AHS loopback stack");
}

const seed = "a0500000-0000-4000-8000-000000000001";
function lookup(key) {
  const client = createClient(env.API_URL, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client
    .from("inquiries")
    .select("room, source, budget_note, is_test")
    .eq("submission_id", seed);
}
const staff = await lookup(env.SECRET_KEY);
assert.ifError(staff.error);
assert.deepEqual(staff.data, [
  { room: "kitchen", source: "designer", budget_note: null, is_test: true },
]);
const guest = await lookup(env.PUBLISHABLE_KEY);
assert.equal(guest.error?.code, "42501", "Anonymous access to inquiries should be denied");
console.log("Verified loopback, sample inquiry, optional budget and anonymous read denial.");
