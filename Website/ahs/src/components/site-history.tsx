"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// Only go back to a page visited in this tab during the same app session.
let returnToSite = false;
export function canReturnToSite() {
  return returnToSite;
}
export function SiteHistory() {
  const path = usePathname();
  const last = useRef("");
  useEffect(() => {
    if (path === "/get-started")
      returnToSite = ["/", "/services", "/meet-jose", "/our-work", "/blog/grand-staircase"].includes(
        last.current,
      );
    last.current = path;
  }, [path]);
  return null;
}
