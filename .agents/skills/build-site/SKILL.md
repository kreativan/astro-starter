---
name: build-site
description: >-
  Build a new website on this Astro starter: from scratch (a brief), from an
  example or reference design, or by converting an existing site or URL to
  Astro. Covers choosing the design source, reusing the original assets,
  mapping sections to components, env setup, page-by-page build and
  verification, ending with project-handoff. Use when the user asks to "build
  a site", "create the website", "convert this site/URL to Astro", "rebuild
  this page", or starts a new project from this starter. Not for small edits
  to an existing page.
---

# Build a site

The starter gives you `Layout` (head, header, `<main>`, footer), `Meta` (SEO
tags), Tailwind 4 with tokens in `src/assets/css/global.css`, the Inter font,
content collections in two languages (`/` and `/bg/`) and env-driven site
settings. Follow the conventions in `AGENTS.md` throughout. This skill is the
workflow around them. All copy goes in `src/content/`: follow the
[content-structure](../content-structure/SKILL.md) skill.

The demo content (home, about and blog pages, the `bg` language) is an example.
Step 3 removes what the new site doesn't need.

## 1. Identify the mode

| Mode | Input | Design source |
|------|-------|---------------|
| **From scratch** | A brief, maybe some content | New design: use the [frontend-design](../frontend-design/SKILL.md) skill |
| **From an example** | A reference site, screenshot, Figma file or template | The example. Match it, do not reinvent it |
| **Convert** | An existing project, its files, or a URL | The original. Reproduce it faithfully |

Only the **from scratch** mode uses `frontend-design`. In the other two modes,
ignore it: the source's design wins, including choices that skill would call
generic.

If the mode, page list or content is unclear, ask before building.

## 2. Gather the inputs

- **Pages:** list every route and its sections, in order. Confirm the list with
  the user.
- **Languages:** which ones, and which is the default (`SITE_LANG`). Confirm
  with the user.
- **Content:** real copy, images, links. Use placeholders only where content is
  missing, and list them in the final summary.
- **Convert / example:** collect the source files. For a URL, read the page
  (fetch or browser), take screenshots of desktop and mobile, and download the
  assets the user owns or has the rights to use.

## 3. Set up the project

- Fill in `.env` (see `.env.example`): `SITE_URL`, `SITE_LANG`, `ASTRO_SSR`.
  `.env` is for deploy settings only. Add new ones (form endpoints, keys) to
  the `env.schema` in `astro.config.mjs` and to `.env.example`.
- Write the site `name`, `description` and default social `image` in
  `src/content/site/<lang>.json`, per language. Never in `.env`.
- Set the languages in `src/data/languages.json` and give each one a folder in
  every `src/content/` collection.
- **Remove the demo content** the site doesn't use:
  - Pages: the JSON in `src/content/pages/<lang>/`, the controller in
    `src/pages/[...lang]/`, the view in `src/templates/`, and their section
    components (`src/components/home/`, `src/components/blog/`).
  - The blog, if the site has none: `src/content/blog/`, `blog` in
    `src/content.config.js`, `src/pages/[...lang]/blog/` and the blog views.
  - Languages: the `bg` entry in `languages.json` and every `bg` folder in
    `src/content/`.
  - Links to removed pages in `menus/<lang>/main.json` and `footer.json`, in every language.
  - Section schemas in `src/lib/schemas.js` and `strings/<lang>.json` labels the site no longer uses.
  - Keep `ui/` components the new site still uses; delete the rest.
- Replace `public/favicon.svg` and `public/favicon.ico` if the brand has its own.
- Put the default social image (1200×630) in `public/og/` and set it as
  `image` in every `site/<lang>.json`.

## 4. Design tokens and assets

**From scratch:** run the frontend-design planning pass, then write the result
into the `@theme` tokens in `src/assets/css/global.css`. Replace the starter
values rather than adding a second set. Swap the font if the plan calls for
it: change the entry in `fonts` in `astro.config.mjs` and the `<Font>` in
`Layout.astro`, and point `--font-sans` at its CSS variable.

