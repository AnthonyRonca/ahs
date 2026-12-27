"use client";
import Link from "next/link";
import { type CSSProperties, useEffect, useState } from "react";
import { stories } from "@/content/projects";
import { LocalMap } from "./local-map";

const mobile = "(max-width: 700px)";
const layers = [
  ["after", "After. Wood stairs, an open upper railing and the furnished living area."],
  ["before", "Before. Carpeted stairs, a projecting balcony and the tiled living area."],
] as const;

export function Comparison() {
  const [isMobile, setIsMobile] = useState(false);
  const [selection, setSelection] = useState<number | null>(null);
  const percent = selection ?? (isMobile ? 32 : 34);
  const labelMargin = isMobile ? 30 : 18;

  useEffect(() => {
    const query = matchMedia(mobile);
    const update = () => setIsMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return (
    <div className="comparison" style={{ "--position": `${percent}%` } as CSSProperties}>
      <svg width="0" height="0" aria-hidden="true" className="absolute">
        <defs>
          <filter id="foyer-daylight" colorInterpolationFilters="sRGB">
            <feComponentTransfer>
              <feFuncR type="gamma" exponent="0.76" />
              <feFuncG type="gamma" exponent="0.76" />
              <feFuncB type="gamma" exponent="0.76" />
            </feComponentTransfer>
          </filter>
        </defs>
      </svg>
      {layers.map(([phase, alt]) => (
        <picture key={phase} className={phase}>
          <source media={mobile} srcSet={`/grand-staircase/staircase-${phase}-mobile.webp`} />
          <img
            src={`/grand-staircase/staircase-${phase}-desktop.webp`}
            width={960}
            height={540}
            loading="lazy"
            alt={alt}
            draggable={false}
          />
        </picture>
      ))}
      <span className="eyebrow left-label" style={{ opacity: percent < labelMargin ? 0 : 1 }}>
        Before
      </span>
      <span className="eyebrow right-label" style={{ opacity: percent > 100 - labelMargin ? 0 : 1 }}>
        After
      </span>
      <div className="divider">
        <span>
          <svg viewBox="0 0 32 32" aria-hidden="true">
            <path d="M11 10 5 16l6 6M21 10l6 6-6 6" />
          </svg>
        </span>
      </div>
      <input
        aria-label="Compare the staircase and living area before and after"
        aria-describedby="staircase-instructions"
        type="range"
        min="0"
        max="100"
        value={percent}
        aria-valuetext={`${percent}% before, ${100 - percent}% after`}
        onChange={(e) => setSelection(e.target.valueAsNumber)}
      />
      <span className="visually-hidden" id="staircase-instructions">
        Drag left for the finished room or right for the original. The original view joins two
        photos at the right handrail.
      </span>
    </div>
  );
}

export function Neighbors() {
  const [active, setActive] = useState(0);
  const story = stories[active];
  return (
    <section id="neighbors">
      <h2 className="visually-hidden">Customer stories</h2>
      <div className="neighbor-layout">
        <div className="story">
          <div aria-live="polite" aria-atomic="true">
            <p className="eyebrow">
              0{active + 1}　/　{story.place}　·　Sample story
            </p>
            <blockquote>“{story.quote}”</blockquote>
          </div>
          <div className="story-actions">
            <Link href={`/our-work?room=${story.project}`} className="text-link">
              {story.label}
              <span aria-hidden="true">↗</span>
            </Link>
            <button
              type="button"
              aria-label="Previous story"
              onClick={() => setActive((active + stories.length - 1) % stories.length)}
            >
              ←
            </button>
            <button
              type="button"
              aria-label="Next story"
              onClick={() => setActive((active + 1) % stories.length)}
            >
              →
            </button>
          </div>
        </div>
        <fieldset
          className="neighborhood"
          aria-label="Choose a sample story in the Las Vegas Valley"
        >
          <LocalMap />
          {stories.map(({ place }, i) => (
            <button
              type="button"
              data-neighbor={i}
              key={place}
              aria-label={`${place} story`}
              aria-pressed={i === active}
              onClick={() => setActive(i)}
            >
              0{i + 1}
            </button>
          ))}
        </fieldset>
      </div>
    </section>
  );
}
