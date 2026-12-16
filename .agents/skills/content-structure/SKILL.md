---
name: content-structure
description: >-
  Where site content lives and how pages load it: JSON files in src/content/ per
  language, pages as controllers, templates as views. Use whenever writing or
  generating any content, adding a page, section, menu item, collection (blog,
  projects, ...) or language, or converting a site.
---

# Content structure

All content is JSON in `src/content/`, loaded through Astro content
collections. No user-facing text in `.astro` files. The exception is the
private `/guidelines/` page.

```
src/content/
  global/<lang>/site.json        name, description, skipLink
  global/<lang>/main-menu.json   label, languageLabel, items[{ label, href }]
  global/<lang>/footer.json      rights, links[{ label, href }]
  pages/<lang>/<page>.json       meta{ title, description }, one key per section
  <collection>/<lang>/<slug>.json
```

- File and folder names are kebab-case. `<slug>` is the URL slug and is the
  same in every language.
- Write internal links without a language prefix and with a trailing slash
  (`/about/`). Components run them through `localePath()`.
- A page file has one key per section, named after the component:
  `FeatureGrid.astro` reads `featureGrid`. Repeated items are arrays.
- Plain strings only, no HTML. For long text, use an array of paragraphs.
- Images: store the path to a file in `public/` and its alt text,
  `{ "src": "/images/team.jpg", "alt": "..." }`.
- Home page: leave `meta.title` empty to use the site name.
- Collection entries have a `sort` number; list pages order by it.
- Languages are listed in `src/data/languages.json` (`code`, `name`).

## Loading content

Use `astro:content` directly. An entry's id is `<lang>/<name>`:

```js
import { getCollection, getEntry } from "astro:content";

const page = await getEntry("pages", `${lang}/home`);        // page?.data
const menu = await getEntry("global", `${lang}/main-menu`);
const posts = await getCollection("blog", ({ id }) => id.startsWith(`${lang}/`));
const slug = post.id.slice(lang.length + 1);
```

Each folder in `src/content/` is a collection registered in
`src/content.config.js`. Content is read at build time; in dev, edits show on
save. Never import JSON files directly.

## Flow

```
page (controller)  ->  template (view)      ->  section components
loads JSON             Layout + sections      props only, no content imports
```

| File | Job |
|------|-----|
| `src/pages/[...lang]/<page>.astro` | Controller: load content for the language, render the view. No markup |
| `src/templates/<page>.astro` | View: `<Layout>` and the sections, in order. No data loading |
| `src/components/<page>/` | One section each, content through props |
| `src/content.config.js` | One line per collection |
| `src/lib/i18n.js` | `DEFAULT_LANG`, `LANGUAGES`, `langPaths`, `localePath`, `switchLang` |

`Layout` loads the global files itself from its `lang` prop.

## Add a page

1. `src/content/pages/<lang>/about.json`, for every language.
2. `src/templates/about.astro`, like `src/templates/home.astro`.
3. `src/pages/[...lang]/about.astro`: copy `index.astro`, change the template
   and the `getEntry("pages", ...)` id.
4. Add the link to `main-menu.json` in every language.

## Add a collection

Content goes in `src/content/blog/<lang>/my-post.json`. Register it in
`src/content.config.js`: `blog: json("blog"),`. The entry route is
`src/pages/[...lang]/blog/[slug].astro`:

```astro
---
// Controller: one blog post. One path per post file (blog/<lang>/<slug>.json).
import { getCollection, getEntry } from "astro:content";
import Template from "@src/templates/blog-post.astro";
import { DEFAULT_LANG } from "@src/lib/i18n";

export async function getStaticPaths() {
  const posts = await getCollection("blog");
  return posts.map((post) => {
    const [lang, slug] = post.id.split("/");
    return { params: { lang: lang === DEFAULT_LANG ? undefined : lang, slug }, props: { post } };
  });
}

const { lang = DEFAULT_LANG } = Astro.params;
const { post } = Astro.props;
const blog = await getEntry("pages", `${lang}/blog`);
---

<Template lang={lang} content={post.data} blog={blog?.data} />
```

A list page is `src/pages/[...lang]/blog/index.astro`: it filters the
collection by language, sorts by `sort`, and links each entry with
`localePath(`/blog/${post.slug}`, lang)`. An entry that is not translated is
left out of that language, so the language switcher on it leads to a 404:
translate every entry, or tell the user which ones are missing.

`global` and `pages` are not collection names.

## Languages

`SITE_LANG` in `.env` is the default language (`DEFAULT_LANG` in code), served
at `/`. Every other language in `src/data/languages.json` is served at
`/<lang>/`. The header switcher and `hreflang` links appear once there are two.

To add one, add it to `languages.json`, copy `src/content/global/en` and
`src/content/pages/en` (and each collection) to the new code and translate the
values. Keys and file names stay the same. A missing page or global file fails
the build on the route that needs it.

## Check

- `astro build` passes and every language has the same files.
- No text left in components or templates.
