"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { navigation, pages, serviceLinks, servicesOverview } from "@/content/navigation";
import { captureAttribution } from "@/features/inquiry/attribution";
import { GetStartedLink } from "@/features/inquiry/get-started-link";
import { Wordmark } from "./wordmark";

const previews = [...navigation, ...serviceLinks];
type Preview = (typeof previews)[number];

function pagePreview(pathname: string) {
  return navigation.find((item) => item.href === pathname) ?? navigation[0];
}

export function SiteShell({ children, footer }: { children: ReactNode; footer: ReactNode }) {
  const pathname = usePathname();
  const [menu, setMenu] = useState<"closed" | "main" | "services">("closed");
  const open = menu !== "closed";
  const expanded = menu === "services";
  const [preview, setPreview] = useState<Preview>(navigation[0]);
  const pageIndex = navigation.findIndex((page) => page.href === preview.href);
  const onServices = pathname === servicesOverview.href;
  const [over, setOver] = useState(true);
  const [compact, setCompact] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const serviceToggle = useRef<HTMLButtonElement>(null);
  const allServices = useRef<HTMLAnchorElement>(null);
  const main = useRef<HTMLElement>(null);
  useEffect(() => {
    captureAttribution();
    setPreview(pagePreview(pathname));
    setMenu("closed");
    const hero = main.current?.querySelector("[data-hero]");
    const sync = () => {
      // The mast shrinks before the hero leaves view. Keep playback independent.
      setCompact(window.scrollY >= 32);
      const height = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
      setOver((hero?.getBoundingClientRect().bottom ?? 0) > height + 2);
    };
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, [pathname]);
  useEffect(() => {
    if (!open) return;
    function keyboard(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (expanded) {
          setMenu("main");
          setPreview(servicesOverview);
          serviceToggle.current?.focus();
        } else {
          setMenu("closed");
          toggle.current?.focus({ preventScroll: true });
        }
        return;
      }
      if (event.key !== "Tab") return;
      const last = expanded ? allServices : serviceToggle;
      if (document.activeElement === toggle.current && event.shiftKey) {
        event.preventDefault();
        last.current?.focus();
      } else if (document.activeElement === last.current && !event.shiftKey) {
        event.preventDefault();
        toggle.current?.focus();
      }
    }
    window.addEventListener("keydown", keyboard);
    return () => window.removeEventListener("keydown", keyboard);
  }, [open, expanded]);
  function choose(href: string) {
    setMenu("closed");
    const destination = new URL(href, window.location.href);
    if (destination.pathname !== pathname) return;
    // The current room can be chosen again without a route change. Wait for main to lose inert.
    requestAnimationFrame(() => {
      const target = destination.hash
        ? document.getElementById(destination.hash.slice(1))
        : main.current;
      target?.focus({ preventScroll: true });
      target?.scrollIntoView();
    });
  }
  function previewProps(item: Preview) {
    return {
      className: preview === item ? "selected" : undefined,
      onFocus: () => setPreview(item),
      // Opening the submenu can move a different link beneath a stationary pointer.
      onPointerMove: () => setPreview(item),
    };
  }
  return (
    <div className={`marketing${open || !over ? " site-away" : ""}`}>
      <a className="skip" href="#main" hidden={open}>
        Skip to content
      </a>
      <header
        id="mast"
        data-compact={compact || undefined}
        className={`${over ? "over" : ""} ${open ? "menu-on" : ""}`}
      >
        <div className="mast-inner">
          <button
            type="button"
            ref={toggle}
            className="nav-switch"
            aria-expanded={open}
            aria-controls="explore"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => {
              setPreview(pagePreview(pathname));
              setMenu(open ? "closed" : "main");
            }}
          >
            <span className="hamburger" aria-hidden="true" />
            <span className="eyebrow">Close</span>
          </button>
          <Wordmark onClick={() => choose("/")} />
          <GetStartedLink className="btn light mast-action" onClick={() => setMenu("closed")} />
        </div>
        <nav id="explore" aria-label="Main navigation" hidden={!open}>
          <div className="menu-copy">
            <div className="menu-links">
              {pages.map((item) => (
                <Link
                  key={item.href}
                  aria-current={pathname === item.href ? "page" : undefined}
                  {...previewProps(item)}
                  onNavigate={() => choose(item.href)}
                  href={item.href}
                >
                  {item.label}
                </Link>
              ))}
              <button
                type="button"
                ref={serviceToggle}
                aria-controls="menu-services"
                aria-expanded={expanded}
                {...previewProps(servicesOverview)}
                onClick={() => {
                  setMenu(expanded ? "main" : "services");
                  setPreview(expanded ? servicesOverview : serviceLinks[0]);
                }}
              >
                {servicesOverview.label}
                <span className="menu-plus" aria-hidden="true" />
              </button>
              <div id="menu-services" className="menu-services" hidden={!expanded}>
                {serviceLinks.map((item) => (
                  <Link
                    key={item.href}
                    {...previewProps(item)}
                    href={item.href}
                    scroll={!onServices}
                    onNavigate={() => choose(item.href)}
                  >
                    {item.label}
                    {item.featured && <span className="menu-tag">Featured</span>}
                  </Link>
                ))}
                <Link
                  ref={allServices}
                  {...previewProps(servicesOverview)}
                  href={servicesOverview.href}
                  scroll={!onServices}
                  onNavigate={() => choose(servicesOverview.href)}
                >
                  All services
                </Link>
              </div>
            </div>
            <div className="eyebrow">Las Vegas &nbsp; · &nbsp; Est. 2010</div>
          </div>
          <div className="menu-frames" aria-hidden="true">
            {previews.map((item) => (
              <div
                key={item.scene}
                className={`scene ${item.scene} ${item === preview ? "selected" : ""}`}
              />
            ))}
            <div className="eyebrow">
              {pageIndex < 0 ? servicesOverview.label : `0${pageIndex + 1}`}　/　
              {preview.label}
            </div>
          </div>
        </nav>
      </header>
      <main tabIndex={-1} id="main" ref={main} inert={open}>
        {children}
      </main>
      <div inert={open}>{footer}</div>
    </div>
  );
}
