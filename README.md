# knechtions.com

Website for [knechtions.com](https://knechtions.com), built with [Astro](https://astro.build).

The look comes from the [Portfolio Minimal Theme](https://github.com/konstantinmuenster/gatsby-theme-portfolio-minimal) (MIT), which the site used while it ran on Gatsby. Its styles were ported into `src/styles/`.

## Development

### Pre-Requisites

#### Required

- Bun (1.1+)
- Node.js (the version in `.nvmrc`)

#### Recommended

- nvm

### Commands

```shell
bun install
bun run dev      # http://localhost:8000
bun run build    # builds into public/
bun run preview  # serves the build on http://localhost:9000
```

## Writing

| What | Where |
|---|---|
| Articles | `content/articles/<slug>/index.md`, served at `/<slug>/` |
| Images | `content/images/`, referenced as `../../images/<file>` |
| Home page sections | `content/sections/` (JSON and Markdown) |
| Site settings, navigation | `content/settings.json` |
| Files served as-is (PDFs) | `static/` |

An article's front matter takes `title`, `description`, `date`, `categories` and `keywords`. An image title, `![alt](src "caption")`, is shown as its caption.

## How it is built

- `src/pages/`: the home page, `/blog/`, one page per article, `/privacy/` and the 404 page.
- `src/components/`: the theme's header, footer, sections and cards as Astro components.
- `src/lib/utm-links.mjs`: after each build, adds UTM parameters to outbound links (`UTM_SOURCE`, `UTM_MEDIUM`, `UTM_CAMPAIGN`, `UTM_INCLUDE_INTERNAL`, `SITE_URL`).
- Google Analytics loads only after a visitor accepts the cookie bar, and only in builds where `GA_MEASUREMENT_ID` is set.
- "Latest Articles" on the home page also lists Medium posts, fetched at build time.

## Deployment

Deployed via Cloudflare Pages. Merge to main and it'll deploy the site.
