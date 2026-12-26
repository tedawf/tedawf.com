import { socialSchema } from "@/lib/schemas";
import Link from "next/link";
import BackToTop from "./BackToTop";

import socialsData from "@/data/socials.json";

export default function Footer() {
  const socials = socialSchema.parse(socialsData).socials;

  return (
    <footer className="w-full border-t">
      <div className="mx-auto flex max-w-5xl flex-col gap-8 px-6 py-10 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-10">
        <p>&copy; {new Date().getFullYear()} Raouf Rezouali</p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          {socials.map((social) => (
            <li key={social.name}>
              <Link
                href={social.href}
                target={social.href.startsWith("http") ? "_blank" : undefined}
                rel="noopener noreferrer"
                className="ulink"
              >
                {social.name}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/privacy" className="ulink">
              Privacy
            </Link>
          </li>
        </ul>
        <BackToTop />
      </div>
    </footer>
  );
}
