import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const schema = execFileSync(
  "supabase",
  ["gen", "types", "typescript", "--stack", "local", "--schema", "public"],
  { encoding: "utf8" },
);
const formatted = execFileSync("biome", ["format", "--stdin-file-path=schema.ts"], {
  input: schema,
});
writeFileSync("src/lib/database.types.ts", formatted);
