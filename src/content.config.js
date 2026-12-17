/**
 * Content collections: JSON files in src/content/, one per language.
 * Shapes live in src/lib/schemas.js. Add one line per new collection
 * (blog, projects, ...) and its schema.
 */
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import * as schemas from "./lib/schemas.js";

const json = (folder, schema) =>
  defineCollection({
    loader: glob({ base: `./src/content/${folder}`, pattern: "**/*.json" }),
    schema,
  });

export const collections = {
  site: json("site", schemas.site),
  strings: json("strings", schemas.strings),
  menus: json("menus", schemas.menu),
  pages: json("pages", schemas.page),
  blog: json("blog", schemas.blog),
};
