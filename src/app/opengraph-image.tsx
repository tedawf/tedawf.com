import homeContent from "@/data/home.json";
import { SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";
import { readFile } from "fs/promises";
import { ImageResponse } from "next/og";
import path from "path";

export const alt = `${SITE_NAME}, ${SITE_TAGLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Same values as --brand and --highlight in globals.css.
const BLUE = "#0099ff";
const ORANGE = "#ff5a1f";
const GRID = 60;

const font = (file: string) => readFile(path.join(process.cwd(), "src/assets/fonts", file));

/** The orbit mark from the favicon, without its blue tile. */
async function mark() {
  const svg = await readFile(path.join(process.cwd(), "public/favicon.svg"), "utf-8");
  const bare = svg.replace(/<rect[^>]*\/>/, "");
  return `data:image/svg+xml;base64,${Buffer.from(bare).toString("base64")}`;
}

// Link preview card shown when the site is shared on LinkedIn, WhatsApp, X,
// etc.: the hero in small, with the headline on the left and the logo on the right.
export default async function OpengraphImage() {
  const [medium, semibold, serif, logo] = await Promise.all([
    font("inter-latin-500-normal.woff"),
    font("inter-latin-600-normal.woff"),
    font("instrument-serif-latin-400-italic.woff"),
    mark(),
  ]);
  const { lines } = homeContent.headline;

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          width: "100%",
          height: "100%",
          paddingLeft: 80,
          background: BLUE,
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.13) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.13) 1px, transparent 1px)",
          backgroundSize: `${GRID}px ${GRID}px`,
          color: "white",
          fontFamily: "Inter",
          fontWeight: 500,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "center", fontSize: 30 }}>
            Hi, I&apos;m
            <span style={{ fontFamily: "Instrument Serif", fontSize: 50, marginLeft: 12 }}>{SITE_NAME}</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 16 }}>
            {lines.map((line, i) => (
              <span
                key={line}
                style={
                  i === lines.length - 1
                    ? { fontFamily: "Instrument Serif", fontWeight: 400, fontSize: 118, lineHeight: 0.92 }
                    : { fontWeight: 600, fontSize: 112, lineHeight: 0.92, letterSpacing: "-0.045em" }
                }
              >
                {line}
              </span>
            ))}
          </div>
          <div style={{ display: "flex", fontSize: 28, marginTop: 40 }}>{SITE_TAGLINE}</div>
          <div style={{ display: "flex", alignItems: "center", fontSize: 26, fontWeight: 600, marginTop: 22 }}>
            <div style={{ width: 14, height: 14, borderRadius: 7, background: ORANGE, marginRight: 14 }} />
            {new URL(SITE_URL).hostname}
          </div>
        </div>
        {/* Out of the flow: a long job title must not push it off the card. */}
        <img
          src={logo}
          alt=""
          width={480}
          height={480}
          style={{ position: "absolute", right: 40, top: 45 }}
        />
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Inter", data: medium, weight: 500 },
        { name: "Inter", data: semibold, weight: 600 },
        { name: "Instrument Serif", data: serif, weight: 400 },
      ],
    },
  );
}
