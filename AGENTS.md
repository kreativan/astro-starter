## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

On Windows, Astro does not background the server automatically. Pass `--background` yourself.

## Project

Import app files with the `@src/` alias.

## Starting a new site

To build a site from scratch, from an example, or by converting an existing site or URL, follow the [build-site](.agents/skills/build-site/SKILL.md) skill.

## Environment

Deploy settings come from `.env` (see `.env.example`). Never commit `.env`. Site name, description and default social image are content: they live in `src/content/site/<lang>.json`, per language, not in `.env`.

| Variable | Used for |
|----------|----------|
| `SITE_URL` | `site` in `astro.config.mjs`: canonical URLs, Open Graph URLs, sitemap |
| `SITE_LANG` | Default language, served at `/`. Defaults to `en` |
| `ASTRO_SSR` | `1` = SSR with the Node adapter, `0` = static build |

- Read env variables in components with `import { SITE_LANG } from "astro:env/server"`.
- A new variable goes in `env.schema` in `astro.config.mjs` and in `.env.example`. Only deploy settings (URLs, endpoints, keys, build mode) go in `.env`; anything a visitor reads goes in `src/content/`.
- `src/content/site/<lang>.json` holds `name` (page titles, `og:site_name`, header, footer), `description` (fallback meta description) and optional `image` (fallback social image: a path in `public/` or an absolute URL).

## Content

All content is JSON in `src/content/`, per language, validated by the schemas in `src/lib/schemas.js`. Load it only through `src/lib/content.js` (`getPage("home", lang)`, `getMenu("main", lang)`, `getEntries("blog", lang)`, ...: name first, language last), never from `astro:content` directly. Language helpers (`localePath`, `langPaths`) are in `src/lib/i18n.js`. No user-facing text in `.astro` files. Follow the [content-structure](.agents/skills/content-structure/SKILL.md) skill.

The content shape is kept flat so the site can move to the EmDash CMS by rewriting `src/lib/content.js` only. Keep to the shape rules in the content-structure skill.

```
src/content/site/<lang>.json
src/content/strings/<lang>.json
src/content/menus/<lang>/{main,footer}.json
src/content/pages/<lang>/home.json
src/content/<collection>/<lang>/my-post.json
src/data/languages.json
```

## Conventions

### TypeScript

- This is a marketing site. Do not define custom TypeScript types or interfaces. Let Astro and the compiler infer types.

### Components

| Kind | Where |
|------|--------|
| Global chrome (header, footer, navbar, language switcher) | `src/components/global/` |
| Reusable generic UI | `src/components/ui/` |
| One page’s sections | `src/components/<page>/` |

Split each page section into its own component.

- A simple section is a single file: `src/components/home/Hero.astro`.
- A complex section that has subcomponents gets its own folder. The folder is the section name; the entry file and its pieces live inside it:

```
src/components/home/feature-grid/FeatureGrid.astro
src/components/home/feature-grid/Card.astro
```

### Pages and templates

- Pages are controllers: `src/pages/[...lang]/` loads content with `src/lib/content.js` and renders a view. No markup.
- Templates are views: `src/templates/` render the page's `sections` with `<Sections>` inside `<Layout>`. No data loading. `Layout` already renders the header, `<main>` and the footer.
- Section components get content through props.

### JavaScript

- Do not put long JavaScript in `astro.config`, a component, or a layout.
- Put custom helpers in `src/lib/` and import them.

### Forms

- Submit forms with `submito` (npm). Follow the [submito](.agents/skills/submito/SKILL.md) skill.

### Repeating items

- For sliders, lists, and any repeated markup, put the items in an array in the content JSON and render them with `.map()`. Do not copy the same HTML block once per item.

## Styling

- Tailwind 4. `src/assets/css/global.css` imports Tailwind and holds the design tokens in `@theme`, the `container` utility and a few base styles. There is no `tailwind.config.js`.
- Style with utility classes in markup. Use the token utilities (`bg-primary`, `text-muted-foreground`, `border-border`), not arbitrary colors. A value that repeats across components becomes a new token in `@theme`.
- Use a scoped `<style>` only for what utilities can't express (keyframes, complex selectors).
- A class list repeated across files becomes a component in `src/components/ui/` (like `Button.astro`), not an `@apply` class.
- Wrap content in `.container` for the standard width and side padding.
- Fonts use the Astro Fonts API: add them to `fonts` in `astro.config.mjs` (Google by default, `fontProviders.local()` for files in `src/assets/fonts/`), load them with `<Font cssVariable="…" />` in `Layout.astro`, and point `--font-sans` in `global.css` at the variable.

## Head and SEO

- Set `title`, `description` and optionally `image`, `type` and `noindex` on `<Layout>`. It passes them to `src/components/global/Meta.astro`.
- Do not add `<title>`, meta, Open Graph or favicon tags anywhere else.

## Verify

Before reporting work as done:

- `npm run check` (types) and `astro build` pass.
- UI changes: check the page in the browser at desktop and mobile widths.

## Skills

| Skill | Use when |
|-------|----------|
| [build-site](.agents/skills/build-site/SKILL.md) | Building a new site from scratch, from an example, or converting a site or URL |
| [frontend-design](.agents/skills/frontend-design/SKILL.md) | Only when designing a new site from scratch. Ignore it when converting, following an example, or changing an existing design |
| [content-structure](.agents/skills/content-structure/SKILL.md) | Writing content, adding a page, collection or language |
| [on-page-seo](.agents/skills/on-page-seo/SKILL.md) | Meta copy, structured data, robots.txt, llms.txt, launch and SEO reviews |
| [submito](.agents/skills/submito/SKILL.md) | Adding or fixing a form |
| [add-emdash](.agents/skills/add-emdash/SKILL.md) | Only when the user asks to add the EmDash CMS (admin for editors) |
| [project-handoff](.agents/skills/project-handoff/SKILL.md) | After the build is done, or after a large redesign |

Skills live in `.agents/skills/`. `.claude/skills` is a symlink to it, so edit only `.agents/skills/`.

## Finishing a build

When every page is built and `astro build` passes, run the [project-handoff](.agents/skills/project-handoff/SKILL.md) skill. It writes a short `DESIGN.md` and `/guidelines/` page with the base primitives (colors, type, space, surfaces) and rewrites this file.

Do not report the project as finished until then.

## Documentation

Full documentation: https://docs.astro.build

When the Astro docs MCP tool (`search_astro_docs`) is available, use it to check Astro APIs before relying on memory. This project runs Astro 7, and older patterns may be outdated.

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
- [Environment variables](https://docs.astro.build/en/guides/environment-variables/)
