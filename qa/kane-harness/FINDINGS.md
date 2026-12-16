# Findings — Knot × Kane CLI harness

Last updated: 2026-12-16 ~11:00 UTC (pass 3). Pass 1: 13 cases + exploration. Pass 2: 4 edge cases + 2 regressions + exploration. Pass 3: 4 edge cases + 1 regression + focused mutating exploration.
Raw data: `results/results.jsonl`, `results/explore-results.jsonl`, `results/REPORT.md`.

Legend: 🔴 critical · 🟠 important · 🟡 minor/UX · ✅ verified working

---

## A. Knot (the website)

| # | Sev | Finding | Evidence | Suggested fix |
|---|---|---|---|---|
| A1 | 🔴 | **Supabase project host does not resolve.** `xtlkvchawhwskcnbhaxe.supabase.co` returns NXDOMAIN on public DNS (dns.google). The live site's JS sends login/signup/session calls there, so sign-in shows "Failed to fetch". | `login_wrong_password` ground truth + Kane both saw "Failed to fetch"; DNS lookup | Check the Supabase dashboard: the project is likely paused or deleted. Restore it, or point `NEXT_PUBLIC_SUPABASE_URL` in Vercel at the live project. Re-run `node harness.js login_wrong_password` to confirm. |
| A2 | 🔴 | **`https://knotride.com` (apex) serves an expired TLS certificate.** `www.` works. Every notification email links to the apex (`web/src/lib/matchEmail.ts`, `web/src/app/api/notify/*`). | `curl https://knotride.com` → certificate has expired | Renew or attach the apex domain in Vercel and redirect it to `www`; or change the email links to `https://www.knotride.com`. |
| A3 | 🟠 | Validation errors are **toasts that vanish after ~4 s** (hero "Post a ride", `/post-ride`, login, waitlist). Users who look away miss them, and Kane could not assert them either. | `landing_post_empty`: Kane saw the alert but "could not record the short-lived alert" | Show inline errors under the fields (keep the toast if you like). |
| A4 | 🟠 | `/post-ride` requires a **departure hour**, but the error just says "Please fill in all required fields" without naming the field, and the field isn't marked required. | ground truth: date + places filled → still rejected until an hour was picked | Mark required fields with `*` and name the missing field in the error. |
| A5 | 🟠 | Sign-in redirect **loses the destination**: a signed-out visit to `/matches` (or any protected page) goes to `/login` with no `?next=`, although the login page supports `next`. | `protected_redirect`: `next_param=null` | In `web/src/lib/supabase/middleware.ts`, set `url.searchParams.set('next', pathname + search)` before redirecting. |
| A6 | 🟡 | Public profile links (`/profile/<id>`) require login, because `/profile` is a protected prefix. | ground truth: `/profile/0000…` → `/login` | If profiles are meant to be shareable, match `/profile` exactly rather than as a prefix. |
| A7 | 🟡 | **404 page has no way back** — the bare Next.js "This page could not be found." with no link home. | `not_found_page`: Kane failed it (product bug); ground truth agrees (0 home links) | Add `web/src/app/not-found.tsx` with a link to `/` and to "Post a ride". |
| A8 | 🟡 | Sign-up with an invalid email just **disables the button** with no hint why. | `signup_invalid_email`: `inline_hint_visible=false` | Show "Enter a valid email" under the field once it has been typed in. |
| A9 | 🟡 | Hero "Post a ride" with From/To filled goes to `/post-ride` (more fields), not to sign-up. Fine, but the button label suggests the ride is posted. | `landing_post_filled` ground truth | Label it "Continue" or "Next: pick a time" so users know there's another step. |
| A10 | 🟡 | Accessibility (confirmed by axe-core): 5 Radix `Select` triggers have no accessible name (`/`: passengers; `/post-ride`: 4 time pickers); low-contrast grey text on `/`, `/post-ride`, `/login`, `/signup` (contrast 2.5–2.6, needs 4.5). | exploration findings, re-checked with axe-core: all true positives | Add `aria-label` to each `SelectTrigger`; darken `text-zinc-400`/`text-gray-400` helper text to `zinc-600`. |
| A11 | 🔴 | **Joining the waitlist fails, while the page claims 146 sign-ups.** `POST /api/waitlist` returns 500 "Could not join waitlist. Please try again." (a toast that vanishes in ~4 s). `GET /api/waitlist/stats` catches the Supabase error and returns `{"total":146}` with HTTP 200, so the page keeps showing "146 students joined early access" and monitoring never sees an error. | `waitlist_valid_submit` (pass 2): Kane flagged a confirmed product bug; ground truth saw api=500 | Fix A1 first. In `web/src/app/api/waitlist/stats/route.ts`, return a 5xx (and hide the counter) instead of the hard-coded 146; don't fall back to 146 in `waitlist/page.tsx` either. |
| A12 | 🟠 | `/post-ride` accepts the **same From and To** (LAX → LAX) and continues to sign-up. | `post_ride_same_from_to` (pass 2): Kane and ground truth agree | Reject when origin equals destination, with an inline error. |
| A13 | 🟠 | **Today can't be picked as a ride date** on the hero form or on `/post-ride`, so same-day rides ("match NOW") are impossible. Cause: `disabled={(d) => d < new Date()}` compares each day's local midnight with the current time, so today is always "in the past". | `today_date_selectable` (pass 3): Kane and ground truth agree (today's cell has `rdp-disabled`) | Use `d < startOfDay(new Date())` (date-fns) in `web/src/app/page.tsx` and `web/src/app/post-ride/page.tsx`. |
| A14 | 🟠 | **Past dates are accepted through the URL.** `/post-ride?date=2020-01-01` prefills "Wed, Jan 1, 2020" and the form continues to sign-up; neither the `date` parameter nor the submit handler checks for past dates. | `post_ride_past_date_url` (pass 3): Kane and ground truth agree | Ignore past `date` params when parsing, and reject past dates in `handleSubmit` (and server-side when the ride is created). |
| A15 | 🟡 | **Back from sign-up empties the ride form.** After submitting `/post-ride` signed out, pressing Back returns to an empty form; the data is in localStorage but is only restored with `?resume=true`. | `post_ride_back_preserves` (pass 3): Kane and ground truth agree | Restore from localStorage whenever pending data exists, not only with `resume=true` (or `router.replace` to `?resume=true` before redirecting). |
| ✅ | — | Working as expected: "How it works" scroll, "Get Started" → `/login`, empty-login button disabled, waitlist native required-field validation, signed-out `/post-ride` submit → `/signup?next=/post-ride?resume=true` with a clear toast, Privacy/Terms pages, mobile 390×844 and tablet 768×1024 layouts (no horizontal scroll), ride note capped at 300 chars with a correct 300/300 counter, hero form values (from/to/date/3 passengers) carried to `/post-ride`. | 12 cases where Kane and ground truth agree | — |

## B. Kane CLI — accuracy (why cross-validation matters)

| # | Finding | Evidence |
|---|---|---|
| B1 | **False positive: asserted on a different element than it clicked.** Objective "click the main CTA and report where it leads": Kane clicked "Post a ride", then extracted the `href` of the "Get Started" link, reported "leads to /login", and the final validation passed. Clicking "Post a ride" actually leaves you on `/` with a toast. | first exploratory run (`knot_landing_cta`, TC-68) |
| B2 | **False positive: lenient reading of the expectation.** "Verify the user is taken to a page where they can sign in or sign up": Kane landed on `/post-ride` (no sign-in), saw the footnote "You'll be asked to create a free account" and passed. | `landing_post_filled` (TC-78) |
| B3 | **False negative: can't assert toasts.** The hero validation toast was visible (Kane said so itself), but the analyzer "could not record the short-lived alert", so the run failed. Every toast-based check in Knot is at risk. | `landing_post_empty` (TC-77) |
| B4 | **Good:** correctly diagnosed the login failure as the auth service being unreachable (not as wrong-password UX), and flagged the 404 page as a confirmed product bug. | `login_wrong_password`, `not_found_page` |
| B5 | Exploration "safety" findings are **noise**: 3 of 12 findings were Google Analytics beacons that the read-only policy blocked. | exploration run 4 |
| B6 | Exploration accessibility findings were **all true positives** (exact element counts matched axe-core, in 2 separate runs). | exploration runs 4 and 6 |
| B7 | The explorer marked the optional ride note ("Anything helpful for your ride buddy…") as a value it needed before it could submit `/post-ride` — the field is optional. | exploration run 6, coverage finding |

| B10 | **Read-only exploration can't find write-path bugs.** Pass 2's 6-lease exploration found nothing new; it never submitted the waitlist, so it missed A11 and A12, which the functional cases caught. Its only non-accessibility finding, a vague medium "Network error", is actually the Supabase outage (A1) but isn't labelled as such. | exploration pass 2 |
| B11 | **False negative from Kane's own variable.** In `hero_to_post_ride_carryover` Kane invented `{{selected_date}}`, never filled it, then failed final verification while admitting "the page correctly displayed 'Sat, Jan 2, 2027'". The run is reported as an ordinary failure (`assertion_error.final_verification`), not a test-side error. | pass 3 |
| B12 | **Exploration ignores input instructions in the prompt.** Pass 3 ran a focused, `--policy mutating` exploration told to "submit the forms with unusual inputs: same origin and destination, very long text, emoji, past dates, missing time". It only clicked controls ("All day", "Departure time", "{n} hr") and stopped at the text fields with `needs_text`; it typed nothing and found nothing new. Edge-case input testing needs `kane-cli run` objectives (which found A11–A15), not exploration. The help text doesn't say the explorer won't fill text fields without `--variables`/`--deps`. | exploration pass 3 |
| B8 | **Non-deterministic on the same input.** `landing_post_filled` (identical objective and site) passed in pass 1 (a false positive) and failed in pass 2 (correct). A single green run isn't proof. | `landing_post_filled` TC-78 vs TC-111 |
| B9 | B3 reproduced: `landing_post_empty` failed again (TC-110) although the toast appeared. Toast assertions are a consistent Kane blind spot. | pass 2 |

**Score:** pass 1: 11/13 agree (1 false positive, 1 false negative; plus the pre-harness false positive B1). Pass 2: 5/6 agree (0 false positives, 1 false negative, the same toast case). Pass 3: 3/5 agree (0 false positives, 2 false negatives: toast again, plus B11). Running total over 24 harness runs: 19 agree, 1 false positive, 4 false negatives (plus the pre-harness false positive B1). Kane's product-bug calls (`confirmed_product_bug`) were right every time (6/6).

## C. Kane CLI — instructions & next-step guidance

| # | Finding |
|---|---|
| C1 | `kane-cli login --oauth` on a headless machine **crashes** (`spawn xdg-open ENOENT`) instead of printing the URL to open. There is no device-code flow; the redirect goes to `127.0.0.1`, so a remote/CI user must copy the callback URL back by hand. |
| C2 | Remote explorations fail with `PLAN_NOT_ALLOWED`, but the error is labelled `category: infra`, `retryable: true`, title "No browser could be opened", fix "Run again / Check the browser grid's status". It should say "your plan doesn't include cloud exploration; use `--local-orchestration`". And it only fails ~1 min after queuing, not at submit time. |
| C3 | Local exploration without a display fails with "Chrome exited during startup with code 1", suggesting "Check the browser grid's status" (irrelevant for a local browser). `--headless` is off by default for `explore run`; the error should suggest it. |
| C4 | The exploration treated the prompt's subject ("Knot's public site") as a section name and reported "section 'Knot's public site' not found in 0 leases; explored the whole app". Confusing; the help text says naming one area restricts the run, but doesn't explain how prompts are parsed. |
| C5 | `--max-leases 8` ran **9** leases (later runs with 2 and 3 respected the budget, so it's intermittent). |
| C6 | `--agent` is inconsistent: `kane-cli balance --agent` and `kane-cli testmd list --agent` are rejected ("unknown option") while most commands accept it. |
| C7 | `kane-cli run --help` refers to "desktop on `--remote`" but `run` has no `--remote` option. |
| C8 | `run` step numbering in NDJSON starts at 2 ("step 2 = Step 1"). |
| C9 | After every command: "Skill update available: not installed → 0.1.4" even when the skill was never installed — noisy. |
| C11 | The same finding is **reworded between runs** ("The page sent POST https://stats.g.doubleclick.net…" became "POST to unlisted host stats.g.doubleclick.net blocked by the read-only gate"), and the exploration's findings list is cumulative across runs, so you can't tell what a given run found or diff two runs. |
| C12 | `explore view` ignores SIGTERM to its wrapper: killing `kane-cli explore view` leaves the server process running on its port. |
| C13 | **Credit usage doesn't add up.** Balance went 49,042.8 → 46,050.5 (≈2,992) in pass 1 while the CLI's own `credits_consumed` summed to ≈330. Between passes, with nothing running from this harness, it fell another ≈1,752 (46,050 → 44,298). Measured during pass 2's functional runs: **balance −515 vs CLI-reported 129** (≈4×). The exploration context job was only 21.6 credits, so it isn't the cause. Either the per-run `credits_consumed` under-reports, or other usage shares this account (see D9). Pass 2 exploration: **balance −98.5 vs CLI-reported 12.8** (≈7.7×), then a further ≈249 drained within minutes of it ending with nothing running. Between pass 2 and pass 3 (≈09:10 → 10:35 UTC), with nothing running here, the balance fell ≈3,730 (43,364 → 39,631). Pass 3 functional runs: **−654 vs CLI-reported 139**; pass 3 exploration −97.6 vs reported ≈13. Each pass logs balance before/after in `results/credits.jsonl`. |
| C10 | `explore sessions --run` reports `findings: 12` but has no way to list them; findings are only visible through `explore view` (a local web server) or the web dashboard. Local evidence `screenshots/` was empty although `finding_screenshots: 11`. |

## D. Test Manager — what makes it confusing

| # | Finding |
|---|---|
| D1 | **The name you pass is ignored.** `--name harness_login_wrong_password` is stored as an AI title such as "Verify Invalid Login Error". Once, the AI title was wrong: the `/post-ride` test became **"Flight Search and Sign-In Verification"** (Knot has no flights). You can't find a CLI run in Test Manager by the name you gave it. |
| D2 | **Status badge is "Unverified" for every run**, passed or failed. Failure only shows inside the step list ("Step not achievable", "Product bug found"). Scanning a list of test cases tells you nothing about which failed. |
| D3 | Header says **"1 Step"** while the list shows 3–24 actions (the one NL objective vs its sub-actions). The CLI streamed a different number of steps than the dashboard stored in 4 of 13 cases. |
| D4 | Author shows as **"Someone"** for CLI-created tests. |
| D5 | **Default dumping ground:** a fresh login auto-selects project "KaneAI Generated" → folder "Untitled", so every ad-hoc run piles up there (TC-68 landed there). Projects also accumulate: this account has `kane-qa-*-12110010` throwaway projects and two Knot projects ("Exploration of knotride.com", "Knot Kane Loop"). |
| D6 | **Explorations are one-per-project**, so the exploration map lives in a different project from the test cases unless you plan it up front. The harness uses "Exploration of knotride.com" for the map and "Knot QA Harness" for tests. |
| D7 | The CLI can list projects and folders but **not the test cases in them**; `testmd status` is "local meta.json, no live TMS check in v1". You can't cross-check Test Manager from the terminal; the harness reads each case's share link instead. |
| D9 | TC ids in the "Knot QA Harness" project jumped from TC-95 (pass 1) to TC-110 (pass 2) though the harness created nothing in between. Either ids are shared org-wide or something else writes to the project; the CLI can't list test cases to tell (D7). |
| D8 | Exploration viewer contradicts itself: "Needs attention: 0 — Nothing broken" while listing a **Broken** "Sign in" flow and a "Broken" finding; summary says "6 verified" while the CLI's `explore_end` said 4 verified + 2 stale. The "Join the waitlist" flow is drawn as ending on the "Post a ride" screen. |

**Suggested Test Manager hygiene for Knot:** keep one project ("Knot QA Harness") with one folder per feature (Landing, Auth, Waitlist, Post ride, Legal, Errors, Responsive; the harness creates these); delete the `kane-qa-*` projects and "Knot Kane Loop" if unused; sort by the TC ids in `results/REPORT.md`, not by title.

## E. Limits of this pass / next

- Signed-in flows (matching, chat, ratings, Safety Center, onboarding, settings) are blocked by A1 and by the lack of a test account. Once Supabase is back, add a test user and pass it with `--variables` (secret) to cover them.
- Next passes add edge cases: past dates, same From/To, 300-char notes limit, emoji/RTL input, rapid double-submit, back-button after submit, waitlist with a non-.edu email, tablet viewport, slow network.
