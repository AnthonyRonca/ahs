"use client";

import Link from "next/link";
import { type CSSProperties, useEffect, useState } from "react";
import { heroSlides } from "@/content/hero";

// Remember playback when returning from the gallery.
let motionPaused: boolean | undefined;

function PortfolioReel() {
  const [current, setCurrent] = useState(0);
  const [next, setNext] = useState(1);
  const [ready, setReady] = useState(false);

  function queueNext() {
    setNext((next + 1) % heroSlides.length);
    setReady(false);
  }

  // A cached image can finish loading before hydration attaches the handlers.
  function checkCached(image: HTMLImageElement | null) {
    if (!image?.complete) return;
    if (image.naturalWidth) setReady(true);
    else queueNext();
  }

  // Promote the same picture element once it has fully covered the previous one.
  function advance() {
    setCurrent(next);
    queueNext();
  }

  return (
    <div className="reel">
      {[current, next].map((index, layer) => {
        const slide = heroSlides[index];
        const queued = layer === 1;
        if (queued && index === current) return null;
        return (
          <picture
            key={slide.id}
            className={queued ? "queued" : "current"}
            aria-hidden={queued}
            data-ready={queued && ready}
            onAnimationEnd={queued ? advance : undefined}
            style={
              {
                "--desktop-position": slide.desktop,
                "--mobile-position": slide.mobile,
              } as CSSProperties
            }
          >
            <source media="(orientation: portrait)" srcSet={`/hero/${slide.id}-mobile.webp`} />
            <img
              ref={queued ? checkCached : undefined}
              src={`/hero/${slide.id}-desktop.webp`}
              alt={slide.alt}
              fetchPriority={queued ? "low" : "high"}
              onLoad={queued ? () => setReady(true) : undefined}
              onError={queued ? queueNext : undefined}
            />
          </picture>
        );
      })}
    </div>
  );
}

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
      aria-label="Home renovation portfolio"
      className={`${paused ? "is-paused" : ""} ${manual ? "explicit-play" : ""}`}
    >
      <h1 className="visually-hidden">Affordable Handy Service. Home improvement in Las Vegas.</h1>
      <PortfolioReel />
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
