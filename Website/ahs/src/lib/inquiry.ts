import { z } from "zod";
import { contactPreference } from "../features/inquiry/contact";

export const roomNames = {
  kitchen: "Kitchen",
  bathroom: "Bathroom",
  interior: "Interior living space",
  outdoor: "Outdoor kitchen",
  other: "Something else",
} as const;
export type Room = keyof typeof roomNames;

export function isRoom(value: unknown): value is Room {
  return typeof value === "string" && Object.hasOwn(roomNames, value);
}

const optionalText = (limit: number) =>
  z
    .string()
    .trim()
    .max(limit)
    .optional()
    .transform((text) => text || undefined);

export const inquirySchema = contactPreference.extend({
  submissionId: z.uuidv4(),
  room: z.enum(["kitchen", "bathroom", "interior", "outdoor", "other"]),
  scope: z.string().trim().min(1).max(140),
  goals: z.array(z.string().trim().min(1).max(140)).max(6),
  timing: z.string().trim().min(1).max(140),
  budget: optionalText(140),
  notes: optionalText(2500),
  name: z.string().trim().min(1, "Enter your first name.").max(80),
  phone: z
    .string()
    .trim()
    .max(30)
    .refine(
      (value) => /^[+()0-9.\s-]+$/.test(value) && /^1?\d{10}$/.test(value.replace(/\D/g, "")),
      "Enter a ten-digit phone number with the area code.",
    ),
  email: optionalText(254).pipe(z.email("Check the email address or leave it blank.").optional()),
  designer: optionalText(120),
  source: optionalText(120),
  campaign: optionalText(180),
});

export type InquiryInput = z.infer<typeof inquirySchema>;

export const MAX_FILES = 6;
export const MAX_FILE_SIZE = 50 * 1024 * 1024;
export const FILE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
  "video/mp4",
  "video/quicktime",
  "video/webm",
];
