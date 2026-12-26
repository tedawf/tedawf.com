"use client";

import { useFinePointer, useInView, useReducedMotion } from "@/lib/hooks";
import type { Project } from "@/lib/schemas";
import { cn } from "@/lib/utils";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

// Big project rows: name, description, stack and links on the left, and the
// preview on the right (under the text on phones). The still image is always
// there, so the work shows without having to find a hover. Pointing at a row,
// or tabbing into it, lifts the preview and plays its video from the start;
// on touch screens the video plays while it is on screen.
export default function ProjectList({
  projects,
  headingLevel: Heading = "h3",
}: {
  projects: Project[];
  /** "h2" when the list sits directly under the page's h1. */
  headingLevel?: "h2" | "h3";
}) {
  return (
    <ul className="border-b">
      {projects.map((project) => (
        <ProjectRow key={project.name} project={project} Heading={Heading} />
      ))}
    </ul>
  );
}

function ProjectRow({ project, Heading }: { project: Project; Heading: "h2" | "h3" }) {
  const fine = useFinePointer();
  const slot = useRef<HTMLDivElement>(null);
  const inView = useInView(slot, "0px");
  const [active, setActive] = useState(false);
  const primary = project.links.find((l) => l.icon === "globe") ?? project.links[0];

  return (
    <li
      onPointerEnter={() => setActive(true)}
      onPointerLeave={() => setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
      className="group grid gap-6 border-t py-8 first:border-t-0 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] md:items-center md:gap-12 md:py-10"
    >
      <div className="max-w-xl">
        <Heading className="text-3xl font-semibold tracking-[-0.03em] transition-transform duration-500 ease-out group-hover:translate-x-2 motion-reduce:transform-none sm:text-4xl">
          {primary ? (
            <Link
              href={primary.href}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="Open"
              className="transition-colors group-hover:text-brand-strong"
            >
              {project.name}
            </Link>
          ) : (
            project.name
          )}
        </Heading>
        <p className="mt-3 leading-relaxed text-muted-foreground">{project.description}</p>
        <p className="mt-3 text-sm text-muted-foreground">{project.tags.join(" · ")}</p>
        <div className="mt-5 flex gap-5 text-sm">
          {project.links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${link.name}: ${project.name}`}
              className="ulink flex items-center gap-1 font-medium"
            >
              {link.name}
              <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </Link>
          ))}
        </div>
      </div>

      {(project.image || project.video) && (
        <div
          ref={slot}
          data-cable="behind"
          className="overflow-hidden rounded-2xl border bg-card shadow-sm transition duration-500 ease-out group-hover:-translate-y-1 group-hover:shadow-2xl motion-reduce:transform-none"
        >
          <ProjectMedia project={project} playing={fine ? active : inView} />
        </div>
      )}
    </li>
  );
}

/**
 * A project's preview: the still image, with its looping video (muted,
 * restarted each time) fading in over it once it really plays. The video is
 * not downloaded until then, and never for visitors who prefer reduced motion.
 */
function ProjectMedia({ project, playing }: { project: Project; playing: boolean }) {
  const reducedMotion = useReducedMotion();
  const video = useRef<HTMLVideoElement>(null);
  const [rolling, setRolling] = useState(false);
  const motion = Boolean(project.video) && !reducedMotion;

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (playing) {
      el.muted = true;
      el.currentTime = 0;
      el.play().catch(() => {}); // if the browser refuses, the still stays
    } else {
      el.pause();
    }
  }, [playing, motion]);

  return (
    <div className="relative aspect-[16/10] w-full">
      {project.image && (
        <Image
          src={project.image}
          alt={`${project.name} preview`}
          fill
          sizes="(max-width: 768px) 100vw, 352px"
          className={project.video ? "object-cover" : "object-contain p-6"}
        />
      )}
      {motion && project.video && (
        <video
          ref={video}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          onPlaying={() => setRolling(true)}
          onPause={() => setRolling(false)}
          className={cn(
            "absolute inset-0 size-full object-cover transition-opacity duration-300",
            rolling ? "opacity-100" : "opacity-0",
          )}
        >
          {project.video.webm && <source src={project.video.webm} type="video/webm" />}
          <source src={project.video.mp4} type="video/mp4" />
        </video>
      )}
    </div>
  );
}
