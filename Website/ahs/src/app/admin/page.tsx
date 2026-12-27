import type { Metadata } from "next";
import { connection } from "next/server";
import { Editor } from "@/features/cms/editor";
import { getLocalSettings } from "@/lib/server/database";

export const metadata: Metadata = {
  title: "Private media library",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

async function settings() {
  // Development always uses this Mac. Never serialize any secret from the stack.
  if (process.env.NODE_ENV === "development" && !process.env.VERCEL) {
    const local = await getLocalSettings().catch(() => null);
    if (local?.PUBLISHABLE_KEY.startsWith("sb_publishable_"))
      return { url: local.API_URL, publishableKey: local.PUBLISHABLE_KEY };
    return null;
  }
  const url = process.env.AHS_CMS_SUPABASE_URL?.trim().replace(/\/$/, "");
  const publishableKey = process.env.AHS_CMS_PUBLISHABLE_KEY?.trim();
  if (
    url &&
    /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url) &&
    publishableKey?.startsWith("sb_publishable_")
  ) {
    return { url, publishableKey };
  }
  return null;
}

export default async function MediaLibrary() {
  await connection();
  const config = await settings();
  if (!config)
    return (
      <main className="mx-auto max-w-lg px-6 py-24 text-ivory">
        <h1 className="mb-4 text-3xl font-bold">Private media library</h1>
        <p>Storage is offline. Uploads will be available once the library is connected.</p>
      </main>
    );
  return <Editor {...config} />;
}
