import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { SiteHistory } from "@/components/site-history";
import "./globals.css";
import "./marketing.css";

export const metadata: Metadata = {
  title: {
    default: "Affordable Handy Service | Las Vegas Home Improvement",
    template: "%s | Affordable Handy Service",
  },
  description:
    "Explore Las Vegas kitchens, bathrooms and interiors with Affordable Handy Service. See how we plan a remodel around what works for your family.",
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#1c1c1c" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SiteHistory />
        {children}
      </body>
    </html>
  );
}
