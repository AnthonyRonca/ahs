import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { createClient } from "@supabase/supabase-js";

// Local review only. Never read a deployment URL, cloud key or staff login.
const env = JSON.parse(
  execFileSync(
    "supabase",
    ["stack", "status", "--stack", "local", "--env", "--output-format", "json"],
    { encoding: "utf8" },
  ),
);
assert.match(env.API_URL, /^http:\/\/127\.0\.0\.1:\d+$/);
assert.equal(new URL(env.DB_URL).hostname, "127.0.0.1");
const auth = { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false };
const admin = createClient(env.API_URL, env.SECRET_KEY, { auth });
const local = createClient(env.API_URL, env.PUBLISHABLE_KEY, { auth });
const path = ".env.cms.local";
const email = "editor@ahs.example.com";

try {
  writeFileSync(
    path,
    `AHS_EDITOR_EMAIL=${email}\nAHS_EDITOR_PASSWORD=${randomBytes(24).toString("hex")}\n`,
    { flag: "wx", mode: 0o600 },
  );
} catch (error) {
  if (error.code !== "EEXIST") throw error;
}
const saved = parseEnv(readFileSync(path, "utf8"));
assert.equal(saved.AHS_EDITOR_EMAIL, email);
const password = saved.AHS_EDITOR_PASSWORD;
assert.ok(password?.length >= 24, "Missing local editor password.");
const credentials = { email, password };
let loggedIn = await local.auth.signInWithPassword(credentials);
if (loggedIn.error?.code === "invalid_credentials") {
  const { error } = await admin.auth.admin.createUser({ ...credentials, email_confirm: true });
  assert.ifError(error);
  loggedIn = await local.auth.signInWithPassword(credentials);
}
assert.ifError(loggedIn.error);
const user_id = loggedIn.data.user.id;
const { error } = await admin.from("cms_editors").upsert({ user_id }, { ignoreDuplicates: true });
assert.ifError(error);
const member = await local.from("cms_editors").select("user_id").eq("user_id", user_id).single();
assert.ifError(member.error);
await local.auth.signOut({ scope: "local" });
console.log(
  "Verified the local editor. Use .env.cms.local to sign in at http://127.0.0.1:4318/admin.",
);
