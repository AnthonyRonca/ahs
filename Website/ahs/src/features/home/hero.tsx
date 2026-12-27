"use client";

import Link from "next/link";
import { type CSSProperties, useEffect, useState } from "react";
import { heroSlides } from "@/content/hero";
import { GetStartedLink } from "@/features/inquiry/get-started-link";

// Remember playback when returning from the gallery.
let motionPaused: boolean | undefined;

function wrap(index: number) {
  return (index + heroSlides.length) % heroSlides.length;
}

function preloadAfter(current: number) {
  return { current, next: wrap(current + 1), step: 0 };
}

function useReel() {
  const [{ current, next, step }, setReel] = useState(() => preloadAfter(0));

  function move(direction: -1 | 1) {
    // Repeated taps can change the destination before the picture finishes loading.
    setReel(({ current, next, step }) => {
      const target = wrap((step ? next : current) + direction);
      if (target === current) return preloadAfter(current);
      return { current, next: target, step: direction };
    });
  }

  function skipFailed() {
    setReel({ current, next: wrap(next + (step || 1)), step });
  }

  // Promote the same picture element once it has fully covered the previous one.
  function advance() {
    setReel(preloadAfter(next));
  }

  return { current, next, step, move, advance, skipFailed };
}

function PortfolioReel({ reel }: { reel: ReturnType<typeof useReel> }) {
  const { current, next, step, advance, skipFailed } = reel;
  const [loaded, setLoaded] = useState<number | null>(null);

  // A cached image can finish loading before hydration attaches the handlers.
  function checkCached(image: HTMLImageElement | null) {
    if (!image?.complete) return;
    if (image.naturalWidth) setLoaded(next);
    else skipFailed();
  }

  return (
    <div className="reel" id="hero-slides">
      {[current, next].map((index, layer) => {
        const slide = heroSlides[index];
        const queued = layer === 1;
        if (queued && index === current) return null;
        return (
          <picture
            key={slide.id}
            className={queued ? "queued" : "current"}
            aria-hidden={queued}
            data-ready={queued && loaded === index}
            data-stepping={queued && step !== 0}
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
              fetchPriority={queued && !step ? "low" : "high"}
              onLoad={queued ? () => setLoaded(index) : undefined}
              onError={queued ? skipFailed : undefined}
            />
          </picture>
        );
      })}
    </div>
  );
}

function HeroIntro() {
  return (
    <div className="hero-copy">
      <p className="eyebrow">
        Las Vegas, NV <span aria-hidden="true" /> Est. 2010
      </p>
      <h1>
        Kitchen &amp; Bath
        <br />
        Remodeling
      </h1>
      <Link className="text-link" href="/our-work">
        Explore our work <span aria-hidden="true">↗</span>
      </Link>
    </div>
  );
}

export function Hero() {
  const reel = useReel();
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
      <PortfolioReel reel={reel} />
      <HeroIntro />
      <div className="film-controls">
        <GetStartedLink className="btn light hero-inquiry">Get Started</GetStartedLink>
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
        <div className="reel-progress" aria-hidden="true">
          {String(reel.current + 1).padStart(2, "0")}
          <span>
            <span style={{ width: `${((reel.current + 1) / heroSlides.length) * 100}%` }} />
          </span>
          {String(heroSlides.length).padStart(2, "0")}
        </div>
        <span className="visually-hidden" aria-live={paused ? "polite" : "off"} aria-atomic="true">
          Slide {reel.current + 1} of {heroSlides.length}. {heroSlides[reel.current].alt}
        </span>
        <button
          type="button"
          aria-controls="hero-slides"
          aria-label="Previous slide"
          onClick={() => reel.move(-1)}
        >
          <svg viewBox="0 0 32 32" aria-hidden="true">
            <path d="M24 16H8m7-7-7 7 7 7" />
          </svg>
        </button>
        <button
          type="button"
          aria-controls="hero-slides"
          aria-label="Next slide"
          onClick={() => reel.move(1)}
        >
          <svg viewBox="0 0 32 32" aria-hidden="true">
            <path d="M8 16h16m-7-7 7 7-7 7" />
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
