import { z } from "zod";
import { inquirySchema, type Room } from "../../lib/inquiry";
import { captureAttribution } from "./attribution";
import { questions } from "./questions";

const key = "ahs.inquiry.v1";

// Retain incomplete answers for this tab, including partially entered contact fields.
// The form only keeps file names on refresh so that private media stays in memory.
const schema = inquirySchema.partial().extend({
  submissionId: inquirySchema.shape.submissionId,
  method: inquirySchema.shape.method,
  goals: inquirySchema.shape.goals,
  phone: z.string().optional(),
  zip: z.string().optional(),
  name: z.string().optional(),
  email: z.string().optional(),
  step: z
    .number()
    .int()
    .min(0)
    .max(questions.length - 1),
  fileNames: z.array(z.string()),
});
export type Draft = z.infer<typeof schema>;

export function blankDraft(room?: Room): Draft {
  return { step: room ? 1 : 0, room, submissionId: "", method: "Call", goals: [], fileNames: [] };
}

export function newDraft(room?: Room): Draft {
  return { ...blankDraft(room), ...captureAttribution(), submissionId: crypto.randomUUID() };
}

export function restoreDraft(room?: Room): Draft {
  try {
    const result = schema.safeParse(JSON.parse(sessionStorage.getItem(key) || "null"));
    if (result.success) {
      // A previously untagged draft may now have a referring designer.
      const draft = { ...captureAttribution(), ...result.data };
      if (room && room !== draft.room) return { ...draft, room, step: 1 };
      if (draft.step === 6 && draft.fileNames.length) draft.step = 5;
      return draft;
    }
  } catch {
    // Keep the form usable with tab storage disabled.
  }
  return newDraft(room);
}

export function saveDraft(draft?: Draft) {
  try {
    if (draft) sessionStorage.setItem(key, JSON.stringify(draft));
    else sessionStorage.removeItem(key);
  } catch {
    // Keep the form usable with tab storage disabled.
  }
}
