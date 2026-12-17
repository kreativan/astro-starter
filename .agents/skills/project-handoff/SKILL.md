---
name: project-handoff
description: >-
  Final step after building or converting a site on this Astro starter. Writes a
  short DESIGN.md and a simple /guidelines/ page with the base primitives only
  (colors, typography, spacing, radii, base elements), then rewrites AGENTS.md
  for this project. Use when the site build is done, when the user asks to
  "hand off", "document" or "finalize" the project, or asks for a style guide,
  DESIGN.md or guidelines page. Re-run it after a large redesign.
---

# Project handoff

Keep it very simple: document the base primitives, nothing else. No component
catalogue, no section recipes, no layouts.

Write from the code. If the code and the design disagree, document the code and
tell the user.

## 1. DESIGN.md

Under 80 lines. Real token names and values from `@theme` in
`src/assets/css/global.css`, plus the Tailwind defaults the site relies on
(type scale, spacing):

- **Colors:** token, value, what it is for.
- **Typography:** font family and weights (from `fonts` in `astro.config.mjs`,
  mapped to `--font-sans` in `global.css`), sizes, line heights.
- **Space:** spacing scale, container width.
- **Surfaces:** radii, borders, shadows if any.

Repeated arbitrary values (`text-[#…]`, `p-[13px]`) are missing tokens: list
them and ask the user before adding any.

## 2. Guidelines page

One file, `src/pages/guidelines/index.astro`, styled with Tailwind utilities
like the rest of the site:

- Color swatches.
- Type scale: headings, body, small, link.
- Spacing scale and radii.
- Base elements the site styles globally (button, form fields), if any.

Rules:

- Render from the CSS variables and token utilities, with the token names in an
  array and `.map()`. Never type a value twice.
- `<Layout title="Guidelines" noindex>`, excluded in the sitemap filter in
  `astro.config.mjs`, not linked from the header or footer.
- English, plain strings. This page does not use `src/content/` or
  `src/lib/content.js`, so it stays out of the EmDash seed (add-emdash).
- It is the one exception to "pages are controllers" and "no user-facing text
  in `.astro` files": markup and text live in this single file, no template.

## 3. AGENTS.md

Keep it short.

- Project overview: brand, purpose, routes, languages, anything unusual.
- Content overview: the collections in `src/content/` and the section types
  each page uses (from `src/lib/schemas.js`). Point to the content-structure
  skill for changes.
- "Read `DESIGN.md` before changing UI. Live at `/guidelines/`."
- Remove the "Starting a new site" and "Finishing a build" sections.
- In the Skills table, remove the `build-site` and `frontend-design` rows. Keep
  `content-structure`, `on-page-seo`, `submito`, `add-emdash` and
  `project-handoff` (re-run it after a large redesign).
- Keep Development, Project, Environment (names only, never values such as
  `ASTRO_SSR`'s), Content, Conventions, Styling, Head and SEO, Verify, Skills
  and Documentation.

## 4. Verify

- [ ] Every token in `DESIGN.md` exists in the code with the same value
- [ ] `/guidelines/` renders, is `noindex` and is missing from the sitemap
- [ ] `/guidelines/` imports nothing from `src/content/` or `src/lib/content.js`
- [ ] `npm run check` and `astro build` pass

Finish with a short summary of the files written and any mismatches.
