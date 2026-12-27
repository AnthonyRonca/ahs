import { createClient } from "@supabase/supabase-js";
import type { Database, Tables } from "../../lib/database.types";
import { uploadVideo } from "../../lib/video-upload";

export const categories = {
  before: "Before",
  progress: "In progress",
  detail: "Craftsmanship",
  finished: "Finished",
  other: "Other",
} as const;
export type Category = keyof typeof categories;
type Row = Tables<"cms_assets">;
export type Asset = Row & { category: Category; preview_url: string };

const extensions = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/heic", "heic"],
  ["image/heif", "heif"],
  ["video/mp4", "mp4"],
  ["video/quicktime", "mov"],
  ["video/webm", "webm"],
]);
const bucket = "cms-drafts";
const previewSeconds = 600;

export function fileIssue(file: File) {
  if (!file.size) return "This file is empty.";
  if (!file.name.trim() || file.name.length > 255) return "Use a shorter, nonempty filename.";
  if (file.size > 50 * 1024 * 1024) return "Choose a photo or clip up to 50 MB.";
  if (!extensions.has(file.type)) return "Use JPEG, PNG, WebP, HEIC, HEIF, MOV, MP4 or WebM.";
  return null;
}

function labels(project: string, category: Category) {
  const name = project.trim();
  if (!name || name.length > 100) throw new Error("Use a project name up to 100 characters.");
  if (!Object.hasOwn(categories, category)) throw new Error("Choose a category.");
  return { project: name, category };
}

function asset(row: Row, preview_url: string): Asset {
  return {
    ...row,
    category: Object.hasOwn(categories, row.category) ? (row.category as Category) : "other",
    preview_url,
  };
}

export function createLibrary(url: string, publishableKey: string) {
  const db = createClient<Database>(url, publishableKey, { auth: { detectSessionInUrl: false } });
  const storage = db.storage.from(bucket);
  const storageOrigin = url.replace(/\.supabase\.co$/, ".storage.supabase.co");
  const endpoint = `${storageOrigin}/storage/v1/upload/resumable`;
  // An interrupted retry must target the same object even if only the catalog write failed.
  const attempts = new WeakMap<File, { user: string; id: string; stored: boolean }>();

  async function signOut() {
    const { error } = await db.auth.signOut({ scope: "local" });
    if (error) throw new Error("Couldn’t sign out. Check your connection and try again.");
  }

  async function currentEmail() {
    const {
      data: { session },
    } = await db.auth.getSession();
    if (!session) return null;
    const { data, error } = await db
      .from("cms_editors")
      .select("user_id")
      .eq("user_id", session.user.id)
      .maybeSingle();
    if (error) throw new Error("Couldn’t check your access. Check your connection and try again.");
    if (!data) {
      await signOut();
      throw new Error("This account doesn’t have access to the media library.");
    }
    return session.user.email ?? null;
  }

  async function signIn(email: string, password: string) {
    const { error } = await db.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw new Error("Couldn’t sign in. Check your email and password.");
    const address = await currentEmail();
    if (!address) throw new Error("Sign in with an invited email address.");
    return address;
  }

  async function preview(path: string) {
    const { data, error } = await storage.createSignedUrl(path, previewSeconds);
    if (error) throw new Error("Couldn’t load this file. Try opening it again.");
    return data.signedUrl;
  }

  async function list() {
    const rows: Asset[] = [];
    const count = 100;
    for (let offset = 0; ; offset += count) {
      const { data, error } = await db
        .from("cms_assets")
        .select("*")
        .order("created_at", { ascending: false })
        .order("id")
        .range(offset, offset + count - 1);
      if (error) throw new Error("Couldn’t load the library. Check your connection and try again.");
      if (!data.length) break;
      const { data: links } = await storage.createSignedUrls(
        data.map((row) => row.object_path),
        previewSeconds,
      );
      rows.push(...data.map((row, i) => asset(row, links?.[i]?.signedUrl ?? "")));
      if (data.length < count) break;
    }
    return rows;
  }

  async function upload(
    file: File,
    project: string,
    category: Category,
    onProgress: (fraction: number) => void,
  ) {
    const issue = fileIssue(file);
    if (issue) throw new Error(issue);
    const details = labels(project, category);
    const {
      data: { session },
    } = await db.auth.getSession();
    if (!session) throw new Error("Sign in again to upload.");
    const user = session.user.id;
    let attempt = attempts.get(file);
    if (!attempt || attempt.user !== user) {
      attempt = { user, id: crypto.randomUUID(), stored: false };
      attempts.set(file, attempt);
    }
    const { id } = attempt;
    const path = `${user}/${id}.${extensions.get(file.type)}`;
    if (!attempt.stored) {
      try {
        if (file.size > 6 * 1024 * 1024 || file.type.startsWith("video/")) {
          await uploadVideo(
            file,
            { endpoint, bucket, key: path, accessToken: session.access_token },
            onProgress,
          );
        } else {
          const { error } = await storage.upload(path, file, { contentType: file.type });
          if (error) throw error;
        }
      } catch {
        // A dropped final response can hide a completed transfer. The insert policy
        // independently verifies ownership, type and size against the stored object.
        const { data } = await storage.exists(path);
        if (!data) throw new Error("Upload interrupted. Keep this tab open and retry.");
      }
      attempt.stored = true;
    }
    const saved = await db
      .from("cms_assets")
      .insert({
        id,
        object_path: path,
        original_name: file.name,
        content_type: file.type,
        size_bytes: file.size,
        ...details,
      })
      .select()
      .single();
    // A retried insert can race an earlier successful commit whose response was lost.
    const { data } =
      saved.error?.code === "23505"
        ? await db.from("cms_assets").select().eq("id", id).single()
        : saved;
    if (!data) throw new Error("File transferred. Retry to finish saving it in the library.");
    attempts.delete(file);
    onProgress(1);
    return asset(data, await preview(path).catch(() => ""));
  }

  async function update(id: string, project: string, category: Category) {
    const { error } = await db
      .from("cms_assets")
      .update(labels(project, category))
      .eq("id", id)
      .select("id")
      .single();
    if (error) throw new Error("Couldn’t save the changes. Check your access and try again.");
  }
  return { currentEmail, signIn, signOut, preview, list, upload, update };
}
