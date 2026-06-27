#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
test -f README.md
grep -q 'noesismirror' README.md
grep -q '\u003c!-- readme-gen:' README.md
echo "OK: README.md generated with markers"
