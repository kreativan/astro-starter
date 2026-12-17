[← README](../README.md)

# Layout

`src/layouts/Layout.astro` is the page shell. Every [template](templates.md) wraps its sections in it.

```astro
<Layout lang={lang} title={content.title} description={content.description}>
  <Sections sections={content.sections} components={{ hero: Hero }} lang={lang} />
</Layout>
```

It renders:

- `<html lang>` and the `<head>`: charset, viewport, the font (`<Font>`, see [configuration](configuration.md)), the global CSS and the meta tags from `Meta.astro`.
- The header (site name, main menu, language switcher), `<main id="main">` with the page's content, and the footer (footer menu).
- It loads its own content for `lang`: `site`, `strings` and the `main` and `footer` menus. Templates don't pass them.

## Props

| Prop | Default | Does |
|------|---------|------|
| `lang` | `DEFAULT_LANG` | Page language: `<html lang>` and which content the header and footer load |
| `title` | site name | Page title. Shown as `Title \| Site name`. Empty: the site name alone (home page) |
| `description` | site description | Meta description, Open Graph and Twitter description |
| `image` | `SITE_IMAGE` | Social image: a path in `public/`, an absolute URL, or an image imported from `src/` |
| `type` | `"website"` | Open Graph type. Use `"article"` for blog posts |
| `canonical` | current URL | Canonical URL. Set it only when the page is a copy of another |
| `noindex` | `false` | Keeps the page out of search engines and out of `hreflang` links |
| `schema` | none | A schema.org object, written as JSON-LD (see below) |
| `scripts` | `[]` | Extra scripts for this page: files in `public/`, loaded with `defer` |
| `styles` | `[]` | Extra stylesheets for this page: files in `public/` |

```astro
<Layout
  lang={lang}
  title={content.title}
  description={content.description}
  image={content.image?.src}
  type="article"
  scripts={["/js/map.js"]}
  styles={["/css/map.css"]}
  noindex
>
```

## Meta tags

`Layout` passes `title`, `description`, `image`, `canonical`, `type`, `noindex` and `schema` to `src/components/global/Meta.astro`, which writes:

- `<title>` and the meta description
- the canonical URL and `hreflang` links for every language (once there are two)
- robots (`index, follow` or `noindex, nofollow`)
- Open Graph and Twitter card tags
- favicons and the sitemap link
- JSON-LD structured data, when `schema` is set

Absolute URLs are built from `SITE_URL`. Fallbacks, in order:

| Value | Page | Then | Then |
|-------|------|------|------|
| Site name | | `name` in `site/<lang>.json` | `SITE_NAME` |
| Description | `description` prop | `description` in `site/<lang>.json` | `SITE_DESCRIPTION` |
| Image | `image` prop | | `SITE_IMAGE` |

Don't add `<title>`, meta, Open Graph, JSON-LD or favicon tags anywhere else: set them through `Layout`.

## Structured data

Build a [schema.org](https://schema.org) object in the template and pass it as `schema`. `Meta.astro` writes it as `<script type="application/ld+json">`. The blog post template does this:

```astro
---
const url = new URL(Astro.url.pathname, Astro.site).href;
const schema = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: content.title,
  description: content.description,
  datePublished: content.publishedAt,
  inLanguage: lang,
  url,
};
---

<Layout lang={lang} title={content.title} description={content.description} type="article" schema={schema}>
```

For several types on one page, pass `{ "@context": "https://schema.org", "@graph": [organization, website] }`. Which types to use, and when, is in the `on-page-seo` skill.

## Scripts and styles

- Site-wide styles go in `src/assets/css/global.css` (Tailwind and design tokens). It's imported once, here.
- A script or stylesheet one page needs (a map, a slider library) goes in `public/` and is passed with `scripts` or `styles`, so other pages don't load it.
- A component's own script goes in a `<script>` tag inside the component: Astro bundles it and loads it only on pages that use the component. Keep long code in `src/lib/` and import it.
