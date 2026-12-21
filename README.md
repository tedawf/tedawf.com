# raoufrezouali.com

The portfolio of Raouf Rezouali, Junior Systems & Network Administrator:
[raoufrezouali.com](https://raoufrezouali.com)

Built with Next.js (App Router), React, TypeScript, Tailwind CSS and three.js.

## Run it

Needs Node.js 20.9 or newer.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build, also type-checks
npm run lint
```

## Change the content

The text lives in JSON files, so most updates need no code:

| What                          | Where                     |
| ----------------------------- | ------------------------- |
| Headline, current role        | `src/data/home.json`      |
| Work experience               | `src/data/career.json`    |
| Education                     | `src/data/education.json` |
| Projects                      | `src/data/projects.json`  |
| Skills and the scrolling tape | `src/data/skills.json`    |
| Social links                  | `src/data/socials.json`   |
| Privacy policy                | `src/data/privacy.md`     |

`currentRole.company` in `home.json` has to match a `name` in `career.json`:
that is how the hero finds the link to the company.

Before adding a photo to `public/img`, remove its metadata. Phone photos carry
the GPS position where they were taken.

## Generated files

| Command          | Writes                             | From                 |
| ---------------- | ---------------------------------- | -------------------- |
| `npm run resume` | `public/resume.pdf`                | `resume/resume.html` |
| `npm run icons`  | favicon and app icons in `public/` | `scripts/logo.mjs`   |
| `npm run brand`  | GitHub images in `brand/`          | `scripts/logo.mjs`   |

`resume` and `brand` use a local Chrome or Edge; set `CHROME_PATH` if it is not
found. The link preview image is drawn at build time by
`src/app/opengraph-image.tsx`.

## Credits

MIT licensed, see [LICENSE.txt](LICENSE.txt). Started from the portfolio
template by Ang Wei Feng (Ted). Inter and Instrument Serif are under the SIL
Open Font License (`src/assets/fonts`).
