import type { Metadata } from "next";
import { Inquiry } from "@/features/inquiry/inquiry";
import { isRoom } from "@/lib/inquiry";

export const metadata: Metadata = {
  title: "Let’s Get Started",
  description:
    "Share your project with Affordable Handy Service. Tell us what isn’t working and where you’d like to make a change.",
};

export default async function GetStartedPage({
  searchParams,
}: {
  searchParams: Promise<{ room?: string | string[] }>;
}) {
  const { room } = await searchParams;
  const preset = isRoom(room) ? room : undefined;
  return <Inquiry key={preset ?? "new"} preset={preset} />;
}
