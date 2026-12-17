[← README](../README.md)

# Templates (views)

Files in `src/templates/` are views. A template puts the page's sections inside `<Layout>`. It loads no data: everything comes through props from the [controller](pages.md).

```astro
---
// src/templates/home.astro
import Layout from "@src/layouts/Layout.astro";
import Sections from "@src/components/ui/Sections.astro";
import Hero from "@src/components/home/Hero.astro";
import Features from "@src/components/home/Features.astro";

const { lang, content } = Astro.props;
---

<Layout lang={lang} title={content.title} description={content.description} image={content.image?.src}>
  <Sections sections={content.sections} components={{ hero: Hero, features: Features }} lang={lang} />
</Layout>
```

- `<Layout>` renders the `<head>`, header, `<main>` and footer. It takes the page's `title`, `description` and `image` for the meta tags (see [layout](layout.md)).
- `<Sections>` renders the page's `sections` in order. Each section's `type` picks a component from the `components` map, and its fields become that component's props.
- A section `type` with no component in the map fails the build, so nothing is dropped silently.
- Parts that aren't editable content (a post list, a form) go in the template around `<Sections>`.

## Section components

| Kind | Where |
|------|-------|
| Sections of one page | `src/components/<page>/` (`home/Hero.astro`) |
| A section with subcomponents | Its own folder: `home/feature-grid/FeatureGrid.astro` + `Card.astro` |
| Used on several pages | `src/components/ui/` (`PageHeader.astro`, `Prose.astro`) |

A section component never imports content. It only reads its props:

```astro
---
// src/components/home/Hero.astro
const { title, lead, ctaLabel, ctaUrl, lang } = Astro.props;
---
```

Internal links in content have no language prefix. Run them through `localePath(url, lang)` from `src/lib/i18n.js` (see [i18n](i18n.md)).

## Add a section

1. Create the component, e.g. `src/components/home/Testimonials.astro`. Its props are the section's fields.
2. Add its schema to `sections` in `src/lib/schemas.js`, keyed by the type `testimonials` (see [schemas](schemas.md)).
3. Map the type in the template: `components={{ ..., testimonials: Testimonials }}`.
4. Add `{ "type": "testimonials", ... }` to the page's `sections`, in every language.
