"use client";

import { sfx } from "@/lib/sound";
import { useEffect, useRef, useState } from "react";
import Plug from "./Plug";

/**
 * One RJ45 cable for the whole home page. It leaves the end of "keep" in the
 * hero headline, sweeps round the right side of "systems" and slips under the
 * skills tape. From there it leads the eye through the page: past every section
 * title, through the dots of the job timeline and the toolkit, behind the photos
 * and the project previews, and into the side of the contact block at the bottom.
 * Each dot lights up like the link light of a port when the plug gets there.
 *
 * The plug end follows the scroll: scrolling down pulls the cable further
 * down the page, scrolling up winds it back. With sound on, the plug snaps in
 * with a "link up" beep at the bottom and clicks out when it is pulled back.
 * With reduced motion the whole cable is simply shown, already plugged in.
 *
 * The svg covers its positioned parent and finds its way by these marks:
 *   data-cable="start"       the headline
 *   data-cable="tape"        the skills tape
 *   data-cable-title={move}  a section title, and how to pass it (CableMove)
 *   data-cable="stop"        a dot to run through, inside a section
 *   data-cable="around"      text to keep clear of on the way to the next dot
 *   data-cable="behind"      something to go behind, inside a section
 *   data-cable="end"         the block to plug into
 * The headline part is drawn in em units of the h1 (1 unit = 0.01em), measured
 * from the headline's own words, so it follows the headline at any font size.
 */

/**
 * How the cable passes a section title:
 *   loop   once round the title, like a lasso
 *   wrap   from the right margin over the title, round its start, back under it
 *   hook   down past the end of the title, back under it to the left
 *   under  down past the start of the title, under it to the right
 */
export type CableMove = "loop" | "wrap" | "hook" | "under";

/** A dot the cable runs through: where it is, and after how many curves. */
type Stop = { x: number; y: number; color: string; curves: number };

type Geometry = {
  /** The whole cable. */
  d: string;
  /** Only the headline part; where it ends, scrolling takes over. */
  headD: string;
  /** Pixels per headline unit. */
  k: number;
  stops: Stop[];
};

const CABLE_WIDTH = 4.5; // headline units
const PLUG_SCALE = 0.85; // the plug drawing (Plug.tsx) is in units, shrunk by this
const PLUG_LENGTH = 36 * PLUG_SCALE; // units, from the boot to the front of the plug
const PLUG_DEPTH = 12 * PLUG_SCALE; // how far the plug sits inside the contact block
const INTRO_DELAY = 900; // ms, lets the headline words rise first
const INTRO_MS = 1100;
const CURVE_STEPS = 64; // straight pieces each curve is cut into when measured
const UNPLUG_SLACK = 24; // px the plug must pull back before it counts as out
const MAX_LEAD = 0.4; // how far ahead of the scroll the plug may run, in screens
const PLUG_IN_VIEW = 0.3; // the plug is in by the time the socket is this far down the screen
const TAPE_SLOPE = Math.tan((2 * Math.PI) / 180); // the skills tape is rotated -2deg

const r = (n: number) => Math.round(n * 10) / 10;
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** Which way the cable is heading at a point. */
type Direction = readonly [x: number, y: number];
const RIGHT: Direction = [1, 0];
const LEFT: Direction = [-1, 0];
const DOWN: Direction = [0, 1];
const UP: Direction = [0, -1];

type Point = { x: number; y: number };
/** Points along a path, with the length of cable up to each one. */
type Track = { points: Point[]; lengths: number[]; total: number };

/**
 * Cuts a path into short straight pieces. The browser's own getPointAtLength
 * walks the whole path on every call, which held up the page while it loaded.
 * Only reads what measure() writes: one "M" point, then "C" curves.
 */
