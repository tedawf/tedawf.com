"use client";

import { useWebGL } from "@/lib/hooks";
import dynamic from "next/dynamic";

// The hero visual. Swap the import to another Orbit version from the lab
// (src/components/lab) once one is picked.
const Orbit = dynamic(() => import("./lab/OrbitParticles"), { ssr: false });

export default function HeroOrbit({ className }: { className?: string }) {
  const webgl = useWebGL();
  return (
    <div
      className={className}
      role="img"
      aria-label={
        webgl === false
          ? "Rings of dots orbiting a white core."
          : "Rings of particles orbiting a glowing core. It leans toward your cursor."
      }
    >
      {webgl === false ? <StillOrbit /> : <Orbit />}
    </div>
  );
}

// The same rings as dotted ellipses, for browsers without WebGL.
const RINGS = [
  { rx: 82, ry: 80, tilt: 0 },
  { rx: 40, ry: 38, tilt: 0 },
  { rx: 98, ry: 26, tilt: -17 },
  { rx: 60, ry: 20, tilt: -14 },
];

function StillOrbit() {
  return (
    <svg viewBox="-100 -100 200 200" aria-hidden="true" className="size-full overflow-visible">
      {RINGS.map((ring) => (
        <ellipse
          key={ring.rx}
          rx={ring.rx}
          ry={ring.ry}
          transform={`rotate(${ring.tilt})`}
          fill="none"
          stroke="white"
          strokeOpacity={0.75}
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeDasharray="0 3.2"
        />
      ))}
      <circle r={7.5} fill="white" />
      <circle cx={4} cy={-21} r={3.5} className="fill-highlight" />
    </svg>
  );
}
