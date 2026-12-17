/**
 * Content layer: the only place that knows where content comes from.
 *
 * Pages (controllers) and Layout load content through these functions, never
 * from astro:content directly. They return plain data, so swapping the source
 * (JSON files today, EmDash with the add-emdash skill) changes this file only.
 *
 *   getSite(lang)                        { name, description }
 *   getStrings(lang)                          fixed interface text { skipLink, ... }
 *   getMenu("main", lang)                { items: [{ label, url }] }
 *   getPage("home", lang)                { title, description, sections }
 *   getPages(lang)                       [{ name, title, description, sections }]
 *   getEntries("blog", lang)             [{ slug, ...fields }] sorted by `sort`
 *   getEntryBySlug("blog", slug, lang)   { slug, ...fields }
 *   entryPaths("blog")                   getStaticPaths() for [...lang]/<collection>/[slug]
 *   notFound(Astro)                      what a controller returns when content is missing
 *
 * A missing page or entry returns undefined; the controller returns notFound(Astro).
 */
import { getCollection, getEntry } from "astro:content";
import { DEFAULT_LANG } from "@src/lib/i18n";

const data = async (collection, id) => (await getEntry(collection, id))?.data;

export const getSite = (lang) => data("site", lang);
export const getStrings = (lang) => data("strings", lang);
export const getMenu = (name, lang) => data("menus", `${lang}/${name}`);
export const getPage = (name, lang) => data("pages", `${lang}/${name}`);

export async function getPages(lang) {
  const pages = await getCollection("pages", ({ id }) => id.startsWith(`${lang}/`));
  return pages.map(({ id, data }) => ({ name: id.slice(lang.length + 1), ...data }));
}

export async function getEntries(collection, lang) {
  const entries = await getCollection(collection, ({ id }) => id.startsWith(`${lang}/`));
  return entries
    .map(({ id, data }) => ({ slug: id.slice(lang.length + 1), ...data }))
    .sort((a, b) => a.sort - b.sort);
}

export async function getEntryBySlug(collection, slug, lang) {
  const entry = await data(collection, `${lang}/${slug}`);
  return entry && { slug, ...entry };
}

export async function entryPaths(collection) {
  const entries = await getCollection(collection);
  return entries.map(({ id }) => {
    const [lang, slug] = id.split("/");
    return { params: { lang: lang === DEFAULT_LANG ? undefined : lang, slug } };
  });
}

/**
 * Controller answer for missing content: a build error in a static build
 * (so an untranslated page is never published empty), a 404 on a server.
 *
 *   if (!page) return notFound(Astro);
 */
export function notFound(Astro) {
  if (Astro.isPrerendered) throw new Error(`Missing content for ${Astro.url.pathname}`);
  return new Response(null, { status: 404 });
}
