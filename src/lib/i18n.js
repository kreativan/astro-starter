/**
 * Languages and localized URLs for the [...lang] routes in src/pages/[...lang]/.
 *
 * One controller serves every language: langPaths() builds it once per language,
 * SITE_LANG at / (lang param undefined), the others at /<code>/. Astro's own i18n
 * routing would need a copy of each page per language, so this replaces it.
 *
 * Languages are listed in src/data/languages.json.
 */
import { SITE_LANG } from "astro:env/server";
import LANGUAGES from "@src/data/languages.json";

export { LANGUAGES };
export const DEFAULT_LANG = SITE_LANG;
export const LANGUAGE_CODES = LANGUAGES.map((l) => l.code);

/** getStaticPaths() for a [...lang] route. */
export function langPaths() {
  return LANGUAGE_CODES.map((lang) => ({
    params: { lang: lang === DEFAULT_LANG ? undefined : lang },
  }));
}

/** Prefixes an internal path with the language. Other links are returned as is. */
export function localePath(href, lang = DEFAULT_LANG) {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  return lang === DEFAULT_LANG ? href : `/${lang}${href}`;
}

/** The same page in another language. */
export function switchLang(pathname, lang) {
  const [, first, ...rest] = pathname.split("/");
  const prefixed = first !== DEFAULT_LANG && LANGUAGE_CODES.includes(first);
  return localePath(prefixed ? `/${rest.join("/")}` : pathname, lang);
}
