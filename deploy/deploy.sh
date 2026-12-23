#!/bin/sh
# Build the site and publish it to Cloudflare. Settings come from .env (see .env.example).
# The server gets a copy first: Cloudflare falls back to it for files from earlier builds.
set -eu
cd "$(dirname "$0")/.."
[ -f .env ] || { echo "Missing .env. Copy .env.example to .env and fill it in." >&2; exit 1; }
. ./.env
export SITE_URL
npm run build
rsync -rtz dist/ "$DEPLOY_TO"
cp deploy/_headers dist/
(cd deploy && npx --yes wrangler@4 deploy)
echo "Live at $SITE_URL"
