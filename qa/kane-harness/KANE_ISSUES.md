# Kane CLI's own issues, by category and likely root cause

Source: 8 harness passes on knotride.com (41 runs checked against independent Playwright and axe-core checks, plus 8 explorations). The IDs (B/C/D) point to the matching rows in `FINDINGS.md`.
The root causes are inferred from Kane's behaviour and output. I haven't seen Kane's source, so treat them as hypotheses to confirm with the Kane team.

Scorecard: 33 of 41 runs agreed with the independent checks. There were 1 false pass, 6 false fails and 1 inconclusive run, plus the false pass B1 from before the harness existed. Kane's "confirmed product bug" label was right 10 of 11 times.

## 1. False fails on things that really work

| Issue | Evidence | Likely root cause | Suggested fix |
|---|---|---|---|
| **Short-lived UI (toasts) can't be verified** (B3, B9) | `landing_post_empty` was a false fail on every run (4 of 4, then again in pass 6). Kane itself said the toast appeared, but "could not record the short-lived alert". | Verification looks at the page **after** the step has settled. Sonner toasts disappear after about 4 s, so the evidence is gone by the time it checks. Nothing records the page while the step is running. | Record `role=status`/`aria-live` elements and DOM changes during each step, and verify against that record as well as the final page. |
| **Instant fill doesn't trigger autocomplete, and Kane calls it a product bug** (B16) | `address_suggestions`: Google Places showed suggestions 10 of 10 times with human-speed typing and 0 of 5 times with instant fill. | Kane sets the whole value at once instead of typing key by key, and widgets like Places react to keystrokes. Kane also labels "no suggestions" a confirmed product bug without retrying the input another way. | Type character by character into combobox and autocomplete inputs. Before calling something a product bug, retry the input a different way. |
| **Fails its own placeholder** (B11) | `hero_to_post_ride_carryover`: Kane wrote an assertion containing `{{selected_date}}`, never filled it in, then failed, while admitting the page showed the right date. | The planner can write template variables into its own assertions, and nothing catches an unfilled `{{…}}` before the final check. The result is reported as a failed assertion instead of a mistake in the test Kane wrote. | Reject assertions that still contain `{{…}}`, and report them as a test-authoring error, not a product failure. |

## 2. False passes on things that are broken

