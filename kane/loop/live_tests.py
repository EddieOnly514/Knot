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
live, titles = set(), set()
for line in out.splitlines():
    try:
        e = json.loads(line)
    except ValueError:
        continue
    if e.get("label") == "test" and e.get("id"):
        # Usually t-N; a test edited on disk after a `context revert` can lose its t-N slug
        # (Kane can't reassign reserved ids) and is listed by a chosen name or its hash.
        live.add(e["id"])
        titles.add(e.get("title", "").strip())
if not live:
    sys.exit("live_tests: kane-cli context list returned no tests")
if "--prune" in sys.argv:
    for f in (ws / ".testmuai/tests").glob("*_test.md"):
        text = f.read_text()
        m = re.search(r"^\s*id:\s*(t-\d+)", text, re.M)
        h1 = re.search(r"^# (.+)$", text, re.M)
        if m and m.group(1) not in live and not (h1 and h1.group(1).strip() in titles):
            f.unlink()
print(",".join(sorted(live, key=lambda t: (0, int(t[2:])) if re.fullmatch(r"t-\d+", t) else (1, t))))
