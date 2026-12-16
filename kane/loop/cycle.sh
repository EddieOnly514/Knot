#!/usr/bin/env bash
# One change cycle after the code (and spec, if any) has been edited:
#   cycle.sh <cycle-id> <label>
# rebuild prod app -> reset DB -> seed -> run every live Kane test -> print per-test results.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
id="$1"; label="$2"
"$ROOT/kane/loop/stack.sh" up >/dev/null
"$ROOT/kane/loop/stack.sh" rebuild
"$ROOT/kane/loop/stack.sh" reset-db >/dev/null
"$ROOT/kane/loop/stack.sh" seed >/dev/null
live=$(python3 "$ROOT/kane/loop/live_tests.py" --prune)
echo "live tests: $live"
"$ROOT/kane/loop/k.sh" "$id" "run-$label" testrun run --from-context "$live" --parallel 4 --headless \
  --on-failure continue --agent --name "c$id-$label" || true
f=$(ls -t "$ROOT"/kane/runs/"$id"/*-run-"$label".ndjson | head -1)
python3 "$ROOT/kane/loop/results.py" "$f"
