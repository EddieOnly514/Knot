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
