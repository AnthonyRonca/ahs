"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { staircase } from "@/content/staircase";
import styles from "./staircase.module.css";

export function StaircaseGallery() {
  const [index, setIndex] = useState(0);
  const start = useRef<{ x: number; y: number } | null>(null);
  const photo = staircase[index];

  function advance(direction: number) {
    setIndex((current) => (current + direction + staircase.length) % staircase.length);
  }

  return (
    <Dialog onOpenChange={(open) => open && setIndex(0)}>
      <DialogTrigger className="text-link">
        See the full remodel <span aria-hidden="true">↗</span>
      </DialogTrigger>
      <DialogContent
        className={styles.gallery}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            advance(event.key === "ArrowLeft" ? -1 : 1);
          }
        }}
      >
        <div
          className={styles.stage}
          onTouchStart={({ touches }) => {
            start.current =
              touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null;
          }}
          onTouchEnd={({ changedTouches }) => {
            if (!start.current) return;
            const dx = changedTouches[0].clientX - start.current.x;
            const dy = changedTouches[0].clientY - start.current.y;
            start.current = null;
            if (Math.abs(dx) > Math.max(45, 2 * Math.abs(dy))) advance(dx < 0 ? 1 : -1);
          }}
        >
          <Image
            key={photo.src}
            src={photo.src}
            alt={photo.alt}
            fill
            unoptimized
            loading="eager"
            draggable={false}
            className={index === staircase.length - 1 ? styles.daylight : undefined}
          />
        </div>
        <div className={styles.details}>
          <DialogTitle className="eyebrow">Grand staircase</DialogTitle>
          <div aria-live="polite" aria-atomic="true">
            <h3>{photo.title}</h3>
            <DialogDescription>{photo.caption}</DialogDescription>
          </div>
          <div className={styles.thumbnails}>
            {staircase.map((item, i) => (
              <button
                type="button"
                key={item.src}
                aria-label={item.title}
                aria-current={index === i}
                onClick={() => setIndex(i)}
              >
                <Image src={item.src} unoptimized alt="" fill />
              </button>
            ))}
          </div>
          <div className={styles.controls}>
            <button type="button" aria-label="Previous photo" onClick={() => advance(-1)}>
              ←
            </button>
            <span>
              {String(index + 1).padStart(2, "0")} / {staircase.length}
            </span>
            <button type="button" aria-label="Next photo" onClick={() => advance(1)}>
              →
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
