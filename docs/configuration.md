[← README](../README.md)

# Configuration

## Environment variables

Set in `.env` (see `.env.example`).

| Variable | Default | Description |
|----------|---------|-------------|
| `SITE_URL` | `http://localhost:4321` | Production URL, for canonical URLs, Open Graph and the sitemap |
| `SITE_LANG` | `en` | Default language, served at `/` |
| `SITE_NAME` | `Agentic Astro Website` | Fallback site name; `site/<lang>.json` overrides it |
| `SITE_DESCRIPTION` | empty | Fallback meta description |
| `SITE_IMAGE` | empty | Fallback social image: a path in `public/` or a URL, ideally 1200×630 |
| `ASTRO_SSR` | `0` | `1` builds for a Node server, `0` builds a static site |

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the dev server |
| `npm run build` | Build to `dist/` |
| `npm run preview` | Preview the static build |
| `npm run check` | Type-check the project |
| `npm run start` | Run the server build (`ASTRO_SSR=1`) on port 4321 |

## Project structure

```
src/
  content/               All text, per language
  data/languages.json    Languages
  assets/css/global.css  Tailwind, design tokens (@theme), base styles
  components/
    global/              Header, Footer, Meta
    ui/                  Reusable components (Button, Sections, ...)
    <page>/              Sections of one page (home/Hero.astro)
  layouts/Layout.astro   Page shell: head, header, main, footer
  lib/
    content.js           Loads content
    schemas.js           Shape of the content
    i18n.js              Languages and localized URLs
  pages/                 Controllers
  templates/             Views
public/                  Static files
```
