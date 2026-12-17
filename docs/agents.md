[← README](../README.md)

# Working with agents

`AGENTS.md` holds the rules every agent follows. Skills in `.agents/skills/` cover the bigger tasks (`.claude/skills` points to the same folder):

| Skill | Use |
|-------|-----|
| `build-site` | Build a site from a brief, an example, or an existing site or URL |
| `frontend-design` | Design direction for sites built from scratch |
| `content-structure` | Content, pages, sections, collections and languages |
| `on-page-seo` | Meta copy, schema.org, robots.txt, llms.txt, launch checks |
| `submito` | Forms |
| `project-handoff` | Last step of a build: `DESIGN.md`, a `/guidelines/` page and a project `AGENTS.md` |
| `add-emdash` | Move the content to the EmDash CMS, only when asked |

Updating them: `submito` ships with its npm package (`npx submito skill --codex` after an upgrade); `frontend-design` comes from [anthropics/skills](https://github.com/anthropics/skills) (tracked in `skills-lock.json`); the others belong to this starter and are edited in place.
