"use client";
import { useRouter } from "next/navigation";
import { type ReactNode, useCallback, useEffect } from "react";
import { canReturnToSite } from "@/components/site-history";
import { Wordmark } from "@/components/wordmark";
import { captureAttribution } from "@/features/inquiry/attribution";

export default function InquiryLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const close = useCallback(() => {
    if (canReturnToSite() && window.history.length > 1) router.back();
    else router.push("/");
  }, [router]);

  useEffect(() => {
    captureAttribution();
    function handleEscape(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (document.querySelector('[role="dialog"], main[aria-busy="true"]')) return;
      close();
    }
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [close]);
  return (
    <>
      <header id="mast" className="question-header">
        <div className="mast-inner">
          <button
            type="button"
            className="nav-switch"
            aria-label="Close questionnaire"
            onClick={close}
          >
            ← <span>Close</span>
          </button>
          <Wordmark />
        </div>
      </header>
      {children}
    </>
  );
}
