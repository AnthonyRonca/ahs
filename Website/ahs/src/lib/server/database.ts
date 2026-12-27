import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "../database.types";

const settings = z.object({
  API_URL: z.url({ protocol: /^http$/, hostname: /^127\.0\.0\.1$/ }),
  SECRET_KEY: z.string().min(1),
  PUBLISHABLE_KEY: z.string().min(1),
});

/** Use the same branch-local stack as npm run db:check. Never fall back to a hosted URL. */
export async function getLocalSettings() {
  const { stdout } = await promisify(execFile)(
    "supabase",
    ["stack", "status", "--stack", "local", "--env", "--output-format", "json"],
    { timeout: 5000, env: { ...process.env, SUPABASE_TELEMETRY_DISABLED: "1" } },
  );
  return settings.parse(JSON.parse(stdout));
}

export async function getDatabase() {
  const { API_URL, SECRET_KEY } = await getLocalSettings();
  return createClient<Database>(API_URL, SECRET_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });
}
