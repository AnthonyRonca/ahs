"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Accordion } from "radix-ui";
import { useEffect, useRef, useState } from "react";
import { services } from "@/content/projects";
import { GetStartedLink } from "@/features/inquiry/get-started-link";
import { HousePlan } from "./house-plan";

function Arrow() {
  return (
    <svg
      viewBox="0 0 34 34"
      width="34"
      height="34"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
    >
      <path d="M2 32 31 3M15 3h16v16" />
    </svg>
  );
}

function ServiceAccordion() {
  return (
    <Accordion.Root type="single" collapsible defaultValue="kitchen">
      {services.map(({ id, name }) => (
        <Accordion.Item key={id} value={id}>
          <Accordion.Header>
            <Accordion.Trigger data-svc={id}>
              {name}
              <span aria-hidden="true" />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className="svc-panel">
            <Link className="svc-open" href={`/services?room=${id}#svc-explorer`}>
              <div className={`scene ${id}`} aria-hidden="true" />
              Explore {name.toLowerCase()} <Arrow />
            </Link>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}

function Photos({ index }: { index: number }) {
  return (
    <div className="svc-photos">
      {services.map(({ id }, i) => (
        <div key={id} className={`scene ${id} ${i === index ? "svc-selected" : ""}`} />
      ))}
    </div>
  );
}

// Menu links and the floor plan both change the URL while the explorer stays mounted.
export function ServiceExplorer() {
  const room = useSearchParams().get("room") ?? services[0].id;
  return <ServiceIndex room={room} />;
}

export function ServiceIndex({ room }: { room?: string }) {
  const full = room !== undefined;
  const index = Math.max(
    0,
    services.findIndex((s) => s.id === room),
  );
  const [highlight, setHighlight] = useState<number | null>(null);
  const [touch, setTouch] = useState(false);
  useEffect(() => {
    if (full) return;
    const query = matchMedia("(hover: none), (max-width: 760px)");
    const sync = () => setTouch(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, [full]);
  const preview = highlight ?? index;
  const explorer = useRef<HTMLElement>(null);
  const chosen = services[index];
  const Heading = full ? "h1" : "h2";
  function select(i: number, scroll = false) {
    setHighlight(null);
    const url = new URL(window.location.href);
    url.searchParams.set("room", services[i].id);
    url.hash = "svc-explorer";
    window.history.replaceState(null, "", url);
    if (scroll) {
      explorer.current?.focus({ preventScroll: true });
      explorer.current?.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "instant" : "smooth",
      });
    }
  }
  return (
    <>
      <section
        id="services"
        tabIndex={full ? undefined : -1}
        className="svc-index"
        data-accordion={touch || undefined}
        data-hero={full ? "" : undefined}
        aria-labelledby="svc-index-heading"
      >
        <div className="svc-list">
          <Heading className="eyebrow" id="svc-index-heading">
            Our services <span>/</span> Las Vegas
          </Heading>
          {touch ? (
            <ServiceAccordion />
          ) : (
            services.map(({ id, name }, i) => {
              const props = {
                "data-svc": id,
                className: i === preview ? "svc-selected" : undefined,
                onFocus: () => setHighlight(i),
                onMouseEnter: () => setHighlight(i),
                onBlur: () => setHighlight(null),
                onMouseLeave: () => setHighlight(null),
                children: (
                  <>
                    {name}
                    <Arrow />
                  </>
                ),
              };
              return full ? (
                <button
                  type="button"
                  key={id}
                  {...props}
                  aria-controls="svc-explorer"
                  onClick={() => select(i, true)}
                />
              ) : (
                <Link key={id} href={`/services?room=${id}#svc-explorer`} {...props} />
              );
            })
          )}
        </div>
        {!touch && <Photos index={preview} />}
      </section>
      {full && (
        <section
          ref={explorer}
          className="svc-explorer"
          id="svc-explorer"
          tabIndex={-1}
          aria-labelledby="svc-heading"
        >
          <div className="svc-plan">
            <p className="eyebrow">Our services</p>
            <h2 id="svc-heading" className="headline">
              Explore the house
            </h2>
            <p className="svc-hint" id="svc-hint">
              Choose a number to see the room.
            </p>
            <fieldset className="svc-drawing" aria-labelledby="svc-hint">
              <HousePlan />
              {services.map(({ id, name, x, y }, i) => (
                <button
                  type="button"
                  key={id}
                  className={i === index ? "svc-selected" : undefined}
                  onClick={() => select(i)}
                  style={{ left: `${x}%`, top: `${y}%` }}
                  aria-label={`${i + 1}. ${name}`}
                  aria-pressed={index === i}
                  aria-controls="svc-detail"
                >
                  <span>{i + 1}</span>
                </button>
              ))}
            </fieldset>
          </div>
          <Photos index={index} />
          <div className="svc-info">
            <div id="svc-detail" aria-live="polite" aria-atomic="true">
              <h2>
                <span>0{index + 1}</span>
                <strong>{chosen.name}</strong>
              </h2>
              <p>{chosen.description}</p>
            </div>
            <div className="svc-actions">
              <GetStartedLink className="btn" room={chosen.id} />
              <Link className="text-link" href={`/our-work?room=${chosen.id}`}>
                See our work <Arrow />
              </Link>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
