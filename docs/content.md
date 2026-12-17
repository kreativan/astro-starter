[← README](../README.md)

# Content

All text is JSON in `src/content/`, one file or folder per language. Components and templates hold no text.

```
src/content/
  site/<lang>.json              Site name and description
  strings/<lang>.json                Fixed labels: skip link, "Read more", "All rights reserved"
  menus/<lang>/main.json        Menu links (footer.json for the footer)
  pages/<lang>/<page>.json      One file per page
  blog/<lang>/<slug>.json       One file per post
```

| Folder | Holds |
|--------|-------|
| `site/` | Site `name`, `description` and optional default social `image` (a path in `public/` or a URL, ideally 1200×630) |
| `strings/` | Labels the design needs. Not content an editor changes |
| `menus/` | Link lists: `{ "items": [{ "label": "About", "url": "/about/" }] }` |
| `pages/` | Each page's meta and sections |
| `blog/`, ... | Collections: one file per entry, the file name is the URL slug |

Each folder is an [Astro content collection](https://docs.astro.build/en/guides/content-collections/), registered in `src/content.config.js` and checked by a [schema](schemas.md). Content is read at build time: in dev, edits show on save; in production, rebuild to publish.

## Pages

A page file has its meta and an ordered list of sections:

```json
{
  "title": "About",
  "description": "Why this starter exists.",
  "sections": [
    { "type": "pageHeader", "title": "About this starter", "lead": "A small, clear base." },
    { "type": "prose", "body": ["First paragraph.", "Second paragraph."] }
  ]
}
```

- `title` and `description` are the page's meta tags. On the home page, leave `title` empty to use the site name.
- Each section has a `type`, which picks its component in the [template](templates.md), and its fields, which become the component's props.

## Collection entries

```json
{
  "sort": 1,
  "title": "Why we keep content in JSON",
  "description": "Short summary for lists and meta tags.",
  "publishedAt": "2026-12-10",
  "body": ["First paragraph.", "Second paragraph."]
}
```

Lists are ordered by `sort`. Long text is an array of paragraphs, plain strings only.

## Loading content

Only through `src/lib/content.js`, never from `astro:content` directly. Name first, language last:

| Function | Returns |
|----------|---------|
| `getPage("about", lang)` | `{ title, description, sections }` |
| `getPages(lang)` | Every page, with its `name` |
| `getSite(lang)` | `{ name, description }` |
| `getStrings(lang)` | `{ skipLink, readMore, ... }` |
| `getMenu("main", lang)` | `{ items: [{ label, url }] }` |
| `getEntries("blog", lang)` | Entries with their `slug`, sorted by `sort` |
| `getEntryBySlug("blog", slug, lang)` | One entry with its `slug` |
| `entryPaths("blog")` | `getStaticPaths()` for an entry route |
| `notFound(Astro)` | What a controller returns when content is missing |

Missing content returns `undefined`; the [controller](pages.md) then returns `notFound(Astro)`. Because nothing else reads content, the source can change later (a CMS, see [EmDash](emdash.md)) by rewriting this one file.

## Add a collection

For news, projects and other lists of entries:

1. Entries in `src/content/news/<lang>/<slug>.json`.
2. A schema in `src/lib/schemas.js` and one line in `src/content.config.js`: `news: json("news", schemas.news),`.
3. A list and an entry route: copy `src/pages/[...lang]/blog/`.
