"use client";
import Link from "next/link";
import { type CSSProperties, useState } from "react";
import { stories } from "@/content/projects";
import { LocalMap } from "./local-map";

export function Comparison() {
  const [percent, setPercent] = useState(50);
  return (
    <div className="comparison" style={{ "--position": `${percent}%` } as CSSProperties}>
      <div
        className="scene cook"
        role="img"
        aria-label="After, a long island for cooking and gathering"
      />
      <div
        className="scene before"
        role="img"
        aria-label="Before, oak cabinets with a small tiled island"
      />
      <span className="eyebrow left-label" style={{ opacity: percent < 18 ? 0 : 1 }}>
        Before
      </span>
      <span className="eyebrow right-label" style={{ opacity: percent > 82 ? 0 : 1 }}>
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
        aria-label="Drag to reveal the kitchen before and after"
        type="range"
        min="0"
        max="100"
        value={percent}
        aria-valuetext={`${percent}% before, ${100 - percent}% after`}
        onChange={(e) => setPercent(e.target.valueAsNumber)}
      />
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
