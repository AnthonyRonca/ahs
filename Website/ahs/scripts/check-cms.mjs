import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

// No hosted credentials, no real editor accounts. Tests only touch randomized fixtures.
const env = JSON.parse(
  execFileSync(
    "supabase",
    ["stack", "status", "--stack", "local", "--env", "--output-format", "json"],
    { encoding: "utf8" },
  ),
);
for (const url of [env.DB_URL, env.API_URL]) {
  assert.equal(new URL(url).hostname, "127.0.0.1", "Expected the local Supabase stack");
}
function client(key = env.PUBLISHABLE_KEY) {
  return createClient(env.API_URL, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
async function success(request) {
  const { data, error } = await request;
  assert.ifError(error);
  return data;
}

const admin = client(env.SECRET_KEY);
const guest = client();
const bucket = "cms-drafts";
const users = [];
const paths = [];
const id = randomUUID();
const photo = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/w8AAwMCAO+iYusAAAAASUVORK5CYII=",
  "base64",
);

async function createUser() {
  const credentials = { email: `cms-${randomUUID()}@example.com`, password: randomUUID() };
  const { user } = await success(
    admin.auth.admin.createUser({ ...credentials, email_confirm: true }),
  );
  users.push(user.id);
  const db = client();
  await success(db.auth.signInWithPassword(credentials));
  return { db, uid: user.id };
}

function upload(db, path) {
  paths.push(path);
  return db.storage.from(bucket).upload(path, photo, { contentType: "image/png" });
}

try {
  const owner = await createUser();
  const peer = await createUser();
  const path = `${owner.uid}/${id}.png`;
  const asset = {
    id,
    object_path: path,
    original_name: "Kitchen.png",
    content_type: "image/png",
    size_bytes: photo.length,
    project: "Fixture kitchen",
    category: "before",
  };
  const read = (db) => db.from("cms_assets").select("*").eq("id", id);
  const insert = (fields) => owner.db.from("cms_assets").insert({ ...asset, ...fields });
  const update = (db, fields) => db.from("cms_assets").update(fields).eq("id", id).select();
  const download = (db) => db.storage.from(bucket).download(path);
  const members = admin.from("cms_editors");
  await success(members.insert({ user_id: owner.uid }));
  assert.ok((await insert({})).error, "Catalog entries require a completed upload");
  assert.ok((await upload(owner.db, `${peer.uid}/${id}.png`)).error, "Wrong owner prefix");
  assert.ok((await upload(owner.db, `${owner.uid}/nested/${id}.png`)).error, "Invalid path");
  await success(upload(owner.db, path));
  assert.ok((await insert({ size_bytes: photo.length + 1 })).error, "Wrong byte count");
  // Matching extension and declaration cannot override the MIME type Storage actually recorded.
  const wrongType = `${owner.uid}/${id}.jpg`;
  await success(upload(owner.db, wrongType));
  assert.ok((await insert({ object_path: wrongType, content_type: "image/jpeg" })).error);
  await success(insert({}));
  const [stored] = await success(read(owner.db));
  assert.equal(stored.owner_id, owner.uid);
  assert.equal(stored.object_path, path);
  assert.equal((await read(guest)).error?.code, "42501");
  assert.ok((await download(guest)).error, "Anonymous object access");
  assert.ok((await upload(guest, `${owner.uid}/${randomUUID()}.png`)).error, "Anonymous upload");

  async function checkDenied() {
    assert.deepEqual(await success(read(peer.db)), []);
    assert.deepEqual(await success(update(peer.db, { category: "finished" })), []);
    assert.ok((await download(peer.db)).error, "Non-editor object access");
    assert.ok((await peer.db.storage.from(bucket).createSignedUrl(path, 30)).error);
    assert.ok(
      (await upload(peer.db, `${peer.uid}/${randomUUID()}.png`)).error,
      "Non-editor upload",
    );
    assert.ok(
      (await peer.db.from("cms_editors").insert({ user_id: peer.uid })).error,
      "Self-invite",
    );
  }
  await checkDenied();
  await success(members.insert({ user_id: peer.uid }));
  assert.deepEqual(await success(peer.db.from("cms_editors").select()), [{ user_id: peer.uid }]);
  assert.deepEqual(await success(read(peer.db)), [stored]);
  await success(peer.db.storage.from(bucket).createSignedUrl(path, 30));
  const file = await success(download(peer.db));
  assert.deepEqual(Buffer.from(await file.arrayBuffer()), photo);
  await success(update(peer.db, { project: "Renamed project", category: "detail" }));
  const [updated] = await success(read(owner.db));
  assert.equal(updated.project, "Renamed project");
  assert.equal(updated.category, "detail");
  assert.equal((await update(peer.db, { object_path: "changed" })).error?.code, "42501");
  assert.ok((await update(peer.db, { category: "invalid" })).error);
  assert.equal((await peer.db.from("cms_assets").delete().eq("id", id)).error?.code, "42501");
  await success(members.delete().eq("user_id", peer.uid));
  await checkDenied(); // Same session after revocation.
} finally {
  if (paths.length) await success(admin.storage.from(bucket).remove(paths));
  await success(admin.from("cms_assets").delete().eq("id", id));
  for (const uid of users) await success(admin.auth.admin.deleteUser(uid));
}
console.log(
  "Verified CMS upload ownership, catalog integrity, editor sharing, denial and revocation.",
);
