import { afterEach, describe, expect, it, vi } from "vitest";
import { inquirySchema, MAX_FILES } from "../../lib/inquiry";
import { captureAttribution } from "./attribution";
import { newDraft, restoreDraft, saveDraft } from "./draft";
import { attachmentIssue } from "./upload";

const kitchen = {
  submissionId: "c17b7753-c3da-4e88-a9b9-57da6f83229e",
  name: "Casey",
  phone: "(702) 555-0111",
  zip: "89144",
  method: "Text",
  room: "kitchen",
  scope: "Redo the entire space",
  goals: ["We need more storage"],
  timing: "As soon as possible",
};

describe("Project request", () => {
  it("keeps omitted costs and optional fields empty and strips non-submission fields", () => {
    const request = inquirySchema.parse({
      ...kitchen,
      budget: " ",
      notes: "",
      email: "",
      step: 6,
      priority: "high",
    });
    expect(request).toEqual(kitchen);
  });
  it.each([
    { submissionId: "bad-id" },
    { name: "   " },
    { room: "invalid" },
    { email: "broken" },
    { phone: "5551212" },
  ])("rejects invalid project and contact data %j", (patch) => {
    expect(inquirySchema.safeParse({ ...kitchen, ...patch }).success).toBe(false);
  });
  it("accepts a phone photo but rejects unsupported formats and overflow", () => {
    const photo = new File(["test"], "kitchen.heic", { type: "image/heic" });
    expect(attachmentIssue(photo, MAX_FILES - 1)).toBeUndefined();
    expect(attachmentIssue(photo, MAX_FILES)).toContain("up to");
    expect(
      attachmentIssue(new File(["test"], "plan.svg", { type: "image/svg+xml" }), 0),
    ).toBeTruthy();
  });
});

function fakeTab(search: string) {
  const values = new Map<string, string>();
  vi.stubGlobal("window", { location: { search } });
  vi.stubGlobal("sessionStorage", {
    getItem: (name: string) => values.get(name) ?? null,
    setItem: (name: string, value: string) => values.set(name, value),
    removeItem: (name: string) => values.delete(name),
  });
}

describe("Resuming in the same tab", () => {
  afterEach(() => vi.unstubAllGlobals());
  it("preserves the referring designer and campaign through subsequent navigation", () => {
    fakeTab("?designer=Example+Studio&utm_campaign=kitchens");
    captureAttribution();
    window.location.search = "?utm_source=paid";
    expect(newDraft()).toMatchObject({
      designer: "Example Studio",
      source: "designer",
      campaign: "kitchens",
    });
  });
  it("keeps the submission id and partial contact draft, prompting for new file selection", () => {
    fakeTab("");
    const draft = {
      ...newDraft("kitchen"),
      scope: kitchen.scope,
      timing: kitchen.timing,
      phone: "702",
      step: 6,
      fileNames: ["pantry.jpg"],
    };
    saveDraft(draft);
    expect(restoreDraft("kitchen")).toMatchObject({ ...draft, step: 5 });
    saveDraft();
    expect(restoreDraft("kitchen").submissionId).not.toBe(draft.submissionId);
  });
});
