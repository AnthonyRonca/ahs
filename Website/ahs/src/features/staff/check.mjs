import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";

const codes = parseEnv(readFileSync(".env.staff.local", "utf8"));
const origin = "http://127.0.0.1:4318";
const id = randomUUID();
const phoneId = randomUUID();
const fixture = {
  submissionId: id,
  name: "Staff flow fixture",
  phone: "7025550100",
  zip: "89144",
  scope: "Redo the entire space",
  timing: "This summer",
  room: "kitchen",
  goals: ["More storage"],
  method: "Call",
  designer: "Test Studio",
  campaign: "staff-test",
};
async function request(method, path, body, expected = 200, cookie = "") {
  const res = await fetch(origin + path, {
    method,
    headers: { Cookie: cookie, Origin: origin, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  assert.equal(res.status, expected, `${method} ${path} HTTP ${res.status}, expected ${expected}`);
  return res;
}
async function login(code) {
  const res = await request("POST", "/api/staff", { kind: "login", code });
  return res.headers.get("Set-Cookie").split(";")[0];
}
const view = `/api/staff?project=${id}`;
try {
  await request("GET", view, undefined, 401);
  await request("POST", "/api/inquiries", fixture);
  const jose = await login(codes.AHS_JOSE_CODE);
  const anthony = await login(codes.AHS_ANTHONY_CODE);
  const read = async (cookie) =>
    (await (await request("GET", view, undefined, 200, cookie)).json()).project;
  let project = await read(jose);
  assert.equal(project.revision, (await read(anthony)).revision);
  assert.equal(project.source, "designer");
  assert.equal(project.log.alerts.length, 2);
  assert.equal("upload_token" in project, false);
  async function update(cookie, action, expected = 200, revision = project.revision) {
    const res = await request("PATCH", "/api/staff", { id, revision, action }, expected, cookie);
    if (expected === 200) project = (await res.json()).project;
  }
  const phone = { ...fixture, submissionId: phoneId, name: "Phone fixture" };
  await request("POST", "/api/staff", phone, 200, anthony);
  await request("POST", "/api/staff", phone, 200, anthony);
  await request("POST", "/api/staff", { ...phone, name: "Conflicting fixture" }, 409, anthony);
  const callEntry = await (
    await request("GET", `/api/staff?project=${phoneId}`, undefined, 200, jose)
  ).json();
  assert.equal(callEntry.project.answers.channel, "phone");
  assert.equal(callEntry.project.source, "designer");
  const revision = project.revision;
  await update(jose, { kind: "priority", high: true });
  await update(jose, { kind: "priority", high: true }, 409, revision);
  assert.equal(project.log.alerts.length, 4);
  await update(anthony, { kind: "claim" });
  assert.equal(project.owner, "anthony");
  assert.equal(project.stage, "Awaiting reply");
  await update(anthony, { kind: "outcome", value: "voicemail" });
  assert.equal(project.stage, "Left voicemail");
  await update(anthony, { kind: "undo" });
  assert.equal(project.stage, "Awaiting reply");
  const visit = { kind: "visit", when: "2030-01-12T09:30", agreed: true };
  await update(anthony, { ...visit, agreed: false });
  assert.equal(project.stage, "Visit pending");
  await update(anthony, visit, 403);
  await update(jose, visit);
  assert.equal(project.stage, "Visit scheduled");
  await update(jose, { kind: "outcome", value: "won", amount: 27000 });
  await update(jose, { kind: "outcome", value: "complete" });
  await update(jose, { kind: "outcome", value: "complete" });
  project = await read(anthony);
  assert.equal(project.log.alerts.filter((a) => a.recipient === "homeowner").length, 1);
  assert.equal(project.log.history.at(-1).after.amount, 27000);
  console.log(
    "Staff sign-in, manual intake, stale updates, alerts, handoff, contact correction, visit approval, signed value and one simulated review checked.",
  );
} finally {
  execFileSync(
    "supabase",
    [
      "db",
      "query",
      `delete from public.inquiries where submission_id in ('${id}','${phoneId}') and is_test and answers->>'campaign'='staff-test'`,
      "--stack",
      "local",
      "--output-format",
      "json",
    ],
    { stdio: "pipe" },
  );
}
