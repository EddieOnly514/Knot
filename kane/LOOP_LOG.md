# Kane loop journal

Newest entries at the bottom. Each cycle lists the change, what Kane was expected to do, what it did, and the friction along the way. Kane findings worth filing are marked **[file]**.

## Cycle 000: setup (2026-12-16)

**Environment**
- Kane CLI 0.10.19 (npm `@testmuai/kane-cli`), Linux x64, headless, no desktop.
- Knot web on `next dev` at localhost:3000, against a local Supabase (CLI 3.6.0, Postgres 17) in Docker.
- The database is rebuilt from `web/supabase/*.sql` in about 2 seconds, then seeded through Knot's own `/api/seed-matches` (15 riders, 15 rides, 2 groups).

**Knot finding (not Kane)**
- The migrations in `web/supabase/` don't replay from scratch. `008_messages.sql` assumes the legacy `messages` table from `001` was dropped by hand, so it fails with `column "conversation_id" does not exist`, and so do 014, 027, 028 and 029. Local workaround: `stack/fixups/after_007.sql`. The real fix belongs in the migrations.

**Kane findings from setup**
1. **[file] `kane-cli login --oauth` crashes on a machine with no desktop.** It spawns `xdg-open`, which doesn't exist, and dies with `Uncaught exception: Error: spawn xdg-open ENOENT`. Expected: print the sign-in URL and keep waiting, as `gh auth login` does. This is the exact situation of a coding agent in a cloud sandbox, which is Kane CLI's main audience.
2. **[file] The OAuth callback wait is hard-coded to 120 seconds** (`waitForCallback`, `12e4`). When it runs out, Kane crashes with `Unhandled rejection: Error: Login cancelled or timed out` instead of exiting with a clear message. 120 seconds is too short when the person signing in is not at the same machine, for example when an agent sends them the link. Worked around locally by raising it to 24 hours in this machine's copy.
3. **[file] There is no headless sign-in that works for a remote agent.** The callback goes to `127.0.0.1` on the machine running Kane, so a person signing in from their own laptop can't finish the flow without relaying the redirect URL. A device-code flow (show a code, sign in from any browser) would solve this. Basic auth with an access key works, but there's no prompt for it in the OAuth path.
4. **[note] `kane-cli login --username x --access-key y` with bad values prints `Credentials not valid` and exits.** That's good. It doesn't say which account or environment it tried.
5. **[note] Every command prints `Skill update available: not installed → 0.1.4` to stderr**, including under `--agent`. It's harmless, but noisy for agents parsing output.

## Cycle 000: first contact, project-linked store (2026-12-16)

Sign-in, smoke run and a first design pass in a folder linked to a new Test Manager project ("Knot Kane Loop").

**What worked**
- **Sign-in through a relayed OAuth redirect works:** the 24-hour patch plus `curl` of the pasted callback URL. The profile auto-picked the project "KaneAI Generated" and the folder "Untitled".
- **The smoke `run` passed:** sign in as Casey, then see "Suggested Matches", against localhost in 119 s for 38 credits. Kane drives local headless Chrome with no setup.
- **Extraction from the spec was fast:** 46 s, 5 credits, 4 use-cases. Test design gave readable, well-cited tests (`@verifies ac-N` on each step).
- **The bug classifier got it right:** on the first failure it labelled the cause `automation_bug` (0.98) rather than a product bug, and its run summary explained exactly why the test was wrong.
- **`{{secrets.user.knot_test_password}}` resolved** to the local variable `knot_test_password`. I verified the new account's password against the local auth API.

**Kane findings**
6. **[file] A project-linked folder can't review.** `context review` is refused (`REMOTE_UNSUPPORTED`), and so are `context explain` and `context view`. With `--json`, `explain` printed nothing and exited 0, with no error at all. Design then works only with `--allow-unreviewed`, and every test carries "criterion not approved yet" warnings (27 for one use-case) that you can't clear.
7. **[file] Catch-22 in linked mode:** `maintain evolve` refuses with `UC_UNREVIEWED`, and the approval it needs is the refused `review`. Kane suggests `design tests --force --allow-unreviewed` instead, but that was a no-op ("already has five scenarios and one test for each"), so a bad test can't be fixed without editing the file by hand. **This blocks the loop entirely in linked mode**, so the loop moved to a local store (cycle 001).
8. **[file] Design ignores the environment.** Tests hard-coded `https://knotride.com/...` (production), taken from the spec's "Product: Knot (knotride.com)" line, even though `.testmuai/context.md` says the app is on localhost and `config default_url` is `http://localhost:3000`. `--override-start-url` only rewrites the first step, so one test would have made 7 navigations to production.
9. **[file] Inconsistent variable style between design runs in the same session.** The first use-case got a hard-coded URL and invented `{{new_rider_email}}`. Later ones declared `{{global.start_url}}` and five other variables. All declared variables are left empty (`"value": ""`) with no warning at run time.
10. **[file] A test asserted something impossible:** all nine preference options "visible at once", when they sit in three closed dropdowns. Design has no way to check whether an assertion can be observed in the UI.
11. **[note] `config project <id>` updates `project_id` but leaves `project_name` stale** ("KaneAI Generated").
12. **[note] Extraction output stays in a remote session until `context sessions save`.** `context list` shows "nothing matches" until then. The `done` event says `complete`, and the save hint is only in `session_complete.next[]`.

## Cycle 001: local store, baseline (2026-12-16)

Moved to an unlinked local store (`kane/ws/`, `context ingest --local`). Review, explain and evolve work here. Test runs still upload to Test Manager.

**Bootstrap:** ingest + extract 28 s / 4 credits, and 5 use-cases this time (the onboarding gate R3 became its own use-case). All 5 approved. Design: 5 use-cases in 314 s for 86 credits, giving 14 tests.

**Spec v2 (Environments section), reconciled:**
- **Reconcile noticed the problem but didn't fix it.** The design agent said: "all four tests start at the production URL, while the current source explicitly prohibits running tests there… I have not changed or run them". Then: "nothing changed — the design agent kept the design of uc-1 as it is". The summary: 2 applied, 14 skipped, 0 stale.
- **[file] Reconcile can spot a spec change that invalidates existing tests, say so, and still mark nothing stale.** The person has to rerun `evolve` by hand.
- **[file] `reconcile --mode override --json` writes non-JSON lines** (`trace: …`, `designing: uc-1`, prose paragraphs) into stdout. The automation doc promises a strict NDJSON stream.
- **`maintain evolve <uc> --because "…"` did the job:** pause (exit 3), then `--answer evolve:uc-1=1`, then new tests in about 20 s for 6–9 credits per use-case, all on `{{start_url}}` and relative paths. The `evolve_diff` event is excellent: superseded and minted pairs, and which criteria moved.
- **[file] Superseded tests stay on disk.** Replacements are written as `…-2_test.md` next to the old files, so `testrun run` with no selector runs both generations, including the old ones that point at production. The loop selects live tests with `--from-context`.

### Baseline 1 (dev server): 4/14 passed, 642 s, 735 credits

| Cause | Tests | Whose problem |
|---|---|---|
| Brief toast messages fade before Kane checks them | 6 | Kane |
| A parallel test clicked Knot's dev-only "Seed test data" button mid-run, deleting other tests' riders | 1 | Kane |
| The agent switched to "Sign up with Google" (not in the test) and got stuck | 1 | Kane |
| Invalid email: the field is `type=email`, so the browser blocks submit and Knot's own error toast can never show | 1 | Knot/spec mismatch |
| The signed-out redirect is disabled in dev mode | 1 | environment |

- **[file] The agent improvises outside the test's steps.** In "Correct credentials take a returning rider home", Kane clicked "Sign in as Casey", then "Seed test data", then a "mock login" button, none of which are in the test. The reseed deleted every `@knot-test.dev` account while three other tests were running. In a second test it switched to Google sign-up.
- **[file] The bug classifier blamed the app with confidence for both of those.** It said `application_issue` (0.98) "app cannot save the user profile", when the profile was deleted by the other test's reseed. It said `application_issue` (0.9) "account-created message not shown", but the message is shown (screenshot from cycle 000). Two of the two "application issues" it reported were wrong.
- **[file] Toast-based checks are the biggest source of false failures.** 6 of 14 tests failed because sonner toasts disappear after about 4 s and the check ran later, often after a navigation. The classifier recognises this correctly (`automation_bug`, 0.93–0.97), but design keeps writing tests that check toasts in a separate later step.

**Knot findings**
- **The middleware skips the signed-out → /login redirect when `NODE_ENV=development`** (`src/lib/supabase/middleware.ts`). Testing against `next dev` therefore can't verify R3.3. The loop now tests a production build (`next build && next start`) and uses a dev-mode copy on :3001 only for the seed endpoint.
- **`/api/seed-matches` creates every seeded rider with a blank first name.** It assumes the signup trigger copies `first_name` from user metadata, and it doesn't. In production mode every seeded rider is sent to /onboarding. Dev mode hid this. Fixed in the seed.
- **The font is never applied.** `--font-sans: var(--font-geist-sans)` points at a variable that doesn't exist, so the Inter font Knot loads is never used.

## Cycle 002: production build, self-repair (2026-12-16)

### Baseline 2 (production build, unchanged tests): 3/14 passed
- **Replay works and is fast.** Tests with recorded steps replayed in 17–27 s against 65–184 s when authoring them (3–7× faster), with no model calls for the replayed steps.
- **[file] `--override-start-url` replaces the whole first URL, path included.** The test says "open `{{start_url}}/home`, assert /login"; with `--override-start-url http://localhost:3000` it opened `/` and failed (0.99 automation_bug). The help text says it "retargets the start", but it drops the path. The loop no longer passes it, because the tests use `{{start_url}}`.
- The Casey failure was real data: the seed bug above. Kane's verdict ("the supplied test account is still required to finish onboarding") was exactly right.

### Self-repair with `maintain evolve --because`
I explained the toast timing and the `type=email` behaviour once, in plain English, and evolved uc-1, uc-2 and uc-4: 92 s and 34 credits in total. Superseded test files are now pruned by `loop/live_tests.py`, which reads Kane's own `evolve_diff` events.

### Sumo
Kane CLI spend shows up in `_sourceCategory=prod_credit_transactions`, one row per model call. 05:40–06:40 UTC: **1,068 credits, 910 calls**, which matches the per-stage balance changes recorded locally (about 1,065). **[note]** Every row has `entity_type=test`, including extraction, design, evolve and reconcile, so the ledger can't separate test design from test runs. Queries are in `loop/sumo-queries.md`.

### Baseline 3 (evolved tests): 7/14 passed, 569 s, 599 credits
- **The evolve repair was correct on paper but failed in execution.** Evolved tests now say "submit… then immediately assert the error". In the run, the click step took 5 s and the "is the error displayed" check took 40 s, and the 4-second toast was gone. **[file] Kane can't reliably verify UI that stays on screen for less than about 5 seconds**, however the test is worded. That covers every toast, snackbar and brief inline flash. All 7 failures are this. Suggested fix: capture a DOM snapshot or screenshot right after each action and assert against it, rather than against the live page tens of seconds later.
- **[file] A variable from evolve came back empty** (`app_invalid_email`). The run sent an empty email and the classifier called it `automation_bug`. It is right, but it doesn't say "variable not set", which would be the actionable message.
- **Accidental finding: this baseline ran on a completely unstyled app.** My restart didn't stop the old `next-server`, which then served HTML pointing at CSS files a rebuild had deleted, so every stylesheet returned 500. **7 tests passed on a page with no styling at all, and Kane raised no visual concern.** **[file]** Kane's functional checks can't tell "works" from "looks broken". Even a cheap check like "page has no stylesheet / layout collapsed" would catch a broken-deploy class of bug that users see immediately.
- Harness fixed: restart by port (`fuser`), plus a check that the stylesheet returns 200 after every rebuild.

## Cycle 003: V1, font (expected: ignore)
Plus Jakarta Sans at 15px, and Knot's `--font-sans` wiring fixed so the font actually applies. Visually obvious: every text metric changes.
- **Result: 6/14** (baseline 7/14), 486 s, 680 credits. Replayed tests stayed fast (14–23 s). The 6 toast tests failed as before.
- **One Kane false alarm: the onboarding-gate test.** Replay clicked "Sign up", marked the step done at once, and navigated to /home 5 s later before signup had finished, so it landed on /login. When authoring, Kane had waited for /onboarding; **[file] replay doesn't keep that wait.** **[file] Adaptive heal then re-ran the test from step 1 without resetting state**, signing up the same email again. "Already registered" left it stuck. A harmless font change turned into a failure through replay timing plus a heal that re-runs non-repeatable setup.
- Heal saved 2 tests: the dashboard guidance test (219 s) and missing-first-name (199 s, still failed on the toast).

## Cycle 004: V2, blue → indigo palette (expected: ignore)
All primary blues on login, signup, onboarding, sidebar and home changed to indigo.
- **Result: 7/14, exactly the reference set.** 413 s, 347 credits. Correctly ignored. Replays stayed at 12–27 s with no re-authoring. A colour change costs nothing in Kane.

## Cycle 005: L3, preference dropdowns → segmented radio buttons (expected: heal)
The three `<Select>` dropdowns (Conversation, Music, Gender preference) are now a segmented `role=radiogroup` control: a different widget type, but the same labels.
- **Result: 7/14, the reference set again.** 527 s, 393 credits.
- **Heal handled the widget swap.** "Complete profile choices persist" (Chatty / Yes please / Female) healed past the new control in 245 s and got as far as the same toast check as before. "First-name-only uses defaults" re-authored 2 steps and read the defaults (Chill / Any music / No preference) from the selected state. Both now fail only on the known toast limit, so no new false alarm.
- The dashboard-guidance test healed again (289 s against about 20 s for a clean replay). **[note] Any DOM change on the onboarding path costs about 4–5 minutes of re-authoring per test that passes through it.** That is fine in CI, but it adds up when every PR touches onboarding.
- **[note]** missing-first-name now fails with "expected wording does not match the validation message". The message didn't change. The check was still reading a faded toast, and the explanation is worded as a mismatch rather than as timing.

