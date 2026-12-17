---
name: add-emdash
description: >-
  Move a finished site built on this Astro starter from JSON content to the
  EmDash CMS (admin UI, editors, database): install and configure EmDash, turn
  src/content/ and src/lib/schemas.js into an EmDash seed, and rewrite
  src/lib/content.js to read from EmDash. Use only when the user asks to add
  EmDash, a CMS or an admin for editors to the site. Not for normal content
  work: that is the content-structure skill.
---

# Add EmDash

EmDash is an Astro-native CMS: an integration with an admin at
`/_emdash/admin`, content in a SQL database, queried from Astro code.
Docs: https://docs.emdashcms.com (index: https://docs.emdashcms.com/llms.txt).
Fetch only the page a step needs, and check APIs there before using them: the
names below were taken from the docs in December 2026.

The starter is built so that this move touches the loader, not the design:

| Stays | Changes |
|-------|---------|
| Templates, section components, `Sections.astro`, `strings/` JSON | `src/lib/content.js` (rewritten for EmDash) |
| URLs, `[...lang]` routes, `i18n.js`, `Meta.astro` | `astro.config.mjs` (SSR, integration, `i18n`) |
| | `Prose.astro` (renders rich text) |
| | `src/content/` except `strings/` (moved into the database) |

## 0. Check the project first

- `grep -rn "astro:content" src` lists only `src/lib/content.js` and
  `src/content.config.js`. Move any other loading into `content.js` first.
- `astro build` passes, so every JSON file matches `src/lib/schemas.js`.
- Ask the user: database and hosting (Node + SQLite on a server with a
  persistent disk is the default; PostgreSQL or Cloudflare D1 are options), and
  whether the existing content should be imported (default: yes).

## 1. Install and configure

Follow https://docs.emdashcms.com/deployment/nodejs/ (or `/deployment/cloudflare/`).
For Node:

```js
// astro.config.mjs
import emdash, { local } from "emdash/astro";
import { sqlite } from "emdash/db";

export default defineConfig({
  output: "server",
  adapter: node({ mode: "standalone" }),
  i18n: { defaultLocale: SITE_LANG || "en", locales: ["en", "bg"] }, // codes from src/data/languages.json
  integrations: [
    emdash({
      database: sqlite({ url: "file:./data/emdash.db" }),
      storage: local({ directory: "./data/uploads", baseUrl: "/_emdash/api/media/file" }),
    }),
    sitemap(/* ... */),
  ],
});
```

- EmDash needs SSR: remove the `ASTRO_SSR` switch and the static option, and
  update the `ASTRO_SSR` row in AGENTS.md and `.env.example`.
- `i18n`: EmDash reads Astro's `i18n` config for locales. Keep the default
  routing (`prefix-other-locales`, no `prefixDefaultLocale`): it matches the
  starter's URLs, and other strategies break the EmDash admin. The routes stay
  in `[...lang]`. After adding it, check that every URL in every language still
  answers 200 and nothing redirects.
- Env: add `EMDASH_ENCRYPTION_KEY` (`npx emdash secrets generate`) and
  `EMDASH_SITE_URL` (same as `SITE_URL`; setup fails without it in
  production) to `.env` and `.env.example`.
- Add `data/` to `.gitignore`. In production it must be a persistent volume.
- Exclude `/_emdash/` from the sitemap filter.

## 2. Content model and import (seed)

Write `scripts/emdash-seed.mjs`, which reads `src/content/` and
`src/lib/schemas.js` and writes `seed/seed.json`
(format: https://docs.emdashcms.com/themes/seed-files/). Field types:
https://docs.emdashcms.com/reference/field-types/.

| Starter | EmDash |
|---------|--------|
| `pages/<lang>/<name>.json` | Collection `pages`; entry slug = `<name>`; fields `title` (string), `description` (text), `image`, `sections` (blocks) |
| Each entry in `sections` of `schemas.js` | A block type in `blockTypes`; its fields from the section schema |
| `<collection>/<lang>/<slug>.json` | Collection `<collection>`, `urlPattern` `/<collection>/{slug}` |
| `z.string()` | `string` (`text` for descriptions and leads) |
| `z.number()` | `integer` or `number` |
| `z.boolean()` | `boolean` |
| `image` `{ src, alt }` | `image`; import the file with `$media` and `file` (path relative to the seed) |
| `paragraphs` (array of strings) | `portableText`: one `block` per paragraph |
| Array of flat items | `repeater` with `subFields` |
| `publishedAt` | The entry's own publish date (EmDash's `published_at`), not a field |
| `menus/<lang>/<menu>.json` | `menus` in the seed, name = `<menu>` (`main`, `footer`), per locale |
| `site/<lang>.json` | `settings`: `title`, `tagline`, and `image` as the default social image. Settings are one set for all languages |
| `strings/<lang>.json` | Not imported. Stays JSON |

