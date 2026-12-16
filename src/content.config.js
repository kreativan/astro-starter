/**
 * Content collections: JSON files in src/content/<collection>/<lang>/<name>.json.
 * Add one line per new collection (blog, projects, ...).
 */
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";

const json = (folder) =>
  defineCollection({ loader: glob({ base: `./src/content/${folder}`, pattern: "**/*.json" }) });

export const collections = {
  global: json("global"),
  pages: json("pages"),
  blog: json("blog"),
};
