import type { Metadata } from "next";
import { StaffDesk } from "@/features/staff/desk";

export const metadata: Metadata = {
  title: "Project inbox | Affordable Handy Service",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function StaffPage({
  searchParams,
}: {
  searchParams: Promise<{ project?: string; page?: string }>;
}) {
  const { project, page } = await searchParams;
  const query = new URLSearchParams();
  if (project) query.set("project", project);
  if (page) query.set("page", page);
  return <StaffDesk key={query.toString()} query={query.toString()} />;
}
