import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";

// Run from the repo root. Codes are for the local preview and never enter a browser bundle.
const path = ".env.staff.local";
const tokens = ["JOSE", "ANTHONY"].map(
  (role) => `AHS_${role}_CODE=${randomBytes(24).toString("base64url")}`,
);
try {
  writeFileSync(path, `${tokens.join("\n")}\n`, { flag: "wx", mode: 0o600 });
  console.log("Created two local access codes in .env.staff.local.");
} catch (error) {
  if (error.code !== "EEXIST") throw error;
  console.log("Existing local access codes remain in .env.staff.local.");
}
