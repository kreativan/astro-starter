---
name: on-page-seo
description: >-
  On-page SEO for this Astro starter: titles and meta descriptions, canonical
  and hreflang, Open Graph images, headings and alt text, schema.org JSON-LD,
  robots.txt, llms.txt and the sitemap, in every language. Use when building or
  reviewing pages for SEO, adding structured data, robots.txt or llms.txt,
  writing meta copy, launching a site, or when the user mentions SEO, rich
  results, search or AI crawlers.
---

# On-page SEO

Most of it is already wired. Fill in the content, then add only what the site
needs. Don't add tags by hand: everything in `<head>` goes through `<Layout>`
and `src/components/global/Meta.astro`.

## What the starter already does

| Piece | Where | Source |
|-------|-------|--------|
| `<title>` as `Page \| Site name` | `Meta.astro` | `meta.title` in the page JSON, `name` in `site.json` |
| Meta description | `Meta.astro` | `meta.description`, else `site.json` `description`, else `SITE_DESCRIPTION` |
| Canonical URL | `Meta.astro` | `SITE_URL` + the path |
| `hreflang` + `x-default` | `Meta.astro` | `src/data/languages.json`, once there are two |
| Open Graph + Twitter card | `Meta.astro` | title, description, `image` prop, else `SITE_IMAGE` |
| `robots` meta | `Meta.astro` | `noindex` prop on `<Layout>` |
| `<html lang>` | `Layout.astro` | the route's language |
| Sitemap | `@astrojs/sitemap` in `astro.config.mjs` | every built page; `/guidelines/` excluded |

`SITE_URL` must be the real production URL before launch, or canonical, Open
Graph, hreflang and sitemap URLs all point to `example.com`.

## 1. Titles and descriptions

Write them in the page JSON, for every language. Follow the house voice: plain
words, no hype.

```json
"meta": {
  "title": "Pricing",
  "description": "Three plans, billed monthly. Every plan includes support and a 14-day trial."
}
```

- **Title:** 30–60 characters with the site name. Unique per page. Say what
  the page is, main term first. The home page leaves it empty to show just the
  site name.
- **Description:** 70–155 characters. Unique per page. What the visitor gets,
  in one or two plain sentences. It is not a keyword list.
- Blog entries use their own `title` and `description`.
- Translate them; don't copy the default language.

## 2. Page content

- One `<h1>` per page, matching the title's topic. Then `h2`, `h3` in order,
  no skipped levels, never chosen for size (style with utilities instead).
- Link text says where it goes ("Pricing plans", not "Click here").
- Every content image has `alt` in the JSON. Decorative images get `alt=""`.
- Give images `width` and `height` (or use `<Image />`) so the layout doesn't
  shift. Don't lazy-load the first image on the page.
- Internal links use trailing slashes (`/about/`), the same form as the
  canonical URL.

## 3. Social images

- Default: a 1200×630 image in `public/og/`, set as `SITE_IMAGE`.
- Per page: `<Layout image="/og/pricing.jpg">`, or an image imported from
  `src/assets/`. Blog posts can store `"image": "/og/my-post.jpg"` in their JSON
  and pass it through the view.
- Keep important text away from the edges; some networks crop to a square.

## 4. Pages to keep out of search

`<Layout noindex>` for thank-you pages, internal tools and `/guidelines/`. Also
add the path to the `exclude` list of the sitemap filter in `astro.config.mjs`.
Don't block these in robots.txt as well: a page blocked there can't be crawled,
so its `noindex` is never seen.

## 5. robots.txt

Create `src/pages/robots.txt.js`. It uses `SITE_URL` (`site`), so the sitemap
line is always right:

```js
// robots.txt: allow everything, point to the sitemap.
export function GET({ site }) {
  const body = [
    "User-agent: *",
    "Allow: /",
    "",
    `Sitemap: ${new URL("sitemap-index.xml", site).href}`,
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
```

To block AI training crawlers, add a group per bot (`User-agent: GPTBot`,
`Disallow: /`), but only if the user asks. That also hides the site from those
companies' AI search.

## 6. llms.txt

