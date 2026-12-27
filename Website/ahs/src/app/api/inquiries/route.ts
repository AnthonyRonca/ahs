import { initialFollowUp } from "@/features/staff/follow-up";
import { inquirySchema } from "@/lib/inquiry";
import { getDatabase } from "@/lib/server/database";
import { readBody, respond } from "@/lib/server/request";

export async function POST(request: Request) {
  const result = inquirySchema.safeParse(await readBody(request));
  if (!result.success) return respond({ error: "Check your project and contact details." }, 400);

  try {
    const db = await getDatabase();
    const { data, error } = await db.rpc("submit_inquiry", {
      p_answers: result.data,
      p_follow_up: initialFollowUp(),
    });
    if (error) throw error;
    if (!data)
      return respond(
        { error: "A previous version of this request was already saved. Contact us to update it." },
        409,
      );
    return respond({ submissionId: result.data.submissionId, uploadToken: data });
  } catch {
    return respond({ error: "We couldn’t confirm your request. Please try again." }, 503);
  }
}
