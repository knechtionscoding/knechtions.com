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

echo "Ready: bun run develop  (http://localhost:8000)"
