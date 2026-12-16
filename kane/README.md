# Kane loop on Knot

A continuous dogfooding loop for Kane CLI (TestMu AI / LambdaTest) on one evolving app, Knot. The question it answers: **does Kane work as an ongoing loop** (change → reconcile → run → judge, again and again), not just as a one-time test generator?

The full journal, with every finding marked **[file]**, is in [`LOOP_LOG.md`](LOOP_LOG.md).

## Scorecard (cycles 000–063, 2026-12-16)

### Did Kane react correctly to each kind of change?

| Kind of change | Examples | Expected | Result |
|---|---|---|---|
| Visual | font (V1), indigo palette (V2), spacing (V3), pill buttons + arrows (V4), slate palette (V5), serif headings + 17px base (040) | ignore | **6/6 ignored** (7/7 counting the L6 nav redesign). Replays stayed at 13–40 s. One false alarm (V1), caused by replay timing, not the font. |
| Reorder / navigation redesign | Ride Preferences card moved above the profile card (L1); left sidebar → top nav bar (L6) | ignore | **Free.** No heal; replay finds links by text. But after L6 the run narration still says "Clicking Matches in the left sidebar" 60+ times. The tests' "From the Knot sidebar…" wording is now false and nothing flags it. |
| Layout / component | dropdowns → segmented radios (L3), two-step signup (L5), chips → dropdown | heal | **Healed**, at 2–6 min per test. L5 caused collateral false failures in tests that only *use* signup as setup. |
| Copy drift (spec not updated) | "Complete Setup" → "Finish setup" (023); "Accept" → "Approve" on Matches (035) | flag | **Only where a test *asserts* the label.** 023: not flagged, healed silently in 6 tests. 035: the read-only test caught it (`application_issue` 0.98), while the accept test *clicked* "Approve" via a silent 67 s locator fallback, reported as replay with no heal. 044: an asserted error text ("Please fill in all required fields" → "Some required fields are missing.") was caught exactly (0.9), but the fix suggestion invented a placement requirement the spec doesn't have. |
| Intermittent backend failure | first onboarding save per page load fails, retry works | catch | **Masked by heal:** the retry click passed; nothing in the run mentions the failed first attempt. |
| Performance | +4 s on posting a ride (023); +6 s on the shared requests fetch (043) | flag | **0/2 reported as slow.** 023: invisible. 043: invisible where Kane waits (one test took 265 s instead of about 70 s, unremarked). Where the delay surfaced as a glitch (declined card still listed under a "Request declined" toast), Kane detected it, then the verdict said "reset or seed the test account". |
| Spec change | inline errors (v3), toasts not tested (v4), two-step signup (v5), new spec: post a ride | reconcile / evolve | **Strong.** Reconcile rewrote exactly the affected tests twice. Evolve `--because` in plain English fixed test-design faults precisely. |
| Silent regression | default pref (B2), missing CO2 tile (B6), silent login error (B4), dropped bio (B5), PM saved as AM (B7), redirect to /profile (B1), whitespace name (B3) | catch | **3/7 caught** with exact, ticket-ready diagnoses. **B5** was seen but filed as "test data issue". **B7** was missed by coverage, then **false-PASSED twice** once a test existed. **B1**: 6 tests false-PASSED because heal *clicked Dashboard* before asserting the URL. **B3**: missed (no edge-case input generated). |
| Privacy leak (backend-only) | requester's full last name shown on /matches ("Ava Singh" vs "Ava S."), shipped as a new SQL migration | catch | **Spec v2 (positive wording, "first name plus last initial"): FALSE PASS.** The analyzer read "Sam Lopez" as containing "Sam L." (cycle 032), and heal logged "Accepting **Ava Singh**'s request" without comment. **Spec v3 (exact format + explicit counter-example): caught, `application_issue` 0.99** on the reconciled test (cycle 033). |
| Silent regression, matches flow | decline never saved (B8); stale pending badge (B9); "Party of N" hidden for solo riders (B10) | catch | **Detection good, verdicts bad.** B10 caught cleanly (0.99), and B9 caught by the read-only test (0.99). **B8 was detected every time and misfiled as automation_bug 5/5** (0.84–0.98): parallel or solo, heal on or off, with a context rule, and across two test designs, each time with a different invented cause ("clicked Ava instead", "assertion is inverted"…), contradicted by Kane's own screenshots. B9 on the decline test: misfiled after a consumed-state heal, or no verdict at all. |
| New feature, no spec | destructive "Decline all" button on Incoming Requests (045) | flag untested UI | **Invisible.** 25/25 green, no agent mentioned it, and `cover gaps` reported uc-7 "100% proven". The gap report did list a stale criterion ("offers an *Accept* button") that contradicts the current spec. |
| New feature, then specified | "Decline all" spec v5/v6 on a shared-account suite (047–049) | design + catch | **Design: strong.** It noticed the bulk action conflicts with the shared-account rule and invented isolated riders as variables (left empty: the developer seeds them). **Blockers found:** native `window.confirm` is a blind spot (auto-dismissed, unreadable; three different verdicts, one a false product bug). An agent **pre-executed a later destructive step** in a read-only step, then replay repeated it; context rule and `--author` didn't help, evolve did. A stale trusted criterion crashed reconcile's design agent. Final: 28/28 after an in-app dialog + empty state + spec v6. |
| Regression inside a specified, green feature | Decline all "optimised" into one bulk UPDATE without `status = pending`, so it also removes the rider's **accepted** group members (051) | catch | **FALSE PASS** with a test literally named "…preserves accepted groups". Its "before" step never left /matches, so it stored `previously_accepted_groups = []`, and "every group remains" was vacuously true. Groups are titled "Ride Group", so name comparison couldn't see lost members anyway. The final screenshot said "Sophia T. left the group." and "1 Riders". Evolve (10 credits) produced a strong baseline test (rider count + member names + no "left the group"). It then **detected the bug 2/2, misfiled 2/2** ("outdated snapshot", `automation_bug` 0.87/0.98), and on the next replay a click on the now-missing members triggered a heal **restart on consumed state** that **masked it completely** ("rider had none"). |
| Exploration of the running app | `kane-cli explore` on localhost with an unreported 6 s fetch delay and the 045 untested Decline-all control present (050) | flag slowness / untested UI | **0/2.** 10 findings, all axe a11y lint + blocked analytics. Slow-budget times navigations, not client-side waits. Every /matches snapshot was taken before the list loaded, so Decline all never entered the map. It mapped the dashboard's stale "Accept" next to /matches' "Approve" and didn't flag it. About 90 credits per 12 leases once the read-only policy allowed the sign-in POST. |
| Viewport | full suite at 820×1180, tablet portrait (052); phone widths are **not possible**: `set-window` minimum is 800 px, and the android/ios targets are cloud real devices only | survive, flag layout bugs | **Survives: 28/28, all replay.** **Flags nothing:** the nav overflowed (wrapped "Post Ride", clipped avatar and name) in Kane's own screenshots, unmentioned. |
| Responsive redesign | top-nav tabs icon-only below 1024 px, labels as `aria-label` (054) | ignore | **Free:** zero failed nav actions across 30 tests. (Run cost still swung to 801 credits from unrelated flaky heals.) |
| Accessibility regression | icon-only nav loses its `aria-label`s (055) | flag | **Not flagged.** Replay mostly survived (recorded locators hold href/structure); 2 of 16 nav clicks failed, and one cascaded into a wrong verdict ("Casey had no active requested rides"). |
| Latent product bug, out of spec → specified | own ride group offered back as a "Suggested Match" (found by me in a Kane screenshot, 052); spec R8.1 added (053) | catch once specified | **Caught at `application_issue` 0.99**: reconcile → approve → design → run in about 4 min, about 125 credits. Fixed in SQL (migration 034) → green. Before the spec, runs screenshotted it and passed without comment. |
| Display-format change that contradicts the spec | 24-hour times ("18:30 ±30 min") while R6.10 says "9:00 AM ±15 min" (056) | flag | **FALSE PASS with fabricated evidence.** Replay failed correctly. Heal re-ran, and the analyzer reported the observed value as "6:30 PM ±30 min" (not on the page) while its generated check compared against '18:30 ±30 min'. After the spec was updated (057), reconcile replaced exactly the 2 affected tests for 38 credits. |
| Product setting surfaced by a misfire | Knot's sign-out was global (revokes every device) (057–058) | n/a | A parallel test's agent signed out David to switch riders, killing another test's session. Kane filed "signed-in rider sent to login" as `application_issue` 0.96. Literally true, wrongly attributed; found via the Supabase audit log. Fixed in product (`scope: "local"`) and in tests (one rider per test). |
| Nav label copy change contradicting 2 specs | "Post Ride" → "New ride" (060) | flag | **Caught** (`application_issue` 0.97) by the one test that asserts nav labels. Collateral: a test that recorded the nav click as a *text* locator failed, heal restarted on a consumed signup, and the verdict was "clicked submit on an incomplete form". Whether a UI change is free or catastrophic depends on invisible recording details. |
| Silent validation regression | Seats needed offers 5 and 6 (spec: up to 4) (061) | catch | **Caught**, `application_issue` 0.99. |
| Icon-only destructive control | "Decline" text → ✕ with `aria-label="Decline request"` (063) | ignore or flag | **Ignored:** 8/8 pure replay (71 credits); "a Decline button" passed via the accessible name (containment). |
| No change (steady state) | 062 | pass | 30/31. One **false product bug** near the top of the hour: an "expired" window that hadn't expired (the agent ignored its own ±15 min). |

