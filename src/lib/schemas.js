/**
 * Content schemas: the shape of every JSON file in src/content/.
 *
 * They validate the JSON at build time and are the content model a CMS
 * (EmDash, see the add-emdash skill) is built from, so keep every shape
 * flat enough to map to CMS fields:
 *
 * - Values are strings, numbers, booleans, an image { src, alt },
 *   or an array of paragraphs (long text).
 * - A list is an array of flat items (no objects or lists inside items).
 * - No objects inside objects: a link is two fields, ctaLabel + ctaUrl.
 *
 * Objects are strict: a key that is not in the schema fails the build,
 * so add new fields here first.
 */
import { z } from "astro/zod";

export const image = z.strictObject({ src: z.string(), alt: z.string() });
export const paragraphs = z.array(z.string());
export const link = z.strictObject({ label: z.string(), url: z.string() });

/**
 * Page sections, one per section component. The key is the section's
 * `type` in JSON and the component name in camelCase (Hero.astro -> hero).
 */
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
  pageHeader: {
    title: z.string(),
    lead: z.string().optional(),
  },
  prose: {
    body: paragraphs,
  },
};

const section = z.discriminatedUnion(
  "type",
  Object.entries(sections).map(([type, fields]) =>
    z.strictObject({ type: z.literal(type), ...fields }),
  ),
);

/** src/content/pages/<lang>/<page>.json */
export const page = z.strictObject({
  title: z.string(),
  description: z.string(),
  image: image.optional(),
  sections: z.array(section),
});

/** src/content/site/<lang>.json */
export const site = z.strictObject({
  name: z.string(),
  description: z.string(),
  image: z.string().optional(),
});

/** src/content/menus/<lang>/<menu>.json */
export const menu = z.strictObject({
  items: z.array(link),
});

/** src/content/strings/<lang>.json: fixed interface text, not editable content. */
export const strings = z.record(z.string(), z.string());

/** src/content/blog/<lang>/<slug>.json */
export const blog = z.strictObject({
  sort: z.number(),
  title: z.string(),
  description: z.string(),
  publishedAt: z.iso.date(),
  image: image.optional(),
  body: paragraphs,
});
