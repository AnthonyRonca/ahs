"use client";

import Image from "next/image";
import Link from "next/link";
import { type KeyboardEvent, type TouchEvent, useRef, useState } from "react";
import { projects, rooms } from "@/content/portfolio";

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
      if (event.target instanceof HTMLSelectElement) return;
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        advance(event.key === "ArrowRight" ? 1 : -1);
      }
    },
    onTouchStart(event: TouchEvent) {
      if (event.target instanceof HTMLSelectElement) return;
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

const roomGroups = Object.entries(rooms).map(([room, label]) => ({
  room,
  label,
  entries: projects.map((project, i) => ({ project, i })).filter((p) => p.project.room === room),
}));

function numberLabel(n: number) {
  return String(n).padStart(2, "0");
}

type GalleryProps = { home: true } | { home?: false; room: string; projectId: string };

export function Gallery(props: GalleryProps) {
  const { home } = props;
  const Label = home ? "p" : "h1";
  const [active, setActive] = useState(() => {
    if (props.home) return 0;
    const { room, projectId } = props;
    const requested = projects.findIndex((item) => item.id === projectId);
    if (requested >= 0) return requested;
    return Math.max(0, projects.findIndex((item) => item.room === room));
  });
  const [preview, setPreview] = useState<number | null>(null);
  const [shot, setShot] = useState(0);
  const tour = useRef<HTMLElement>(null);
  const index = preview ?? active;
  const featured = projects[index];
  const cover = featured.shots[featured.cover];
  const project = projects[active];
  const detail = project.shots[shot];

  function select(i: number) {
    setActive(i);
    setPreview(null);
    setShot(0);
    if (home) return;
    const url = new URL(window.location.href);
    url.searchParams.set("room", projects[i].room);
    url.searchParams.set("project", projects[i].id);
    window.history.replaceState(null, "", url);
  }
  function advanceProject(offset: number) {
    select((active + offset + projects.length) % projects.length);
  }
  function advanceShot(offset: number) {
    const size = project.shots.length;
    setShot((current) => (current + offset + size) % size);
  }
  const heroControls = useNavigation(advanceProject);
  const tourControls = useNavigation(advanceShot);
  function enter() {
    tour.current?.focus({ preventScroll: true });
    tour.current?.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "instant" : "smooth",
    });
  }

  const hero = (
    <section
      className="pw-hero"
      data-portrait={featured.portraitCover ? "" : undefined}
      id={home ? "our-work" : undefined}
      data-hero={home ? undefined : ""}
      aria-label="Project gallery"
      aria-roledescription="carousel"
      {...heroControls}
    >
      <div className="pw-stills">
        <Image
          key={cover.src}
          src={cover.src}
          alt=""
          fill
          unoptimized
          loading={home ? "lazy" : "eager"}
        />
      </div>
      <div className="pw-lead">
        <div className="pw-row">
          <Label className="pw-label eyebrow">
            Our work <span>/</span> <span className="pw-area">{rooms[featured.room]}</span>
          </Label>
          <label className="pw-picker eyebrow">
            {numberLabel(index + 1)} of {projects.length} <Arrow direction="down" />
            <select
              aria-label="Choose a project"
              value={active}
              onChange={(event) => select(Number(event.target.value))}
            >
              {roomGroups.map(({ room, label, entries }) => (
                <optgroup key={room} label={label}>
                  {entries.map(({ project, i }) => (
                    <option key={project.id} value={i}>
                      {project.title}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
        </div>
        <h2 className="headline" aria-live="polite">
          {featured.title}
        </h2>
        <div className="pw-row">
          {home ? (
            <Link
              className="pw-enter text-link"
              href={`/our-work?room=${project.room}&project=${project.id}#project-details`}
            >
              Step inside <Arrow direction="next" />
            </Link>
          ) : (
            <button type="button" className="pw-enter text-link" onClick={enter}>
              Step inside <Arrow direction="down" />
            </button>
          )}
          <Controls what="project" advance={advanceProject} />
        </div>
      </div>
      <nav className="pw-projects" aria-label="Choose a room">
        {roomGroups.map(({ room, label, entries }, i) => (
          <button
            key={room}
            type="button"
            aria-pressed={room === project.room}
            // Enter can fire under a stationary cursor when arriving from Services.
            onPointerMove={(e) => {
              if (e.pointerType === "mouse" && room !== project.room) setPreview(entries[0].i);
            }}
            onPointerLeave={() => setPreview(null)}
            onClick={() => select(entries[0].i)}
            className={room === featured.room ? "pw-on" : undefined}
          >
            <span className="eyebrow">{numberLabel(i + 1)}</span>
            {label}
          </button>
        ))}
      </nav>
    </section>
  );
  if (home) return hero;

  return (
    <>
      {hero}
      <section
        id="project-details"
        className="pw-tour"
        aria-label="Project details"
        aria-roledescription="carousel"
        tabIndex={-1}
        ref={tour}
        {...tourControls}
      >
        <div className="pw-monitor">
          <Image
            key={detail.src}
            className="pw-shot"
            src={detail.src}
            alt={detail.alt}
            fill
            unoptimized
            draggable={false}
          />
        </div>
        <div className="pw-caption">
          <p className="pw-intro">{project.intro}</p>
          <div className="pw-row">
            <span className="eyebrow">
              Photo <span>/</span>{" "}
              <span className="pw-count">
                {numberLabel(shot + 1)} of {numberLabel(project.shots.length)}
              </span>
            </span>
            <Controls what="detail" advance={advanceShot} />
          </div>
          <div className="pw-copy" aria-live="polite" aria-atomic="true">
            <h3 className="headline">{detail.title}</h3>
            <p>{detail.text}</p>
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
