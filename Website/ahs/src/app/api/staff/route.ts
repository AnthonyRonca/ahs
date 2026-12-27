import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  actionSchema,
  change,
  current,
  type FollowUp,
  InvalidChange,
  initialFollowUp,
  type Staff,
  status,
} from "@/features/staff/follow-up";
import type { Inbox, Project, Summary } from "@/features/staff/project";
import type { Tables } from "@/lib/database.types";
import { inquirySchema } from "@/lib/inquiry";
import { getDatabase } from "@/lib/server/database";
import { signedAttachments } from "@/lib/server/media";
import { readBody } from "@/lib/server/request";
import { cookieName, cookieOptions, headers, localRequest, login, session } from "./access";

const patch = z.object({
  id: z.uuid(),
  revision: z.string().min(1).max(64),
  action: actionSchema,
  note: z.string().trim().max(1000).optional(),
});
const query = z.object({
  project: z.uuid().optional(),
  page: z.coerce.number().int().min(1).max(100000).default(1),
});
type Row = Tables<"inquiries">;
function followUp(row: Row) {
  const log = row.follow_up as FollowUp;
  return Array.isArray(log?.history) && Array.isArray(log?.alerts)
    ? log
    : initialFollowUp(row.created_at);
}
function summary(row: Row): Summary {
  const state = current(followUp(row));
  const details = row.answers as Project["answers"];
  return {
    id: row.submission_id,
    created: row.created_at,
    room: row.room,
    zip: row.zip_code,
    name: details.name || "Sample project",
    owner: state.owner,
    priority: Boolean(state.priorityAt),
    stage: status(state),
  };
}
async function detail(row: Row): Promise<Project> {
  return {
    ...summary(row),
    revision: row.updated_at,
    source: row.source,
    scope: row.scope,
    answers: row.answers as Project["answers"],
    log: followUp(row),
    files: await signedAttachments(row),
  };
}
const fail = (message: string, code = 400) =>
  NextResponse.json({ error: message }, { status: code, headers });
const stale = () =>
  fail("Someone updated this project. Refresh to see the latest entry before trying again.", 409);
const unknown = () =>
  fail("This project is unavailable. Check the link or return to the inbox.", 404);
const ok = (body: object) => NextResponse.json(body, { headers });

async function inbox(req: NextRequest, user: Staff) {
  const parsed = query.safeParse(Object.fromEntries(req.nextUrl.searchParams));
  if (!parsed.success) return unknown();
  const { project: id, page } = parsed.data;
  const db = await getDatabase();
  const size = 50;
  const { data, error } = await db
    .from("inquiries")
    .select("*")
    .eq("is_test", true)
    .order("created_at", { ascending: false })
    .order("submission_id")
    .range((page - 1) * size, page * size);
  if (error) throw error;
  let project = null;
  if (id) {
    let row = data.find((p) => p.submission_id === id);
    if (!row) {
      const result = await db
        .from("inquiries")
        .select("*")
        .eq("submission_id", id)
        .eq("is_test", true)
        .maybeSingle();
      if (result.error) throw result.error;
      if (!result.data) return unknown();
      row = result.data;
    }
    project = await detail(row);
  }
  return ok({
    user,
    project,
    page,
    more: data.length > size,
    projects: data.slice(0, size).map(summary),
  } satisfies Inbox);
}
async function update(body: unknown, user: Staff) {
  const parsed = patch.safeParse(body);
  if (!parsed.success) return fail("Check your details and try again.");
  const { id, action, note, revision } = parsed.data;
  const db = await getDatabase();
  const { data: row, error } = await db
    .from("inquiries")
    .select("*")
    .eq("is_test", true)
    .eq("submission_id", id)
    .maybeSingle();
  if (error) throw error;
  if (!row) return unknown();
  if (revision !== row.updated_at) return stale();
  const log = followUp(row);
  const next = change(log, user, action, note);
  if (next === log) return ok({ project: await detail(row) });
  // A concurrent edit or upload must never be overwritten by an older screen.
  const saved = await db
    .from("inquiries")
    .update({ follow_up: next })
    .eq("submission_id", id)
    .eq("updated_at", revision)
    .select("*")
    .maybeSingle();
  if (saved.error) throw saved.error;
  if (!saved.data) return stale();
  return ok({ project: await detail(saved.data) });
}
async function phone(body: unknown, user: Staff) {
  const parsed = inquirySchema.safeParse(body);
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const input = parsed.data;
  const db = await getDatabase();
  const { data, error } = await db.rpc("submit_inquiry", {
    p_answers: { ...input, channel: "phone", createdBy: user },
    p_follow_up: initialFollowUp(),
  });
  if (error) throw error;
  if (!data)
    return fail(
      "An earlier version was saved. Return to the inbox to review the original call.",
      409,
    );
  return ok({ id: input.submissionId });
}
async function handler(req: NextRequest) {
  if (!localRequest(req)) return fail("Use the local staff site.", 403);
  try {
    if (req.method === "DELETE") {
      const response = ok({ ok: true });
      response.cookies.set(cookieName, "", { ...cookieOptions, maxAge: 0 });
      return response;
    }
    const body = req.method === "GET" ? null : await readBody(req);
    if (req.method !== "GET" && !body) return fail("Expected a small JSON request.");
    const signIn = z
      .object({ kind: z.literal("login"), code: z.string().trim().max(128) })
      .safeParse(body);
    if (req.method === "POST" && signIn.success) {
      const token = await login(signIn.data.code);
      if (!token) return fail("Check your staff access code.", 401);
      const response = ok({ ok: true });
      response.cookies.set(cookieName, token, cookieOptions);
      return response;
    }
    const user = await session(req);
    if (!user) return fail("Sign in to continue.", 401);
    if (req.method === "GET") return await inbox(req, user);
    if (req.method === "POST") return await phone(body, user);
    return await update(body, user);
  } catch (error) {
    if (error instanceof InvalidChange) return fail(error.message, 403);
    return fail(
      "Couldn’t open the local project records. Check your local setup, then refresh.",
      503,
    );
  }
}

export { handler as GET, handler as POST, handler as DELETE, handler as PATCH };