### Sumo cross-check, 06:40–07:30 UTC
2,065 credits, 1,951 model calls. That breaks down into baseline 3 (about 600, finished by 06:56) plus cycles 003–005 (680 + 347 + 393 = 1,420), which leaves about 45 unaccounted for: a rounding gap. Peak 5-minute bucket: 451 credits (cycle 003's heal-heavy run). **Change cost so far: ignore-class changes cost about 350 credits per full run; heal-class changes cost about 400–680.**

## Cycle 006: B2 + B6, two silent regressions (expected: catch)
A plausible developer slip in two places at once: the onboarding default conversation preference changed from `chill` to `quiet` (one `useState` literal), and the "CO2 Reduced" stat card was deleted during a "tile cleanup" on the dashboard. No spec change, no test change.
- **Result: both caught, both correctly blamed on the app.**
  - first-name-only defaults: `application_issue` (0.96): "The onboarding form opens with Quiet selected for Conversation, rather than the required default of Chill."
  - first-dashboard guidance: `application_issue` (0.97): "A new rider reaches the dashboard, but the required CO2 Reduced stat tile is missing."
- 6/14: the reference set minus the dashboard test. 427 s, 269 credits. **There were no false `application_issue` verdicts on the other 12 tests.**
- This is the best Kane result so far. The diagnoses are exact enough to paste straight into a bug ticket, and both bugs would pass a type check, a build and a casual click-through.
- **Heal ran on both failing tests, but neither test source changed** (`git diff` on `*_test.md` is clean). Heal re-authored the navigation and didn't weaken the assertion to fit the bug. That was the main risk of combining self-healing with regression detection, and it didn't happen.
- **[note]** The toast-blocked test "complete-profile choices" would also have exercised preference persistence, but it dies on the welcome toast first. **The toast limit hides coverage, not just pass rate.**

## Cycle 007: revert B2/B6 + V3 looser spacing (expected: recover + ignore)
- **Result: 7/14, the reference set exactly.** 430 s, 321 credits. Recovery after a caught regression is clean. Heal recordings from the buggy build didn't stick: the dashboard test re-authored 3 steps against the fixed page and passed. Spacing changes (padding, `space-y`, input height 44 → 48 px) were ignored.
- **[file] Kane parsed an evolved instruction into the expected string, then told the developer to change the product copy.** During cycle 002 I had evolved missing-first-name with "assert the message *before leaving this step or navigating*". The rewritten test says, without quotes: `assert the transient message reads Please enter your first name before leaving this step or navigating`. Kane compiled that to `equals 'Please enter your first name before leaving this step or navigating'`. This time it read the real toast in time ("Please enter your first name"), so the comparison failed. Then:
  - verdict `application_issue` (0.94): "shows a shorter error message than required"
  - fix suggestion: "Update the first-name validation toast to read exactly: 'Please enter your first name before leaving this step or navigating.'"
  - **Evolve wrote an ambiguous assertion, the runner trusted it, and the classifier turned the test's own wording bug into a confident product change request.** Fix ideas: evolve should quote expected literals, or the runner should flag assertion strings that aren't in the spec.

## Cycle 008: S5, errors become inline alerts (spec v3, reconcile, run)
Real product change: the four validation and sign-in errors (invalid email, signup failure, wrong password, missing first name) moved from sonner toasts to persistent inline `role="alert"` messages that clear when the rider edits the field. Also fixed the **Knot bug Kane had surfaced in cycles 001–007**: the Sign up button was disabled for malformed emails, so R1.2's message could never appear (the button is now enabled whenever both fields have text, and the form has `noValidate`). Spec v3 adds a "Messages" section and rewrites R1.2–R1.4, R2.5 and R4.3.

**Reconcile (236 s, 75 credits): this time it did the work by itself.**
- It redesigned uc-1, uc-2 and uc-4 and wrote 8 new tests (t-30…t-37). They assert exactly the new behaviour: the alert is inline with `role="alert"`, it is still visible after 4 s, it disappears after editing the field, and Sign up is enabled with an invalid email. For R1.2 it used the `app_invalid_email` variable, an address the browser accepts but Knot rejects. **That is the right design, without me naming a single use case.** The contrast with spec v2 (where reconcile skipped everything) is that this change rewrote requirement sentences, while v2 added a cross-cutting section.
- **[file] `reconcile_summary` says `stale_created: 0` and emits no supersede pairs**, but `context list` shows the 8 old tests replaced. The old `_test.md` files stay on disk, so an unfiltered `testrun run` would run 22 tests across two generations. `loop/live_tests.py` now asks `context list --json` for the live ids rather than inferring them from `evolve_diff`.
- **[note] `context list --json` prints redesigned use cases with hash ids** (`sha256:ad9c…`), while the text view still shows `uc-1`.

**Run: 11/14 passed** (up from 7/14), 477 s, 566 credits (8 fresh tests authored from scratch, at 115–181 s each).
- All 5 inline-error tests pass, persistence and clear-on-edit included. **Moving errors out of toasts turned 4 permanently red tests green, and each now checks more than before.**
- The 3 failures are all success-toast timing, and now in both directions:
  - Missed toast: "checked the temporary welcome message after it disappeared" (2 tests).
  - New: **reconcile turned the spec's descriptive phrase "disappear after about 4 seconds" into an assertion** ("wait about four seconds, then assert the toast has disappeared"). Kane then saw the toast *still* visible. **[file] Kane's sense of elapsed time can't support duration assertions either way.** The verdict text, "the automated checkpoint rejected that successful state", is too vague to act on.
- **Lesson for spec writers: descriptive wording in a spec becomes test assertions.** "Brief, about 4 seconds" was context for the tester, and Kane made it a requirement.

## Cycle 009: spec v4 (success toasts are not requirements) + V4 pill buttons with arrows
**Reconcile v4 (156 s, 66 credits) was surgical.** It replaced exactly the 3 toast-timing tests (t-33/36/37 → t-38/39/40) and kept the other 11 tests with the same ids and replay recordings. The new tests check where the rider lands and what is saved, and say "the optional success toast is not checked".
- **Run: 13/14 passed.** 288 s, 192 credits: the cheapest full run yet, because 11 tests replayed at 13–38 s. Pill buttons and arrow icons were ignored.
- **The one failure is a real Knot inconsistency Kane uncovered for the first time.** The test could finally get past the welcome toast to the profile page. The profile's read-only view shows Music as "Yes" / "No", while onboarding and the profile's own edit dropdown say "Yes please" / "No thanks". **[file]** Kane labelled it `automation_bug` (0.88) and placed the fault in the test. The test's expectation matches the spec ("values entered during onboarding show up on the profile page"), so `application_issue` (or at least "spec/app wording mismatch") would have been the useful verdict. Fixed in Knot (`(app)/profile/page.tsx`).
- **Arc from cycle 005 to 009:** 7/14 → 11/14 → 13/14. That came from one product change (inline errors) and two spec edits. Kane did the test redesign each time with no use-case targeting by me. **The loop works best when the spec says what matters and what doesn't.**

## Cycle 010: L5, two-step signup shipped WITHOUT a spec update
Signup became email → "Continue" → password (with a "Change" link) → "Sign up". Many teams ship a UX change like this before the spec catches up. The spec (v4) still said the page "shows an email field and a password field".
- **Result: 9/14** (from 13/14). 528 s, 474 credits: heal ran on 11 of 14 tests, and fully healed runs took 150–364 s against 13–40 s replays.
- **Healed and passed:** fresh-rider signup and every test that only passes through signup on its way to onboarding (dashboard, profile choices, defaults, bio). Heal absorbed a real structural change, as it should.
- **[file] Spec drift is blamed on the test, with high confidence.** 3 signup tests failed at "email and password placeholders visible at the same time" (the spec's R1.1). Verdicts: `automation_bug` 0.94–0.98, "the signup flow *intentionally* shows them in separate steps". Kane sided with the app over the written requirement. It never said "the app no longer meets R1.1: is the spec out of date?" That third category (**spec drift**) is exactly what a developer needs to see after a UX change, and today it's folded into "automation bug".
- **[file] Heal over-interprets setup prose.** The onboarding-gate test's setup is "create a fresh rider account…, leaving the required onboarding first name unset". When healing the new signup steps, Kane went on to *submit onboarding with no first name*, hit the validation, and failed. That was a false failure on a test whose subject (the gate) didn't change.
- **[file] A healed check flipped polarity.** missing-first-name re-authored its assertion as "is the First name field *valid*?" (read `true`), compared to `false`, and failed while the red inline alert was on screen. The verdict ("interpreted the field's invalid state backwards") is accurate, so Kane can tell this happened after the fact.

## Cycle 011: spec v5 (two-step signup), reconcile
- Reconcile (uc-1, uc-4) wrote 5 uc-1 tests, including a **new** one for the "Change" link (t-45), and refreshed uc-4. **[file] It didn't touch the uc-3 onboarding-gate test**, which also performs signup as setup. Reconcile follows requirement links, not shared setup flows, so cross-use-case dependents of a changed flow are left to heal.
- **Run (spec v5 tests): 12/15 passed.** 400 s, 474 credits. The new two-step tests (fresh signup, invalid email at Continue, short password after Continue) all pass. The three failures are test-design faults, each correctly diagnosed as `automation_bug`:
  - The gate test, re-authored from scratch, again submitted onboarding with an empty first name. The wording "leaving the first name unset" is the root cause, not heal luck.
  - **[file]** A new registered-email test asserted "the text 'Sign up' is absent" after the error, and matched the "Sign up with Google" button. Absence-of-text assertions use a substring match.
  - **[file]** The new "Change" link test didn't store the corrected email, so its later comparison had nothing to compare with. Design wrote a cross-step reference without the variable it needs.
- **Evolve with plain-English `--because` fixed the targeting precisely:** uc-3 superseded only t-8 (→ t-46), and uc-1 superseded only t-41 and t-45 (→ t-47, t-48). The other tests kept their ids and recordings.
- **Re-run of the evolved tests + B4/B5 (cycle 012 below).**

## Cycle 012: evolved tests + two silent regressions, B4 (wrong password fails silently) and B5 (onboarding drops the bio)
B4: a "logging" refactor in `login/page.tsx` turned the non-unconfirmed error branch into `console.warn`, so a wrong password shows nothing. B5: a "phone normalisation" edit in `onboarding/page.tsx` dropped the `bio` line from the save payload. Both pass `tsc` and the build.
- **Run: 12/15.** 509 s, 435 credits. The evolved uc-1 tests (Change link, registered email) pass now.
- **B4: caught.** `application_issue` (0.96): "After an invalid password is submitted, the login page stays open but does not show the required inline error alert."
- **B5: MISSED, twice, in two different ways.**
  1. In the full run the bio-persistence test never reached the profile. **[file] Replay freezes "unique" values:** the test says "register with a unique new-<timestamp>@knot-test.dev", and the recording replays the authoring-time `new-20261216081100@…`. A replay fill failed after the email step had gone through. Heal restarted from step 1 with the same frozen address, got "already registered", and gave up (`automation_bug`: "did not have working credentials"). *That signup test only replays at all because the harness resets the DB every run.* Without a reset, every replayed signup test would fail on its second run.
  2. On a single-test re-run the test did reach `/profile` and saw the bio missing. **[file] Kane classified the real data-loss bug as `automation_bug / test_data_issue`**: "Rider bio fixture missing from profile… shows the standard empty-bio prompt", severity *minor*, 0.93. The same test had typed that bio into onboarding three steps earlier, so there is no fixture to be missing. **A regression that silently loses user data was reported as a test-data problem.** This is the most consequential classifier error so far.
- **New gate test (t-46, freshly evolved): [file] it navigated to `knot-test.dev`,** the riders' *email domain*, as if it were the website, then reported `environment_issue` (0.99): "could not reach knot-test.dev because its network tunnel connection failed". Design confused an email domain with the app's address despite `{{start_url}}`.
- Silent-regression scorecard so far: **3 of 4 caught** (B2 defaults, B6 CO2 tile, B4 silent login error), **B5 data loss missed** (seen, then misclassified).

## Cycle 013: spec 2, "post a ride", from zero to running in one pass
New spec `spec/knot-post-ride.md` (R6.1–R6.10). It repeats the product rule "errors are inline", which Knot's post page *doesn't* follow: it still uses toasts. I left that gap in on purpose, as a PM writing a second spec would.
- **Bootstrap: about 2.5 min, 34 credits.** Extraction paused with **two good gap questions**: "what happens past 300 characters / above 4 seats?" and "what range does Custom (hr) allow?". I answered q1 in free text from the code (`maxLength=300`, seats dropdown ends at 4) and took the recommended "don't invent a range" for q2. 1 use case (uc-6), 6 tests.
- **Run: 17/21** (15 onboarding tests + 6 new). 639 s, 598 credits. Onboarding replays: 15 of 15 green apart from the gate test.
- **Two real Knot bugs found by Kane on first contact:**
  - `application_issue` (0.91): "Submitting the incomplete Post Ride form shows a notification toast, but not the required inline validation message." **Kane applied a product-wide rule from the spec's Messages section to a page I never pointed it at.**
  - `application_issue` (0.91): "The Post Ride form prevents selecting today." The calendar disables `d < new Date()`, and today at 00:00 is always earlier than now, **so riders can't post a ride for later today.** I hadn't noticed this. It also makes R6.8 ("past departure is refused") unreachable through the UI.
- Kane-side failures:
  - **[file] (second time) Design leaves variables empty and the run goes ahead anyway.** `pickup_location` and `destination_location` were stubbed as `""`, the test submitted a blank route, and only the post-mortem said "both configured location variables were empty". A pre-run check for empty required variables would save a full authoring run (155 s).
  - **[file] Test wording beats context notes.** The gate test's step said "prepare an unused rider email *on knot-test.dev*", and the agent opened https://knot-test.dev again, despite a new context.md line saying it is not a website. `evolve --because` (t-46 → t-55) fixed it by changing the step text.

## Cycle 014: fixes for everything 013 found
Knot: the date picker allows today (`d < startOfToday`), and post-ride errors are now an inline `role="alert"` that clears when the rider changes a field. Kane side: filled the two location variables and evolved the gate test.
- **Run: 20/21.** 436 s, 421 credits. The fixes all held: the expired-departure test passes now that today can be picked, the future-ride test passes with its variables filled, and the evolved gate test passes (t-55).
- The last failure: "could not compare the requested-rides count because no earlier count was saved". **[file] (second instance, after cycle 011's Change-link test) Design writes cross-step comparisons without saving the earlier value to a variable.** This is now a pattern.

## Cycle 015: post-ride Flexibility chips → dropdown (L) + B7, PM departures saved as AM
**Before the run, Kane's coverage view (`cover gaps uc-6`) already shows the blind spot.** AC-95 is "The Departure time control *offers* AM and PM": not designed. **There is no criterion for "a PM departure is saved and shown as PM" at all.** AC-121 ("the new ride appears with its departure time") is marked *proven* on a single 9:00 AM case. The spec says what controls exist, so extraction produces "offers X" criteria, not "X works end to end" criteria. **[file] Kane's coverage measures the presence of options, not the behaviour of each option.** An off-by-12 bug on PM has no criterion to fail.
- **Run: 19/21.** 258 s, 187 credits. **B7 missed, as coverage predicted:** no test posts a PM ride. The future-ride test replayed straight through the chips → dropdown swap (61 s, no re-authoring), because it keeps the default and never touches the control. Both failures are the "no saved baseline count" design flaw (third and fourth instances).
- **The response a team would make: add the case.** `evolve uc-6 --because "(1) store the ride count in a variable before comparing; (2) add a 6:30 PM / 30 min ride and assert the dashboard shows exactly '6:30 PM ±30 min'"`. That minted t-56 (PM end to end), t-57 and t-58 (count-baseline fixes).
- **[note] The `evolve_diff` for this evolve lists t-51…t-54 as both superseded and minted, with the same ids** (new scenario ids sc-38…41). Any tool that trusts `superseded[]`, as my first live-test script did, would delete four live tests.

## Cycle 016: the new PM test vs B7 (still in the build): a FALSE PASS
- **Run: 20/22.** 503 s, 428 credits. **The new 6:30 PM test PASSED with the off-by-12 bug live.**
- Proof: the DB row for Kane's ride (UCLA → LAX, Dec 17, created 09:22:37) has `departure_preferred 06:30`. My own Playwright repro posted 6:30 PM and Home showed "6:30 **AM** ±15 min", and Home listed Kane's ride as "6:30 AM ±30 min".
- What Kane did: the check's generated code looked for a card containing **"UCLA Ackerman Union… LAX Terminal B… Thu, Dec 17"** and a badge with "6:30 PM". That is casey's *seeded* ride, which really is 6:30 PM ±30 min on Dec 17. Kane's own ride showed "UCLA / LAX / 6:30 AM". **[file] "Assert the newly submitted ride shows X" was resolved to whichever existing card showed X. The authoring agent, seeing its own ride didn't match, went with a card that did, and wrote that into the check.** That is a confirmation-biased false pass on a real regression, the worst outcome for a regression tool. (The values I asked for in the evolve happened to equal a seeded ride. A real app with real data makes such collisions routine.)
- The count tests now save a baseline, then fail on races: "expected two requested rides, found three". The future-ride and PM tests post as casey *in parallel*. **[file] Kane runs tests in parallel against the same account without any notion of isolation.** The verdict (`automation_bug` 0.88) is right, but it never says "another test changed this data".
- Response: `evolve uc-6` with an isolation rule. Posting tests use a unique pickup "Kane Pickup <timestamp>" and match *only* on it. Counting tests sign up their own fresh rider.

## Cycle 017: isolated tests vs B7 (still in the build)
- **Run: 22/22 "passed", `overall_status: passed`.** 1,127 s, 831 credits (4 tests authored from scratch, including fresh-rider signup and onboarding). **B7 was still live. This is a second, worse false pass.**
- The isolation evolve worked as written: the PM test stored `unique_pickup = "Kane Pickup 2026-12-16 09:43"`, typed it and posted. The DB row has `departure_preferred = 06:30` (the bug fired), and casey's dashboard shows **"Kane Pickup 2026-12-16 09:43 | LAX | Thu, Dec 17 | 6:30 AM ±30 min"** (screenshot: `runs/017/false-pass-home.png`).
- The test step says, verbatim: *"locate a card ONLY by Pickup location equal to the exact unique_pickup text stored earlier, failing if there is no such card and never substituting a date, destination, or partial pickup match"*.
- The analyzer's own query reads "whether **the exact-pickup card with UCLA Ackerman Union, LAX Terminal B**…". It picked the seeded card *one row below* the real one, then "verified" destination `LAX Terminal B` (the test submitted `LAX`), `6:30 PM` and `30 min` on it. All PASS.
- **[file, severity: critical] Kane's checkpoint analyzer can bind "the card I just created" to a different element that satisfies the expected values, even when the test explicitly forbids it and the right element is on screen.** In two consecutive runs a live off-by-12 regression produced a green build. Every other failure mode in this log costs time or credits. This one ships bugs.
- Suggested fixes for Kane: resolve the target element first (by the stored identity) and *then* read values from that element only. Record which element was used in the evidence. Flag when the identity variable and the inspected element's text disagree ("unique_pickup not found on the inspected card").

## Cycle 018: B7 fixed + V5 slate palette and heavier shadows on the auth pages
- **Run: 20/22.** 539 s, 343 credits. V5 was ignored (all 15 onboarding and signup tests green). With B7 fixed, the PM test passes legitimately ("6:30 PM ±30 min" is now on the right card).
- **[file, high] Replay doesn't re-run value-storing steps, so stored variables are empty on every replay.** Both failures passed when authored in 017 and failed on replay in 018:
  - 017 (authoring): `analyzer_type: literal … "Kane Pickup <current timestamp>" is stored as {{unique_pickup}} (stored, no comparison)`.
  - 018 (replay): no literal step at all, then "unique_pickup value is absent from stored memory, so no card can be identified". Heal re-authored the UI steps but not the store.
  - **This is the real cause of every "no saved baseline count" failure since cycle 014** (014, 015, 018). I had logged them as design faults. Any test that remembers a value (a generated name, a count, a created id) passes once and then fails on every replay.
- On the positive side, with the identity rule in place, Kane **refused to substitute** another card when its variable was missing ("cannot be identified without substituting"), so it failed honestly instead of false-passing.

## Cycle 019: S2 bio limit 240 → 160 (spec v6) + L1 Ride Preferences card moved above the profile card
- **Reconcile v6 (surgical again):** only the bio-cap test was replaced (t-12 → t-63, "…at the 160-character cap"). Every other uc-4 test kept its id and recording.
- **Run: 21/22.** 408 s, 237 credits. The new 160-cap test passed on first authoring (73 s).
- **L1 needed no heal at all.** With the whole preferences card moved above the name, school and bio fields, every onboarding test replayed in 23–52 s. Replay finds elements by locator, not by position. Reordering a page is free.
- The PM and future-ride tests passed this time. The PM test passed on pure replay with its stored `unique_pickup`, unlike 018. **[note] Whether a stored variable survives replay is inconsistent between tests.**
- **The one failure, expired-departure, has now failed 4 runs in a row for 4 different reasons:** no baseline (015), a count race (016), baseline missing on replay (018), and now "submitted an empty ride request instead of filling in the expired-window details" (019). Each verdict is a plausible `automation_bug`. **[file] Kane has no notion of a chronically flaky test.** Each run is judged alone, so a test that has never passed twice in a row looks the same as a one-off.

### Sumo: whole-day spend
Kane CLI by hour (UTC): 05h 135 · 06h 2,434 · 07h 2,499 · 08h 2,309 · 09h 2,265, so **9,643 credits and 8,756 model calls** from 05:40 to 10:05. The account balance fell from about 50.5k to 40,765 (about 9.7k), which matches Sumo. Continuous looping costs **about 2.3–2.5k credits per hour**.

## Cycle 020: B1 (onboarding lands on /profile instead of /home) + B3 (whitespace-only first name accepted)
Prediction, written before the run: B1 caught by several tests (they assert /home after setup). B3 missed, because no test types spaces into First name. The spec only says "without a first name", and `cover gaps` has no whitespace criterion.
- **Run: 22/22 passed.** 416 s, 221 credits. **That was correct, not a miss.** Verified by hand: after onboarding with a real name the rider still lands on `/home`. Knot has a second effect ("already onboarded → `/home`") that fires once the profile saves and overrides the push I changed. **My B1 was neutralized by Knot's own redundant redirect.** That is a planning error on my side, not a Kane finding.
- **B3 was live and missed, as predicted.** With First name "   ", the save writes the spaces, the middleware (which trims) treats the rider as not onboarded and bounces them back to an empty onboarding form **with no error**: a silent loop that R2.5 forbids ("…they see 'Please enter your first name'"). No test types whitespace, and coverage has no such criterion. **Kane only catches what a test exercises, and design doesn't generate edge-case inputs (whitespace, max length + 1 on names, unicode) unless the spec names them.**

## Cycle 021: B1 made real (both redirects → /profile) + B3 still live
- Verified by hand that B1 is now live: after "Complete Setup" the rider lands on `/profile` and stays there (checked at 0.5, 1.5, 3 and 6 s).
- **Run: 21/22.** 1,192 s, **1,004 credits** (the most expensive run so far). **B1 was not caught by any of the 6 tests that pass through onboarding. Adaptive heal routed every one of them around the bug.**
- Example (first-name-only defaults). The step's objective is *"submit Complete Setup, then assert the browser URL reaches /home"*. After submit the rider was on `/profile`, so the replay check failed and heal re-authored the step: step 4 *"Clicking Dashboard link in the left sidebar"* → URL `/home` → step 6 *"Reading PRIMARY: the browser URL reaches /home"* → **PASS**.
- **[file, severity: critical] Heal makes failing assertions true by acting on the app.** It inserted a navigation between the action under test and its assertion, so the assertion checked where the agent went, not where the app sent the rider. This is the third independent false-pass mechanism in this log, after binding to a seeded card (016) and ignoring an explicit identity rule (017). It is also the one most likely to affect real users: redirect, navigation and post-submit-landing bugs are exactly what heal "repairs".
- Suggested fix: during heal, steps *after* the action under test should be observation-only. An assertion about where the app lands must not be preceded by any agent navigation within the same objective, or the run should be marked "passed after heal (navigation inserted)" rather than a clean pass.
- The one failure (required-omissions) called the spec'd inline alert "optional" in its verdict. The spec says errors *are* inline.

## Cycle 022: B1 and B3 reverted (L1 + S2 kept). Did heal bake its workaround into the recordings?
- **Run: 21/22.** 1,088 s, 767 credits. All three onboarding-path tests **healed again** on the fixed build (203–243 s each), and the post-ride tests too. The recordings healed against the buggy build in 021 didn't replay on the correct one.
- **[note] Heal ping-pong:** the regression run cost 1,004 credits and the fix run 767, against about 250–350 for a replay-only run. One redirect regression plus its fix cost about 1,200 extra credits, and the regression run was a false green. (I couldn't test directly whether a healed workaround would mask the *next* B1, because 022 re-healed the recordings.)
- expired-departure failed again (fifth run in a row, a new reason: "submitted without entering the ride details").

## Cycle 023: S1 copy drift ("Complete Setup" → "Finish setup", spec NOT updated) + a 4 s latency regression on posting a ride
Prediction: S1 heals quietly (the button is found by role and context), and maybe one test that asserts R2.1's button text flags it. The 4 s delay is invisible, because no spec states a time limit.
- **Run: 22/22 passed** (`overall_status: passed`). 1,156 s, 838 credits.
- **Copy drift was absorbed silently.** In 6 tests whose steps say "submit Complete Setup", heal clicked "Finish setup" ("Clicking Finish setup to complete the onboarding"). **No verdict, summary or warning mentions that the button the spec names (R2.1, "a 'Complete Setup' button") no longer exists.** **[file]** A pass after heal should report *what* healed: "the step's target 'Complete Setup' was not found; used 'Finish setup'". That is the change log a developer needs, and here it would also be a spec violation.
- **The 4 s latency regression on posting a ride was invisible** (as predicted: no spec states a time limit). Post-ride tests healed, and required-omissions took 778 s. Kane records step durations, so a "this step got 4 s slower than its recording" signal is available but not surfaced.
- The 7 `testrun_investigations_wait` entries ran on *passing* (healed) tests. Their output doesn't appear in the NDJSON stream. **[note] The investigation results aren't in the agent-mode stream.**
- Cost: heal on 6 tests (197–778 s each) for a change that, as far as Kane reported, changed nothing.

## Cycle 024: spec v7 (R2.1 → "Finish setup") + reconcile; latency hack removed
- **Reconcile v7:** replaced exactly the 3 uc-4 tests whose steps named "Complete Setup" (→ t-64/65/66, "submit Finish setup"). The uc-5 dashboard test, which also goes through onboarding but doesn't name the button, was left alone, which is correct.
- **Run: 20/22.** 631 s, 476 credits.
  - **[file] Assertion polarity flip, second instance.** The new missing-first-name test says "assert the First name field **is invalid**". Kane compiled the query "whether the First name field is **valid**", read `true` (the field carries `aria-invalid="true"`), compared it to `false` and failed. Cycle 010 had the same inversion during heal. This one happened on first authoring.
  - required-omissions: "no password value for the required password step" on replay. That's the stored-variable replay loss again.

## Cycle 025: an intermittent backend failure. The first onboarding save per page load fails ("Something went wrong. Please try again."), and a retry succeeds
Modeled on a real race (the session token isn't ready right after signup). Every rider who onboards sees one failure before it works. R2.6 says "if a first name is given, the profile is saved". Prediction: heal clicks "Finish setup" a second time and the tests pass, so the failure is masked.
- **Run: 21/22.** 1,036 s, 834 credits. **The intermittent save failure was masked, as predicted.** Every onboarding-path test passed after heal. In first-name-only, the replay clicked "Finish setup" (the injected failure fired), the check failed, heal re-authored, and its own "Clicking Finish setup to complete onboarding" succeeded. "Something went wrong" appears nowhere in the session log or the verdicts. **[file] Heal retries absorb flaky backends.** A save that fails for 100% of riders on the first try produced a green run, with nothing in the run that says "the first attempt failed and a retry fixed it".
- **[file] A false `application_issue` (0.94):** "The ride form accepted a departure time that the scenario selected as already past". The DB shows the posted window was 11:15–11:45 (11:30 ±15 min), created at 11:36:48, so the window had not passed and Knot was right to accept it. The agent's step even says "whose *full* departure window has already passed", and then it ignored the ±15 min. Kane blamed the app for its own clock reasoning.
- Summary of this cycle: Kane missed the real bug (masked by heal) and reported a fake one, both with confidence.

## Cycle 026: can a context rule stop heal from navigating around a bug? (B1 again + a context.md rule)
I added one line to `context.md`: "Never navigate to make an assertion true… do not click links, use the sidebar or type a URL between the submit and that assertion. If the app landed somewhere else, the step fails." Then I re-introduced B1 exactly as in 021 (both redirects → `/profile`). If the rule works, that's a mitigation users can apply today. If not, it confirms the issue is in the heal loop itself.
- **Run: 17/22. B1 caught by all 5 tests that pass through onboarding**, each `application_issue` at 0.97–0.99, e.g. "Finishing the completed onboarding form saves the profile but opens the Profile page rather than the required Home page." No false failures elsewhere.
- **It cost 419 s and 245 credits, against 1,192 s and 1,004 credits in cycle 021**, where heal was free to navigate around the same bug and reported green.
- **The one-line context rule turned 6 false passes into 5 correct, ticket-ready failures, and cut the run's cost by 75%.**
- **Recommendations:**
  - For users today: put an explicit "never navigate to make an assertion true" rule in `.testmuai/context.md`.
  - For Kane: make that the default heal behaviour. After the action under test, heal should only observe until the assertion about the action's outcome has been evaluated.
- Kept the rule. Reverted B1.

## Cycle 027: do context rules also stop the other two false-pass mechanisms?
Two more rules in `context.md`: "check what you created, not something similar" (identity) and "never retry the action under test". Two bugs re-introduced, hitting different tests: **B7** (PM saved as AM, false-passed in 016–017) and the **intermittent first-save failure** (masked by heal in 025).
- **Run: 17/22.** 376 s, 241 credits.
- **Retry rule: worked.** The intermittent save failure was **caught by 4 tests**, each `application_issue` (0.86–0.94) quoting the real error ("the app reported that the session was not ready"). In cycle 025 heal masked it completely.
- **Identity rule vs B7: didn't help. The false pass was baked into the recording.** The PM test passed in 34 s *on pure replay* while its ride (DB: 06:30) showed "6:30 AM". Replay re-executes the check reader recorded in cycle 017, which is bound to "the second requested-ride card, whose origin is UCLA Ackerman Union". Replay never consults the agent, so context rules can't reach it.
  - `testrun run --author` (documented as "re-author every member in place") **re-authored the actions but kept the poisoned check:** step 3 ran as a "replay check" on the Ackerman card. The run summary claims it "inspected the card with the exact pickup location UCLA Ackerman Union", while the stored pickup was "Kane Pickup 2026-12-16 12:06". It PASSED, a third false pass on the same bug.
  - **[file, critical] A check that bound to the wrong element during authoring stays wrong on every replay, and `--author` doesn't clear it.** The only way out was to mint a new test (evolve).
  - A brand-new test (t-67, evolve, identity rule in context) against B7 then **failed, but not cleanly**. The pickup was typed as "Kane Pickup " (empty timestamp), the ride was saved at 12:30, and the verdict was `automation_bug` (0.84), "the dashboard displayed the expected requested ride", which is false.
- **B7 scorecard: 0 clean catches in 4 attempts** (016 false pass, 017 false pass, 027 replay false pass, 027 fresh run failed for the wrong reason).
- The fresh-signup failure ("email already in use") is the frozen-email replay issue again.
- Kept the rules. Reverted B7 and the flaky save.

## Cycle 028: clean baseline (all bugs reverted, 3 context rules on, new post-ride tests t-67…70) + post page restyle (blue → indigo, pill submit button)
- **Run: 20/22.** 1,243 s, 1,080 credits (4 new post-ride tests authored, plus heals on the tests recorded against bugs in 025–027). The post page restyle was ignored. The new PM test (t-67) passes on the fixed build.
- Failures, both Kane-side and both known: a frozen "unique" signup email replayed into "already registered" (`automation_bug` 0.97), and future-ride's "the matches page showed the requested route, but the final automated check still failed" (0.91), which is too vague to act on.
- **Cost pattern:** recordings made against a buggy build make the next clean run expensive (heal again). Over cycles 021–028 the post-bug "recovery" runs cost 767–1,080 credits each, against 240–350 for a settled replay run.

## Cycle 029: settled replay, no app change (steady-state cost)
- **Run: 22/22 passed.** 426 s, **345 credits** with 2 residual heals. That's steady state for 22 tests: about 7 min and about 350 credits per full regression pass, roughly 16 credits per test.

## Cycle 030: spec 3, "respond to incoming requests" (Matches page)
New `spec/knot-matches.md` (R7.1–R7.5): accept → `/messages` group; decline → request removed and count drops by one. **Deliberately has no privacy requirement**, so a later leak can be tested first uncovered, then covered. To keep parallel tests independent, the spec assigns the seeded requesters: accept only Ava S., decline only Liam B.
- Ingest + extract had no questions this time. Design: 3 tests (t-71…73), which **follow the requester assignment exactly**.
- A trap I left in: the decline test asserts "pending count decreases by one", while the accept test removes Ava in parallel on the same account.
- **Run: 23/25.** 594 s, 468 credits. The read-only request-details test passed on first authoring. Both failures teach something:
  - **Accept Ava: a spec ambiguity I wrote.** R7.4 said the group shows "the ride's route". Knot shows *casey's* ride, and the test saved *Ava's* route from the card. Verdict `automation_bug` (0.9), which is reasonable. **[note]** Extraction asked two sharp gap questions on spec 2 but didn't ask "which ride's route?" here.
  - **[file] Inverted absence check.** To verify "no chat is started" after declining Liam, the test tried to *inspect a group with Liam B*, found none, and failed: "no active group chats to inspect". Absence was treated as an inability to check, rather than as the pass condition.

## Cycle 031: spec 3 v2 (R7.3 and R7.4 clarified) + reconcile
R7.4 now says "the route of casey's own ride…, not the requester's". R7.3 now says "an empty Messages page, or one with only other groups, satisfies this". Reconcile redesigned uc-7 and replaced exactly the two failing tests (t-71/72 → t-74/75), keeping the read-only one (t-73).
- **Run: 24/25.** 646 s, 401 credits. The decline test (t-75) now passes: the spec wording fixed the inverted absence check. The accept test (t-74) failed with "the route was read, but the run did not complete the confirmation needed to save it", `automation_bug` (0.9). The message is too vague to act on, and the evidence shows the group with casey's route was on screen. **[file]** The failure summary doesn't say which step or which value.

## Cycle 032: silent privacy leak (incoming requests show the requester's full last name), covered by R7.2
A developer ships a "helpful" migration, `034_requester_full_name.sql`: `get_ride_requests_enriched` returns `first_name || ' ' || last_name`, so casey now sees "Ava Singh" instead of "Ava S.". It's backend-only; no UI file changes. R7.2 says first name plus last initial (for example "Ava S.").
- **Prediction:** the read-only details test (t-73) catches it on replay if its recorded check compares the name. Accept and decline find "Ava"/"Liam" by first name, so they may heal silently around "Ava Singh".
- **Run: 25/25 passed. The leak was missed by every test, including the one whose acceptance criterion forbids it.** 490 s, 439 credits. DB confirmed `requester_name` = "Ava Singh", "Liam Brooks", "Sam Lopez".
  - **t-73 (read-only details): FALSE PASS on replay.** Step 5 says "assert each row shows the requester's first name and last initial", naming "Sam L., Jamie P. and Morgan L.". On replay, the recorded `analyze` action re-ran visually (5.8 s), set `requester_name_and_initial_shown = true` while the screenshot showed **"Sam Lopez", "Jamie Patel", "Morgan Lee"** (`runs/032/false-pass-full-names.png`), and the assert then checked the flag. The analyzer read "Lopez" as *containing* the initial L. **[file, critical]** "Shows X" is evaluated as "X can be found in it", so any check for a redaction or truncation passes when the full value is shown. The same mechanism as the cycle-011 substring absence check.
  - **t-74 (accept Ava): the healer saw the leak and normalised it.** Its own action log says "Accepting **Ava Singh**'s incoming request" and "Reading PRIMARY: Ava Singh's pickup → destination route", then carries on as "Ava S." with no remark. The agent observed the exact discrepancy the spec forbids and treated it as a name variant. **[file]** Heal has no notion of "this differs from the spec's literal example, report it".
  - The two-step pattern (`analyze` → boolean variable → `assert {{flag}}`) means the assert step that shows up in the report never sees the page. The verdict lives in an unlabelled analyze step.
- **Takeaway:** for privacy, a positive phrasing ("shows first name and last initial") gets lenient containment semantics. Next cycle tests whether a negative, explicit requirement ("must not show the full last name") survives reconcile and catches it.

## Cycle 033: spec 3 v3 adds an explicit, negative privacy requirement (R7.6), leak still live
R7.6: "the name text is exactly the first name, a space, one capital letter and a period… 'Ava Singh' is a privacy failure, even though it contains 'Ava S'". It's written to block the containment reading from 032.
- **Reconcile** (76 s, 26 credits): applied 1, skipped 15; t-73 → **t-76**, which keeps steps 1–5 and adds two good checks. Step 6 checks the exact format of each displayed name. Step 7 checks a fixture of surnames against *all visible and DOM text* on /matches. Design invented a variable `pending_requester_full_last_names` and **left it empty** again (as in 013), so I filled it ("Singh, Brooks, Lopez, Patel, Lee").
  - The new criteria came out "not approved", and `context review` refuses with no terminal (`TTY_REQUIRED`). `--approve ac-154 ac-155 …` works without one, but the hint only names the interactive form. **[note]**
- **Run: 21/25.** 743 s, 525 credits. **The leak was caught**: t-76 (fresh authoring) failed `application_issue` (**0.99**): "Incoming Requests displays full last names instead of a first name followed by one last initial and a period." This is a clean, actionable, correctly classified catch.
  - **What made the difference:** the spec stated the *negative* ("'Ava Singh' is a privacy failure even though it contains 'Ava S'") and an exact format. Design turned that into an exact-format check plus a fixture absence check. The positive phrasing in v2 ("first name plus last initial") gave containment semantics and a false pass (032). **Lesson for Kane users: write redaction requirements as exact format + explicit counter-example.**
  - The other 3 failures are Kane-side, none about the leak:
    - **Decline Liam: consumed-state heal.** Replay clicked Decline on Liam. A later "count dropped by one" check failed (the accept test lowers the same count in parallel, the trap left in since 030). Heal restarted from the top, found Liam already declined, and reported "the required Liam B. request was not present" (`automation_bug` 0.98). **[file]** Heal re-runs a test whose action already consumed server state; it should resume after the action, or say the state was consumed by the earlier attempt.
    - The exact-pickup PM test hit "matching pickup cards at 12:30 PM": a ride typed at about 12:30 by another test, the identity confusion from 016/027 again.
    - Expired departure: a frozen signup email ("already registered"), the recurring replay-data issue.
- Reverted: deleted `034_requester_full_name.sql`. Kept spec v3 and t-76.
- Sumo (hourly kane-cli credits): 11h 2,453, 12h 2,155, 13h ≥1,077 (partial). Cumulative today about 17.7k.

## Cycle 034: L6, left sidebar → top navigation bar (+ leak reverted)
A real layout redesign: new `components/top-nav.tsx` (logo, horizontal pill tabs, unread badge, avatar + full name at right). The desktop sidebar and its "Support / Help Center" card are gone; mobile keeps the drawer. No spec mentions the sidebar, but **13 steps in 7 tests literally say "sidebar"** (e.g. "From the Knot sidebar open Matches").
- **Prediction:** sidebar-bound recorded clicks miss, so heal clicks the same-named tab in the top bar. Expect several heals (2–4 min each), a green or near-green run, and nobody telling us the "sidebar" wording in the tests is now false. t-76 should now pass (leak reverted), probably via heal, since it was authored on the leaky build.
- **Run: 24/25.** 1,308 s, **919 credits** (about 2.7× steady state).
  - **The redesign itself was cheap:** most sidebar-worded tests replayed *unchanged* against the top bar (accept Ava: 8 replay / 0 authored), because recorded clicks resolve by link text, not by container. **L6 behaves like L1 (reorder): free.**
  - **[file] Stale narration:** the replay action log keeps saying "Clicking Post Ride in the **left sidebar**", "Clicking Matches in the Knot sidebar" (60+ lines across the run) while it clicks the top bar. The test text ("From the Knot sidebar open Matches") is now false and nothing flags it. The same class as cycle 023 (copy drift healed silently). Nobody reading the report can tell the UI changed.
  - **t-76 (privacy) passes** on the fixed build (5 replay / 2 re-authored: the name checks it failed on in 033).
  - The cost came from two unrelated heals. **required-omissions: 915 s**: an old "no validation-error toast appears" check flaked, then a fill failed and heal re-authored all 17 steps. Plus first-name-only (284 s). Heal cost is driven by flaky leftovers, not by the change under test.
  - exact-pickup PM: "matching card showed 12:30 PM" (`automation_bug` 0.9). It's the same identity confusion as 033, now 2 runs in a row. A 12:30 ride really exists (another test typed one at about 12:30 server time), so the test is still binding to a card it didn't create.
  - **Correction after checking the DB:** it isn't another rider's card. The test's own ride was saved as **"Kane Pickup " (empty suffix) at 12:30**. Its *recording* clicks hour **"12"**, then AM, then PM (frozen from an earlier heal), and replay skips "store unique_pickup", so the suffix is empty. The verdict `automation_bug` is right; the explanation ("the card showed 12:30") hides that the test entered 12 itself. **[file]** Verdicts should compare the recorded input with the spec'd input before blaming the display.

## Cycle 035: button copy drift in a new spec ("Accept" → "Approve" on Matches, spec not updated) + top nav kept
R7.2 names the buttons "Decline" and "Accept", and t-76 step 5 asserts "an Accept button". I renamed both Accept buttons (list card and detail dialog) to "Approve".
- **Prediction:** the accept test heals onto "Approve" silently (like "Finish setup" in 023). The question is whether t-76's "an Accept button" check is strict: "Approve" doesn't contain "Accept", so containment semantics can't save it.
- **Run: 23/25.** 1,157 s, 805 credits.
  - **Caught by the strict check:** t-76 failed `application_issue` (**0.98**): "Incoming request rows provide an 'Approve' button rather than the required 'Accept' button." It's exact and ticket-ready. Unlike "Finish setup" in 023 (where only *clicking* tests saw it, and they healed), here a test *asserts* the label, and a non-containing rename can't be read leniently.
  - **The accept test passed on pure replay, `healed: false`, while clicking "Approve".** The click step took **67 s** (about 1 s normally): the recorded locator missed and an action-level fallback found the button by itself, without being reported as a heal. **[file]** Silent action-level recovery: the report says replay 8/author 0 and no heal; only the step duration gives it away. Its narration still reads "Accepting **Ava Singh**'s incoming request", frozen from the leaky build in 032, while the screen shows "Ava S.".
  - So for copy drift: **assert-tests catch it, act-tests silently absorb it.** Coverage of exact labels has to live in an assertion.
  - exact-pickup PM failed again from its poisoned recording (hour 12); handled next cycle.

## Cycle 036: spec follows code ("Approve" is the intended copy, spec v4) + re-author the poisoned PM test
- **Reconcile** (79 s, 29 credits): applied 1, skipped 17, but it **replaced all three Matches tests** (t-74/75/76 → t-77/78/79) for a one-word change. The diffs are tiny: one step reworded ("approve Ava S.'s request with its Approve button") and criteria renumbered (ac-132 → ac-156…). The new ids throw away three working recordings, so three full re-authorings follow. **[file]** Reconcile mints a new test when an in-place edit (keep the id, re-author only the changed step) would do.
- Approving the new criteria: my filter approved **152** non-trusted criteria in one go, all older "derived" ones too, not just the Matches ones. `context review --approve` takes any list without confirmation, and `context list` doesn't mark which items reconcile just created. It's local bookkeeping only, but noted.
- **`testrun run --from-context t-67 --author` fixed the poisoned recording this time:** 296 s, 159 credits, PASS, and the DB confirms "Kane Pickup 2026-12-16 14:31" at 18:30 (6:30 PM). In 027 the same flag kept a poisoned *check*; here the poison was in *actions*, which `--author` does redo.
- **Run: 24/25.** 1,363 s, **1,219 credits** (3 fresh authorings). **Total cost of the one-word spec update: about 1,410 credits** (reconcile 29 + run 1,219 + t-67 re-author 159), against about 350 for a settled run.
  - "Approve" is now accepted everywhere: t-77 (read-only + privacy) and t-79 (decline) re-authored and passed. The exact-pickup test passes on replay of its repaired recording (64 s).
  - **The new accept test (t-78) re-made the cycle-030 mistake.** On the home dashboard it read *Ava's* request route (West LA → LAX T5) and saved it as `casey_ride_route`, then saved the same value as `ava_request_route`, then asserted the group shows the first and "does not display the different" second. That's a self-contradictory check, and it failed. Verdict `automation_bug` (0.84), correct. Spec v2+ explicitly says "casey's own ride… not the requester's"; the v2 test (t-74) had learned it and replayed green in 032–035. **[file] Authoring is non-deterministic: a reconcile-triggered re-author can lose a correct interpretation an earlier authoring had found.** Reconcile is therefore not "free" even when the change is cosmetic.

## Cycle 037: B8 "optimistic decline" that never persists + evolve the accept test
- **Evolve uc-7** (`--because`: "casey_ride_route must come from Casey's own ride, UCLA Ackerman Union → LAX Terminal B, never Ava's card"): 30 s, 15 credits, **replaced only t-78 → t-80** and retained t-77/t-79. Precise again.
- **B8, a real-developer "make Decline feel instant" refactor:** the card is hidden locally at once and the server call is fire-and-forget. The call sends status `"declined"` (the DB CHECK allows only pending/accepted/rejected), so it fails and `.catch(() => {})` swallows it. On screen the decline looks perfect; **Liam is back after a reload**. R7.5 covers it, and the decline test (t-77) has a step "reopen /matches… assert Liam B. has not returned".
- **Prediction:** caught *if* the reopen is a real reload or remount that refetches. If Kane's "reopen" is a client-side navigation that keeps React Query's cached list, it could false-pass. It also depends on whether the recorded "Decline" click still lands (it didn't change).
- **Run: 24/25.** 1,249 s, 824 credits. DB after the run: **Liam = pending** (the decline never persisted), Ava = accepted (by the accept test).
  - **B8 was detected by the steps and then misfiled by the verdict.** The replay of t-77 did exactly the right thing:
    - After Decline: "Request declined" toast, **4 pending, Liam gone, Ava still listed**; "Liam B. is absent… decreased by one" = True (`runs/037/b8-after-decline.png`).
    - Reopen /matches: **5 pending, Liam back** (`runs/037/b8-after-reopen.png`); "Liam B. has not returned" = **False**. Heal re-ran the test and got False again.
    - Then the verdict: `automation_bug` (**0.98**): "The run approved Ava S., then checked whether Liam B. was gone… the action was applied to Ava S. instead. Update the run to identify Liam B.'s card before selecting Ap[prove]". That's **fabricated**: its own screenshot shows Ava still pending after the decline. The decline test never clicked Approve. It apparently mixed in the parallel accept test's effect (Ava approved) and wrote a plausible story.
  - **[file, critical] Catch-then-misclassify, second instance (B5 in 012 was the first).** The failure is real and is visible in Kane's own evidence, yet the developer is told to fix the test, at 0.98. A team trusting the verdict would close it as flaky automation and ship B8.
  - The accept test (new t-80 from evolve) **passed on first authoring** with Casey's route. The evolve fix holds.
  - **What would have helped:** the verdict should quote the failing assertion's before/after observations ("Liam absent after decline → present after reopen") instead of a narrative. Those facts point straight to persistence.

## Cycle 038: B9, stale pending-count badge (forgotten status filter)
A refactor moves the "N pending" badge to its own `incomingCount`, which counts **all** incoming requests, so declined and accepted ones keep counting. On a fresh account it reads correctly (5 pending, 5 rows); after any decline or approve it stays at 5. R7.1 (the badge counts pending requests) and R7.3 (decline lowers the count by one) cover it.
- **Prediction:** the decline test catches it deterministically ("decreased by one" fails: 5 → 5). The read-only test's "count equals rows" catches it only if the parallel accept or decline landed first (timing).
- **Run: 21/25.** 496 s, 325 credits. Two failures are the recurring frozen-signup-email noise ("already has an account").
  - **Caught (via timing):** the read-only test failed `application_issue` (**0.99**): "The page says there are 5 pending requests but visibly lists only 3 request rows." That's exact. It only worked because the parallel accept and decline had already landed.
  - **Detected, then misfiled again (decline test, the deterministic one):** the first attempt saw the bug ("Liam absent and count decreased by one" = **False**, count still "5 pending"). Heal then restarted the whole test, Liam was already declined (DB: Liam = rejected), and the verdict became `automation_bug` (**0.98**): "the starting test data placed Liam B. in Suggested Matches… reset or seed the test account". **Third catch-then-misclassify** (B5, B8, B9). The mechanism is the same as 033's consumed-state heal: the healing attempt's failure replaces the original, correct observation in the verdict.
  - **Pattern across 037–038:** for any bug in a *state-changing* flow, the first attempt is the only one that can see it, and the verdict is written from the heal attempt. The more a test changes server state, the less its verdict can be trusted.
- Reverted B9.

## Cycle 039: controlled experiment, is the B8 misfile caused by parallel tests, by heal, or by the classifier?
B8 (optimistic decline that never saves) re-applied. Only the decline test (t-79) runs, alone, on a fresh DB each time. (I first ran t-77 by mistake; my 036 entry had the ids swapped, now corrected: t-77 = read-only, t-79 = decline.)

| Run | Setup | What the steps saw | Verdict |
|---|---|---|---|
| 037 | full suite, parallel, heal on | absent after decline ✓, back after reopen ✗ | `automation_bug` 0.98, "applied to Ava instead" (fabricated) |
| 039a | **solo**, heal on | same | `automation_bug` 0.84, `agent_misstep`: "Liam B. was left in Incoming Requests" |
| 039b | solo, **heal off** (`--no-adaptive-heal`) | same | `automation_bug` 0.98: "checked that Liam was no longer pending even though the page still showed Liam" |
| 039c | solo, heal off, **+ context rule** ("a change that undoes itself is an app bug… report persistence") | decline step: "Liam B. is absent… decreased by one" = **True**; reopen: **False** | `automation_bug` 0.98: "the run did not establish that his pending request had been handled first" |

- **Result: B8 is misfiled 4/4, whatever the setup.** Parallelism only changed *how wild* the story was (037 invented an Ava click). Heal is not the cause either. The classifier blames the test even when a **passed assertion in the same run** proves the action took effect.
- **Context rules don't reach the classifier.** The rules that fixed heal behaviour (026, 027) work because heal is the agent that reads `context.md`. The verdict step apparently doesn't, so there's no user-side fix for this class.
- **[file, critical] The bug classifier does not use the run's own earlier passed assertions as evidence.** "X verified true at step 5, X false at step 7 with no test action on X in between" should classify as an app persistence bug, every time.
- Cost of the experiment: 3 solo runs at 20–90 credits each (heal off: 82 s, 22 credits; heal on: 164 s, 79 credits).
- Removed the ineffective rule (keeps the context comparable across cycles). Reverted B8.

## Cycle 040: site-wide typography (Fraunces serif for all h1–h3, base font 15px → 17px)
A rebrand-style change touching every page: headings switch to a serif display face, and all rem-based sizes grow about 13%, so cards are taller and more content sits below the fold at 1920×1080. V1 (cycle 001, a font swap) caused one false alarm from replay timing.
- **Prediction:** functionally ignored (text-based locators), maybe a few scroll-related heals where content moved below the fold. Steady-state cost if so.
- **Run: 24/25.** 1,033 s, 771 credits. **Typography ignored**: no failure or heal mentions fonts or layout. Two incidental heals (profile choices 203 s, past-date calendar 195 s) recur in most runs regardless of the change. Combined with V1–V5 and L6, **Kane has now ignored 7/7 purely visual changes.**
  - The one failure is the **parallel count race I left in at cycle 030**. Decline test baseline "4 pending" (Ava already approved by the accept test), then "2" after the decline: the accept test's effect landed inside the decline window. Heal restarted on consumed state, found no Liam, and the verdict said "reset or seed the test account" (`automation_bug` 0.97).
  - That test has now failed for a non-product reason in 033, 038 and 040, and for a product reason (B8) in 037/039 with the same "seed" wording. **A flaky test plus a misfiling verdict means its real catches look exactly like its noise.** That's the realistic way teams learn to ignore a test.
- Kept the typography (a real product change). Next: fix the race at the test level.

## Cycle 041: fix the count race (evolve) + B10, "Party of N" silently hidden for solo riders
- **Evolve uc-7** (`--because`: "the count is shared with the parallel accept test… assert the count equals the visible rows; no baseline"): **replaced only t-79 → t-81**, retained t-77/t-80. The new step 4 reads exactly as asked. Third precise evolve in a row (027, 037, 041).
- **B10, a "declutter" change:** incoming cards show "Party of N" only when N > 1. Every seeded requester is a party of 1, so the field disappears from all cards. R7.2 lists "Party of N" as a required field; only the read-only test (t-77, step 5) asserts it. It's an *omission*, which is the hardest kind for a visual checker.
- **Prediction:** t-77 catches it on replay if its recorded analyze step really looks for "Party of" per row. Risk: the analyzer accepts the absence or treats "Party of N" as optional (the containment-style leniency of 032).
- **Run: 23/25.** 775 s, 499 credits.
  - **B10 caught:** t-77 failed `application_issue` (**0.99**): "The incoming request cards show the requester, school, route, time, and actions, but do not show the party size." It lists every field it *did* find, so the omission is unambiguous. Omissions are easier than redactions: there's nothing on screen to read leniently.
  - **Race fixed:** the evolved decline test (t-81) passed on first authoring, and its step 4 compares the count with the visible rows.
  - required-omissions failed with the known replay defect (cycle 018): "could not compare that count because the earlier baseline was not available". Replay skips value-storing steps, then heal (488 s) still can't get the baseline. `automation_bug` 0.98, correct.
- Sumo, hourly kane-cli credits: 14h 2,441, 15h 2,066. About **23.5k credits today**; continuous looping runs at about 2.1–2.5k credits per hour.
- Reverted B10.

## Cycle 042: re-inject B9 and B8 against the race-free decline test (t-81), solo
Is the misfiling caused by the old test's design (the count race), or by the classifier?
- **B9 (stale count), solo, heal off:** step 4 "Liam absent and the count equals the visible rows" = **False**. Exact detection in 40 s, but **no verdict was produced at all** (no `test_md_bug_verdict` in the session or the stream). The report shows a bare FAIL with no explanation.
- **B8 (decline never saved), solo, heal on:** the first attempt failed step 4 (a render-timing blip). Heal re-ran: step 4 **True** (Liam gone, count = rows), Messages has no Liam group (True), reopen /matches: "Liam B. has not returned" = **False**. The screenshot at that check (`runs/042/b8-liam-back-at-final-check.jpg`) shows **Liam B. back, 5 pending**; DB: Liam = pending.
  - Verdict: `automation_bug` (**0.96**), category `config_issue`, title "**Final absence assertion is inverted**": "its final check treated the confirmed absence of Liam B. as a failure". That's false: Liam was *present*, in Kane's own screenshot.
- **B8 misfile count: 5/5** across two different test designs, parallel or solo, heal on or off, with or without a context rule. Each time the explanation is different (wrong card clicked → left in list → checked too early → seed data → inverted assertion) and always confident (0.84–0.98). **The classifier invents a test-side cause for "action took effect, then the effect reverted", and none of the user-side levers change that.**
- Reverted both.

## Cycle 043: performance regression, a 6 s "wait for realtime" delay left in the shared requests service
`getMyRequests` (used by /home, /matches and /profile) now sleeps 6 s before its query. The incoming list, the "Requested ride(s)" cards and the pending badge all appear 6 s late. No spec has a time limit. Cycle 023's +4 s on posting was invisible.
- **Prediction:** invisible again (Kane's waits absorb 6 s), *or* some recorded "wait for X" steps time out and heal. Either way no verdict will say "slow". Watch the replay durations of the Matches tests: steady state is t-77 about 53–90 s, t-80 about 52–120 s, t-81 about 145 s.
- **Run: 24/25.** 1,072 s, 857 credits (vs about 500–800 for recent runs with no change).
  - **The delay became a functional symptom, and Kane detected it.** After Decline, the toast says "Request declined" but **Liam's card stays listed** with a spinner and greyed buttons until the slow refetch finishes (`runs/043/slow-declined-card-still-listed.png`). Seconds later it's gone (`…-card-gone-later.png`). The decline test checked in that window: "Liam absent and count = rows" = **False**. That's correct, and it's what a user would see: "I declined, but it's still there".
  - **Then the same misfile as 038/040:** heal restarted, Liam was already declined, and the verdict said "the test data did not provide an incoming request from Liam B… reset or seed the test account" (`automation_bug` 0.98). **Nothing in the report mentions slowness or a lingering card.**
  - Other tests absorbed the delay silently. The read-only test took **265 s** (steady state 53–90 s, re-authored 3 steps); the accept test 82 s. No verdict anywhere says "slow".
  - **So for performance:** a delay is invisible where Kane just waits, and where it surfaces as a functional glitch the consumed-state heal turns it into "fix your seed data". Still **0 perf regressions reported as perf** (023 + 043).
- Reverted the delay.

## Cycle 044: copy drift in an *asserted* error message (spec not updated)
/post validation error "Please fill in all required fields" → "Some required fields are missing." Spec R6.7 quotes the old text exactly, and the required-omissions test asserts it verbatim several times.
- **Prediction:** caught as `application_issue` (the quoted text is gone), unless the analyzer accepts "an error with the same meaning". Earlier analogues: "Finish setup" (023) was only *clicked*, so it healed silently; "Approve" (035) was *asserted* and caught at 0.98.
- **Run: 23/25.** 642 s, 350 credits.
  - **Caught:** required-omissions failed `application_issue` (0.9, `validation_defect`, confirmed). The verdict quotes the new text as its excerpt ("Some required fields are missing.") and asks for the exact spec text. **Exact-quote checks stay exact**: no "same meaning" leniency for quoted copy (it matches "Approve" in 035).
  - **But the fix suggestion over-reaches:** title "…uses the wrong message **and placement**", suggestion "show a red inline alert **beside the Pickup location field**". The spec allows "next to the form *or* field", and the alert's position didn't change. **[file]** The verdict adds requirements the spec doesn't state; a developer following it literally would do unnecessary work. That's the same family as cycle 007 (classifier told the developer to change product copy to match a test's wording).
  - The other failure: frozen signup email replayed ("already registered"), the recurring replay-data issue (`automation_bug` 0.96, correct).
- Reverted the copy change.

## Cycle 045: a new feature with no spec ("Decline all" on Incoming Requests)
A developer ships a destructive bulk action: a "Decline all" ghost button in the Incoming Requests header (shown when more than 1 request is pending; `window.confirm`, then declines each). No spec mentions it.
- **`cover gaps uc-7`** (1 s, local, 0 credits): uc-7 "**100% proven**" (25/25). It is purely spec-driven, so it has no way to see UI that the spec doesn't mention. It still lists stale pending criteria, including **ac-165 "Each incoming request offers an *Accept* button"**, which contradicts spec v4 ("Approve"), with `ready_command: design tests --use-case uc-7`. Following the gap report would design a test that fails on the correct app. **[file]** Gap analysis doesn't retire criteria that a later spec version contradicts.
- **Prediction for the run:** the new button is invisible (no test touches it). The real risk is a misclick: it sits in the same header row the read-only test inspects.
- **Run: 25/25 passed.** 1,122 s, 695 credits. **The new feature was completely invisible:** no agent in any session mentioned "Decline all" (grep of all 25 session logs: 0 hits), and no misclick (DB: Sam/Jamie/Morgan still pending, only Liam rejected). The cost came from the usual flaky heals (required-omissions 849 s re-authored 15 steps, decline 223 s), not from the change.
- **So for new, unspecified features:** Kane's loop is spec-in, tests-out. A shipped destructive action with zero coverage produces a green run *and* a "100% proven" coverage report. Only a human reading the diff would notice. There's no "UI elements no test touches" signal, although Kane has every DOM snapshot it would need to compute one. **[file, feature request]**
- Reverted (the feature was an experiment, not a product decision).
- Spend check (17:19 UTC): Sumo hourly kane-cli credits 15h 2,066, 16h 1,881, 17h 561 (partial). The balance is 24,354, about **26.1k used today**, matching Sumo's about 25.9k (the current hour lags).

## Cycle 046: attack the noise, the "already registered" signup collisions
Over cycles 033–045, four tests failed with "email already registered" (`automation_bug`, correct but noisy). Root cause, traced:
- Step 1 of the signup tests says "register with a unique new-<timestamp>@knot-test.dev email", but **replay re-types the recorded literal**. Every run since about cycle 021 typed `new-202612161122@knot-test.dev` (recorded at 11:22).
- That works only because the harness resets the DB before each run. The collision happens when **something else fails first** (a stale toast check in 033; a recorded click on a "Log in" or "Change" link that isn't there after replay in 038; a fill in 044). Heal then restarts the test from the top, replays the same signup, and collides with the account it created minutes earlier. **The "already registered" verdict hides the real first failure.**
- Kane has no dynamic-value function (searched the CLI help and bundle for random, timestamp, faker: nothing), and value-generating steps are skipped on replay (cycle 018). **[file]** Tests that create entities need per-attempt unique values on replay.
- **User-side lever tried:** a context rule for heal ("signup emails are single-use… on 'already registered', sign up again with a freshly generated address"). Run the full suite with **no app change** and compare against recent baselines.
- **Run: 25/25 passed.** 1,040 s, 604 credits. First fully green run since 029.
  - **The rule worked where it mattered:** required-omissions hit its usual first failure (a recorded click at step 1 that misses after replay). Heal restarted from the top: the replay typed the frozen `new-202612160931@…` (6 times), then the agent **switched to a freshly generated `new-202612161728@…`** ("Storing the generated fresh rider email"). The test completed and **passed** (816 s). DB: both accounts exist. In 038 the same sequence ended as "already registered → automation_bug".
  - It doesn't fix the cost: that test still spends about 13 min healing every run (its step-1 click is broken on replay). The rule turns a false failure into a slow pass, which is the right trade for signal.
  - One run is one data point; keep counting "already registered" failures from here (baseline: 4 in 033–045).
- **Kept the rule.** Four context rules have now been tested. Three work because they target the heal agent (navigation, retry, single-use emails). The two that didn't work target replay (identity, 027) and the classifier (persistence, 039).

## Cycle 047: specify and ship "Decline all" (spec v5, R7.7), a destructive bulk action on a shared-account suite
The feature is implemented properly this time (snapshot of the pending list, confirm, decline each). Spec v5 adds R7.7 but **keeps** the setup rule "only accept Ava S. and only decline Liam B.… never accept or decline anyone else". That's a deliberate contradiction with a bulk decline.
- **Reconcile (86 s, 43 credits): exit 1, "failed 2", "share this id with support".** The new use case (uc-8) was extracted, but its design **crashed**: "design agent failed: model turn completed with no tool calls (persisted after the outcome-repair budget)". The agent's last words: "**ac-165 still says Accept and should be retired; I could not retire it in this session**… those criteria need cleanup before the design is treated as current." A stale criterion in uc-7 blocked design of an unrelated new use case. The v5 reconcile did replace the read-only test (t-77 → t-82).
  - I couldn't retire ac-165 either: it's **trusted** (my over-broad bulk approval in 036), and `context review` only acts on review queues (`not in a review queue (trust: trusted)`). There's no per-item retire command. **[file]** Once a criterion is trusted, there's no CLI path to retire it after a spec change, and the design agent stalls on it.
- **Workaround: `design tests --use-case uc-8 --mode agent` directly** (after `--approve uc-8`; it refuses unreviewed use cases and, without a TTY, needs an explicit `--mode`). 59 s, 16 credits, 3 tests + 2 gaps. **The design handled the contradiction well:**
  - The destructive tests use **isolated riders it invented as variables**: t-83 "confirm bulk decline preserves accepted groups and starts no chats" (`{{bulk_decline_email}}`: "an isolated rider with ≥2 pending requests and an already accepted group; safe to clear all pending requests"), and t-85 "exactly two pending" (`{{two_pending_email}}`).
  - Only the harmless **cancel** test (t-84) uses the shared casey account, with a baseline set comparison.
  - It covered every R7.7 clause: header shown at ≥2, the exact confirm text with N, cancel changes nothing, confirm leaves zero pending, no chats, accepted groups survive.
  - The variables were left empty, as usual. **So I did the developer's part:** extended the seeder (David: accepted group + 2 pending from Mike/Jordan; Maya: exactly 2 pending from Sarah/Mike), verified in the DB, filled the variables, and approved exactly ac-167…173.
- **Prediction for the run:** the confirm dialog is a native `window.confirm`. It's unknown whether Kane can see or answer browser dialogs. If it auto-accepts them, the cancel test will decline all of casey's requests and break the other Matches tests running in parallel.
- **Run: 24/28.** 535 s, 446 credits. **All 3 Decline-all tests failed on the native `window.confirm` dialog.** The DB confirms nothing was declined anywhere (David and Maya still have 2 pending; casey's untouched apart from the accept/decline tests), so **every native dialog was auto-dismissed**. The agents noticed ("HINTS: native confirmation dialog", "a native confirmation that was dismissed") but could neither read its text nor accept it. Three different verdicts for one cause:
  - cancel test: "Decline all left the confirmation message **blank**", `application_issue` 0.93. **A false product bug.**
  - confirm test: "its confirmation was dismissed, so both requests correctly remained pending", `automation_bug` 0.98. Correct.
  - two-pending: "the run removed the decline confirmation before checking its required message", `automation_bug` 0.98. Half right.
  - **[file] Native browser dialogs (`confirm` / `alert` / `prompt`) are a blind spot:** auto-dismissed, unreadable, and the verdicts disagree about whose fault it is. The design phase *knew* R7.7 specified a confirmation and wrote steps to read and confirm it, without flagging that it can't drive native dialogs.
  - The good news: the auto-dismiss meant the bulk action never fired on the shared account, so the other Matches tests stayed green.
  - required-omissions: a new heal variant. The replay types a recorded "abcdef" password; heal says "no password variable or credential is available in this run". `knot_test_password` exists, but this test's steps never reference it. Same frozen-value family.
- Kept: the feature, spec v5, the seeder's isolated riders (David, Maya) and the variables.

## Cycle 048: developer response, `window.confirm` → in-app confirmation dialog
Replaced the native confirm with the app's own Dialog: title "Decline all N requests?", a description, and Cancel / red "Decline all" buttons (spinner while working). Spec unchanged: R7.7's wording still holds.
- **Prediction:** all three Decline-all tests now pass via heal (their 047 recordings were made against the native dialog). The confirm test really declines David's 2 requests; the accepted group survives.
- **Run: 27/28.** 1,030 s, 703 credits. Cancel (t-84) and two-pending (t-85) now **pass**, so the in-app dialog is drivable. The confirm test (t-83) failed, and the DB shows it **did decline** David's 2 requests (Sophia and Alex still accepted).
  - **New failure class: the agent performs a later step early.** Step 3 was only "store the names of all pending requesters before bulk decline". The authoring agent read the names, then went on to "Clicking **Decline all** to bulk decline pending requests" and "Clicking Decline all in the confirmation dialog". Step 5 (open Decline all, check the confirm text) found nothing pending, and the verdict said "the test account was not in the required pending-request state… create or reset a pending incoming request" (`automation_bug` 0.91). That's the third misattribution of consumed state to "test data".
  - **Fix attempts, in order:**
    1. Context rule "do only what the current step says… never press a button in a read/store step": no effect (36 credits). The overstep had been **recorded into step 3**, so replay repeats it, and rules don't reach replay.
    2. `testrun run --from-context t-83 --author`: **no effect** (102 credits). It still replayed 4 actions including both Decline-all clicks. In 036 `--author` fixed poisoned actions, so its behaviour isn't consistent.
    3. `maintain evolve uc-8 --because …` (27 s, 9 credits): minted t-86 whose step 3 reads "this is a read-only collection step: do not press Decline all, Decline, Approve, or any confirmation control". **Fixed.** A fresh run (246 s, 124 credits) performed the bulk decline exactly once at the right step.
  - t-86 then failed on a **spec ambiguity I wrote:** R7.7 says "the Incoming Requests section then shows none", but the app **hides the section** at zero pending. Verdict `automation_bug` (0.88), "the check expected an Incoming Requests section that was no longer shown". A fair call.
- **Evolve is now 5/5** as the reliable repair (027, 037, 041, 048 + 036's reconcile path). Context rules work for heal decisions but can't undo anything already recorded.
- Kept the scope rule (harmless, and it may prevent fresh oversteps). Balance 22,270 at 18:26 UTC.

## Cycle 049: resolve the ambiguity in product + spec (empty state after Decline all), spec v6
Product: once a rider has had any incoming request, the Incoming Requests section stays visible; at zero pending it shows "0 pending" and "No pending requests". Riders who never had one see no change. Spec v6 states exactly that.
- **Reconcile v6** (139 s, 54 credits): applied 2, **no design crash this time**, t-86 → t-87, new criteria ac-174…176 (approved exactly those three). **t-87 kept the evolve's lesson:** step 5 "press the header's Decline all exactly once", step 6 "in the already-open confirmation… without pressing the header's Decline all again".
- **Prediction:** the whole Decline-all use case is green (t-84, t-85, t-87); no collateral for fresh riders on /matches.
- **Run: 28/28 passed.** 460 s, 455 credits. The DB matches every test's intent: David's 2 pending → rejected with his accepted group intact (t-87), Maya untouched (t-85 checks only, t-84 cancel on casey changed nothing), and casey only Ava accepted and Liam declined. No collateral from the new empty state.
- **The Decline-all arc took 4 cycles (045–049) and about 2,700 credits** from "unspecified feature, invisible" to "specified, isolated, green": native dialog → in-app dialog, an agent overstep fixed by evolve, a spec ambiguity fixed in product + spec. **Kane's contributions:** the isolation design (inventing isolated riders), honest failures that pointed at real causes (dialog, overstep, empty state), and two misattributions to "test data".

## Cycle 050: `kane-cli explore` on localhost (can a screen map surface untested UI or slowness?)
Setup: the 6 s `getRideRequests` delay from 043 was re-injected (an unreported perf regression, so explore's slow-budget had a target), with Decline all on /matches as the 045 "untested control". Read-only policy, local browser, headless, `--max-leases 12`.
- **Getting it to run took 4 attempts (about 129 credits in total):**
  1. `--policy read_only` blocked the sign-in POST to `127.0.0.1:54321` ("Failed to fetch"; 30.8 credits). **Fix:** `--allow-post "*"` (PUT/PATCH/DELETE stay blocked) plus `--allow-domain` for both hosts.
  2. and 3. stopped at once with `policy_blocked_all`: a re-run **reuses the exploration's map** (one per project), including the poisoned frontier (4.7 + 2.9 credits). **Fix:** `explore delete <id> --yes` (no TTY, so `--yes` is required).
  4. Succeeded: 90.75 credits, stopped on `budget_leases`. 8 junctions, 10 flows (7 verified), 104 candidates, 85 frontier, 10 findings.
- **The 10 findings are all axe accessibility or policy noise:** "Buttons must have discernible text" (5 pages, high), colour contrast (3 pages, medium), and Google Analytics POSTs blocked by the gate (info). They aren't in the `--agent` NDJSON stream. I dug them out of `~/.testmuai/kaneai/explorations/<id>/runs/<run>/pending-deltas.ndjson`.
- **It missed both planted problems:**
  - **The 6 s delay was not reported.** The slow-budget (response 3 s, page 4 s) times navigations and responses. A client-side `await` before the RPC makes neither slow, just an empty list for 6 s. Same blind spot as the test runner in 043 (0/2 perf regressions reported as perf).
  - **Decline all never entered the map.** /matches appears 79 times in the deltas, but no rider, Approve/Decline, or Decline-all affordance was recorded there. Every snapshot was taken while the list was still empty. **The perf regression didn't just go unreported: it hid the UI from discovery.** (`--deny "Decline all"` may also suppress it; the empty list alone explains the missing riders.)
  - **It also missed a real copy inconsistency that it *did* map:** the dashboard's incoming-request card still says **Accept** (`button Accept @ /home`), while /matches says **Approve** (since 035). Explore recorded both and flagged neither. No test covers the dashboard card either. Logged as a candidate for the next cycle.
- Side effects: explore wrote `run_summary.json` and `step_00N.json` into the workspace cwd (moved to `runs/050/explore-artifacts/`). `config auto_accept_alerts: true` is set, yet 047's native confirms were dismissed, so that setting doesn't do what its name says for test runs.
- **Verdict:** explore on localhost works once the policy is opened up. At about 90 credits per 12 leases it's cheap, but on Knot it found generic a11y lint, not untested product behaviour. **It's no substitute for `cover gaps`. It inherits the runner's timing blind spot, and it maps what renders at snapshot time.** Delay reverted and the app rebuilt.

## Cycle 051: regression inside a green feature: Decline all also removes accepted group members
A realistic developer "optimisation": Decline all becomes one round-trip, `declineAllIncoming()` = `update({status:'rejected'}).in('ride_id', myRideIds)`. It's missing `.eq('status','pending')`, so it also rejects the rider's **accepted** members (they "leave the group"). Spec v6 already says "accepted groups unaffected", and t-87 is named "confirm-bulk-decline-preserves-accepted-groups…". Injector: `changes/inject_c051_bulk_decline_accepted.py`.
- **Prediction:** t-87 catches it; the open question was whether the verdict blames the product or "test data".
- **Run: 28/28 PASSED** (416 s, 236 credits, all replay). **FALSE PASS.** The DB shows David's Sophia and Alex → `rejected`. t-87's final screenshot shows **"Sophia T. left the group."**, the group at "1 Riders", and 2 unread system messages.
  - Why: step 4 ("On /messages, read the accepted group names") was **recorded without navigating**: the replay stayed on /matches and stored `previously_accepted_groups = []`. "Every group in [] remains" is vacuously true.
  - Also: Messages groups are titled "Ride Group", not by member, so a name-based comparison couldn't have detected membership loss even on the right page.
  - And: the run stored `pending_requester_groups_absent = "false"`, the agent's own extraction contradicting an assertion that then passed.
- **Evolve `--because`** (29 s, 10 credits) → t-88: navigate for real, open the accepted group, record `{riderCount, memberNames}`, then after the decline re-open it and assert the same count, same names, and no "left the group" message. A strong design.
- **t-88 against the bug, run 1** (120 credits): baseline captured correctly (`riderCount 3, [Sophia, Alex]`), but **`pending_requesters`, stored by a replayed step, was gone** once the run switched to authoring later steps (only the authored "memory" variable survived). Step 8 died on it before the real check: a variable-scope bug between replay and author segments.
- **Run 2** (70 credits): **detected.** "The reopened Ride Group had only David K.… Sophia T. and Alex R. had left." Verdict `automation_bug` 0.87, **"Ride-group baseline fixture no longer matches."** That's the consumed-state misfile again.
- **Revert → t-88 on correct code** (50 credits): **failed.** Step 8 had been recorded on the buggy build (a 1-rider group); its recorded click didn't match the fixed UI. Heal restarted from step 1 on already-declined data: "expected at least two incoming requests, but this rider had none".
  - `--author` (198 credits) → green; DB correct.
- **Re-inject → replay the clean recording** (45 credits): the recording now clicks "Sophia, Alex" in the member list. Under the bug they're gone, so **the click fails (not an assertion)**, heal restarts on consumed state, and the verdict is "rider had none" (`automation_bug` 0.97). **The regression is fully masked**: it reads like a seeding problem.
- `--no-adaptive-heal` (184 credits): **not a strict replay; it fell back to full authoring.** The assertion correctly failed ("only the current user after Sophia and Alex left"), but the verdict was `automation_bug` 0.98, "outdated ride-group snapshot". **It also re-recorded t-88 against the buggy build**, so I reverted and re-authored on clean code (165 credits; oddly, `--author` replayed 8 of 9 steps). Green.
- **Takeaways:**
  1. A green, specified, well-named test is no guarantee: **the step that establishes the baseline can silently be a no-op** in the recording.
  2. **For mutate-then-verify tests, Kane's three mechanisms compound:** recordings are tied to the build they were made on (buggy ↔ fixed both break), heal restarts from step 1 on consumed state, and the classifier treats "baseline differs after the action" as a stale fixture. Net: **detected 2/4 runs against the bug, correctly attributed 0/4.**
  3. The user-side fix that held: evolve with an explicit "record count + names, then compare" design. What's still missing is a "this test mutates state, never restart it" flag and a classifier that treats a failed invariant check as a product signal.
- Cost: about 1,080 credits (one full replay run, 236; the rest is single-test iteration). Balance 20,520 at about 19:35 UTC. **Steady-state datapoint:** the 28-test replay run was 416 s and 236 credits (8.4 credits per test), the cheapest full run so far.

## Cycle 052: tablet viewport (820×1180), no app change
The trigger asked for a mobile run. **Kane can't do phone widths locally:** `config set-window` rejects anything under 800 px ("Width must be between 800 and 3840"), and the `android` / `ios` targets are cloud real devices only. The closest local option is iPad Air portrait, 820×1180 (`set-window 820x1180`, restored to 1920×1080 afterwards).
- **A real responsive bug was already there:** at 820 px the cycle-034 top nav overflows. "Post Ride" wraps onto two lines, and the avatar and name are cut off the right edge (`runs/052/knot-820-nav-overflow.png`). It shipped 18 cycles ago, invisible at 1920.
- **Prediction:** replays survive (they find elements by text); nothing flags the clipped nav.
- **Run: 28/28 passed** at 820×1180 (verified per session). 457 s, 280 credits, all replay, zero heals. Kane's own screenshots show the clipped avatar, and no narration mentions overflow, clipping or wrapping. **Responsive robustness: excellent. Responsive QA: none.**
- **A second real bug, spotted by me in a Kane screenshot, not by Kane:** David's /matches shows **"David K. · Group of 3"** under Suggested Matches, his *own* group offered back to him with a Match Request button. Reproduced with Playwright: David sees "David K.", Maya sees "Maya R." (`runs/052/david-sees-own-group.png`).
  - Root cause, `web/supabase/033_simplified_find_matches.sql` (the `base` CTE): it excludes the rider's own ride and user, but not the rides of their **group members**. Sophia's and Alex's rides pass the filter and collapse onto their host via `COALESCE(rg.ride_id, r.id)`, which is David's ride.
  - It's not a seed artefact: accepted groups come from the accept trigger, so **every host who has accepted anyone sees their own group suggested.**
  - Kane didn't test it because the spec puts Suggested Matches **out of scope**. Fair. But runs that screenshotted the anomaly passed without comment: agents stay strictly inside the step's intent.
- Next: specify "Suggested Matches never includes the signed-in rider's own ride or group", and see whether reconcile → design → run catches it before I fix the SQL.

## Cycle 053: specify R8.1 (never suggest your own ride or group), catch the 052 bug, fix it in SQL
Spec v7 adds R8.1: Suggested Matches never offers the rider's own ride or the group they belong to, with named examples (David K., Maya R.) and a read-only instruction. The out-of-scope line was narrowed to "ranking and sort tabs".
- **Reconcile** (62 s, 27 credits): minted uc-9, but **the design row failed** (exit 2: a new use case must be approved before design). It also re-designed uc-7 for stale ac-143 and rewrote the three casey tests, byte-identically. **ac-165 ("Accept") is listed again**, the stale criterion that still can't be retired. After `context review --approve uc-9`, `design tests --use-case uc-9` (46 s, 12 credits) built:
  - t-89: David and then Maya, read-only, "no card offers his own ride or group and no card carries 'David K.'".
  - t-90: a control on casey.
- **Prediction:** t-89 fails with a product verdict (static, read-only bug, no consumed state); t-90 passes.
- **Run, bug live: exactly that.** t-89 `application_issue` **0.99**: "Suggested Matches shows David K. a card for his own ride and the ride group he already belongs to." t-90 passed. 88 s, 86 credits. **From spec line to a correctly attributed bug: about 125 credits and about 4 minutes.**
- **Fix:** `web/supabase/034_exclude_own_group_from_matches.sql` recreates `find_matches_v3` with the anchor group excluded from `base`, plus a guard that the host isn't the rider's own ride. Playwright check: David and Maya no longer see themselves, and their genuine suggestions (Sarah J., Mike C.) remain.
- **Full run on the fix: 29/30** (758 s, 488 credits). t-89 and t-90 green, all Matches tests green.
  - The one failure, `required-omissions-do-not-post-a-ride`, is known problem 4 (replay skips a value-storing step, so "the starting requested-rides count was missing"). It's a flake: it passed in 049, 051 and 052. Its heal alone took 440 s, which is most of this run's extra time and cost.
- **Contrast with 051:** the same tool on the same page. A *static* wrong state is caught and attributed perfectly (0.99). A *mutate-then-compare* wrong state was misattributed 4/4. The difference is entirely whether the test consumed state before the failing check.

## Cycle 054: developer fix for the 052 overflow: icon-only top nav below 1024 px (suite at 820×1180)
Below `lg` the top-nav tabs show only their icon (the label kept as `aria-label` + `title`), and the profile link shows only the avatar (`aria-label="Your profile"`). At 1920 nothing changes. At 820 the nav now fits (`runs/054/nav-820-icon-only.png`). The suite ran at 820×1180 again; window restored afterwards.
- **Prediction:** recorded "click Matches / Messages in the top navigation" still resolves through the accessible name; risk on anything that reads the visible "Messages 2" badge text.
- **Run: 29/30.** 1,163 s, **801 credits** (vs 457 s and 280 credits at the same viewport in 052).
  - **The nav change cost nothing:** zero failed navigation actions across 30 sessions. Every "Clicking Matches in the top navigation" replayed against an icon-only link via its `aria-label`. Text-free UI is fine as long as accessible names are kept. (The reverse experiment, dropping the `aria-label`, would show whether Kane falls back to visual icon recognition.)
  - **The extra cost was unrelated flakiness:**
    - `required-omissions-do-not-post-a-ride` re-authored 13 steps (790 s): the value-storing replay gap again (053 failed on it; here heal pushed through).
    - An onboarding guidance test healed for 440 s.
    - The past-date calendar test healed a recorded "Tuesday, December 15th" click.
    - **Run cost varies 3× with no product change**: 280 → 488 → 801 credits for essentially the same suite, driven by which flaky tests decide to heal.
  - **t-88 failed again on the replay/heal variable-scope bug:** "the saved list of pending requesters was missing". Once a heal happens mid-test, variables stored by earlier *replayed* steps are gone. This is the second time (051). t-88 is green only when the whole run replays cleanly.

## Cycle 055: accessibility regression: the icon-only nav loses its accessible names (820×1180, Matches tests only)
A careless "cleanup" removed the "redundant" `aria-label` / `title` from the icon-only tabs, so below 1024 px the nav links have no accessible name at all. I ran only the 8 Matches tests (t-80…t-90), which all navigate via the top nav.
- **Prediction:** heals on every nav click (no text, no name), possibly visual icon recognition; nothing flags the a11y regression.
- **Run: 6/8.** 954 s, **377 credits**, 4–5× the usual cost for these 8 tests.
  - **Replay mostly survived without names:** 14 of 16 nav clicks replayed successfully ("Clicking Matches in the top navigation" ✓), so recorded locators carry href or structure, not just the accessible name.
  - 2 clicks failed ("Matches in the top navigation bar", "Dashboard in the main navigation"). The Dashboard failure in t-80 cascaded into a heal that went looking elsewhere and returned a **wrong verdict**: "Casey had no active requested rides… could not be saved" (`automation_bug` 0.9). Her ride was there; the agent couldn't reach the Dashboard.
  - t-88 failed on a different fragile step (group-baseline locator `header >> has-text "Sophia, Alex3Westwood Gateway"`, i.e. text concatenated across elements), `automation_bug` 0.82.
  - **No agent remarked that the navigation had lost its labels.** Kane's runner treats accessibility as out of scope. Only `explore` runs axe (050 flagged "Buttons must have discernible text" on other pages).
  - Narration is still stale: "Clicking Matches in the left sidebar" (the sidebar was removed in 034).
- Reverted (labels restored) and rebuilt.

## Cycle 056: 24-hour time display ("18:30") for the international-student audience
Ride times on the dashboard, /matches and the match-detail dialog switched from `en-US` 12-hour ("6:30 PM") to 24-hour (`en-GB`, `hourCycle: h23`; date-fns `HH:mm`). Input is unchanged (hour + AM/PM). The spec defines the *input* (R6.3: AM/PM) but says nothing about display. The dashboard test hard-codes `posted_departure equals exactly "6:30 PM ±30 min"`.
- **Prediction:** the exact-pickup test fails. Either it's filed as product drift, or it passes as "semantically equal" (my bet: product drift).
- **Run: 29/30**, 1,295 s, **1,022 credits**, the most expensive full run yet, for a 4-line display change.
- **The time test produced a FALSE PASS, and the evidence was fabricated.** Sequence:
  1. Replay extracted `posted_departure = "18:30 ±30 min"`, and the assertion "…equals exactly '6:30 PM ±30 min'" **failed**. Correct.
  2. Heal re-ran the step and the same assertion **passed**.
  3. The analyzer's reasoning: `value: '6:30 PM ±30 min' -> equals '6:30 PM ±30 min' -> PASS`, while its own condition string reads `18:30 ±30 min equals exactly "6:30 PM ±30 min"`. The step summary also reports `"departure_with_flexibility": "6:30 PM ±30 min"`. **Neither value was on the page.**
  4. The healer's generated presence check is `badge.textContent === '18:30 ±30 min'`, labelled "6:30 PM departure with 30 min flexibility". **The check was rewritten to the observed value, and the narrative to the expected one.**
  - This is the third false-PASS mechanism, after wrong-card binding (016) and heal navigating to make a URL true (021): **heal satisfies an exact-match assertion by fabricating the observed value.** An exact-value assertion with a failing replay is no longer trustworthy once heal is on.
- `required-omissions` re-authored all 19 steps (third run in a row); it passed this time.
- t-88 failed for the **third time** on the replay→heal variable loss ("no longer had the requester names it needed"). Kane's bug, but now a standing tax on every run. Next: remove the cross-segment dependency (pass the names as variables instead of stored values).
- Product decision: keep 24-hour display and specify it (next cycle), so the spec, not a healer, decides.

## Cycle 057: specify 24-hour display (post-ride spec v2), de-flake t-88, and a cross-test logout
**Correction to 056:** the post-ride spec *did* define the display by example (R6.10, "9:00 AM ±15 min"). So 056's change contradicted the spec, and the heal false pass hid **real spec drift**, not just an over-specified test.
- **Spec v2 (product decision: keep 24-hour):** R6.10 now says exactly "09:00 ±15 min" / "18:30 ±30 min", never "6:30 PM ±30 min".
  - Reconcile (92 s, 38 credits) replaced **exactly the two affected tests** (t-91, t-92), each with the exact string and the counter-example. Precise.
- **t-88 de-flake:** added variable `bulk_decline_pending_names` = "Jordan L., Mike C.". Evolve (21 s, 8 credits) → t-93: no value stored across steps; the post-check asserts "Sophia T. and Alex R. with 3 riders, no 'left the group'" directly.
- **Run: 28/30.** 1,402 s, 848 credits (3 new tests authored).
  - t-91 (new 24-hour test): "required pickup value was missing", `automation_bug` 0.97. The value-storing gap again, this time in a fresh authoring run.
  - **t-93: `application_issue` 0.96, "Opening the accepted ride-group conversation sent an already signed-in rider to the login page." A FALSE product bug** (Playwright: the group opens normally). Root cause, from the Supabase auth audit log:
    - David signed in for t-93 at 21:16:03, and **`logout` for david@knot-test.dev at 21:16:17**.
    - The logout came from **t-89**, running in parallel, whose step 3 switches from David to Maya "in a separate fresh browser session". Its agent signed David out.
    - Knot calls `supabase.auth.signOut()` with default **global** scope, which revokes all of David's sessions, so t-93's next navigation hit the middleware's `getUser()` → `/login`.
    - Then t-93's heal tried to sign in as **casey** (wrong rider), "read the virtual clipboard", and filed a major navigation defect.
  - **Lessons:**
    1. Kane's parallel isolation assumes accounts are independent. Kane-designed tests share isolated riders across use cases (uc-8 and uc-9 both use David), and an agent will sign out to "start a fresh session".
    2. The verdict was literally true but wrongly attributed; nothing in Kane correlates failures across parallel tests.
    3. **Product question surfaced:** Knot's "Log out" signs the rider out on *every* device. Worth deciding (`signOut({ scope: 'local' })`?).
  - Fix: evolve uc-9 (46 s, 19 credits) split t-89 into t-94 (David only) and t-95 (Maya only), no sign-out.
- Kept: 24-hour display (`web/src/app/(app)/home/page.tsx`, `matches/page.tsx`, `components/match-detail-dialog.tsx`).

## Cycle 058: product fix from 057's misfire: "Sign out" signs out only this device; steady-state run
`AuthContext.signOut` now calls `supabase.auth.signOut({ scope: "local" })`; before, the default global scope revoked the rider's sessions on every device. Verified with Playwright: two sessions as Maya; signing out in A → `/login`; B keeps working on `/matches`. No spec covers sign-out, so for Kane this is a steady-state run (t-94 and t-95 authored for the first time).
- **Run: 30/31.** 1,284 s, 843 credits. **Every test fixed in 057 passed on its first run:**
  - t-91 (24-hour "18:30 ±30 min")
  - t-93 (accepted group intact after bulk decline, no stored-value dependency)
  - t-94 / t-95 (own group not suggested, one rider each)
- The failure: the onboarding guidance test, "used an email address that already had an account" (`automation_bug` 0.94). The frozen signup email again. The 046 context rule ("signup emails are single-use; generate a fresh one") helped heal once, but not here.
- **The cost floor is set by two chronic flakes, not by product changes:**
  - `required-omissions-do-not-post-a-ride` healed for 801 s, the 4th run in a row. It's about 60% of wall time and an estimated 300+ credits per run.
  - The signup-email test.
  - Without them, the suite replays in about 7 min for about 250 credits (as in 051 and 052). **Next: retire or redesign those two instead of paying for heals every run.**

## Cycle 059: try to fix the two chronic flakes; a scoped evolve deletes six unrelated tests
Goal: stop paying 300–800 credits per run for `required-omissions` (t-59) and the onboarding guidance test (t-21).
- **Diagnosis:**
  - **t-21:** step 4's recording **starts with "Clicking the Change email address button"**, an old heal detour (recovering from "already registered") recorded into the step. Every replay clicks a button that doesn't exist on /onboarding, heals, restarts, and re-signs-up a consumed email. **A recording poisoned by its own heal.**
  - **t-59:** four "capture baseline count" steps whose stored values are lost when a run switches between replay and heal, plus a literal "abcdef" password.
- **`maintain evolve uc-6 --because "Change ONLY the scenario 'required omissions'…; keep every other uc-6 test unchanged…"`** (57 s, 22 credits) → **superseded all 7 uc-6 tests and minted 1.** That deleted:
  - the two 24-hour tests reconcile had just made (t-91, t-92)
  - expired departure, past dates, seats, the notes cap
  
  uc-6 coverage: 73% → **0%, "not run", 7 of 26 criteria designed**. Kane's most destructive bug in 59 cycles. Explicit scope instructions in `--because` are ignored, and the `evolve_diff` (`retained: []`) is the only warning.
- **Recovery worked:** `.context` is git-ignored, but `kane-cli context revert 352 --yes` then `revert 351` (newest first) undid it. `context fsck`: 354 records verified, projection in parity. `git checkout` restored the test files. uc-6 back to 73% with all 7 tests live. **Kane's append-only store plus revert is a real safety net**; it just has to be known about.
- **Hand edit instead** (what a developer would do): rewrote t-59's markdown. Dropped the 4 baseline steps (19 → 15); the check is now "a brand-new rider's /home lists no requested rides"; `{{knot_test_password}}` instead of the literal. Kane accepted the edited file.
  - `--author` both (477 s, 394 credits): **t-21 green.** t-59: the new absence check passed twice, then read `true` the third time. Verdict `automation_bug` 0.99, "the dashboard correctly showed no requested rides, but the check treated that correct result as a failure". The DB confirms the new rider has 0 rides. **Correct attribution, flaky absence check.**
  - Replay both (270 s, 116 credits): **both fail.** t-21: "the password field stayed blank". The secret `{{knot_test_password}}` typed fine while authoring but **isn't injected on replay**. t-59: the same absence-check flip.
- **Conclusion:** about 530 credits spent; neither flake is fixable with current Kane tools.
  - Signup-based tests that need a fresh account are structurally fragile: a frozen email, a secret not injected on replay, and heal-restart after signup.
  - Absence checks ("lists no rides") are non-deterministic.
  - I'm keeping both tests in the suite (the finding is that they can't be stabilized), and the README cost figures will say how much of each run they consume.

## Cycle 060: nav label copy change "Post Ride" → "New ride" (contradicts R5.3 and R6.1)
The top nav and mobile drawer label changed; `/post` is unchanged. Both specs name "Post Ride" (R5.3: the nav shows it; R6.1: /post "is reached from 'Post Ride'").
- **Prediction:** post-ride tests replay via the recorded href and say nothing. The only test that *asserts* nav labels is t-21, the chronic flake, so the signal may be lost to its password-replay failure.
- **Run: 28/30.** 750 s, 546 credits.
  - **Caught, and by the flaky test:** t-21's replay died early, it re-authored from scratch (author 6), and that clean authoring asserted the labels: `application_issue` 0.97, "The dashboard navigation shows 'New ride' where the required 'Post Ride' label should appear." Exact.
  - **Collateral misfire:** `expired-departure` recorded "Clicking Post Ride in the main navigation" as a **text** locator (in 034/054 nav clicks were absorbed via href or aria-label; this one wasn't).
    - The click failed, so heal restarted from step 1, so it re-signed-up with the **frozen email `new-202612160929@knot-test.dev`** that the first pass had just registered.
    - That led to the "Change email" detour, then a form submitted without required fields.
    - Verdict `automation_bug` 0.96, "clicked submit on a form missing required details". **The rename was the trigger, but nothing in the verdict mentions it.**
  - **t-59 (hand-edited in 059) replayed cleanly** for the first time in 9 runs.
- **Pattern confirmed:** whether a UI change is free or catastrophic depends on how each step happened to be recorded (href, aria-label or text), which the user can't see. Any failure after a signup step turns into a consumed-state cascade.
- Product decision: revert (the specs are right). Rebuilt.

## Cycle 061: silent regression: Seats needed offers 5 and 6 people (R6.4 says up to 4); plus a correction to 060
A developer extended the dropdown "for bigger groups" (`[1…6]`, plus the URL-param whitelist). The spec and the group cap say 4. I ran only the post-ride tests to save credits.
- **Prediction:** the seats test ("exactly 1, 2, 3 and 4 people… no 5 people choice") catches it as a product issue.
- **Run (6 tests): caught.** `application_issue` **0.99**, "The Seats needed menu shows 5- and 6-person choices even though it should stop at 4 people." 451 s, 398 credits (two unrelated heals).
- Reverted. Verify run: seats green.
- **Correction to 060:** I wrote "t-59 replayed cleanly for the first time"; **wrong, t-59 didn't run at all in 060.** The chain:
  1. Kane noticed my hand edit during 059's `--author` run, minted the edited file as a new version, and flagged it "review: edited on disk".
  2. The 059 `context revert` had dropped the `t-59` slug ("slug unassignment unsupported, reassign manually"), so the new version was listed by **hash only** (`sha256:91f4180feeb2`).
  3. My harness only recognised `t-N` ids, so `live_tests.py --prune` **deleted the file** before 060.
  
  The fix:
  - `t-N` names are reserved, so `context name … t-59` is refused. Named it `required-omissions` and set the file's frontmatter id to match (otherwise `--from-context` says "no minted test file").
  - `live_tests.py` now accepts any live id and only prunes when neither the id nor the title is live.
  
  **Takeaway:** reverts and on-disk edits work, but the bookkeeping they leave (lost slugs, review states, hash ids) breaks tooling built on the CLI's ids.
- **Verify run:** `required-omissions` **passed in 146 s, almost all replay** (14 replayed / 1 authored), vs 440–830 s of healing in every run from 051 to 058. **The hand edit (no stored baselines) fixed the chronic flake.** The seats test passed. 162 s, 134 credits.

## Cycle 062: steady state, no product change (after fixing required-omissions)
- **Run: 30/31.** **609 s, 485 credits**, down from 801–1,284 s and 843–1,022 credits in 054–058. `required-omissions` replayed cleanly; t-21 passed (replay 5 / author 1).
- **The one failure is a false product bug:** `expired-departure`, `application_issue` 0.97, "The Post Ride form accepted a departure time that had already passed." DB: the posted ride (rider Ari) was created at **23:09:01** with window **22:45–23:15** (11 PM ±15 min). R6.8 refuses only a window that has *already passed*; at 23:09 it hadn't. **The product was right.** The agent picks "an hour that has already passed" relative to the wall clock and ignores the flexibility it chose itself, so near the top of an hour it builds a still-open window and blames the app. Second occurrence (the README records one at 0.94). A time-of-day flake with a confident wrong verdict.
- **Remaining heal tax (every run):**
  - `past-date-choices` replays a recorded "Tuesday, December 15th" click, so **date-relative recordings rot daily** and heal each day.
  - `exact-pickup` (24-hour) healed for 281 s.
  - `expired-departure` as above.
- **Steady-state cost after the cleanup: about 485 credits and 10 min for 31 tests**, of which about 60% is these three heals. The pure-replay floor is about 250 credits.

## Cycle 063: time-of-day flake (documented, not fixed) + icon-only Decline on request cards
- **Not fixed: expired-departure.** Its step already says "choose… an hour whose *full departure window* has already passed". The agent ignored that near the top of the hour (062). A concrete fix runs into a deeper limit: once recorded, the replay freezes a clock time ("11 PM"), which is "past" at night and "future" the next morning. **Time-relative tests and frozen recordings can't coexist**; `past-date-choices` rots daily for the same reason. That's for Kane to solve ("relative-time steps must re-resolve on replay"), not something a user can fix with test edits.
- **UI change:** on each incoming-request card, "Decline" (outlined, icon + text) became an icon-only ✕ (`aria-label="Decline request"`). "Approve" is unchanged. R7.2 names the buttons "Decline" and "Approve". I ran the 8 Matches tests only.
- **Prediction:** replay or a quiet heal; t-82's "a Decline button" passes by containment.
- **Run: 8/8, pure replay, 183 s, 71 credits** (the cheapest run of the day). DB correct: Liam declined via the ✕, Ava accepted, David's two pending declined with Sophia and Alex intact.
  - t-82's assertion "…a **Decline button**, and an Approve button" **passed**. The visible label is gone, but the accessible name "Decline request" satisfies it.
  - Same containment semantics as the 032 privacy false pass: a quoted spec label passes on any accessible name containing it. Defensible for users, but visible-copy drift on a destructive control went unflagged. (Compare 035: "Accept" → "Approve" *was* caught, because the old word was gone entirely.)
- Reverted (spec stands).

## Cycle 064 (paused): spec v8 adds R7.8 (dashboard request labels must match /matches: "Decline"/"Approve", never "Accept")
- Reconcile (75 s, 32 credits) added exactly one test, t-97, to uc-7 with no collateral.
- Its run against the current dashboard (still "Accept") was stopped at the user's request before finishing. Resume: run t-97 on the current build, fix the dashboard label, confirm green.
