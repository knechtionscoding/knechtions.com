#!/usr/bin/env bash
# Runs once when the Codespace is created. Versions come from the files Cloudflare
# Pages and Renovate already use, so nothing here needs bumping by hand.
set -eo pipefail

# Node: .nvmrc (a no-op while it matches the image).
. "${NVM_DIR:-/usr/local/share/nvm}/nvm.sh"
nvm install
nvm alias default "$(cat .nvmrc)"

# Bun: the version pinned in package.json "packageManager".
BUN_VERSION="$(node -p "require('./package.json').packageManager.split('@')[1]")"
npm install --global "bun@${BUN_VERSION}"

bun install --frozen-lockfile

# gh stack, for stacked pull requests (see CLAUDE.md). gh authenticates with the
# Codespace's GITHUB_TOKEN; a failure here should not stop the rest of the setup.
if ! gh extension list 2>/dev/null | grep -q "github/gh-stack"; then
  gh extension install github/gh-stack \
    || echo "warning: gh stack not installed; run: gh extension install github/gh-stack"
fi

echo "Ready: bun run develop  (http://localhost:8000)"
