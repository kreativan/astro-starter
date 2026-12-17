# Astro Starter

An Astro 7 starter for marketing sites, made to be built and maintained with AI coding agents (Claude Code, Cursor, Codex). The rules and skills are written for agents; the result is plain Astro any developer can work on.

**Includes:** Tailwind 4, content in JSON with two languages, SEO meta and sitemap, fonts through the Astro Fonts API, [submito](https://submito.kreativan.dev) forms, static or server build, and an `AGENTS.md` with skills for agents.

## Quick start

Requires Node.js 24 or newer.

```bash
npm create @kreativan/astro my-site
```

This downloads the starter, creates `.env` and installs dependencies (add `--git` to create a Git repository). Then:

```bash
cd my-site
npm run dev            # http://localhost:4321
```

Then ask your agent to build the site. It follows the `build-site` skill.

Working on the starter itself: clone this repo, then `npm install`, `cp .env.example .env` and `npm run dev`. The `create/` folder holds the `npm create` CLI ([create/README.md](create/README.md)) and is not copied into new sites.

## How it works

Text never lives in components. Each page has a JSON file per language, and data flows one way:

```
content (JSON)  ->  page (controller)  ->  template (view)  ->  section components
src/content/        src/pages/            src/templates/        src/components/
```

## Documentation

| Doc | What's in it |
|-----|--------------|
| [Pages (controllers)](docs/pages.md) | Load content for a language and render a template. Add a page |
| [Templates (views)](docs/templates.md) | Sections and section components. Add a section |
| [Layout](docs/layout.md) | Page shell, meta tags, per-page scripts and styles |
| [Languages (i18n)](docs/i18n.md) | Routes, content per language, links. Add a language |
| [Content](docs/content.md) | Content folders, pages, collections, loading. Add a collection |
| [Schemas](docs/schemas.md) | How content is checked, section schemas, shape rules |
| [Adding EmDash](docs/emdash.md) | Optional: move the content to the EmDash CMS |
| [Configuration](docs/configuration.md) | Environment variables, scripts, project structure |
| [Working with agents](docs/agents.md) | `AGENTS.md` and the skills |
