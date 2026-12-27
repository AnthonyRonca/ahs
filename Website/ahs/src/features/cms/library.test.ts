import { expect, it } from "vitest";
import { fileIssue } from "./library";

it("accepts phone media and rejects unsupported, empty and oversized drafts", () => {
  for (const type of ["image/heic", "image/heif", "image/jpeg", "video/mp4", "video/quicktime"]) {
    expect(fileIssue(new File(["test"], "phone", { type }))).toBeNull();
  }
  expect(fileIssue(new File(["test"], "private.svg", { type: "image/svg+xml" }))).toBeTruthy();
  expect(fileIssue(new File([], "empty", { type: "video/mp4" }))).toMatch(/empty/);
  const file = new File(["test"], "video.mov", { type: "video/quicktime" });
  Object.defineProperty(file, "size", { value: 50 * 1024 * 1024 + 1 });
  expect(fileIssue(file)).toMatch(/50 MB/);
});
