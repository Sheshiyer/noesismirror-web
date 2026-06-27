#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
npm run typecheck
npm run build
test -d dist
echo "OK: typecheck and build pass"
