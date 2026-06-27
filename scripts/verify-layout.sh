#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
for d in src/components src/hooks src/stores src/types src/world src/utils public/packs scripts; do
  test -d "$d"
done
echo "OK: directory layout exists"
