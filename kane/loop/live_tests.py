#!/usr/bin/env python3
"""Print the live Kane test ids (comma-separated) and remove superseded test files.

Live = every *_test.md under kane/ws/.testmuai/tests minus every test that an
`evolve_diff` event in kane/runs/*/ marked as superseded. Superseded files are
deleted (with --prune) so a plain testrun can never pick them up.
"""
import json, re, sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
superseded = set()
for f in sorted(root.glob("runs/*/*.ndjson")):
    for line in f.open():
        if '"evolve_diff"' not in line:
            continue
        try:
            e = json.loads(line)
        except ValueError:
            continue
        superseded.update(p["test"] for p in e.get("superseded", []))
live, dead = [], []
for f in sorted((root / "ws/.testmuai/tests").glob("*_test.md")):
    m = re.search(r"^\s*id:\s*(t-\d+)", f.read_text(), re.M)
    if not m:
        continue
    (dead if m.group(1) in superseded else live).append((m.group(1), f))
if "--prune" in sys.argv:
    for _, f in dead:
        f.unlink()
print(",".join(t for t, _ in sorted(live, key=lambda x: int(x[0][2:]))))
