#!/usr/bin/env bash
# Run one kane-cli command as a recorded stage of a loop cycle.
#   k.sh <cycle> <stage-name> <kane-cli args...>
# Writes kane/runs/<cycle>/<NN>-<stage>.ndjson (stdout), .err (stderr) and appends
# a row to kane/runs/<cycle>/stages.tsv: stage, exit code, seconds, credits, command.
set -uo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cycle="$1"; stage="$2"; shift 2
dir="$ROOT/kane/runs/$cycle"; mkdir -p "$dir"
n=$(printf "%02d" $(( $(ls "$dir"/*.ndjson 2>/dev/null | wc -l) + 1 )))
out="$dir/$n-$stage.ndjson"; err="$dir/$n-$stage.err"
bal() { kane-cli balance 2>/dev/null | grep -o "[0-9.]*$" | tail -1; }
b0=$(bal)
start=$(date +%s)
( cd "$ROOT/kane/${KANE_WS:-ws}" && kane-cli "$@" < /dev/null > "$out" 2> "$err" )
code=$?
secs=$(( $(date +%s) - start ))
b1=$(bal)
credits=$(python3 -c "print(round(float('${b0:-0}')-float('${b1:-0}'),2))" 2>/dev/null)
[ -f "$dir/stages.tsv" ] || printf "stage\texit\tseconds\tcredits\tcommand\n" > "$dir/stages.tsv"
printf "%s\t%s\t%s\t%s\tkane-cli %s\n" "$n-$stage" "$code" "$secs" "${credits:-}" "$*" >> "$dir/stages.tsv"
echo "[$n-$stage] exit=$code ${secs}s credits=${credits:-0} -> kane/runs/$cycle/$n-$stage.ndjson"
# Show the last event so the driver can reason about it without opening the file.
tail -n 1 "$out" | cut -c1-600
exit $code
