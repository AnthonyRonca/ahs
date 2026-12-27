"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { storyboard } from "@/content/projects";
import { GetStartedLink } from "@/features/inquiry/get-started-link";

export function JoseFilm() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const last = storyboard.length - 1;
  function changeOpen(value: boolean) {
    setOpen(value);
    setCurrent(0);
    setPlaying(value && !matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (current === last) setPlaying(false);
      else setCurrent(current + 1);
    }, 6800);
    return () => window.clearTimeout(timer);
  }, [playing, current, last]);
  function move(offset: number) {
    setPlaying(false);
    setCurrent((current + offset + storyboard.length) % storyboard.length);
  }
  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <button type="button" className="text-link pj-film">
          <svg width="16" height="17" viewBox="0 0 16 17" fill="currentColor" aria-hidden="true">
            <path d="M2 1L15 8.5 2 16Z" />
          </svg>
          Hear from Jose
        </button>
      </DialogTrigger>
      <DialogContent className={playing ? "film" : "film frozen"}>
        <div className="film-stage">
          {storyboard.map(([name], i) => (
            <div
              aria-hidden="true"
              key={name}
              className={`scene ${name} ${current === i ? "active" : ""}`}
            />
          ))}
          <DialogTitle className="eyebrow">
            Meet Jose &nbsp; / &nbsp; Storyboard preview
          </DialogTitle>
          <DialogDescription aria-live="polite">{storyboard[current][1]}</DialogDescription>
        </div>
        <div className="film-nav">
          <span className="eyebrow">
            0{current + 1} &nbsp; / &nbsp; 0{storyboard.length}
          </span>
          <button type="button" aria-label="Previous frame" onClick={() => move(-1)}>
            ←
          </button>
          <button
            type="button"
            aria-label={playing ? "Pause introduction" : "Play introduction"}
            onClick={() => {
              if (!playing && current === last) setCurrent(0);
              setPlaying(!playing);
            }}
          >
            {playing ? "Ⅱ" : "▶"}
          </button>
          <button type="button" aria-label="Next frame" onClick={() => move(1)}>
            →
          </button>
          {pathname === "/get-started" ? (
            <button type="button" className="btn light" onClick={() => changeOpen(false)}>
              Done
            </button>
          ) : (
            <GetStartedLink className="btn light" onClick={() => changeOpen(false)}>
              Let’s Get Started ↗
            </GetStartedLink>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
