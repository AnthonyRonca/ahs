import { connection } from "next/server";
import { ServiceExplorer } from "@/features/portfolio/services";

export const metadata = {
  title: "Services",
  description:
    "Explore kitchen and bathroom renovations, interior remodeling and outdoor kitchens in Las Vegas.",
};
export default async function Services() {
  await connection();
  return <ServiceExplorer />;
}