**Convert / example:** reuse the original assets. Do not redraw icons, retype
SVGs or rebuild CSS from scratch.

| Source asset | Where it goes |
|--------------|---------------|
| Fonts | `fonts` in `astro.config.mjs` (Google, or `fontProviders.local()` with files in `src/assets/fonts/`) + `<Font>` in `Layout.astro` |
| Colors, fonts, radii from the source CSS | `@theme` tokens in `src/assets/css/global.css`, using the source's values |
| Base element styles | `@layer base` in `src/assets/css/global.css` |
| Section and component styles | Tailwind utilities in the matching component |
| Vendor CSS/JS (slider, lightbox…) | npm package if one exists, otherwise `public/` + Layout `styles` / `scripts` props |
| Custom JS | `src/lib/`, imported from a component `<script>` |
| Images referenced from content JSON | `public/images/`, path and alt text in the JSON |
| Images used directly in a component (logo, decoration) | `src/assets/` with `<Image />` from `astro:assets` |
| Images referenced by URL or CSS | `public/` |

## 5. Map the structure

Before writing pages, write down the component map and check it against the
AGENTS.md component rules:

```
global/   Header (nav, language switcher), Footer
ui/       Button, Card, ... (used by 2+ sections)
home/     Hero, feature-grid/FeatureGrid + Card, Testimonials, CtaBand
about/    ...
```

- One component per section. A section with subcomponents gets a folder.
- A piece used in two or more sections, or on two or more pages, goes in `ui/`.
- Repeated items are an array in the page's JSON, rendered with `.map()`.
- Each section is an entry in the page's `sections` list, with a `type` and a
  schema in `src/lib/schemas.js`. Keep its fields flat (content-structure
  skill, shape rules).

## 6. Build page by page

- Each page is content in `src/content/pages/<lang>/`, a controller in
  `src/pages/[...lang]/` and a view in `src/templates/`. Controllers load it
  with `src/lib/content.js`; sections get their content through props. A new
  collection gets a schema in `src/lib/schemas.js` and a line in
  `src/content.config.js`.
- Write `title` and `description` in the page's JSON, for every
  language. The view passes them, and `image` where it makes sense, to
  `<Layout>`. Do not add meta tags anywhere else.
- Forms use the [submito](../submito/SKILL.md) skill.
- Style with Tailwind utilities and the token utilities (`bg-primary`). A value
  that repeats across components becomes a new token in `@theme`.
- After each page: `astro build`, then check it in the browser at desktop and
  mobile widths. For conversions, compare it side by side with the original.

## 7. Finish

1. `npm run check` and `astro build` pass with no errors.
2. Run the [on-page-seo](../on-page-seo/SKILL.md) checks: titles, descriptions,
   headings, alt text, robots.txt, llms.txt and structured data.
3. Every page from step 2 exists and works on mobile. Keyboard focus is visible.
4. Run the [project-handoff](../project-handoff/SKILL.md) skill. The build is
   not done until its checklist passes.

## Checklist

- [ ] Mode identified; `frontend-design` used only for from-scratch builds
- [ ] Page list confirmed with the user
- [ ] Languages and the default language confirmed with the user
- [ ] `.env`, `.env.example` and `env.schema` agree; name, description and image in `site/<lang>.json`
- [ ] Demo content the site doesn't use is removed: pages, blog, `bg`, menu links
- [ ] Original assets reused (convert / example); nothing redrawn
- [ ] Tokens live in `@theme` in `src/assets/css/global.css`; no repeated arbitrary values
- [ ] Every section is its own component, in the right folder
- [ ] All copy is in `src/content/`, for every language; editable content in `site`, `menus`, `pages` or a collection, fixed labels in `strings`
- [ ] Every page has `title` and `description` in its JSON, in every language
- [ ] on-page-seo checks pass
- [ ] Placeholders listed for the user
- [ ] `npm run check` and `astro build` pass; pages checked in the browser
- [ ] project-handoff completed
