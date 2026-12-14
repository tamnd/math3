#!/usr/bin/env bash
# Build the site and deploy it to Cloudflare Pages at https://math3.tamnd.com.
#
# Needs CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID. When they are not in
# the environment, the script reads them from $HOME/data/.env (or the file in
# MATH3_ENV). The values are never printed.
#
#   scripts/deploy.sh            build, check, set up the project, deploy
#   scripts/deploy.sh --no-build deploy the public/ folder as it is
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
project=math3
domain=math3.tamnd.com
zone=tamnd.com

if [[ -z "${CLOUDFLARE_API_TOKEN:-}" || -z "${CLOUDFLARE_ACCOUNT_ID:-}" ]]; then
  env_file="${MATH3_ENV:-$HOME/data/.env}"
  if [[ ! -f "$env_file" ]]; then
    echo "deploy: CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID are not set and $env_file does not exist" >&2
    exit 1
  fi
  set -a
  # shellcheck disable=SC1090
  source "$env_file"
  set +a
fi
: "${CLOUDFLARE_API_TOKEN:?not set}" "${CLOUDFLARE_ACCOUNT_ID:?not set}"
export CLOUDFLARE_API_TOKEN CLOUDFLARE_ACCOUNT_ID

if [[ "${1:-}" != "--no-build" ]]; then
  "$root/scripts/build.sh" --check
fi

python3 "$root/scripts/ensure_cloudflare_pages.py" --project "$project" --domain "$domain" --zone "$zone"
npx -y wrangler@4 pages deploy "$root/public" --project-name="$project" --branch=main --commit-dirty=true
