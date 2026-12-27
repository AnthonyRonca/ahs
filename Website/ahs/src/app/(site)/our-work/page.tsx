import { Gallery } from "@/features/portfolio/gallery";
export const metadata = {
  title: "Our Work",
  description:
    "Tour the details of kitchen, bath, interior and outdoor projects around the Las Vegas Valley.",
};
export default async function OurWork({ searchParams }: PageProps<"/our-work">) {
  const { room, project } = await searchParams;
  const selected = typeof room === "string" ? room : "kitchen";
  const projectId = typeof project === "string" ? project : "";
  return <Gallery room={selected} projectId={projectId} key={`${selected}/${projectId}`} />;
}
