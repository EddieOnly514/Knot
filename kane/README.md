# Kane loop on Knot

A continuous dogfooding loop for Kane CLI (TestMu AI / LambdaTest) on one evolving app, Knot. The question it answers: **does Kane work as an ongoing loop** (change → reconcile → run → judge, again and again), not just as a one-time test generator?

The full journal, with every finding marked **[file]**, is in [`LOOP_LOG.md`](LOOP_LOG.md).

## Scorecard (cycles 000–018, 2026-12-16)

### Did Kane react correctly to each kind of change?

| Kind of change | Examples | Expected | Result |
|---|---|---|---|
| Visual | font (V1), indigo palette (V2), spacing (V3), pill buttons + arrows (V4), slate palette (V5) | ignore | **5/5 ignored.** Replays stayed at 13–40 s. One false alarm (V1), caused by replay timing, not the font. |
| Layout / component | dropdowns → segmented radios (L3), two-step signup (L5), chips → dropdown | heal | **Healed**, at 2–6 min per test. L5 caused collateral false failures in tests that only *use* signup as setup. |
| Spec change | inline errors (v3), toasts not tested (v4), two-step signup (v5), new spec: post a ride | reconcile / evolve | **Strong.** Reconcile rewrote exactly the affected tests twice. Evolve `--because` in plain English fixed test-design faults precisely. |
| Silent regression | default pref (B2), missing CO2 tile (B6), silent login error (B4), dropped bio (B5), PM saved as AM (B7) | catch | **3/5 caught** with exact, ticket-ready diagnoses. **B5** was seen but filed as "test data issue". **B7** was missed by coverage, then **false-PASSED twice** once a test existed. |

### Real Knot bugs Kane found by itself
1. The Sign up button was disabled for malformed emails, so the spec'd "Please enter a valid email address." could never appear.
2. The profile page shows music preference "Yes"/"No" while onboarding says "Yes please"/"No thanks".
3. Post-ride validation used toasts, against the product's own "errors are inline" rule (applied across spec files).
4. **The date picker made "today" unselectable**, so riders couldn't post a ride for later today.

(Plus, found while building the loop: production middleware blocks a seeded rider whose `first_name` is blank. The seed route never set it.)

### Most important problems in Kane
1. **False PASS (critical).** "Check the ride I just posted" was bound to a *different, seeded* card that showed the expected values, even when the test said to match only by a unique pickup name, and with the real ride (showing the bug) on screen. A live off-by-12 regression produced a green build twice (cycles 016–017).
2. **Can't verify short-lived UI.** Toasts (about 4 s) are gone before checks run (5–40 s per step). Duration assertions fail in both directions.
3. **Bug classifier:** it files spec drift as `automation_bug` ("the flow *intentionally* differs"), files real data loss as `test_data_issue`, and once told the developer to change product copy to match a test's own wording bug.
4. **Replay and heal state:** replay **skips value-storing steps**, so any test that remembers a value (generated name, count, created id) passes when authored and fails on every replay. Recordings freeze "unique" values (signup emails). Heal re-runs non-repeatable setup and fails on "already registered". This only works because the harness resets the DB every run.
5. **Coverage counts options, not behaviour.** "Offers AM and PM" is a criterion; "a PM ride is saved as PM" isn't. AC-121 was "proven" by a single AM case.
6. **Test-design gaps that recur:** empty variable stubs that runs proceed with (2), substring "absence" checks, an email domain mistaken for the site URL, and no isolation between parallel tests sharing an account.
7. **Lifecycle bookkeeping:** reconcile leaves replaced tests on disk with `stale_created: 0`. `evolve_diff` lists kept tests as both superseded and minted.

### Cost and speed (per full run)
- Replay-only runs: **4–5 min, about 190–350 credits** for 14–22 tests.
- Runs with heal or authoring: 7–19 min, 400–830 credits.
- Reconcile: about 2.5–4 min, 66–75 credits. Evolve: about 20–60 s and 6–30 credits per use case.
- New spec from zero to running tests: about 2.5 min and 34 credits.
- **Sumo** (`_sourceCategory=prod_credit_transactions`, one row per model call) matches local accounting within about 1% over complete windows. Queries are in `loop/sumo-queries.md`.

## How a cycle runs

```
loop/cycle.sh <id> <label>
  ├─ stack.sh up          Docker + local Supabase + Knot production build (next build && next start :3000)
  ├─ stack.sh rebuild     rebuild Knot from the working tree; check that the stylesheet returns 200
  ├─ stack.sh reset-db    drop and replay web/supabase migrations (+ stack/fixups), clear auth users
  ├─ stack.sh seed        POST /api/seed-matches on a dev-mode copy at :3001 (the production build hides it)
  └─ k.sh … testrun run --from-context <live_tests.py --prune> --parallel 4 --headless --agent
       └─ results.py      one line per test: pass/fail, replay/author/heal, Kane's verdict
```

Spec changes go `spec/*.md` → `k.sh … maintain reconcile --from spec/… --mode override --json` → `cycle.sh`. Test-design fixes go `maintain evolve <uc> --because "…" --mode agent` → same command plus `--answer evolve:<uc>=1`.

Kane drives local headless Chrome against localhost; test runs upload to Test Manager (project "Knot Kane Loop"). Nothing touches production.

## Layout

| Path | What |
|------|------|
| `spec/` | Requirement documents Kane ingests: `knot-onboarding.md` (v5), `knot-post-ride.md` (v1) |
| `ws/` | Kane's local context store (`--local`): use cases, criteria, tests, variables, `context.md` |
| `changes/backlog.md` | Change catalogue by kind (visual / layout / spec / silent regression), with expected Kane outcome |
| `changes/apply_*.py` | Scripted larger app changes (e.g. L5 two-step signup) |
| `loop/stack.sh` | Local stack: up, rebuild, reset-db, seed, status |
| `loop/cycle.sh` | One full cycle (rebuild, reset, seed, run, summarise) |
| `loop/k.sh` | Runs one kane-cli command as a recorded stage (NDJSON, exit code, seconds, credits from the balance difference) |
| `loop/live_tests.py` | Live test ids from `kane-cli context list --json`; `--prune` deletes replaced test files |
| `loop/results.py` | Summarises a testrun stream with each failure's reason and Kane's verdict |
| `loop/sumo-queries.md` | Sumo Logic queries for Kane credit spend |
| `runs/<cycle>/` | Raw Kane output for every stage, plus `stages.tsv` |
| `stack/` | Local Supabase config, plus `fixups/` for local-only migration repairs |
| `LOOP_LOG.md` | The journal |
