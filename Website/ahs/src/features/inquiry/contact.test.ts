import { describe, expect, it } from "vitest";
import { contactPreference } from "./contact";

describe("Contact preference", () => {
  it("keeps the five-digit ZIP as written and uses the chosen method", () => {
    const value = contactPreference.parse({ zip: " 89144 ", method: "Text" });
    expect(value).toEqual({ zip: "89144", method: "Text" });
  });
  it.each(["", "8914", "891444", "89A44"])("rejects the malformed ZIP %j", (zip) => {
    expect(contactPreference.safeParse({ zip, method: "Call" }).success).toBe(false);
  });
  it("requires a supported contact choice", () => {
    expect(contactPreference.safeParse({ zip: "89144", method: "auto" }).success).toBe(false);
  });
});
