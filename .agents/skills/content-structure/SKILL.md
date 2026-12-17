---
name: content-structure
description: >-
  Where site content lives and how pages load it: JSON files in src/content/ per
  language, validated by schemas, loaded through src/lib/content.js; pages as
  controllers, templates as views, page sections as a typed list. Use whenever
  writing or generating any content, adding a page, section, menu, collection
  (blog, projects, ...) or language, or converting a site.
---

# Content structure

All content is JSON in `src/content/`, validated by the schemas in
`src/lib/schemas.js` and loaded through `src/lib/content.js`. No user-facing
text in `.astro` files. The exception is the private `/guidelines/` page.

The structure is built so the site can move to the EmDash CMS later by
changing `src/lib/content.js` only (see the
[add-emdash](../add-emdash/SKILL.md) skill). Keep to the shape rules below and
that stays true.

```
src/content/
  site/<lang>.json                name, description, image?   (image: default social image path)
  strings/<lang>.json                  fixed interface text: skipLink, mainMenu, language, rights, readMore, ...
  menus/<lang>/<menu>.json        items[{ label, url }]       (main, footer)
  pages/<lang>/<page>.json        title, description, image?, sections[]
  <collection>/<lang>/<slug>.json sort, title, description, publishedAt, body, ...
```

| Folder | Holds | Later in EmDash |
|--------|-------|-----------------|
| `site/` | Site name and description | Site settings |
| `strings/` | Labels the design needs (skip link, "Read more", aria labels). Not edited by clients | Stays JSON |
| `menus/` | Navigation link lists | Menus |
| `pages/` | One file per page | `pages` collection, sections as blocks |
| `<collection>/` | Blog posts, projects, ... | One collection each |

Content an editor would change goes in `site`, `menus`, `pages` or a
collection. A fixed label of the interface goes in `strings`.

## Shape rules

These keep every field mappable to a CMS field. `src/lib/schemas.js` enforces
them: objects are strict, so a key missing from the schema fails the build.
Add the field to the schema first.

- Values are strings, numbers, booleans, an image `{ "src", "alt" }`, or an
  array of paragraphs for long text.
- A list is an array of flat items: `items: [{ "title", "text" }]`. No
  objects or lists inside items.
- No objects inside objects. A link is two fields: `ctaLabel` + `ctaUrl`.
- Plain strings only, no HTML. Long text is an array of paragraphs.
- Links are `url`, never `href`. Write internal links without a language prefix
  and with a trailing slash (`/about/`). Components run them through
  `localePath()`.
- Images: a file in `public/` and its alt text,
  `{ "src": "/images/team.jpg", "alt": "..." }`.
- Dates are ISO dates, `publishedAt: "2026-12-14"`.
- Do not use these names as fields, the CMS reserves them: `id`, `slug`,
  `status`, `version`, `locale`, `terms`, `bylines`, and anything ending in
  `_at` or `_id`.
- File and folder names are kebab-case. `<slug>` is the URL slug and is the
  same in every language.

## Pages and sections

A page file has its meta and an ordered list of sections. Each section has a
`type` and its fields, flat:

```json
{
  "title": "",
  "description": "Meta description of the home page.",
  "sections": [
    { "type": "hero", "title": "…", "lead": "…", "ctaLabel": "Read the blog", "ctaUrl": "/blog/" },
    { "type": "features", "title": "…", "items": [{ "title": "…", "text": "…" }] }
  ]
}
```

- `title` is the page title for `<title>`. Home: leave it empty to use the
  site name. `description` is the meta description.
- `type` is the section component's name in camelCase: `Hero.astro` → `hero`,
  `FeatureGrid.astro` → `featureGrid`. Its fields are the component's props.
- Each section type has a schema in `sections` in `src/lib/schemas.js`. A new
  section component gets a new entry there.
- The same type can be used on several pages and more than once per page.

## Loading content

Only through `src/lib/content.js`. Name first, language last:

```js
import { getEntries, getEntryBySlug, getMenu, getPage, getPages, getSite, getStrings } from "@src/lib/content";

const page  = await getPage("home", lang);               // { title, description, sections } | undefined
const pages = await getPages(lang);                      // [{ name, ...page }]
const site  = await getSite(lang);                       // { name, description }
const strings = await getStrings(lang);                         // { skipLink, readMore, ... }
const menu  = await getMenu("main", lang);               // { items: [{ label, url }] }
const posts = await getEntries("blog", lang);            // [{ slug, ...fields }], sorted by `sort`
const post  = await getEntryBySlug("blog", slug, lang);  // { slug, ...fields } | undefined
```

