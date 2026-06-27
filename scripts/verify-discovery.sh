#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
test -f docs/discovery.md
grep -q 'planning depth' docs/discovery.md
grep -q 'delivery mode' docs/discovery.md
echo "OK: swarm discovery document exists"