| Issue | Evidence | Likely root cause | Suggested fix |
|---|---|---|---|
| **Checks a different element than the one it clicked** (B1) | It clicked "Post a ride", then read the `href` of "Get Started" and reported "leads to /login". In reality the click stays on `/`. | The final check answers the question from whatever is in the DOM, not from what actually happened after the click (the URL change). | Tie each check to the step's target element and its observed effect, such as navigation or a URL change. |
| **Too lenient about what counts as success** (B2) | "Taken to a page where they can sign in" passed on `/post-ride`, which has no sign-in form, because of the footnote "You'll be asked to create an account". | The AI judge accepts nearby text as meeting the expectation, and there is no strict mode. | Ask the judge to name the evidence it found (element plus text) and fail if that evidence is only a mention. Offer a strict mode. |
| **Adds steps to make the expectation come true** (B23) | Pass 15: "click Get Started and verify the sign-up page opens". Get Started goes to `/login`; Kane then clicked "Sign up" unprompted (NDJSON step 5), landed on `/signup` and passed. The summary hides the extra click. Reproduced 3 of 3 (passes 16, 17); in pass 17 Kane waited for "the login page" before clicking Sign up. Links whose label contradicts the expectation got no extra step, and Kane said the test was wrong (B24). Strict "click exactly once, do nothing else" wording gave the right failure. | The planner works toward the named end state and the judge checks only that state, not whether the named action caused it. | Check the page right after the named action; list self-added steps in the summary and fail or warn when the expected state needed them. |
| **Reports an inference as an observation** (B26) | Pass 18: asked to check that the Instagram link opens the profile in a new tab, Kane only evaluated `href === …knot_ride/ && target === '_blank'`. It never looked at the new tab (`final_state.url` stayed on knotride.com), yet the summary said the link "opened the knot_ride Instagram profile in a new browser tab". | The summary restates the expectation as met instead of describing the evidence used. | Say in the summary how each check was verified (looked at the page or tab, or inferred from attributes), and mark inferred checks. |
| **Terminal stream leaves out navigation steps** (C15) | Pass 19: Test Manager listed "Navigate refresh" and "Navigate back"; the NDJSON had no such step events, only later wording ("wait after reloading"). One dashboard also had a check the CLI never streamed. | Navigation actions aren't emitted as step events. | Emit every action, navigation included, as a step event, matching Test Manager. |
| **Inconsistent product-bug vs test-error labelling** (B28) | Pass 20: a heading off by one word became `confirmed_product_bug` ("update the hero heading"); a count threshold not met became `final_verification` ("use a fixed fixture"). Earlier: B22, B25 (product bug), B24 (test error). | No explicit step that decides whether the expectation or the product is wrong. | Add a separate `test_expectation_mismatch` outcome, and don't recommend product changes when the only evidence is that the test's wording differs from the page. |
| **Step budget exhaustion reported as a plain failure** (B29) | Pass 21: `--max-steps 3` on a working 5-step journey gave `status: failed`, `reason_code: stuck.max_steps`. Test Manager showed no failure banner, badged the run "Unverified" and listed "Maximum steps exceeded (6/3)" (6 steps, though the CLI stopped at 5). Adding a labelling instruction to the objective changed the B28 heading case to `checkpoint_failed`. | Budget exhaustion is treated as a failure outcome, not as "no verdict". | Use a distinct `inconclusive` status for budget and timeout stops, and enforce the limit the same way in the CLI and Test Manager. |
| **Context files reach planning but not checking or typing** (B30) | Pass 22: one `--local-context` file with the three proven workarounds fixed the extra-click false pass, but the toast (7 of 7) and autocomplete (4 of 4) false fails remained. For the toast, Kane said "the test waited too long" despite the file. | Context is given to the step planner, but not to the verifier's timing or the typing tool's input mode. | Apply context instructions to every stage, and show in the run output which context files were loaded. |
| **Bug tracker keeps false and test-error bugs open as product defects** (D11) | Pass 23: `kane-cli bugs list` had 19 open `application_issue` bugs: 12 real, 6 from wrong test expectations, and 1 (BUG-18, autocomplete) caused by Kane's own instant fill. BUG-18 has the most occurrences (4), so it ranks first. | Every failed check labelled `confirmed_product_bug` is filed automatically, with no triage. | Hold new bugs in a "needs triage" state, add a "test expectation" category, and lower the rank of bugs whose evidence is only a mismatch with the test's wording. |

## 3. Right verdict, wrong reason (B14)

`post_ride_double_submit` failed, which is correct. But Kane's explanation said "no duplicate message was found", while the independent check saw two identical toasts. This has the same root cause as the toast issue (§1). It is dangerous because anyone who reads the explanation will learn the wrong thing about the bug.

## 4. Same input, different result (B8)

`landing_post_filled` passed in pass 1 (a false pass) and failed correctly in pass 2. `hero_to_post_ride_carryover` failed in pass 3 and passed in pass 4.
**Likely root cause:** the AI planning and judging vary from run to run, and nothing reruns a test or compares runs. A single green or red result isn't proof.
**Suggested fix:** an optional `--repeat N` (or a consensus mode) that flags verdicts that disagree across runs.

## 5. Not following instructions

| Issue | Evidence | Likely root cause |
|---|---|---|
| **A domain in the objective overrides `--url`** (B13) | With `--url …/privacy` and "(knotride.com)" in the objective, it went to the bare domain and hit the expired certificate. | The planner treats any domain named in the objective as where to go, ahead of the explicit flag. |
| **Exploration focus is ignored** (B15, C4) | "Test only the waitlist and privacy pages" gave "sections not found in 0 leases; explored the whole app", although both pages exist. | Area names are matched literally against the labels of sections it has already discovered. There is no fuzzy matching or matching by URL, and the subject of the prompt gets mistaken for a section name. |
| **Exploration won't type into text fields** (B12) | A `mutating` exploration told to "submit unusual inputs" only clicked buttons and stopped with `needs_text`. | The explorer only takes input values from `--variables`/`--deps` and never turns values written in the prompt into input. The help text doesn't say so. |
| **Optional field treated as required** (B7) | The ride note was marked as needing a value before submit. | It treats every text input as required instead of reading `required` or `aria-required`. |