function trace(d: string): Track {
  const n = (d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  const points: Point[] = [{ x: n[0], y: n[1] }];
  const lengths = [0];
  let total = 0;
  for (let i = 2; i + 5 < n.length; i += 6) {
    const from = points[points.length - 1];
    for (let step = 1; step <= CURVE_STEPS; step++) {
      const t = step / CURVE_STEPS;
      const u = 1 - t;
      const on = (a: number, b: number, c: number, e: number) =>
        u ** 3 * a + 3 * u * u * t * b + 3 * u * t * t * c + t ** 3 * e;
      const last = points[points.length - 1];
      const next = { x: on(from.x, n[i], n[i + 2], n[i + 4]), y: on(from.y, n[i + 1], n[i + 3], n[i + 5]) };
      total += Math.hypot(next.x - last.x, next.y - last.y);
      points.push(next);
      lengths.push(total);
    }
  }
  return { points, lengths, total };
}

/** Index of the first value that is not below the target (values go up). */
function firstAtLeast(values: number[], target: number): number {
  let lo = 0;
  let hi = values.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (values[mid] < target) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

function pointAt({ points, lengths }: Track, length: number): Point {
  const i = firstAtLeast(lengths, length);
  if (i === 0) return points[0];
  const a = points[i - 1];
  const b = points[i];
  const t = clamp((length - lengths[i - 1]) / (lengths[i] - lengths[i - 1] || 1), 0, 1);
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

/** Right edge of the text and buttons inside an element (not of its boxes). */
function inkRight(el: HTMLElement): number {
  let right = -Infinity;
  const range = document.createRange();
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent?.trim()) continue;
    range.selectNodeContents(node);
    right = Math.max(right, range.getBoundingClientRect().right);
  }
  el.querySelectorAll("a, button").forEach((b) => {
    right = Math.max(right, b.getBoundingClientRect().right);
  });
  return right;
}

/** Lays the cable on from the end of a path that is heading down. */
function layCable(d: string, x: number, y: number) {
  let heading = DOWN;
  let curves = 1; // the headline part

  /** One smooth curve to a point, arriving there in the given direction. */
  const to = (nx: number, ny: number, next: Direction) => {
    // Each end pulls just over half the way there along its own direction, so
    // corners come out round and level runs stay level.
    const pull = ([dx, dy]: Direction) => 0.55 * Math.abs((nx - x) * dx + (ny - y) * dy);
    const a = pull(heading);
    const b = pull(next);
    d += ` C ${r(x + heading[0] * a)} ${r(y + heading[1] * a)}, ${r(nx - next[0] * b)} ${r(ny - next[1] * b)}, ${r(nx)} ${r(ny)}`;
    x = nx;
    y = ny;
    heading = next;
    curves++;
  };

  /** Down a margin to a height, with a slight sway, like a cable hanging loose. */
  const hang = (laneX: number, bottom: number, sway: number) => {
    if (bottom <= y) return;
    const turns = Math.max(1, Math.round((bottom - y) / 380));
    const seg = (bottom - y) / turns;
    for (let i = 1; i <= turns; i++) {
      to(i === turns ? laneX : laneX + (i % 2 ? sway : -sway), y + seg, DOWN);
    }
  };

  return { to, hang, path: () => d, x: () => x, y: () => y, curves: () => curves };
}

function measure(root: HTMLElement): Geometry | null {
  const start = root.querySelector<HTMLElement>('[data-cable="start"]');
  const end = root.querySelector<HTMLElement>('[data-cable="end"]');
  const hero = start?.closest("section");
  const column = start?.parentElement;
  if (!start || !end || !hero || !column) return null;

  const box = root.getBoundingClientRect();
  /**
   * An element's box in the svg's own coordinates, where it comes to rest:
   * content further down is still waiting a little lower (Reveal), and a
   * preview that is pointed at is lifted.
   */
  const place = (el: Element) => {
    const b = el.getBoundingClientRect();
    let { x, y } = b;
    for (let e: Element | null = el; e && e !== root; e = e.parentElement) {
      const { transform } = getComputedStyle(e);
      if (transform === "none") continue;
      const shift = new DOMMatrix(transform);
      x -= shift.e;
      y -= shift.f;
    }
    return new DOMRect(x - box.x, y - box.y, b.width, b.height);
  };
  const h1 = start.getBoundingClientRect();
  const k = parseFloat(getComputedStyle(start).fontSize) / 100;
  const at = (u: number, v: number): [number, number] => [
    h1.left - box.left + u * k,
    h1.top - box.top + v * k,
  ];

  // The cable's lanes in the page margins (a narrow padding on phones). On
  // wide screens they stay close to the text instead of out in the empty space.
  const margin = document.documentElement.clientWidth - box.right;
  const lane = Math.min(margin / 2, 56);
  const right = box.width + lane;
  const left = -lane;
  const sway = clamp(lane - 12, 0, 18);
  const turn = clamp(lane * 1.5, 18, 48); // how wide it takes its corners
  const hug = clamp(lane * 0.9, 10, 30); // how far it stays from a title's ends

  // From tablet width up the orbit sits beside the text. The cable then drops
  // down a lane halfway between the rightmost text (the headline words, the
  // intro, the buttons) and the orbit, so it never crosses the orbit. On
  // phones the orbit sits above the headline and the cable keeps to the
  // headline's own shape. (The orbit is the hero's role="img" element.)
  const orbit = hero.querySelector<HTMLElement>('[role="img"]')?.getBoundingClientRect();
  const besideText = !!orbit && orbit.left >= column.getBoundingClientRect().right - 1;
  const wrapU = besideText
    ? ((inkRight(column) + orbit.left) / 2 - h1.left) / k
    : 410;

  // Headline part: out of "keep", round the right side of "systems", heading down.
  const [sx, sy] = at(273, 55);
  const [px, py] = at(wrapU, 147);
  const headD = `M ${r(sx)} ${r(sy)} C ${at(273 + (wrapU - 273) * 0.64, 55).map(r).join(" ")}, ${at(wrapU, 75).map(r).join(" ")}, ${r(px)} ${r(py)}`;
  const cable = layCable(headD, px, py);

  // The skills tape's centre line (data-cable="tape"). The tape is rotated
  // -2deg, so the line rises to the right; without a tape, a level line just
  // under the hero.
  const heroBottom = hero.getBoundingClientRect().bottom - box.top;
  const tape = root.querySelector<HTMLElement>('[data-cable="tape"]');
  const tapeBox = tape?.getBoundingClientRect();
  const tapeHalf = tape ? tape.offsetHeight / 2 : 40;
  const tapeAt = (x: number) =>
    tapeBox
      ? tapeBox.top + tapeBox.height / 2 - box.top - (x - (tapeBox.left + tapeBox.width / 2 - box.left)) * TAPE_SLOPE
      : heroBottom + 5;

  // Down to the tape. Beside the orbit the cable drops down its lane; on
  // phones the text below is full width, so it turns into the margin right
  // after the headline.
  if (!besideText) cable.to(right, h1.bottom - box.top + 4, DOWN);
  const dropX = besideText ? px : right;
  cable.to(dropX, tapeAt(dropX) - tapeHalf, DOWN);

  // Along the middle of the tape, which sits on top and hides it, to come out
  // right above the first title.
  const titles = [...root.querySelectorAll<HTMLElement>("[data-cable-title]")];
  const outX = titles.length ? inkRight(titles[0]) - box.left + 2 * hug : right;
  const midX = (dropX + outX) / 2;
  cable.to(midX, tapeAt(midX), outX < dropX ? LEFT : RIGHT);
  cable.to(outX, tapeAt(outX) + tapeHalf, DOWN);

  const stops: Stop[] = [];
  const around = [...root.querySelectorAll('[data-cable="around"]')].map(place);
  /** Down to a point, slipping out into the left margin past any text on the way. */
  const down = (nx: number, ny: number) => {
    const x = cable.x();
    const inWay = around.filter((b) => b.bottom > cable.y() && b.top < ny && b.left < Math.max(x, nx) + 8 && b.right > Math.min(x, nx) - 8);
    if (inWay.length && Math.max(x, nx) < 60) {
      const first = inWay[0].top - 4;
      if (first - 44 > cable.y()) cable.to(x, first - 44, DOWN);
      if (first > cable.y()) cable.to(left, first, DOWN);
      cable.to(left, inWay[inWay.length - 1].bottom + 2, DOWN);
    }
    cable.to(nx, ny, DOWN);
  };

  for (const title of titles) {
    const section = title.parentElement;
    if (!section) continue;
    const dots = [...section.querySelectorAll('[data-cable="stop"]')].map((el) => {
      const b = place(el);
      // A faint, see-through dot lights up in the colour of the cable.
      const own = getComputedStyle(el).backgroundColor;
      return { x: b.x + b.width / 2, y: b.y + b.height / 2, color: own.startsWith("rgba") ? "currentColor" : own };
    });
    const follow = () => {
      for (const dot of dots) {
        down(dot.x, dot.y);
        stops.push({ ...dot, curves: cable.curves() });
      }
    };
    const { top, bottom: line } = place(title); // the rule under the title
    const word = inkRight(title) - box.left; // where the title's text ends
    const over = top - clamp(lane * 0.7, 10, 18);
    const mid = (over + line) / 2;
    const gap = place(section).top; // halfway down the white space above

    switch (title.dataset.cableTitle as CableMove) {
      case "loop":
        cable.to(word + 2 * hug, over, DOWN);
        cable.to(word - hug, line, LEFT);
        cable.to(hug, line, LEFT);
        cable.to(-hug, mid, UP);
        cable.to(hug, over, RIGHT);
        cable.to(word - hug, over, RIGHT);
        cable.to(word + hug, mid, DOWN);
        cable.to(word + 4 * hug, line, RIGHT);
        break;
      case "wrap":
        cable.hang(right, gap - turn, sway);
        cable.to(right - turn, gap, LEFT);
        // The first dot is under the start of the title: no room to go under it.
        if (dots.length && dots[0].x < 3 * turn) {
          cable.to(turn, over, LEFT);
          cable.to(left, over + turn, DOWN);
          follow();
          continue;
        }
        cable.to(hug, over, LEFT);
        cable.to(-hug, mid, DOWN);
        cable.to(hug, line, RIGHT);
        if (dots.length) {
          cable.to(dots[0].x - turn, line, RIGHT);
          cable.to(dots[0].x, line + turn, DOWN);
          follow();
          continue;
        }
        break;
      case "hook": {
        const side = Math.max(word + 2 * hug, cable.x());
        cable.to(cable.x(), gap - 40, DOWN);
        cable.to(side, over, DOWN);
        cable.to(side - 2 * hug, line, LEFT);
        cable.to(dots[0].x + turn, line, LEFT);
        cable.to(dots[0].x, line + turn, DOWN);
        follow();
        continue;
      }
      case "under":
        down(-hug, mid);
        cable.to(hug, line, RIGHT);
        break;
    }

    // On along the rule. Photos and previews that stand beside the text are
    // dived behind from above; on phones they are below the text, so the cable
    // reaches in behind them from the margin.
    const behind = [...section.querySelectorAll('[data-cable="behind"]')].map(place);
    if (besideText && behind.length) {
      const x = behind[0].x + behind[0].width / 2;
      const last = behind[behind.length - 1];
      const out = last.top + last.height * 0.75;
      cable.to(x - turn, line, RIGHT);
      cable.to(x, line + turn, DOWN);
      cable.to(x, last.top + last.height * 0.4, DOWN);
      cable.to(last.right, out, RIGHT);
      cable.to(right, out + turn, DOWN);
    } else {
      cable.to(right - turn, line, RIGHT);
      cable.to(right, line + turn, DOWN);
      for (const item of behind) {
        cable.hang(right, item.top, sway);
        cable.to(item.right - item.width * 0.3, item.top + item.height / 2, DOWN);
        cable.to(right, item.bottom, DOWN);
      }
    }
  }

  // Hook left into the side of the contact block, the plug pushed in.
  // (PLUG_LENGTH and PLUG_DEPTH already include PLUG_SCALE.)
  const block = place(end);
  const plugX = block.right + (PLUG_LENGTH - PLUG_DEPTH) * k;
  const plugY = block.top + clamp(block.height * 0.22, 48, 110);
  const edge = box.width + margin - (CABLE_WIDTH * k) / 2; // of the window
  cable.hang(right, block.top - 80, sway);
  cable.to(Math.min(plugX + 40, edge - 3), plugY - 50, DOWN);
  // The last bit is straight, so the plug sits level even after a tight bend.
  cable.to(plugX + 3, plugY, LEFT);
  cable.to(plugX, plugY, LEFT);

  return { d: cable.path(), headD, k, stops };
}

/**
 * How far down the page (0 to 1) the plug gets to each point of the track,
 * counted from the end of the headline part.
 *
 * Down the margins the plug keeps level with the scroll. Runs across the page
 * and loops gain no height, so by height alone they would flash past in one
 * go. The plug sets off early for those, and is done when the page catches up.
 */
function timetable({ points, lengths }: Track, from: number, svgTop: number): number[] {
  const range = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const top = points[from].y;
  const bottom = points[points.length - 1].y;
  // On phones the contact block and the footer are taller than the screen. The
  // plug then goes in while the socket is still in view, not at the very end.
  const home = clamp(svgTop + bottom - window.innerHeight * PLUG_IN_VIEW, 1, range);
  let lowest = top;
  const level = points.slice(from).map(({ y }) => {
    lowest = Math.max(lowest, y);
    return ((lowest - top) / (bottom - top)) * home;
  });

  // Scrolled pixels per pixel of cable: as slow as possible, without the plug
  // running so far ahead that it leaves the screen.
  for (let pace = 0.5; ; pace *= 0.85) {
    const at = [...level];
    let lead = 0;
    for (let i = at.length - 2; i >= 0; i--) {
      at[i] = Math.min(at[i], at[i + 1] - pace * (lengths[from + i + 1] - lengths[from + i]));
      lead = Math.max(lead, level[i] - at[i]);
    }
    if (lead < window.innerHeight * MAX_LEAD || pace < 0.05) {
      return at.map((scroll) => Math.max(0, scroll / range));
    }
  }
}

export default function PageCable() {
  const svg = useRef<SVGSVGElement>(null);
  const line = useRef<SVGPathElement>(null);
  const plug = useRef<SVGGElement>(null);
  const [geo, setGeo] = useState<Geometry | null>(null);

  // Drawn length and intro timing survive re-measuring.
  const drawn = useRef(0);
  const introAt = useRef<number | null>(null);
  const introDone = useRef(false);
  // Whether the plug sits in the contact block (null until the first frame).
  const plugged = useRef<boolean | null>(null);

  // Measure now, and again whenever the page reflows (fonts, images, resize).
  useEffect(() => {
    const root = svg.current?.parentElement;
    if (!root) return;
    introAt.current ??= performance.now() + INTRO_DELAY;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const next = measure(root);
        setGeo((prev) => (prev && next && prev.d === next.d ? prev : next));
      });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(root);
    window.addEventListener("resize", update);
    document.fonts?.ready.then(update);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  // Follow the scroll.
  useEffect(() => {
    const path = line.current;
    const plugEl = plug.current;
    if (!geo || !path || !plugEl) return;

    const track = trace(geo.d);
    const { total } = track;
    // The cable starts with the headline part, so its points come first.
    const headEnd = trace(geo.headD).points.length - 1;

    const svgTop = (svg.current?.getBoundingClientRect().top ?? 0) + window.scrollY;
    const arrivals = timetable(track, headEnd, svgTop);
    const lengthAt = (progress: number) => {
      const i = firstAtLeast(arrivals, progress);
      if (i === 0) return track.lengths[headEnd];
      // Between two points, so the plug glides instead of stepping.
      const t = clamp((progress - arrivals[i - 1]) / (arrivals[i] - arrivals[i - 1] || 1), 0, 1);
      const from = track.lengths[headEnd + i - 1];
      return from + (track.lengths[headEnd + i] - from) * t;
    };

    // The dots on the way, with the length of cable at which the plug is on them.
    const lights = [...(svg.current?.querySelectorAll<SVGGElement>("[data-stop]") ?? [])].map((el, i) => ({
      el,
      at: track.lengths[geo.stops[i].curves * CURVE_STEPS] - (PLUG_LENGTH * geo.k) / 2,
    }));

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const goal = () => {
      if (reduced) return total;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? clamp(window.scrollY / max, 0, 1) : 1;
      // At the very bottom of the page the plug pushes fully in.
      if (progress > 0.995) return total;
      return lengthAt(progress);
    };

    const draw = (l: number) => {
      const visible = l > 0.5 ? "1" : "0";
      path.style.opacity = visible;
      plugEl.style.opacity = visible;
      path.style.strokeDasharray = `${l} ${total + 1}`;
      const tip = pointAt(track, l);
      const from = pointAt(track, Math.max(0, l - 2));
      const to = l < 2 ? pointAt(track, 2) : tip;
      for (const { el, at } of lights) {
        const lit = l >= at;
        if (lit === "lit" in el.dataset) continue;
        if (!lit) delete el.dataset.lit;
        else {
          el.dataset.lit = "";
          if (!reduced) {
            el.firstElementChild?.animate(
              [{ transform: "scale(1)", opacity: 0.55 }, { transform: "scale(3)", opacity: 0 }],
              { duration: 800, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)" },
            );
          }
        }
      }
      const angle = (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI;
      plugEl.setAttribute(
        "transform",
        `translate(${r(tip.x)} ${r(tip.y)}) rotate(${r(angle)}) scale(${r(geo.k * PLUG_SCALE * 100) / 100})`,
      );
    };

    if (reduced) {
      introDone.current = true;
      drawn.current = total;
      draw(total);
      return;
    }

    drawn.current = Math.min(drawn.current, total);
    let frame = 0;
    const tick = (now: number) => {
      frame = 0;
      const want = goal();
      if (!introDone.current) {
        const t = clamp((now - (introAt.current ?? now)) / INTRO_MS, 0, 1);
        drawn.current = (1 - (1 - t) ** 3) * want;
        if (t >= 1) introDone.current = true;
      } else {
        drawn.current += (want - drawn.current) * 0.18;
        if (Math.abs(want - drawn.current) < 0.5) drawn.current = want;
      }
      draw(drawn.current);
      // Snap and "link up" when the plug goes fully in, a latch click when it
      // comes back out (with some slack, so a jitter at the bottom is quiet).
      const isIn = drawn.current >= total - 0.5;
      if (plugged.current === null) plugged.current = isIn;
      else if (!plugged.current && isIn) {
        plugged.current = true;
        sfx.plugIn();
      } else if (plugged.current && drawn.current < total - UNPLUG_SLACK) {
        plugged.current = false;
        sfx.unplug();
      }
      if (!introDone.current || drawn.current !== want) frame = requestAnimationFrame(tick);
    };
    const kick = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    draw(drawn.current);
    kick();
    window.addEventListener("scroll", kick, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", kick);
    };
  }, [geo]);

  return (
    <svg
      ref={svg}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[5] size-full overflow-visible text-highlight"
    >
      {geo && (
        <>
          <path
            ref={line}
            d={geo.d}
            fill="none"
            stroke="currentColor"
            strokeWidth={CABLE_WIDTH * geo.k}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="0 1"
            opacity={0}
          />
          {/* The dots the cable runs through. Each one lights up when the plug
              reaches it: a white bead round the dot's own colour. */}
          {geo.stops.map((stop) => {
            const bead = clamp(CABLE_WIDTH * geo.k * 1.35, 6.5, 8);
            return (
              <g
                key={`${stop.x} ${stop.y}`}
                data-stop=""
                transform={`translate(${r(stop.x)} ${r(stop.y)})`}
                className="group"
              >
                <circle r={bead} fill="currentColor" opacity={0} />
                <g className="scale-50 opacity-0 transition-[transform,opacity] duration-300 ease-out group-data-[lit]:scale-100 group-data-[lit]:opacity-100 motion-reduce:transition-none">
                  <circle r={bead} fill="#fff" stroke="currentColor" strokeWidth={bead * 0.33} />
                  <circle r={bead * 0.45} fill={stop.color} />
                </g>
              </g>
            );
          })}
          <g ref={plug} opacity={0}>
            <Plug />
          </g>
        </>
      )}
    </svg>
  );
}
