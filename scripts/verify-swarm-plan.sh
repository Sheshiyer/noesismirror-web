#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
test -f docs/swarm-plan.md
grep -q '# Phase' docs/swarm-plan.md
grep -q '## Wave' docs/swarm-plan.md
grep -q '### Swarm' docs/swarm-plan.md
echo "OK: swarm plan has phase-wave-swarm structure"
