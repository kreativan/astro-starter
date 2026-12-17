[← README](../README.md)

# Pages (controllers)

Files in `src/pages/[...lang]/` are controllers. A controller loads the content for the current language and hands it to a template. It has no markup.

```astro
---
// src/pages/[...lang]/about.astro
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

- `getStaticPaths = langPaths` builds the page once per language (see [i18n](i18n.md)).
- `getPage("about", lang)` reads `src/content/pages/<lang>/about.json` (see [content](content.md)).
- When the content is missing, `notFound(Astro)` fails a static build (so an untranslated page is never published empty) and answers 404 on a server.
- The template gets the language and the content as props.

A controller can load more than one thing. The blog list loads the page, its posts and the interface labels:

```js
const [page, posts, strings] = await Promise.all([
  getPage("blog", lang),
  getEntries("blog", lang),
  getStrings(lang),
]);
```

## Entry pages

A collection entry (a blog post) has a `[slug].astro` controller. `entryPaths()` builds one path per entry and language:

```astro
---
// src/pages/[...lang]/blog/[slug].astro
import Template from "@src/templates/blog-post.astro";
import { entryPaths, getEntryBySlug, getStrings, notFound } from "@src/lib/content";
import { DEFAULT_LANG } from "@src/lib/i18n";

export const getStaticPaths = () => entryPaths("blog");

const { lang = DEFAULT_LANG, slug } = Astro.params;
const [post, strings] = await Promise.all([getEntryBySlug("blog", slug, lang), getStrings(lang)]);
if (!post) return notFound(Astro);
---

<Template lang={lang} content={post} strings={strings} />
```

## Add a page

1. Content: `src/content/pages/<lang>/contact.json`, in every language.
2. View: `src/templates/contact.astro` (see [templates](templates.md)).
3. Controller: copy `src/pages/[...lang]/about.astro` to `contact.astro` and change the template import and the `getPage` name.
4. Menu link: add `{ "label": "Contact", "url": "/contact/" }` to `src/content/menus/<lang>/main.json`.