Never import `astro:content` or JSON files anywhere else. If a page needs
something new (filter, related entries), add a function to `content.js` that
returns plain data.

## Flow

```
page (controller)    ->  template (view)          ->  section components
loads content            Layout + <Sections>          props only, no content imports
```

| File | Job |
|------|-----|
| `src/pages/[...lang]/<page>.astro` | Controller: load content with `content.js`, return `notFound(Astro)` when missing, render the view. No markup |
| `src/templates/<page>.astro` | View: `<Layout>`, `<Sections>` and any fixed parts. No data loading |
| `src/components/ui/Sections.astro` | Renders `sections` in order, picking the component by `type` |
| `src/components/<page>/` | One section each, content through props |
| `src/lib/schemas.js` | Shape of every content file and section |
| `src/lib/content.js` | The only loader |
| `src/lib/i18n.js` | `DEFAULT_LANG`, `LANGUAGES`, `langPaths`, `localePath`, `switchLang` |

`Layout` loads site, strings and the `main` and `footer` menus itself from its
`lang` prop.

A controller:

```astro
---
// Controller: loads the content for the language and hands it to the template.
import Template from "@src/templates/about.astro";
import { getPage, notFound } from "@src/lib/content";
import { DEFAULT_LANG, langPaths } from "@src/lib/i18n";

export const getStaticPaths = langPaths;

const { lang = DEFAULT_LANG } = Astro.params;
const page = await getPage("about", lang);
if (!page) return notFound(Astro);
---

<Template lang={lang} content={page} />
```

A view maps the section types the page uses to their components:

```astro
---
import Layout from "@src/layouts/Layout.astro";
import Sections from "@src/components/ui/Sections.astro";
import PageHeader from "@src/components/ui/PageHeader.astro";
import Prose from "@src/components/ui/Prose.astro";

const { lang, content } = Astro.props;
---

<Layout lang={lang} title={content.title} description={content.description} image={content.image?.src}>
  <Sections sections={content.sections} components={{ pageHeader: PageHeader, prose: Prose }} lang={lang} />
</Layout>
```

A section type in the JSON with no component in the view fails the build.
Parts that are not editable content (a post list, a form) are placed in the
view around `<Sections>`.

## Add a page

1. `src/content/pages/<lang>/about.json`, for every language.
2. A schema in `sections` for each new section type, and its component.
3. `src/templates/about.astro` and `src/pages/[...lang]/about.astro`, like the
   examples above.
4. Add the link to `menus/<lang>/main.json` in every language.

## Add a collection

1. Content in `src/content/projects/<lang>/my-project.json`. Entries have a
   `sort` number; lists are ordered by it.
2. A schema in `src/lib/schemas.js`, and one line in `src/content.config.js`:
   `projects: json("projects", schemas.projects),`.
3. Routes: `src/pages/[...lang]/projects/index.astro` and `[slug].astro`.

```astro
---
// Controller: one project (projects/<lang>/<slug>.json).
import Template from "@src/templates/project.astro";
import { entryPaths, getEntryBySlug, getStrings, notFound } from "@src/lib/content";
import { DEFAULT_LANG } from "@src/lib/i18n";

export const getStaticPaths = () => entryPaths("projects");

const { lang = DEFAULT_LANG, slug } = Astro.params;
const [project, strings] = await Promise.all([getEntryBySlug("projects", slug, lang), getStrings(lang)]);
if (!project) return notFound(Astro);
---

<Template lang={lang} content={project} strings={strings} />
```

The list page loads `getEntries("projects", lang)` and links each entry with
`localePath(`/projects/${entry.slug}/`, lang)`. An entry that is not translated
is left out of that language, so the language switcher on it leads to a 404:
translate every entry, or tell the user which ones are missing.

`site`, `strings`, `menus` and `pages` are not collection names.

## Languages

`SITE_LANG` in `.env` is the default language (`DEFAULT_LANG` in code), served
at `/`. Every other language in `src/data/languages.json` is served at
`/<lang>/`. The header switcher and `hreflang` links appear once there are two.

To add one, add it to `languages.json`, copy `site/en.json`, `strings/en.json`,
`menus/en/`, `pages/en/` and each collection's `en/` to the new code, and
translate the values. Keys, `type`s and file names stay the same. A missing
file fails the static build for that page (`notFound`), and is a 404 on a server.

## Check

- `npm run check` and `astro build` pass, and every language has the same files.
- No text in components or templates, no `astro:content` outside `content.js`.
