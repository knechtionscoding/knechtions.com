# CLAUDE.md

The knechtions.com website: Astro, static output, Bun, deployed by Cloudflare Pages on merge to `main`. Commands and the content layout are in `README.md`.

## Git and pull requests

- **Never push to `main`.** `~/.gitconfig` sets `push.default=upstream`, so a branch cut from `origin/main` pushes to `main` on a plain `git push`. The account can bypass branch protection, so GitHub would not stop it. Push with an explicit refspec, `git push origin HEAD:refs/heads/<branch>`, and check that `git ls-remote origin refs/heads/main` is unchanged afterwards.
- **Stacked PRs go through `gh stack`.** This is the official `github/gh-stack` extension, which `.devcontainer/post-create.sh` installs. If a PR depends on another open PR:
  - start with `gh stack init <lower> <upper>`, or `gh stack add` from inside a stack
  - open the PRs with `gh stack submit`
  - after the lower PR merges, run `gh stack sync` or `gh stack rebase`

  Do not open a PR whose base is another feature branch by hand. PRs are squash-merged, so a hand-made stack keeps the pre-squash commits and conflicts with `main`.
- **Commit messages** use the prefixes already in the history: `feat:`, `fix:`, `chore:`, `docs:`, `article:`.
- **Previews:** every PR gets a Cloudflare Pages preview at `https://<hash>.knechtions-com.pages.dev`; check it before calling the change done.

## Checking a change

- `bun run build` writes the site to `public/`. Files served as-is go in `static/`, not `public/`.
- After changing the Markdown pipeline (`src/lib/rehype-*.mjs`, `markdown` in `astro.config.mjs`), delete `.astro/` and `node_modules/.astro/`. Otherwise Astro serves cached article HTML.
- For anything visual, compare screenshots of the old and new build at desktop and mobile widths, in light and dark mode.

## Dependencies

- **Node:** the major lives in `.nvmrc`, `package.json` `engines`, and the dev container image tag (`javascript-node:<major>-bookworm`). Renovate moves all three in one "Node.js" PR; change them together by hand too.
- **Bun:** the version is pinned in `package.json` `packageManager`. A Bun update changes the lockfile and the Cloudflare build, so a person merges it.