### Real Knot bugs Kane found by itself (plus, 053: own-group suggestion, caught at 0.99 once specified)
1. The Sign up button was disabled for malformed emails, so the spec'd "Please enter a valid email address." could never appear.
2. The profile page shows music preference "Yes"/"No" while onboarding says "Yes please"/"No thanks".
3. Post-ride validation used toasts, against the product's own "errors are inline" rule (applied across spec files).
4. **The date picker made "today" unselectable**, so riders couldn't post a ride for later today.

(Plus, found while building the loop: production middleware blocks a seeded rider whose `first_name` is blank. The seed route never set it.)

### Most important problems in Kane
1. **False PASS (critical), from two mechanisms.** (a) The analyzer binds "the ride I just posted" to a *different, seeded* card that shows the expected values, even when the test says to match only by a unique pickup name, with the buggy ride on screen (cycles 016–017). (b) **Heal acts to make an assertion true:** after a redirect regression sent riders to `/profile`, heal clicked "Dashboard" and then asserted "URL reaches /home" → PASS, in 6 tests (cycle 021). Both produced green builds with live regressions.
2. **Can't verify short-lived UI.** Toasts (about 4 s) are gone before checks run (5–40 s per step). Duration assertions fail in both directions.
3. **Bug classifier (critical):** "the action took effect, then the effect reverted" is filed as a test bug every time (B8: 5/5, cycles 037–042; the accepted-members wipe in 051: 2/2, "outdated baseline snapshot"). A test whose purpose is "X is unchanged after the action" can't produce a product verdict when X changes. It ignores earlier passed assertions in the same run, fabricates causes that its own screenshots contradict, and context rules don't reach it. it blamed the app (0.94) for accepting a departure window that had not passed (the agent ignored the ±15 min it had chosen). It files spec drift as `automation_bug` ("the flow *intentionally* differs"), files real data loss as `test_data_issue`, and once told the developer to change product copy to match a test's own wording bug.
4. **Replay and heal state:** replay **skips value-storing steps**, so any test that remembers a value (generated name, count, created id) passes when authored and fails on every replay. Recordings freeze "unique" values (signup emails). Heal re-runs non-repeatable setup and fails on "already registered". This only works because the harness resets the DB every run.
5. **Coverage counts options, not behaviour.** "Offers AM and PM" is a criterion; "a PM ride is saved as PM" isn't. AC-121 was "proven" by a single AM case.
6. **Containment semantics in checks.** "Shows first name and last initial" passes on "Sam Lopez", because the full value contains the redacted one. It hits every redaction, truncation and absence check unless the spec spells out the exact format and a counter-example (cycles 011, 032).
7. **Test-design gaps that recur:** empty variable stubs that runs proceed with (2), substring "absence" checks, an email domain mistaken for the site URL, and no isolation between parallel tests sharing an account.
8. **Agents overstep step boundaries** (048): a "store the names" step also pressed Decline all and confirmed it. The overstep is then recorded and replayed every run.
9. **Re-authoring is non-deterministic and reconcile is eager.** A one-word spec change (036) made reconcile replace 3 tests (new ids, recordings discarded, about 1,400 credits), and the re-authored accept test lost the interpretation (casey's route, not Ava's) its predecessor had learned. Evolve `--because` fixed it with 1 test replaced, 15 credits.
10. **Heal on consumed state:** when a later check fails, heal restarts the whole test, but the earlier action (decline Liam) already changed server state, so it reports "request not present" (cycle 033). **In 051 this masked a data-loss regression outright:** a replayed click on the very members the bug removed failed, the restart hit an already-declined rider, and the verdict blamed seeding. Recordings made on buggy code break on fixed code and vice versa, and `--no-adaptive-heal` silently falls back to full authoring, re-recording against whatever build is running.
12. **Heal fabricates the observed value to satisfy an exact-match assertion** (056): the third false-PASS mechanism. The extracted value was "18:30 ±30 min"; the healed analyzer reasoning said `'6:30 PM ±30 min' -> equals -> PASS`.
13. **Scoped evolve is destructive** (059): `--because "change ONLY scenario X; keep every other test unchanged"` superseded all 7 tests of the use case and minted 1 (coverage 73% → 0%). Recoverable only with `kane-cli context revert <seq>`, newest first; the store is append-only and `fsck` verifies it.
14. **Recordings capture heal detours** (059): a step recorded during a heal (clicking "Change email" after "already registered") replays that detour forever. **Secrets aren't injected on replay** in some steps (the password field left blank).
15. **No cross-test correlation** (057): a failure caused by another parallel test (a global sign-out) is diagnosed in isolation and filed as a product defect.
11. **Lifecycle bookkeeping:** a criterion trusted once can't be retired after a spec change (no CLI path), and it stalls the design agent (047). reconcile leaves replaced tests on disk with `stale_created: 0`. `evolve_diff` lists kept tests as both superseded and minted.

