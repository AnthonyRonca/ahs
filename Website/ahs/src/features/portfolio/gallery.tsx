"use client";
import Link from "next/link";
import { type KeyboardEvent, type TouchEvent, useRef, useState } from "react";
import { projects } from "@/content/projects";

function Arrow({ direction }: { direction: "next" | "prev" | "down" }) {
  return (
    <svg
      className={`pw-arrow pw-${direction}`}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
    >
      <path d="M2 12H21M13 4l8 8-8 8" />
    </svg>
  );
}
function Controls({ what, advance }: { what: string; advance: (offset: number) => void }) {
  return (
    <div className="pw-controls">
      <button type="button" aria-label={`Previous ${what}`} onClick={() => advance(-1)}>
        <Arrow direction="prev" />
      </button>
      <button type="button" aria-label={`Next ${what}`} onClick={() => advance(1)}>
        <Arrow direction="next" />
      </button>
    </div>
  );
}
function useNavigation(advance: (offset: number) => void) {
  const start = useRef<{ x: number; y: number } | null>(null);
  return {
    onKeyDown(event: KeyboardEvent) {
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        advance(event.key === "ArrowRight" ? 1 : -1);
      }
    },
    onTouchStart(event: TouchEvent) {
      const point = event.touches[0];
      start.current = event.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null;
    },
    onTouchEnd(event: TouchEvent) {
      if (!start.current) return;
      const point = event.changedTouches[0];
      const dx = point.clientX - start.current.x,
        dy = point.clientY - start.current.y;
      if (Math.abs(dx) > Math.max(48, 2 * Math.abs(dy))) advance(dx < 0 ? 1 : -1);
      start.current = null;
    },
  };
}

export function Gallery({ room }: { room: string }) {
  const [active, setActive] = useState(
    Math.max(
      0,
      projects.findIndex((p) => p.room === room),
    ),
  );
  const [preview, setPreview] = useState<number | null>(null);
  const [shot, setShot] = useState(0);
  const tour = useRef<HTMLElement>(null);
  const index = preview ?? active;
  const project = projects[active];
  const shots = project.shots;
  const [scene, title, description] = shots[shot];
  function select(i: number) {
    setActive(i);
    setPreview(null);
    setShot(0);
    const url = new URL(window.location.href);
    url.searchParams.set("room", projects[i].room);
    window.history.replaceState(null, "", url);
  }
  function advanceProject(offset: number) {
    select((active + offset + projects.length) % projects.length);
  }
  function advanceShot(offset: number) {
    setShot((shot + offset + shots.length) % shots.length);
  }
  const heroControls = useNavigation(advanceProject);
  const tourControls = useNavigation(advanceShot);
  function enter() {
    tour.current?.focus({ preventScroll: true });
    tour.current?.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "instant" : "smooth",
    });
  }
  return (
    <>
      <section
        className="pw-hero"
        data-hero
        aria-label="Project gallery"
        aria-roledescription="carousel"
        {...heroControls}
      >
        <div className="pw-stills" aria-hidden="true">
          {projects.map((item, i) => (
            <div className={`scene ${item.room} ${index === i ? "pw-on" : ""}`} key={item.room} />
          ))}
        </div>
        <div className="pw-lead">
          <h1 className="eyebrow">
            Our work <span>/</span> <span className="pw-area">{projects[index].name}</span>
          </h1>
          <h2 className="headline" aria-live="polite">
            {projects[index].title}
          </h2>
          <div className="pw-row">
            <button type="button" className="pw-enter text-link" onClick={enter}>
              Step inside <Arrow direction="down" />
            </button>
            <Controls what="project" advance={advanceProject} />
          </div>
        </div>
        <nav className="pw-projects" aria-label="Choose a room">
          {projects.map(({ room, name }, i) => (
            <button
              key={room}
              type="button"
              aria-pressed={i === active}
              // Enter can fire under a stationary cursor when arriving from Services.
              onPointerMove={(e) => {
                if (e.pointerType === "mouse" && preview !== i) setPreview(i);
              }}
              onPointerLeave={() => setPreview(null)}
              onClick={() => select(i)}
              className={i === index ? "pw-on" : undefined}
            >
              <span className="eyebrow">0{i + 1}</span>
              {name}
            </button>
          ))}
        </nav>
      </section>
      <section
        className="pw-tour"
        aria-label="Project details"
        aria-roledescription="carousel"
        tabIndex={-1}
        ref={tour}
        {...tourControls}
      >
        <div className="pw-monitor" role="img" aria-label={`${title} ${description}`}>
          <div key={scene} className={`scene pw-shot ${scene}`} />
        </div>
        <div className="pw-caption">
          <div className="pw-row">
            <span className="eyebrow">
              Project details <span>/</span>{" "}
              <span className="pw-count">
                0{shot + 1} of 0{shots.length}
              </span>
            </span>
            <Controls what="detail" advance={advanceShot} />
          </div>
          <div className="pw-copy" aria-live="polite" aria-atomic="true">
            <h3 className="headline">{title}</h3>
            <p>{description}</p>
          </div>
          <Link
            href={`/services?room=${project.room}#svc-explorer`}
            className="text-link pw-services"
          >
            Explore services <Arrow direction="next" />
          </Link>
        </div>
      </section>
    </>
  );
}
