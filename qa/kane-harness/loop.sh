#!/usr/bin/env bash
# Continuous run: functional cases + exploration, then rebuild the report.
# Usage: ./loop.sh [interval_seconds]   (default 3600)
set -u
cd "$(dirname "$0")"
INTERVAL=${1:-3600}
while true; do
  echo "=== $(date -u) harness pass ==="
  node harness.js || echo "harness pass failed"
  node explore.js --leases 8 || echo "explore pass failed"
  node report.js
  sleep "$INTERVAL"
done
