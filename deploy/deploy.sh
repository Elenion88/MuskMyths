#!/bin/sh
# Build the site and copy it to the server. Settings come from .env (see .env.example).
# The server picks up new files without a restart.
set -eu
cd "$(dirname "$0")/.."
[ -f .env ] || { echo "Missing .env. Copy .env.example to .env and fill it in." >&2; exit 1; }
. ./.env
export SITE_URL
npm run build
rsync -rtz dist/ "$DEPLOY_TO"
echo "Live at $SITE_URL"
