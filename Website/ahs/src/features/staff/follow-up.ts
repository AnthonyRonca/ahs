import { z } from "zod";

export const people = { jose: "Jose", anthony: "Anthony" } as const;
export type Staff = keyof typeof people;
export const rooms = {
  kitchen: "Kitchen",
  bathroom: "Bathroom",
  interior: "Interior",
  outdoor: "Outdoor kitchen",
  other: "Other project",
} as const;

export const outcomes = {
  voicemail: "Left voicemail",
  message: "Sent a message",
  spoke: "Spoke with homeowner",
  visited: "Visited home",
  proposal: "Shared proposal",
  won: "Signed",
  lost: "Closed without signing",
  complete: "Work complete",
} as const;
export const reviews = {
  none: "No request yet",
  asked: "Jose already asked",
  reviewed: "Review received",
  optedOut: "Opted out",
} as const;

export const actionSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("priority"), high: z.boolean() }),
  z.object({ kind: z.literal("claim") }),
  z.object({
    kind: z.literal("visit"),
    when: z.iso.datetime({ local: true, precision: -1 }),
    agreed: z.boolean(),
  }),
  z.object({
    kind: z.literal("review"),
    value: z.enum(Object.keys(reviews) as (keyof typeof reviews)[]),
  }),
  z.object({
    kind: z.literal("outcome"),
    value: z.enum(Object.keys(outcomes) as (keyof typeof outcomes)[]),
    amount: z.number().finite().positive().max(1000000000).optional(),
  }),
  z.object({ kind: z.literal("note") }),
  z.object({ kind: z.literal("undo") }),
]);
export type Action = z.infer<typeof actionSchema>;

type Snapshot = {
  owner: Staff;
  priorityAt: string | null;
  firstContact: string | null;
  outcome: keyof typeof outcomes | null;
  visit: { when: string; agreed: boolean } | null;
  amount: number | null;
  review: keyof typeof reviews;
};
export type Alert = {
  recipient: Staff | "homeowner";
  channel: "push" | "email";
  title: string;
  at: string;
};
type Entry = {
  by: Staff;
  at: string;
  label: string;
  note: string;
  after: Snapshot;
  correctedAt?: string;
};
export type FollowUp = { history: Entry[]; alerts: Alert[] };

const startingState: Snapshot = {
  owner: "jose",
  priorityAt: null,
  firstContact: null,
  outcome: null,
  visit: null,
  amount: null,
  review: "none",
};

function notifyTeam(title: string, at: string, channel: Alert["channel"]): Alert[] {
  return (["jose", "anthony"] as const).map((recipient) => ({ recipient, channel, title, at }));
}

export function initialFollowUp(at = new Date().toISOString()): FollowUp {
  return { history: [], alerts: notifyTeam("New inquiry", at, "email") };
}

export function latest(log: FollowUp) {
  return log.history.findLast((item) => !item.correctedAt);
}
export function current(log: FollowUp): Snapshot {
  return latest(log)?.after ?? startingState;
}

export class InvalidChange extends Error {}

// Each accepted change captures the resulting state. Corrections retain the old entry for audit.
export function change(
  log: FollowUp,
  by: Staff,
  action: Action,
  note = "",
  at = new Date().toISOString(),
): FollowUp {
  const previous = latest(log);
  const after = { ...current(log) };
  const alerts = [...log.alerts];
  let label: string;
  switch (action.kind) {
    case "undo":
      if (!previous || previous.by !== by)
        throw new InvalidChange("Only the author of the latest update can undo it.");
      return {
        history: log.history.map((entry) =>
          entry === previous ? { ...entry, correctedAt: at } : entry,
        ),
        alerts,
      };
    case "claim":
      if (by !== "anthony") throw new InvalidChange("Only Anthony can take over.");
      if (after.owner === by) return log;
      after.owner = by;
      label = "Took over follow-up";
      break;
    case "priority":
      if (Boolean(after.priorityAt) === action.high) return log;
      after.priorityAt = action.high ? at : null;
      label = action.high ? "Qualified · high priority" : "Returned to standard priority";
      if (action.high) alerts.push(...notifyTeam("High priority", at, "push"));
      break;
    case "visit":
      if (action.agreed && by !== "jose")
        throw new InvalidChange("Only Jose can confirm a time agreed with the homeowner.");
      if (after.visit?.when === action.when && after.visit?.agreed === action.agreed) return log;
      after.visit = { when: action.when, agreed: action.agreed };
      if (action.agreed) after.firstContact ??= at;
      label = action.agreed ? "Visit scheduled" : "Proposed visit";
      break;
    case "review":
      if (after.review === action.value) return log;
      after.review = action.value;
      label = reviews[action.value];
      break;
    case "outcome": {
      if (action.value === "won" && !action.amount)
        throw new InvalidChange("Add the signed project amount.");
      if (action.value === "complete" && after.outcome !== "won" && after.outcome !== "complete")
        throw new InvalidChange("Record the signed amount first.");
      if (
        after.outcome === action.value &&
        (action.value !== "won" || after.amount === action.amount) &&
        previous?.note === note
      )
        return log;
      // A follow-up call remains in the history without moving a signed job back to the lead stage.
      const contact = ["spoke", "message", "voicemail"].includes(action.value);
      if (!contact || !after.outcome || ["spoke", "message", "voicemail"].includes(after.outcome))
        after.outcome = action.value;
      if (action.value !== "lost") after.firstContact ??= at;
      if (action.value === "won") after.amount = action.amount ?? null;
      if (action.value === "lost") after.amount = null;
      if (
        action.value === "complete" &&
        after.review === "none" &&
        !alerts.some((item) => item.recipient === "homeowner")
      ) {
        alerts.push({ at, recipient: "homeowner", channel: "email", title: "Review request" });
      }
      label = outcomes[action.value];
      break;
    }
    case "note":
      if (!note) throw new InvalidChange("Write a note before saving.");
      label = "Added note";
      break;
  }
  return { alerts, history: [...log.history, { at, by, label, note, after }] };
}

export function status(state: Snapshot) {
  if (state.outcome && ["won", "complete", "lost", "proposal", "visited"].includes(state.outcome))
    return outcomes[state.outcome];
  if (state.visit) return state.visit.agreed ? "Visit scheduled" : "Visit pending";
  return state.outcome ? outcomes[state.outcome] : "Awaiting reply";
}
