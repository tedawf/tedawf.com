import Plug from "@/components/Plug";
import homeContent from "@/data/home.json";
import { CONTACT_EMAIL, WHATSAPP_NUMBER } from "@/lib/site";
import { ArrowUpRight, Mail, UserPlus } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  // The layout's title template adds " | Raouf Rezouali".
  title: "Say Hi",
  // Prevent search engines from indexing this QR-only page
  robots: { index: false, follow: false },
};

interface Props {
  searchParams: Promise<{ src?: string }>;
}

const WHATSAPP =
  "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z";
const LINKEDIN =
  "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.128 2.062 2.062 0 0 1 0 4.128zM7.119 20.452H3.555V9h3.564v11.452z";

// Under the main button, each with the icon people know from their phone.
const LINKS = [
  {
    name: "WhatsApp",
    detail: "Send me a message",
    href: `https://wa.me/${WHATSAPP_NUMBER}`,
    icon: <Glyph d={WHATSAPP} className="size-6" />,
    tile: "bg-[#25D366]",
  },
  {
    name: "LinkedIn",
    detail: "Connect professionally",
    href: "https://linkedin.com/in/raoufrezouali",
    icon: <Glyph d={LINKEDIN} className="size-6" />,
    tile: "bg-[#0A66C2]",
  },
  {
    name: "Email",
    detail: CONTACT_EMAIL,
    href: `mailto:${CONTACT_EMAIL}`,
    icon: <Mail aria-hidden="true" className="size-5" />,
    tile: "bg-foreground",
  },
  {
    name: "Portfolio",
    detail: "raoufrezouali.com",
    href: "/",
    icon: <Image src="/favicon.svg" alt="" width={40} height={40} unoptimized className="size-full" />,
    tile: "bg-brand",
  },
];

// Where the QR code on the business card leads: an event badge hanging from the
// network cable of the home page. Saving the contact comes first.
export default async function CardPage({ searchParams }: Props) {
  // Only allow access when coming from the QR code
  const { src } = await searchParams;
  if (src !== "qr") {
    redirect("/");
  }

  return (
    <section className="full-bleed relative -mt-20 overflow-hidden bg-brand">
      <div aria-hidden="true" className="hero-grid pointer-events-none absolute inset-0" />
      <div className="relative mx-auto min-h-[100svh] max-w-[26rem] px-4 pb-12 pt-28 sm:pt-44">
        {/* Swings once from the cable when the page opens. */}
        <div className="relative origin-[50%_-11rem] motion-safe:animate-badge-in">
          <Cable />
          <article className="relative rounded-[1.75rem] bg-background p-5 pb-2 shadow-[0_2rem_4rem_-1.5rem_hsl(204_100%_18%/0.55)]">
            {/* The port the cable goes into, with its two link lights. */}
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-0 flex h-3 w-14 -translate-x-1/2 items-center justify-between rounded-b-[0.625rem] bg-foreground px-1.5"
            >
              <span className="size-1.5 rounded-full bg-brand" />
              <span className="size-1.5 rounded-full bg-highlight motion-safe:animate-pulse" />
            </span>

            <div className="flex items-center gap-4 sm:gap-5">
              <Image
                src="/img/raouf-portrait.jpg"
                alt="Raouf Rezouali"
                width={104}
                height={128}
                priority
                className="h-32 w-[6.5rem] shrink-0 rounded-2xl object-cover"
              />
              <div className="min-w-0">
                <h1 className="display text-[clamp(1.875rem,10vw,2.625rem)]">
                  Raouf <span className="accent-word block text-[1.1em]">Rezouali</span>
                </h1>
                <p className="mt-2.5 text-sm leading-snug text-muted-foreground">
                  {homeContent.introduction.currentRole.position}
                </p>
              </div>
            </div>

            {/* A plain link, because the browser has to open the file itself. */}
            <a
              href="/card/contact.vcf"
              className="mt-5 flex h-14 items-center justify-center gap-2.5 rounded-full bg-highlight-strong text-lg font-semibold text-white transition hover:bg-foreground focus-visible:outline-foreground active:scale-[0.98]"
            >
              <UserPlus aria-hidden="true" className="size-5" />
              Save contact
            </a>

            <ul className="mt-3 divide-y">
              {LINKS.map(({ name, detail, href, icon, tile }) => (
                <li key={name}>
                  <a
                    href={href}
                    {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="group flex items-center gap-3.5 py-3"
                  >
                    <span
                      className={`flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-[0.7rem] text-white transition-transform duration-200 group-hover:-translate-y-0.5 group-active:scale-95 ${tile}`}
                    >
                      {icon}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold leading-tight">{name}</span>
                      <span className="block truncate text-sm text-muted-foreground max-[340px]:text-xs">{detail}</span>
                    </span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}

/** The cable, over the edge of the screen and down into the top of the badge (0,0). */
function Cable() {
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 size-px overflow-visible text-highlight">
      <path
        d="M 1100 -210 C 800 -210, 620 -20, 400 -20 C 230 -20, 190 -138, 90 -138 C 20 -138, 0 -100, 0 -34"
        fill="none"
        stroke="currentColor"
        strokeWidth={5.5}
      />
      <g transform="translate(0 -34) rotate(90) scale(1.12)">
        <Plug />
      </g>
    </svg>
  );
}

/** A brand's own mark, which the icon set does not have. */
function Glyph({ d, className }: { d: string; className: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`fill-current ${className}`}>
      <path d={d} />
    </svg>
  );
}
