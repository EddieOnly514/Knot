#!/usr/bin/env python3
"""Summarize a `testrun run --agent` stage: one line per test, plus why each failure failed.

usage: results.py kane/runs/<cycle>/<NN>-<stage>.ndjson [--markdown]
Reads the testrun stream and, for each member, its own session log (events.ndjson)
for the run_end summary and Kane's bug verdict (product bug vs automation bug).
"""
import json
import sys
from pathlib import Path


def events(path):
    try:
        with open(path) as fh:
            for line in fh:
                try:
                    yield json.loads(line)
                except ValueError:
                    continue
    except OSError:
        return


def member_detail(log_path):
    """Last failing run_end summary, bug verdicts, and replay/author/heal decisions."""
    fail_summary, verdicts, summary = None, [], {}
    for e in events(log_path):
        t = e.get("type")
        if t == "run_end" and e.get("status") == "failed":
            fail_summary = e.get("one_liner") or (e.get("summary") or "")[:300]
        elif t == "test_md_bug_verdict":
            verdicts.append(f'{e.get("family")} ({e.get("confidence")}): {e.get("one_liner") or e.get("bug_title")}')
        elif t == "test_md_summary":
            summary = e
    return fail_summary, verdicts, summary


def main():
    path = Path(sys.argv[1])
    md = "--markdown" in sys.argv
    rows, final = [], {}
    for e in events(path):
        t = e.get("type", "")
        if t == "testrun_authored_member_end" or t == "testrun_member_end":
            fail, verdicts, summ = member_detail(e.get("log_path", ""))
            steps = summ.get("steps", {}) if summ else {}
            heal = (summ.get("adaptive_heal") or {}).get("triggered") if summ else None
            rows.append({
                "test": Path(e.get("path", "?")).name.replace("_test.md", ""),
                "status": e.get("status"),
                "secs": e.get("duration_s"),
                "replayed": steps.get("replay_decisions"),
                "authored": steps.get("author_decisions"),
                "healed": heal,
                "why": fail,
                "verdicts": verdicts,
            })
        elif t in ("testrun_end", "testrun_done", "testrun_summary"):
            final = e
    passed = sum(r["status"] == "passed" for r in rows)
    print(f"{passed}/{len(rows)} passed" + (f"  (run: {final.get('status') or final.get('overall_status')})" if final else ""))
    for r in sorted(rows, key=lambda r: (r["status"] == "passed", r["test"])):
        mark = "PASS" if r["status"] == "passed" else "FAIL"
        mode = f'replay {r["replayed"]}/author {r["authored"]}' + (" healed" if r["healed"] else "")
        line = f'{"- " if md else ""}{mark} {r["test"]} ({r["secs"]}s, {mode})'
        print(line)
        if r["status"] != "passed":
            if r["why"]:
                print(f'    why: {r["why"]}')
            for v in r["verdicts"]:
                print(f"    verdict: {v}")


if __name__ == "__main__":
    main()
