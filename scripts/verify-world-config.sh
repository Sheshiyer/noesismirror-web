#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
test -f public/packs/harshita/world-config.json
jq -e '.personId == "harshita"' public/packs/harshita/world-config.json >/dev/null
echo "OK: sample world-config.json is valid"
