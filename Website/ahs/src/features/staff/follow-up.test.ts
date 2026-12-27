import { describe, expect, it } from "vitest";
import { change, current, initialFollowUp } from "./follow-up";
import { afterBusinessHours, delivery, reminders } from "./reminders";

const friday = "2026-03-06T23:30:00.000Z"; // 3:30 PM PST, daylight saving starts Sunday
const normal = initialFollowUp(friday);
const urgent = change(normal, "jose", { kind: "priority", high: true }, "", friday);

describe("local staff workflow", () => {
  it("emails both on intake, promotes once and applies fallback to the affected recipient", () => {
    expect(normal.alerts.map((item) => item.channel)).toEqual(["email", "email"]);
    expect(change(urgent, "jose", { kind: "priority", high: true })).toEqual(urgent);
    expect(urgent.alerts.slice(2).map((a) => delivery(a, "jose"))).toEqual([
      "email fallback",
      "push",
    ]);
  });
  it("resumes after closing in the new daylight offset and escalates just once", () => {
    expect(afterBusinessHours(friday, 2)).toBe("2026-03-09T15:30:00.000Z");
    expect(reminders(urgent, friday).map((item) => item.recipient)).toEqual([
      "jose",
      "jose",
      "anthony",
      "jose",
    ]);
    expect(reminders(normal, friday).map((item) => item.channel)).toEqual(["email"]);
  });
  it("handoff does not count as a reply, voicemail does, and an accidental tap can be undone", () => {
    const claimed = change(urgent, "anthony", { kind: "claim" });
    expect(current(claimed).firstContact).toBeNull();
    expect(reminders(claimed, friday).every((item) => item.recipient === "anthony")).toBe(true);
    const called = change(claimed, "jose", { kind: "outcome", value: "voicemail" });
    expect(reminders(called, friday)).toEqual([]);
    expect(change(called, "jose", { kind: "outcome", value: "voicemail" })).toEqual(called);
    expect(current(change(called, "jose", { kind: "undo" }))).toEqual(current(claimed));
  });
  it("Jose must confirm the homeowner agreed and a new time goes back to pending", () => {
    const action = { kind: "visit", when: "2026-03-11T14:00", agreed: true } as const;
    const claimed = change(urgent, "anthony", { kind: "claim" });
    expect(() => change(claimed, "anthony", action)).toThrow(/Only Jose/);
    const approved = change(claimed, "jose", action);
    expect(current(approved).visit?.agreed).toBe(true);
    expect(
      current(change(approved, "anthony", { ...action, when: "2026-03-15T14:00", agreed: false }))
        .visit?.agreed,
    ).toBe(false);
  });
  it("keeps a single signed amount and one eligible review request", () => {
    const signed = change(normal, "jose", { kind: "outcome", value: "won", amount: 25000 });
    const completed = change(signed, "anthony", { kind: "outcome", value: "complete" });
    expect(current(completed).amount).toBe(25000);
    expect(
      change(completed, "jose", { kind: "outcome", value: "complete" }).alerts.filter(
        (item) => item.recipient === "homeowner",
      ),
    ).toHaveLength(1);
    for (const value of ["optedOut", "asked", "reviewed"] as const) {
      const skipped = change(change(signed, "jose", { kind: "review", value }), "anthony", {
        kind: "outcome",
        value: "complete",
      });
      expect(skipped.alerts.filter((item) => item.recipient === "homeowner")).toHaveLength(0);
    }
  });
});
