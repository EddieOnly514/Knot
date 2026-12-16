#!/usr/bin/env python3
"""Print the live Kane test ids (comma-separated); with --prune, delete test files Kane no longer lists.

Live = the `test` items in `kane-cli context list --json` (run in kane/ws). That is
Kane's own view after evolve AND reconcile. (An earlier version inferred it from
`evolve_diff` events, which misses tests that reconcile replaces: reconcile emits
no supersede pairs.) Files whose id isn't live are deleted with --prune, so a
plain `testrun run` can never pick up an old generation.
"""
import json, re, subprocess, sys
from pathlib import Path

ws = Path(__file__).resolve().parents[1] / "ws"
out = subprocess.run(["kane-cli", "context", "list", "--json"], cwd=ws,
                     capture_output=True, text=True, stdin=subprocess.DEVNULL).stdout
live = set()
for line in out.splitlines():
    try:
        e = json.loads(line)
    except ValueError:
        continue
    if e.get("label") == "test" and re.fullmatch(r"t-\d+", e.get("id", "")):
        live.add(e["id"])
if not live:
    sys.exit("live_tests: kane-cli context list returned no tests")
if "--prune" in sys.argv:
    for f in (ws / ".testmuai/tests").glob("*_test.md"):
        m = re.search(r"^\s*id:\s*(t-\d+)", f.read_text(), re.M)
        if m and m.group(1) not in live:
            f.unlink()
print(",".join(sorted(live, key=lambda t: int(t[2:]))))
