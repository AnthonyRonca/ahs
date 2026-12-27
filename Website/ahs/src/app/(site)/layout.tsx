import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ContactLink } from "@/components/contact-link";
import { SiteShell } from "@/components/site-shell";
import { navigation, serviceLinks } from "@/content/navigation";
import { GetStartedLink } from "@/features/inquiry/get-started-link";
import "./services.css";
import "./portfolio.css";

function Footer() {
  const social = process.env.NEXT_PUBLIC_AHS_INSTAGRAM?.trim();
  const business = process.env.NEXT_PUBLIC_AHS_LICENSED_NAME?.trim();
  const license = process.env.NEXT_PUBLIC_AHS_LICENSE?.trim();
  return (
    <footer id="base">
      <div className="base-index">
        <Link className="base-signature" href="/">
          <Image
            src="/brand/06-Light.svg"
            width={394}
            height={308}
            alt="Affordable Handy Service home"
          />
        </Link>
        <div>
          <h3 className="eyebrow">Company</h3>
          {navigation.map(({ href, label }) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
          <GetStartedLink />
        </div>
        <div>
          <h3 className="eyebrow">Home improvement</h3>
          {serviceLinks.map(({ href, label }) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </div>
        <div>
          <h3 className="eyebrow">Las Vegas Valley</h3>
          <ContactLink className="call-link" kind="call">
            Call Now ↗
          </ContactLink>
          <ContactLink kind="area">Service area</ContactLink>
          <ContactLink kind="email">Email us</ContactLink>
          <div className="contact-details">
            <span>{process.env.NEXT_PUBLIC_AHS_PHONE?.trim() || "(702) 555-0142"}</span>
            <span>{process.env.NEXT_PUBLIC_AHS_EMAIL?.trim() || "hello@ahs.example"}</span>
          </div>
          {social?.startsWith("https://") && <a href={social}>Instagram</a>}
        </div>
      </div>
      <div className="base-bottom">
        <span>
          © {business || "Affordable Handy Service"}
          {license && business ? ` · NV license ${license}` : ""}
        </span>
        <ContactLink kind="privacy">Privacy</ContactLink>
        <ContactLink kind="accessibility">Accessibility</ContactLink>
        <a href="#main">Back to top ↑</a>
      </div>
      <p className="concept-note">
        Local preview · Sample contact details, stories, projects and photography. Use fictional
        details for inquiries.
      </p>
    </footer>
  );
}
export default function SiteLayout({ children }: { children: ReactNode }) {
  return <SiteShell footer={<Footer />}>{children}</SiteShell>;
}
