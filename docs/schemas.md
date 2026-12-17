[← README](../README.md)

# Schemas

`src/lib/schemas.js` describes the shape of every content file and every section type. It has two jobs:

1. **It checks the content.** The build validates each JSON file against its schema. A typo, a missing field or an unknown key stops the build and names the file:

   ```
   pages → en/about data does not match collection schema.
     sections.1: Unrecognized key: "extra"
   ```

2. **It is the content model for a CMS.** If the site moves to [EmDash](emdash.md), the schemas are turned into its collections and fields.

## Section schemas

Each section type has an entry in `sections`. The key is the section's `type` in JSON and the component's name in camelCase (`Hero.astro` → `hero`):

```js
export const sections = {
  hero: {
    title: z.string(),
    lead: z.string().optional(),
    ctaLabel: z.string().optional(),
    ctaUrl: z.string().optional(),
  },
  features: {
    title: z.string(),
    items: z.array(z.strictObject({ title: z.string(), text: z.string() })),
  },
  // ...
};
```

The demo has four (`hero`, `features`, `pageHeader`, `prose`), one per section component. The list grows with the site: every new section component gets its schema here, and the demo's unused ones are deleted.

## Shape rules

Keep fields flat so each one maps to a CMS field:

- Values are text, numbers, booleans, an image `{ "src", "alt" }`, or an array of paragraphs.
- A list is an array of simple items: `items: [{ "title", "text" }]`, nothing nested inside an item.
- No objects inside objects: a button is `ctaLabel` + `ctaUrl`, not `cta: { label, href }`.
- Links are `url`, dates are ISO (`"2026-12-14"`).
- Avoid names a CMS reserves: `id`, `slug`, `status`, `locale`, and names ending in `_at` or `_id`.

Objects are strict: a key that isn't in the schema fails the build. To add a field, add it to the schema first, then to the JSON.

## Other schemas

| Schema | For |
|--------|-----|
| `page` | `pages/<lang>/<page>.json`: `title`, `description`, `image?`, `sections` |
| `site` | `site/<lang>.json` |
| `menu` | `menus/<lang>/<menu>.json` |
| `strings` | `strings/<lang>.json`: any keys, string values |
| `blog` | `blog/<lang>/<slug>.json` |

A new collection gets its own schema here and a line in `src/content.config.js`.
