# Agentic Astro Website

An Astro 7 starter for marketing sites, set up to be built and maintained with AI coding agents (Cursor, Claude Code, Codex). The conventions, skills and handoff process are written for agents. The result is plain Astro that any developer can work on.

## What's included

- **Layout and SEO:** `Layout.astro` renders the head, header, `<main>` and footer. `Meta.astro` handles the title, description, canonical URL, Open Graph, Twitter card, robots and favicons.
- **Styles:** Tailwind 4. Design tokens in `@theme` in `src/assets/css/global.css`, utilities in markup.
- **Content:** JSON files in `src/content/`, per language, loaded as Astro content collections.
- **Multilingual:** `SITE_LANG` is served at `/`, every other language in `src/data/languages.json` at `/<lang>/`.
- **Fonts:** Inter through the Astro Fonts API (`fonts` in `astro.config.mjs`), downloaded at build time and served from the site.
- **Forms:** [submito](https://submito.kreativan.dev) for AJAX forms with validation and captchas.
- **Sitemap:** `@astrojs/sitemap`, with `/guidelines/` excluded.
- **Static or SSR:** static by default, SSR with the Node adapter when `ASTRO_SSR=1`.
- **Agent setup:** `AGENTS.md` and skills in `.agents/skills/` (see below).

## Content and languages

All text lives in JSON files, one folder per language. Components hold no copy.

```
src/content/
  global/<lang>/site.json, main-menu.json, footer.json
  pages/<lang>/home.json, about.json, blog.json
  blog/<lang>/<slug>.json
```

Each folder is an [Astro content collection](https://docs.astro.build/en/guides/content-collections/), registered in `src/content.config.js`. Content is read at build time: in dev, edits show on save; in production, rebuild to publish them.

A page is a controller and a view, plus its content. Data flows one way:

```
page = controller         ->  template = view          ->  sections
src/pages/[...lang]/          src/templates/                src/components/
loads the JSON                Layout + sections in order    get text through props
```

| File | Job |
|------|-----|
| `src/pages/[...lang]/about.astro` | Controller: loads the JSON, renders the view. No markup |
| `src/templates/about.astro` | View: `<Layout>` and the sections, in order. No data loading |
| `src/content/pages/<lang>/about.json` | The text |

```astro
---
import { getEntry } from "astro:content";
import Template from "@src/templates/about.astro";
import { DEFAULT_LANG, langPaths } from "@src/lib/i18n";

export const getStaticPaths = langPaths;

const { lang = DEFAULT_LANG } = Astro.params;
const page = await getEntry("pages", `${lang}/about`);
---

<Template lang={lang} content={page?.data} />
```

The controller only loads data. The view only lays it out, and passes each JSON key to its section:

```astro
---
// src/templates/about.astro
import Layout from "@src/layouts/Layout.astro";
import PageHeader from "@src/components/ui/PageHeader.astro";
import Prose from "@src/components/ui/Prose.astro";

const { lang, content } = Astro.props;
---

<Layout lang={lang} title={content.meta.title} description={content.meta.description}>
  <PageHeader {...content.header} />
  <Prose paragraphs={content.body} />
</Layout>
```

Section components never import content. They get it through props, so the same markup serves every language.

`[...lang]` makes one controller serve every language: `SITE_LANG` at `/about/`, the others at `/<lang>/about/`. In JSON, write links without a language (`/about/`); components add it with `localePath()` from `src/lib/i18n.js`.

### Add a language

1. Add it to `src/data/languages.json`: `{ "code": "de", "name": "Deutsch" }`.
2. Copy every `en` folder in `src/content/` to `de`.
3. Translate the values. Keys and file names stay the same.

The language switcher and `hreflang` tags pick it up. A missing file fails the build.

### Add a collection

1. Put the entries in `src/content/<name>/<lang>/<slug>.json`.
2. Register it in `src/content.config.js`: `news: json("news"),`.
3. Add a list and an entry route. Copy `src/pages/[...lang]/blog/`.

## Requirements

- Node.js 24 or newer

## Create a new site

```bash
npx create-agentic-astro-website my-site
```

The command downloads the starter, creates `.env` and installs dependencies. It does not create a Git repository unless you pass `--git`. See [`create/README.md`](create/README.md). The CLI lives in `create/` and is not copied into new projects.

## Getting started (this repo)

```bash
npm install
cp .env.example .env   # then fill in the values
npm run dev            # http://localhost:4321
```

## Environment variables

| Variable | Default | Description |
|----------|---------|-------------|
| `SITE_URL` | `http://localhost:4321` | Production URL. Used for canonical URLs, Open Graph URLs and the sitemap |
| `SITE_LANG` | `en` | Default language, served at `/` |
| `SITE_NAME` | `Agentic Astro Website` | Page titles (`Page \| Site name`), `og:site_name`, header and footer |
| `SITE_DESCRIPTION` | empty | Fallback meta description for pages that don't set one |
| `SITE_IMAGE` | empty | Fallback social image: a path in `public/` or an absolute URL, ideally 1200×630 |
| `ASTRO_SSR` | `0` | `1` builds for SSR with the Node adapter, `0` builds a static site |

The site variables are validated by `env.schema` in `astro.config.mjs`. Read them in components with `import { SITE_NAME } from "astro:env/server"`.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the dev server |
| `npm run build` | Build to `dist/` |
| `npm run preview` | Preview the static build |
| `npm run check` | Type-check `.astro` and `.ts` files |
| `npm run start` | Run the SSR build (`ASTRO_SSR=1`) on `0.0.0.0:4321` |

## Project structure

```
src/
  content/               All site content, per language
  data/                  languages.json
  assets/
    css/global.css       Tailwind, design tokens (@theme), base styles
  components/
    global/              Header, Footer, Meta
    ui/                  Reusable UI components
    <page>/              Sections of one page (e.g. home/Hero.astro)
  layouts/Layout.astro   Page shell
  lib/                   i18n.js (languages, URLs), other helpers
  pages/                 Controllers: load content, render a view
  templates/             Views: Layout and sections
public/                  Static files served as-is
```

## Working with agents

`AGENTS.md` holds the rules every agent follows: where components go, styling, env vars, SEO and how to verify work. Skills in `.agents/skills/` cover the bigger tasks (`.claude/skills` is a symlink to the same folder):

| Skill | Purpose |
|-------|---------|
| `build-site` | Build a new site from scratch, from an example, or by converting a site or URL |
| `content-structure` | Where content lives; adding pages, collections and languages |
| `frontend-design` | Design direction for from-scratch builds |
| `on-page-seo` | Titles, descriptions, schema.org, robots.txt, llms.txt, pre-launch SEO check |
| `submito` | Wire up forms |
| `project-handoff` | Finish the build: writes `DESIGN.md`, a `/guidelines/` page of base primitives and a project-specific `AGENTS.md` |

A typical flow: ask the agent to build the site (it follows `build-site`). When the pages are done, it runs `project-handoff`, which documents the base styles for the next person or agent.

### Updating skills

- `submito` ships with the npm package. After upgrading `submito`, run `npx submito skill --codex` to refresh `.agents/skills/submito`.
- `frontend-design` comes from [anthropics/skills](https://github.com/anthropics/skills) and is tracked in `skills-lock.json`.
- `build-site`, `content-structure`, `on-page-seo` and `project-handoff` belong to this starter. Edit them in place.