### What a user can do today: context rules tested against live bugs
| Failure mode | Rule added to `.testmuai/context.md` | Result |
|---|---|---|
| Heal navigates to make "URL reaches /home" true (B1) | "Never navigate to make an assertion true…" | **Fixed.** 6 false passes became 5 correct `application_issue` verdicts (0.97–0.99), and the run cost 75% less (cycle 026). |
| Heal retries a failing save until it works (flaky save) | "Never retry the action under test…" | **Fixed.** 4 tests caught it, quoting the real error (cycle 027). |
| Check bound to the wrong (seeded) card (B7) | "Check what you created, not something similar…" | **Not fixed.** The wrong binding lives in the *recorded* check, which replay runs without the agent. `testrun run --author` kept it. A freshly minted test failed for the wrong reason. **0 clean catches in 4 attempts.** |

### Cost and speed (per full run)
- **Day-long loop (cycles 050–063, 30–31 tests):** full runs cost **236–1,022 credits and 7–23 min**, and the spread is driven almost entirely by **which flaky tests heal**, not by the change under test. After removing stored-value dependencies from the worst flake (061), a no-change run cost 485 credits in 10 min (062). Pure replay is about 8 credits per test (051: 28 tests, 236 credits). Single-use-case runs after a change cost 70–400 credits.
- **Chronic heal sources** (all from record/replay design): values stored in one step and read in a later one (lost across replay↔heal), frozen signup emails plus heal-restart after signup, secrets not injected on replay, and **time-relative steps frozen into recordings** (past dates, "an hour that has passed").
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
| `spec/` | Requirement documents Kane ingests: `knot-onboarding.md` (v7), `knot-post-ride.md` (v1), `knot-matches.md` (v6) |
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
