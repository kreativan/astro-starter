[← README](../README.md)

# Adding EmDash (optional)

[EmDash](https://docs.emdashcms.com) is an Astro CMS: an admin at `/_emdash/admin` where editors change content, stored in a database. The starter doesn't include it, but a finished site can move to it without touching the design.

## Why it's easy

- **One loader.** Pages and the layout load content only through `src/lib/content.js`. Moving to EmDash rewrites the functions in that file, with the same names and return shapes.
- **Flat content.** The [schema](schemas.md) shape rules keep every field mappable to an EmDash field.
- **Server build ready.** EmDash needs a server; the Node adapter is already set up.

## What maps to what

| Starter | EmDash |
|---------|--------|
| `pages/<lang>/<page>.json` | A `pages` collection; `sections` become blocks |
| A section schema | A block type |
| `blog/` and other collections | One collection each |
| `menus/` | Menus |
| `site/` | Site settings |
| Paragraph arrays | Rich text |
| `strings/` | Stays JSON |
| Each language | A linked translation of the entry |

## What changes

- `src/lib/content.js`: reads from EmDash.
- `astro.config.mjs`: server output, the EmDash integration, Astro's `i18n` config.
- `Prose.astro`: renders rich text.
- `src/content/`: imported into the database, then removed (except `strings/`).

Templates, section components and URLs stay the same.

## How

Ask the agent to add EmDash. It follows the `add-emdash` skill (`.agents/skills/add-emdash/SKILL.md`): set up EmDash, generate an import file from the JSON and the schemas, rewrite `content.js`, and check every page in every language.

Plan for hosting: a server with a persistent disk for the database and uploads (or PostgreSQL, or Cloudflare D1).