Translations: each language is its own entry, linked to the default-language
entry (`translationOf`). Check in the seed docs how a seed links translations.
If the seed can't, import the default language with the seed, then create the
translations with `emdash content create <collection> --locale <lang>
--translation-of <id> ...` or the content API (see
https://docs.emdashcms.com/guides/internationalization/).

Before writing the block types, check in the field-types docs which field
types a block may hold. If a section uses one that it can't, tell the user
and propose a flatter section shape.

Apply and check:

```
npx emdash seed seed/seed.json --validate
npx emdash seed seed/seed.json --database ./data/emdash.db --on-conflict skip
npx emdash types
```

## 3. Rewrite src/lib/content.js

Keep every function name, argument order and return shape. Pages, Layout and
templates must not change. Querying: https://docs.emdashcms.com/guides/querying-content/.

| Function | EmDash |
|----------|--------|
| `getSite(lang)` | `getSiteSettings()` → `{ name: title, description: tagline }` |
| `getStrings(lang)` | Unchanged: `getEntry("strings", lang)` from `astro:content` (keep only `strings` in `content.config.js`) |
| `getMenu(name, lang)` | `getMenu(name, { locale: lang })` → `{ items: items.map(({ label, url }) => ({ label, url })) }` |
| `getPage(name, lang)` | `getEmDashEntry("pages", name, { locale: lang })` → `entry?.data` with `title`, `description`, `image`, `sections` |
| `getPages(lang)` | `getEmDashCollection("pages", { locale: lang })` → `{ name: data.slug, ...data }` |
| `getEntries(collection, lang)` | `getEmDashCollection(collection, { locale: lang, orderBy: { sort: "asc" } })` → `{ slug: data.slug, ...data, publishedAt: data.publishedAt }` |
| `getEntryBySlug(collection, slug, lang)` | `getEmDashEntry(collection, slug, { locale: lang })` → `{ slug, ...data }`, `undefined` when `entry` is null |
| `entryPaths(collection)` | Not used under SSR. Return `[]` |

- Each query returns `{ entry | entries, error }`. Log `error` and return
  `undefined` (or `[]`) so the controller answers 404 for a missing entry.
- Map sections back to `{ type, ...fields }` if EmDash returns blocks in
  another shape: `Sections.astro` and the components expect that shape.
- If `i18n.fallback` is set, a missing translation returns the default
  language. Only use fallback if the user wants that.

`Prose.astro`: `body` is now Portable Text. Render it with
`<PortableText value={body} />` from `emdash/ui`, inside the same wrapper and
classes.

## 4. Clean up

- Delete `src/content/` folders now in the database (`site`, `menus`, `pages`,
  collections). Keep `strings/`. Keep their schemas in `schemas.js` only if the seed
  script still needs them; otherwise remove them and the script.
- Update AGENTS.md and the content-structure skill: content is edited in the
  EmDash admin, `strings/` stays JSON, `seed/seed.json` holds the model
  (`npx emdash export-seed --database ./data/emdash.db > seed/seed.json` after
  model changes).
- Deployment: persistent volume for `data/`, `EMDASH_*` env vars, one running
  Node process (scheduled publishing runs in it).

## Check

- `npm run check` and `astro build` pass.
- Every page, post and language answers 200 with the same HTML as before the
  move (compare text, not class hashes). A missing slug or language answers 404.
- Edit a page section, a menu item and a post in the admin: the change shows on
  refresh, in the right language only.
- The admin at `/_emdash/admin` loads, and its setup completes with
  `EMDASH_SITE_URL` set.
