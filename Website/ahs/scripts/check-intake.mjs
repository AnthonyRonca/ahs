// Run against the local app and local Supabase. Only the two randomized test records
// (one inquiry and its uploaded photo) are removed on exit.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

function cli(...args) {
  return execFileSync("supabase", [...args, "--stack", "local", "--output-format", "json"], {
    encoding: "utf8",
  });
}
const { API_URL, DB_URL, SECRET_KEY, PUBLISHABLE_KEY } = JSON.parse(
  cli("stack", "status", "--env"),
);
assert.equal(new URL(API_URL).hostname, "127.0.0.1");
assert.equal(new URL(DB_URL).hostname, "127.0.0.1");
const client = createClient(API_URL, SECRET_KEY);
const guest = createClient(API_URL, PUBLISHABLE_KEY);
const origin = "http://127.0.0.1:4318";
const submissionId = randomUUID();
const fileId = randomUUID();
const path = `${submissionId}/${fileId}`;
const bucket = "inquiry-media";

const answers = {
  submissionId,
  room: "kitchen",
  scope: "Redo the entire space",
  timing: "Just exploring for now",
  goals: ["More storage"],
  name: "Integration fixture",
  phone: "7025550100",
  zip: "89144",
  method: "Text",
  designer: "Fixture Studio",
  campaign: "intake-check",
};
const photo = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/w8AAwMCAO+iYusAAAAASUVORK5CYII=",
  "base64",
);

async function post(endpoint, body, expected = 200) {
  const response = await fetch(origin + endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: origin },
    body: JSON.stringify(body),
  });
  assert.equal(
    response.status,
    expected,
    `${endpoint} returned HTTP ${response.status}, expected ${expected}`,
  );
  return response.json();
}
let stored = false;
try {
  const { error: denial } = await guest.rpc("submit_inquiry", {
    p_answers: answers,
    p_follow_up: {},
  });
  assert.equal(denial?.code, "42501");
  await post("/api/inquiries", { ...answers, zip: "89" }, 400);
  const [receipt, duplicate] = await Promise.all([
    post("/api/inquiries", answers),
    post("/api/inquiries", answers),
  ]);
  assert.equal(receipt.submissionId, submissionId);
  assert.ok(receipt.uploadToken && receipt.uploadToken === duplicate.uploadToken);
  await post("/api/inquiries", { ...answers, designer: "Changed" }, 409);
  console.log(
    "Submitted one designer inquiry through two concurrent retries. A conflicting retry was rejected.",
  );

  const details = {
    ...receipt,
    fileId,
    name: "Kitchen.png",
    type: "image/png",
    size: photo.length,
  };
  await post("/api/uploads", { ...details, uploadToken: randomUUID() }, 403);
  await post("/api/uploads", { ...details, type: "text/html" }, 400);
  const target = await post("/api/uploads", details);
  assert.equal(new URL(target.signedUrl).origin, API_URL);
  await post("/api/uploads/complete", details, 409);
  const uploaded = await fetch(target.signedUrl, {
    method: "PUT",
    headers: { "Content-Type": details.type, Origin: origin },
    body: photo,
  });
  assert.ok(uploaded.ok, `Private upload failed with HTTP ${uploaded.status}`);
  stored = true;
  assert.ok((await post("/api/uploads/complete", details)).complete);
  assert.ok((await post("/api/uploads", details)).complete);
  const { data, error } = await client
    .from("inquiries")
    .select("source,budget_note,answers,attachments,follow_up")
    .eq("submission_id", submissionId)
    .single();
  assert.ifError(error);
  assert.equal(data.source, "designer");
  assert.equal(data.answers.designer, answers.designer);
  assert.equal(data.budget_note, null);
  assert.deepEqual(data.follow_up.alerts.map((alert) => alert.recipient).sort(), [
    "anthony",
    "jose",
  ]);
  assert.equal(data.attachments.length, 1);
  assert.equal(data.attachments[0].ready, true);
  const { data: files, error: signError } = await client.storage
    .from(bucket)
    .createSignedUrls([path], 60);
  assert.ifError(signError);
  const file = await fetch(files[0].signedUrl);
  assert.ok(file.ok);
  assert.deepEqual(Buffer.from(await file.arrayBuffer()), photo);
  const denied = await guest.storage.from(bucket).download(path);
  assert.ok(denied.error, "The private file should be unavailable to guests.");
  console.log(
    "Verified one pair of simulated alerts, optional budget, private photo bytes and guest denial.",
  );
} finally {
  if (stored) {
    const { error } = await client.storage.from(bucket).remove([path]);
    assert.ifError(error);
  }
  cli(
    "db",
    "query",
    `delete from public.inquiries where submission_id='${submissionId}' and is_test and answers->>'campaign'='intake-check'`,
  );
}