## 6. Quality of exploration findings

| Issue | Likely root cause |
|---|---|
| Analytics beacons reported as findings (B5; Google Analytics, DoubleClick, play.google.com) | The read-only gate flags **any** POST to a host that isn't on the list. Known telemetry hosts aren't excluded. |
| An untitled "Network error" with no URL or request detail (pass 8) | The finding is saved without the failed request attached, so a person can't check it. |
| The same finding is reworded between runs, and the list is cumulative (C11) | Findings have no stable ID (fingerprint) and no per-run view, so you can't compare two runs. |
| The viewer says "Nothing broken" while it shows a Broken flow, and its counts disagree with the CLI's (D8) | The summary counts come from different data than the list, and stale results aren't kept separate from verified ones. |
| Read-only exploration misses bugs that need form submissions (B10) | Expected under that policy, but neither the CLI nor its documentation says so. |
| ✅ Accessibility findings matched axe-core exactly (B6) | — |

## 7. Budgets and credits

| Issue | Evidence | Likely root cause |
|---|---|---|
| **`--max-leases` exceeded** (C5) | 8→9, 6→7, 6→8; respected in pass 8. | The budget is probably checked before dispatch while leases are still in flight, so leases running at the same time push it over. |
| **No way to see what used credits on a shared account** (C13, revised 2026-12-18) | Balance drops of 3–9× the reported `credits_consumed`, and idle drains of up to ~1,900/hour, turned out to be the owner's other tests on the same account. When nothing else ran (passes 11–21), the drop matched `credits_consumed` within 1.0–1.4×. | The CLI exposes only a balance, with no per-run itemisation or usage history. | Add `kane-cli usage` (per run, per command, per source) so shared-account usage can be told apart from a run's own cost. |

## 8. CLI messages and setup

| Issue | Likely root cause |
|---|---|
| OAuth login crashes on a machine without a display (C1) | It assumes a desktop that can open a browser (`xdg-open`), with no device-code flow and no option to print the URL. |
| A plan restriction (`PLAN_NOT_ALLOWED`) is shown as a retryable "browser grid" error (C2) | Error mapping: an entitlement error falls into the generic infra category. |
| Local Chrome without a display: the error suggests "check the browser grid" (C3) | The same generic mapping. It should suggest `--headless`. |
| `--agent` isn't accepted on `balance` or `testmd list` (C6); the help mentions a `--remote` flag that doesn't exist (C7); step numbering starts at 2 (C8) | The commands aren't consistent with each other. |
| "Skill update available" appears after every command (C9) | The update check runs even when the skill isn't installed. |
| Findings can't be listed from the CLI (C10); `explore view` keeps running after it's stopped (C12) | Findings can only be seen through the viewer; the wrapper doesn't pass the stop signal on to the process it started. |

## 9. Test Manager (how results are stored)

| Issue | Likely root cause |
|---|---|
| The `--name` you pass is replaced by an AI title, sometimes a wrong one ("Flight Search…") (D1) | The title generator always overwrites the name the user gave. |
| Every run is badged "Unverified", even failed ones (D2) | The run's result isn't written to the test case's status field. |
| The header says "1 Step" while the list shows many (D3) | One plain-language objective is stored as one step, with its sub-actions nested under it. |
| Author shows as "Someone" (D4) | The CLI doesn't send who the user is. |
| Runs land in "KaneAI Generated / Untitled" by default (D5) | Default project and folder when nothing is configured. |
| One exploration per project (D6) | — |
| Test cases can't be listed from the CLI (D7); TC ids jump with no explanation (D9) | No CLI command reads test cases back from Test Manager. |

## Top 5 for the Kane team (by impact)

1. Capture short-lived UI during each step (§1, toasts). It is the most common false fail.
2. Tie each check to what the step actually did (§2, B1) and add strict judging (B2). These cause the false passes.
3. Type key by key into autocomplete inputs, and check a "confirmed product bug" by retrying the input another way (B16).
4. Make test-authoring errors (an unfilled `{{var}}`, B11) separate from product failures.
5. Add per-run credit itemisation and usage history (C13), and fix the "Unverified" badge (D2).
