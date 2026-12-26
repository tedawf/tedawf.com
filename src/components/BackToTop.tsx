"use client";

import { ArrowUp } from "lucide-react";
import { usePathname } from "next/navigation";

/** The footer's way back up. The card page is a single screen, so it has none. */
export default function BackToTop() {
  if (usePathname() === "/card") return null;
  return (
    <a href="#" className="ulink flex items-center gap-1">
      Back to top
      <ArrowUp aria-hidden="true" className="size-3.5" />
    </a>
  );
}
