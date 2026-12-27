export type VideoGrant = { endpoint: string; bucket: string; key: string; signature: string };
type EditorGrant = Omit<VideoGrant, "signature"> & { accessToken: string };

// The page keeps a File only until navigation. Keep its resumable URL for the same lifetime.
const pending = new WeakMap<File, { key: string; location: URL }>();
const chunkBytes = 6 * 1024 * 1024;

function readOffset(response: Response) {
  const offset = response.headers.get("Upload-Offset");
  if (!response.ok || !offset || !/^\d+$/.test(offset)) throw new Error("Missing upload offset.");
  return Number(offset);
}

/** Inquiry uploads use a signed grant. Draft uploads run as the authenticated editor. */
export async function uploadVideo(
  file: File,
  grant: VideoGrant | EditorGrant,
  onProgress?: (fraction: number) => void,
) {
  const headers: Record<string, string> = { "Tus-Resumable": "1.0.0" };
  if ("signature" in grant) headers["x-signature"] = grant.signature;
  else headers.Authorization = `Bearer ${grant.accessToken}`;
  const previous = pending.get(file);
  const origin = new URL(grant.endpoint).origin;
  let location =
    previous?.key === grant.key && previous.location.origin === origin
      ? previous.location
      : undefined;
  let offset = 0;
  if (location) {
    const head = await fetch(location, {
      method: "HEAD",
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(30_000),
    });
    if (head.status === 404 || head.status === 410) location = undefined;
    else offset = readOffset(head);
  }
  if (!location) {
    const metadata = [
      `bucketName ${btoa(grant.bucket)}`,
      `objectName ${btoa(grant.key)}`,
      `contentType ${btoa(file.type)}`,
    ].join(",");
    const response = await fetch(grant.endpoint, {
      method: "POST",
      headers: { ...headers, "Upload-Length": String(file.size), "Upload-Metadata": metadata },
      signal: AbortSignal.timeout(30_000),
    });
    const next = response.headers.get("location");
    if (!response.ok || !next) throw new Error("Couldn’t prepare video upload.");
    location = new URL(next, grant.endpoint);
    if (location.origin !== origin) throw new Error("Unexpected storage location.");
    pending.set(file, { key: grant.key, location });
  }
  while (offset < file.size) {
    const body = file.slice(offset, offset + chunkBytes);
    const response = await fetch(location, {
      method: "PATCH",
      headers: {
        ...headers,
        "Upload-Offset": String(offset),
        "Content-Type": "application/offset+octet-stream",
      },
      body,
      signal: AbortSignal.timeout(120_000),
    });
    const next = readOffset(response);
    if (next !== offset + body.size) throw new Error("Video upload interrupted.");
    offset = next;
    onProgress?.(offset / file.size);
  }
  pending.delete(file);
}
