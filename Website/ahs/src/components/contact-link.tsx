"use client";

import { usePathname } from "next/navigation";
import { type ReactNode, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { GetStartedLink } from "@/features/inquiry/get-started-link";

const phone = process.env.NEXT_PUBLIC_AHS_PHONE?.trim();
const email = process.env.NEXT_PUBLIC_AHS_EMAIL?.trim();
const links = {
  call: phone ? `tel:${phone.replace(/[^+0-9]/g, "")}` : undefined,
  email: email ? `mailto:${email}` : undefined,
};
const info = {
  call: [
    "Call Now",
    "The business phone number is awaiting verification. You can try the project questions here with sample details.",
  ],
  email: [
    "Email us",
    "The business inbox is awaiting verification. In the meantime, try the project questions with sample details.",
  ],
  area: [
    "Las Vegas Valley",
    "Enter the ZIP code for your project so we can check the location before arranging a visit.",
  ],
  privacy: [
    "Privacy",
    "This local site saves your draft in this browser tab. Submitted details and attachments stay in the development database and private storage on this computer. Use fictional information and sample photos only. No messages are sent.",
  ],
  accessibility: [
    "Accessibility",
    "Use Tab to move between controls, arrow keys to adjust the comparison and Escape to close a menu or dialog. You can pause the opening or turn on reduced motion in your device settings.",
  ],
};
export function ContactLink({
  kind,
  children,
  className,
}: {
  kind: keyof typeof info;
  children: ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const href = kind === "call" || kind === "email" ? links[kind] : null;
  if (href)
    return (
      <a className={className} href={href}>
        {children}
      </a>
    );
  const [title, copy] = info[kind];
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" className={className}>
          {children}
        </button>
      </DialogTrigger>
      <DialogContent className="ahs-info">
        <div className="info-panel">
          <p className="eyebrow">Local preview</p>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{copy}</DialogDescription>
          {pathname !== "/get-started" && ["area", "call", "email"].includes(kind) ? (
            <GetStartedLink className="btn" onClick={() => setOpen(false)}>
              Let’s Get Started ↗
            </GetStartedLink>
          ) : (
            <button type="button" className="btn" onClick={() => setOpen(false)}>
              Go back
            </button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
