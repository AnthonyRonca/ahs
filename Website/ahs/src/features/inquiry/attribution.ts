import { type InquiryInput, inquirySchema } from "../../lib/inquiry";

const referralKey = "ahs.introduction";
const referralSchema = inquirySchema.pick({ source: true, designer: true, campaign: true });
type Attribution = Pick<InquiryInput, "source" | "campaign" | "designer">;

export function readAttribution(params: URLSearchParams): Attribution {
  const designer = params.get("designer")?.trim().slice(0, 120) || undefined;
  const source = (params.get("source") || params.get("utm_source"))?.trim().slice(0, 120);
  const campaign = (params.get("utm_campaign") || params.get("campaign"))?.trim().slice(0, 180);
  return {
    source: designer ? "designer" : source || undefined,
    designer,
    campaign: campaign || undefined,
  };
}

// Preserve the first tagged introduction as a homeowner browses the site.
export function captureAttribution(): Attribution {
  const current = readAttribution(new URLSearchParams(window.location.search));
  try {
    const previous = referralSchema.safeParse(
      JSON.parse(sessionStorage.getItem(referralKey) || "null"),
    );
    if (previous.success) return previous.data;
    if (current.source || current.campaign)
      sessionStorage.setItem(referralKey, JSON.stringify(current));
  } catch {
    // Private browsing can deny tab storage. The active URL still works.
  }
  return current;
}
