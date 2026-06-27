#!/usr/bin/env bash
set -euo pipefail
COUNT=$(gh issue list --repo Sheshiyer/noesismirror-web --limit 100 --json number | jq length)
if [ "$COUNT" -lt 5 ]; then
  echo "FAIL: expected at least 5 issues, found $COUNT"
  exit 1
fi
echo "OK: found $COUNT GitHub issues"
