"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

// Remember playback when returning from the gallery.
let motionPaused: boolean | undefined;

export function Hero() {
  const [paused, setPaused] = useState(false);
  const [manual, setManual] = useState(false);
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    function sync() {
      motionPaused = undefined;
      setManual(false);
      setPaused(preference.matches);
    }
    const paused = motionPaused ?? preference.matches;
    setPaused(paused);
    setManual(motionPaused !== undefined);
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);
  function changePlayback(nextPaused: boolean) {
    motionPaused = nextPaused;
    setManual(true);
    setPaused(nextPaused);
  }
  return (
    <section
      id="opening"
      data-hero
      aria-label="Kitchen renovation film preview"
      className={`${paused ? "is-paused" : ""} ${manual ? "explicit-play" : ""}`}
    >
      <h1 className="visually-hidden">Affordable Handy Service. Home improvement in Las Vegas.</h1>
      <div className="reel" aria-hidden="true">
        <div className="scene cook" />
        <div className="scene hardware" />
        <div className="scene family" />
      </div>
      <div className="film-controls">
        <Link className="btn light hero-inquiry" href="/get-started">
          Get Started
        </Link>
        <button
          type="button"
          aria-controls="services"
          aria-label="Scroll to our services"
          onClick={() => {
            const services = document.getElementById("services");
            services?.focus({ preventScroll: true });
            services?.scrollIntoView({
              behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                ? "instant"
                : "smooth",
            });
          }}
        >
          <svg viewBox="0 0 32 32" aria-hidden="true">
            <path d="M16 3v25m-10-10 10 10 10-10" />
          </svg>
        </button>
        <button
          type="button"
          id="reel-toggle"
          aria-label={paused ? "Play motion" : "Pause motion"}
          onClick={() => changePlayback(!paused)}
        >
          <svg viewBox="0 0 32 32" aria-hidden="true">
            <path className="bars" d="M13 10v12m6-12v12" />
            <path className="triangle" d="M13 10v12l9-6z" />
          </svg>
        </button>
      </div>
    </section>
  );
}
