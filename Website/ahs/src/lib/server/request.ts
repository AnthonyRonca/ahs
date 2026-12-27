export function localRequest(request: Request) {
  if (process.env.VERCEL) return false;
  const host = request.headers.get("host");
  if (!host || !/^(127\.0\.0\.1|localhost|\[::1\]):\d+$/.test(host)) return false;
  const origin = request.headers.get("origin");
  return (
    (!origin || origin === `http://${host}`) &&
    request.headers.get("sec-fetch-site") !== "cross-site"
  );
}

/** The local website accepts small JSON requests only. Media is sent straight to Storage. */
export async function readBody(request: Request): Promise<unknown> {
  if (!localRequest(request)) return null;
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") return null;
  if (Number(request.headers.get("content-length")) > 48000) return null;
  return request.json().catch(() => null);
}

export function respond(body: Record<string, unknown>, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}
