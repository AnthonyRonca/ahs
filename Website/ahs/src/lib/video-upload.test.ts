import { expect, it, vi } from "vitest";
import { uploadVideo } from "./video-upload";

it("resumes a video at the server offset after a dropped transfer", async () => {
  const size = 6 * 1024 * 1024;
  const file = new File([new Uint8Array(size + 43)], "Island.mov", { type: "video/quicktime" });
  const grant = {
    endpoint: "http://127.0.0.1:54321/upload/sign",
    signature: "local-example",
    bucket: "inquiry-media",
    key: "request/file",
  };
  const send = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(new Response(null, { status: 201, headers: { location: "/session" } }))
    .mockResolvedValueOnce(
      new Response(null, { status: 204, headers: { "Upload-Offset": String(size) } }),
    )
    .mockRejectedValueOnce(new Error("Connection lost"))
    .mockResolvedValueOnce(new Response(null, { headers: { "Upload-Offset": String(size) } }))
    .mockResolvedValueOnce(
      new Response(null, { status: 204, headers: { "Upload-Offset": String(size + 43) } }),
    );
  vi.stubGlobal("fetch", send);
  try {
    await expect(uploadVideo(file, grant)).rejects.toThrow("Connection lost");
    await uploadVideo(file, { ...grant, signature: "renewed" });
    expect(send.mock.calls.map(([, options]) => options?.method)).toEqual([
      "POST",
      "PATCH",
      "PATCH",
      "HEAD",
      "PATCH",
    ]);
    const last = send.mock.calls.at(-1)?.[1];
    expect(last?.headers).toMatchObject({
      "Upload-Offset": String(size),
      "x-signature": "renewed",
    });
    expect(last?.body).toHaveProperty("size", 43);
  } finally {
    vi.unstubAllGlobals();
  }
});

it("authenticates draft uploads separately and reports progress after storage confirms each part", async () => {
  const part = 6 * 1024 * 1024;
  const file = new File([new Uint8Array(part + 2)], "example.mov", { type: "video/quicktime" });
  const send = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(new Response(null, { status: 201, headers: { Location: "/session" } }))
    .mockResolvedValueOnce(
      new Response(null, { status: 204, headers: { "Upload-Offset": String(part) } }),
    )
    .mockResolvedValueOnce(
      new Response(null, { status: 204, headers: { "Upload-Offset": String(file.size) } }),
    );
  const progress = vi.fn();
  vi.stubGlobal("fetch", send);
  try {
    await uploadVideo(
      file,
      {
        endpoint: "http://127.0.0.1:54321/upload/resumable",
        key: "test/id.mov",
        bucket: "cms-drafts",
        accessToken: "test-only",
      },
      progress,
    );
    expect(progress.mock.calls).toEqual([[part / file.size], [1]]);
    for (const [, init] of send.mock.calls) {
      const headers = new Headers(init?.headers);
      expect(headers.get("authorization")).toBe("Bearer test-only");
      expect(headers.has("x-signature")).toBe(false);
    }
  } finally {
    vi.unstubAllGlobals();
  }
});
