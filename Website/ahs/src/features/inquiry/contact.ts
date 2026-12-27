import { z } from "zod";

export const contactOptions = ["Call", "Text"] as const;

export const contactPreference = z.object({
  zip: z
    .string()
    .trim()
    .regex(/^[0-9]{5}$/, "Enter the five-digit ZIP code for the project."),
  method: z.enum(contactOptions),
});
