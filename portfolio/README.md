# Alpha Devs — Portfolio Site

Client-facing case study site. Dark cinematic glass, deliberately distinct from the
main marketing site at alphadevs.co. All content is served from the existing
backend and managed from the **Portfolio** tab in the admin dashboard.

```
portfolio/           this Next.js 16 app  (runs on :3002)
backend/             Express API          (runs on :3001)  → /api/portfolio
frontend/            main site + admin    (runs on :3000)  → admin Portfolio tab
```

## First run

```bash
# 1. Apply the database migration (from backend/)
cd backend
npx prisma migrate deploy      # or: npx prisma migrate dev --name add_portfolio
npx prisma generate

# 2. Start the API
npm run dev                    # :3001

# 3. Start the portfolio site
cd ../portfolio
npm install                    # picks up the new `geist` font package
npm run dev                    # :3002
```

Add projects at `http://localhost:3000/admin/dashboard` → **Portfolio**.

## Environment

Copy `.env.example` to `.env.local`:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Backend base URL (default `http://localhost:3001`) |
| `NEXT_PUBLIC_SITE_URL` | Public URL of this site, used for OG metadata |
| `NEXT_PUBLIC_MAIN_SITE_URL` | Main site, powers nav and CTA links |
| `NEXT_PUBLIC_PORTFOLIO_DEMO` | `true` renders placeholder projects when the API returns none. **Leave unset in production.** |

Demo mode exists so the layout can be reviewed before real case studies are
written. It only activates when the API returns zero projects, and while it is
active the site shows a "Preview content" banner so placeholder work can never be
mistaken for real client work. Delete `lib/demo.ts` once the archive is populated.

## API

Base path `/api/portfolio`.

| Method | Path | Notes |
| --- | --- | --- |
| `GET` | `/` | Published projects. Query: `featured=true`, `category=`, `limit=`, `includeDrafts=true` (admin) |
| `GET` | `/categories` | Distinct categories with counts |
| `GET` | `/:slug` | One project by slug (falls back to id) |
| `POST` | `/` | Create. Slug is generated from the title and de-duplicated |
| `PUT` | `/:id` | Full update — nested images/metrics/testimonial are replaced wholesale |
| `PATCH` | `/reorder` | Body `{ items: [{ id, order }] }` |
| `DELETE` | `/:id` | Cascades to images, metrics and testimonial |

Drafts are hidden from every public response unless `includeDrafts=true` is passed;
the admin is the only caller that does.

## Data model

`PortfolioProject` with three relations:

- `ProjectImage[]` — gallery, ordered, optional captions
- `ProjectMetric[]` — the `+240% / Conversion lift` result tiles
- `ProjectTestimonial?` — one quote per project, separate from the site-wide
  `Testimonial` model used on the main site

Plus client logo, per-project `brandColor` (tints the card glow and case study
accents), tech stack, services, live/case-study/repo links, and year, duration,
team size, industry.

## Pages

- `/` — hero, client logo marquee, featured bento, stats, filterable archive,
  capabilities, testimonials, CTA
- `/work/[slug]` — case study: hero media, meta strip, result tiles, overview with
  stack rail, challenge/solution/outcome, gallery, testimonial, next project

Both are statically generated and revalidate every 60s, so publishing in the admin
appears on the site within a minute without a redeploy.

## Design system

Monochrome editorial. Colour is deliberately scarce:

- **Ground / type**: `--color-ink` `#08080A` and `--color-bone` `#EDEBE6` (warm, closer
  to paper than to screen white). Everything else is a grey between them.
- **One accent**: `--color-signal` `#D9583B`, used a handful of times per page — the
  availability dot, the active filter marker, focus rings. Nothing else.
- **Client colour is contained**: a project's `brandColor` is ignored on the index and
  only appears on its own case study, where one project is on screen at a time. An
  earlier version tinted every card with its client's colour and the grid read as a
  swatch book.
- **Imagery is normalised**: `.duo` desaturates and dims every uploaded image, with
  colour returning on hover. This is what stops a wall of client screenshots from
  clashing, whatever gets uploaded through the admin.
- **Texture is real**: `public/noise.png` carries its speckles in the alpha channel and
  is animated in steps for film grain, plus a fixed vignette and a `.tooth` scanline.
  The previous attempt used `mix-blend-mode: overlay`, which collapses to nothing over
  a near-black page — it was in the CSS but invisible on screen.

The signature interaction is `components/WorkIndex.tsx`: the archive is a typographic
index, and hovering a row summons a preview that tracks the cursor. The preview is moved
by writing a transform straight to the node inside a `requestAnimationFrame` — putting
pointer coordinates into React state would re-render the whole list on every mousemove.
Keyboard focus anchors the same preview to the focused row.

## Notes for future work

- Component classes live in `@layer components` so Tailwind utilities always win at
  call sites. Grid items that hold `truncate` or mono text carry `min-w-0`, otherwise
  their min-content forces a track wider than the viewport on mobile.
- Fonts are self-hosted (`geist` package + `app/fonts/*.woff2`), so builds never
  depend on Google Fonts being reachable and there is no third-party request on
  first paint. Do not swap back to `next/font/google`.
- Images use plain `<img>` with Cloudinary `f_auto,q_auto,w_` transforms applied in
  `lib/media.ts` — better suited here than the Next image optimizer, since every
  asset is already on a CDN that can resize.
- Scroll reveals are progressive enhancement: the hidden start state is gated
  behind a `.js` class on `<html>`, so if JS fails every section still renders.