A short Markdown map of the site for AI tools, served at `/llms.txt`. Create
`src/pages/llms.txt.js`. It builds the list from the content collections in
the default language, so it stays in sync:

```js
// llms.txt: the site and its pages, from the content collections.
import { getCollection, getEntry } from "astro:content";
import { DEFAULT_LANG, localePath } from "@src/lib/i18n";

const url = (site, path) => new URL(localePath(path), site).href;

export async function GET({ site }) {
  const info = (await getEntry("global", `${DEFAULT_LANG}/site`))?.data ?? {};
  const inLang = ({ id }) => id.startsWith(`${DEFAULT_LANG}/`);
  const name = (entry) => entry.id.slice(DEFAULT_LANG.length + 1);

  const pages = (await getCollection("pages", inLang))
    .sort((a, b) => (name(b) === "home") - (name(a) === "home"))
    .map((page) => {
      const slug = name(page);
      const path = slug === "home" ? "/" : `/${slug}/`;
      return `- [${page.data.meta.title || info.name}](${url(site, path)}): ${page.data.meta.description}`;
    });

  const posts = (await getCollection("blog", inLang))
    .sort((a, b) => a.data.sort - b.data.sort)
    .map((post) => `- [${post.data.title}](${url(site, `/blog/${name(post)}/`)}): ${post.data.description}`);

  const body = [
    `# ${info.name}`,
    "",
    `> ${info.description}`,
    "",
    "## Pages",
    "",
    ...pages,
    ...(posts.length ? ["", "## Blog", "", ...posts] : []),
    "",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
```

Adjust it to the site's collections. Leave out pages that are `noindex`.

## 7. Structured data (schema.org)

Add JSON-LD only where it describes what is really on the page. Use the
content JSON as the source, never text that isn't visible.

| Page | Type | When |
|------|------|------|
| Home | `Organization` (or `LocalBusiness`) + `WebSite` | Always, once. `LocalBusiness` only with a real address |
| Blog post | `BlogPosting` | Every post |
| Nested pages | `BreadcrumbList` | When the site has two or more levels |
| FAQ section | `FAQPage` | Only if the questions and answers are on the page |
| Product, event, recipe… | The matching type | Only if the page is about one |

Don't add `Review` or `AggregateRating` for the site's own business, and don't
mark up content that isn't on the page. Search engines ignore it or penalize it.

**One-time setup.** Add a `schema` prop to `Meta.astro`:

```astro
const { ..., schema } = Astro.props;
---
{schema && <script type="application/ld+json" set:html={JSON.stringify(schema)} />}
```

and pass it through `Layout.astro` (`schema` in the props and on `<Meta>`).
Then a view sets it:

```astro
---
// src/templates/blog-post.astro
const url = new URL(Astro.url.pathname, Astro.site).href;
const schema = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: content.title,
  description: content.description,
  datePublished: content.date,
  inLanguage: lang,
  url,
  mainEntityOfPage: url,
};
---
<Layout ... type="article" schema={schema}>
```

For several types on one page, pass `{ "@context": "https://schema.org",
"@graph": [organization, website] }`. Store organization details (legal name,
logo, address, phone, social profiles) in `src/content/global/<lang>/site.json`
and read them from there.

## 8. Languages

- Every language has its own title, description and alt text in its JSON.
- `hreflang` comes from `languages.json`. A page missing in one language still
  gets an `hreflang` link to it, which leads to a 404: translate every page, or
  tell the user which ones are missing.
- `inLanguage` in JSON-LD is the page's `lang`.

## 9. Verify

- [ ] `SITE_URL` is the production URL
- [ ] Every page in every language has a unique title (≤ 60 chars) and
      description (70–155 chars)
- [ ] One `<h1>` per page; heading levels in order
- [ ] Every content image has alt text
- [ ] `astro build` passes; `dist/robots.txt`, `dist/llms.txt` and
      `dist/sitemap-0.xml` exist and use the production URL
- [ ] `noindex` pages are missing from the sitemap and `llms.txt`
- [ ] JSON-LD is valid in https://validator.schema.org and, for rich results,
      https://search.google.com/test/rich-results
- [ ] View the built HTML of the home page and one inner page in each language:
      title, description, canonical, hreflang, `og:image`
