#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
test -f package.json
test -f vite.config.ts
test -d src
grep -q '"dev"' package.json
echo "OK: vite react-ts scaffold exists"
