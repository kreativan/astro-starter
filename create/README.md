# @kreativan/create-astro

Create a new site from the [Kreativan Astro Starter](https://github.com/kreativan/astro-starter): Astro 7, Tailwind 4, JSON content in two languages, an `AGENTS.md` and agent skills for building, content, SEO, forms and handoff.

```bash
npm create @kreativan/astro my-site
# or
npx @kreativan/create-astro my-site
```

It downloads the starter, sets the package name, creates `.env` from `.env.example`, links `.claude/skills` to `.agents/skills`, and installs dependencies. It does not create a Git repository. Pass `--git` to run `git init` and make the first commit.

## Options

| Option | Description |
|--------|-------------|
| `--ref <ref>` | Branch or tag (default: `main`) |
| `--no-install` | Skip installing dependencies |
| `--git` | Run `git init` and make the first commit |
| `-h`, `--help` | Show help |
| `-v`, `--version` | Show the version |

## Next steps

```bash
cd my-site
npm run dev
```

Fill in `.env` (`SITE_URL`, `SITE_LANG`), then ask your agent to build the site. It follows `AGENTS.md` and the `build-site` skill, which replaces the demo pages and languages with yours.

## Requirements

Node.js 22.5 or newer to run the CLI. The starter itself needs Node.js 24.
