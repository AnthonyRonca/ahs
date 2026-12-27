import { createHmac, timingSafeEqual } from "node:crypto";
import { readFile } from "node:fs/promises";
import { parseEnv } from "node:util";
import type { NextRequest } from "next/server";
import type { Staff } from "@/features/staff/follow-up";

export const cookieName = "ahs_staff";
export const cookieOptions = {
  httpOnly: true,
  sameSite: "strict",
  path: "/api/staff",
  maxAge: 8 * 60 * 60,
} as const;
export const headers = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow",
};

export { localRequest } from "@/lib/server/request";

async function keys() {
  const file = parseEnv(await readFile(".env.staff.local", "utf8"));
  const keys = { jose: file.AHS_JOSE_CODE ?? "", anthony: file.AHS_ANTHONY_CODE ?? "" };
  if (
    !keys.jose ||
    !keys.anthony ||
    keys.jose === keys.anthony ||
    Object.values(keys).some((k) => k.length < 32)
  )
    throw new Error("Missing local access codes");
  return keys;
}
function matches(expected: string, given: string) {
  const a = Buffer.from(expected);
  const b = Buffer.from(given);
  return a.length === b.length && timingSafeEqual(a, b);
}
function signed(secret: string, who: Staff, expiry: number) {
  const data = `${who}.${expiry}`;
  return `${data}.${createHmac("sha256", secret).update(data).digest("base64url")}`;
}
export async function login(code: string) {
  const codes = await keys();
  for (const who of ["jose", "anthony"] as const) {
    if (matches(codes[who], code))
      return signed(codes[who], who, Date.now() + cookieOptions.maxAge * 1000);
  }
}
export async function session(request: NextRequest) {
  const token = request.cookies.get(cookieName)?.value;
  if (!token) return;
  const [who, expiry] = token.split(".");
  if ((who !== "jose" && who !== "anthony") || !(Number(expiry) > Date.now())) return;
  const codes = await keys();
  if (matches(signed(codes[who], who, Number(expiry)), token)) return who;
}
