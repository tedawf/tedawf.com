"use client";

import { cn } from "@/lib/utils";
import { useRef, useState } from "react";
import ImageWithSkeleton from "./ImageWithSkeleton";

type Photo = { url: string; alt: string };

// The last one is on top of the pile.
const PHOTOS: Photo[] = [
  { url: "/img/egypt-pyramid.jpg", alt: "Raouf in front of a pyramid at Giza, Egypt" },
  { url: "/img/egypt-masjid.jpg", alt: "Raouf in front of a mosque in Egypt" },
  { url: "/img/dentex-2026.jpg", alt: "Raouf at the DENTEX 2026 exhibition" },
];

const THROW_AT = 80; // px dragged before letting go throws the card
const FLICK = 0.5; // px per ms: a quick flick throws it sooner
const TILTS = [-6, 6]; // how the cards underneath lean, by photo

/**
 * A small pile of photos. Drag the top one sideways, or press the button, and
 * it goes to the bottom of the pile, so the photos keep coming round.
 */
export default function SwipeCards({ className }: { className?: string }) {
  const [pile, setPile] = useState(PHOTOS);
  const top = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; at: number; dx: number } | null>(null);
  const busy = useRef(false);

  const move = (dx: number) => {
    const el = top.current;
    if (!el) return;
    el.style.transition = "none";
    el.style.transform = `translateX(${dx}px) rotate(${dx * 0.12}deg)`;
    el.style.opacity = String(1 - Math.min(Math.abs(dx) / 240, 0.7));
  };

  const settle = () => {
    const el = top.current;
    if (!el) return;
    el.style.transition = "";
    el.style.transform = restingTransform(0, 0);
    el.style.opacity = "";
  };

  /** Throw the top card left (-1) or right (1), then slip it under the pile. */
  const next = async (direction: -1 | 1) => {
    const el = top.current;
    if (!el || busy.current) return;
    busy.current = true;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Starts from wherever the drag left the card.
      const flight = el.animate(
        { transform: `translateX(${direction * 220}px) rotate(${direction * 22}deg)`, opacity: 0 },
        { duration: 260, easing: "ease-out" },
      );
      await flight.finished.catch(() => {});
    }
    el.style.transition = "";
    el.style.opacity = "";
    setPile((pile) => [pile[pile.length - 1], ...pile.slice(0, -1)]);
    busy.current = false;
  };

  const release = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    const speed = Math.abs(d.dx) / Math.max(1, e.timeStamp - d.at);
    const thrown = Math.abs(d.dx) > THROW_AT || (speed > FLICK && Math.abs(d.dx) > 20);
    if (thrown && e.type === "pointerup") next(d.dx < 0 ? -1 : 1);
    else settle();
  };

  return (
    <div className={cn("flex flex-col items-center gap-5", className)}>
      <div data-cable="behind" className="relative h-[233px] w-[175px]">
        {pile.map((photo, i) => {
          const depth = pile.length - 1 - i;
          const front = depth === 0;
          return (
            <div
              key={photo.url}
              ref={front ? top : undefined}
              data-cursor={front ? "Drag" : undefined}
              aria-hidden={front ? undefined : true}
              className={cn(
                "absolute inset-0 origin-bottom overflow-hidden rounded-lg bg-white transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none",
                // Sideways drags are ours; up and down still scrolls the page.
                front && "cursor-grab touch-pan-y shadow-xl shadow-black/25 active:cursor-grabbing",
              )}
              style={{ transform: restingTransform(depth, PHOTOS.indexOf(photo)) }}
              onPointerDown={
                front
                  ? (e) => {
                      if (busy.current || e.button !== 0) return;
                      e.currentTarget.setPointerCapture(e.pointerId);
                      drag.current = { id: e.pointerId, x: e.clientX, at: e.timeStamp, dx: 0 };
                    }
                  : undefined
              }
              onPointerMove={(e) => {
                const d = drag.current;
                if (!d || d.id !== e.pointerId) return;
                d.dx = e.clientX - d.x;
                move(d.dx);
              }}
              onPointerUp={release}
              onPointerCancel={release}
            >
              <ImageWithSkeleton
                src={photo.url}
                alt={front ? photo.alt : ""}
                width={175}
                height={233}
                sizes="175px"
                draggable={false}
                containerClassName="pointer-events-none size-full"
                className="size-full select-none object-cover"
              />
            </div>
          );
        })}
      </div>
      <button
        type="button"
        onClick={() => next(1)}
        className="ulink text-sm font-medium text-muted-foreground"
      >
        Next photo →
      </button>
    </div>
  );
}

/** How a card lies in the pile: straight on top, leaning and smaller below. */
function restingTransform(depth: number, photo: number) {
  if (depth === 0) return "translateX(0px) rotate(0deg) scale(1)";
  return `translateX(0px) rotate(${TILTS[photo % TILTS.length]}deg) scale(${0.94 - depth * 0.04})`;
}
