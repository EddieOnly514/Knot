# Knot × Kane CLI QA harness

Runs [Kane CLI](https://www.testmuai.com/support/docs/kane-cli-introduction) against
https://www.knotride.com and **does not trust Kane's own verdict**. Every result is
cross-validated two ways:

1. **Dashboard** – the Test Manager record Kane created (read from the share link
   `run_end.test_url`, which renders without a login): title, status, TC id, folder,
   steps, and whether an assertion is shown as failed.
2. **Ground truth** – an independent Playwright check of the same objective
   (`groundtruth.js`), with no AI involved.

| verdict flag | meaning |
|---|---|
| `KANE_FALSE_POSITIVE` | Kane said passed, ground truth says the product does not do that |
| `KANE_FALSE_NEGATIVE` | Kane said failed, ground truth says the product works |
| `DASHBOARD_HIDES_FAILURE` | CLI failed but Test Manager shows no failed assertion (status stays "Unverified") |
| `DASHBOARD_SHOWS_FAILED_ASSERTION` | CLI passed but dashboard shows a failed assertion |
| `DASHBOARD_RENAMED(...)` | Test Manager stored the test under an AI title, not the `--name` passed |
| `STEP_COUNT_MISMATCH(a vs b)` | dashboard header step count ≠ listed steps |
| `CLI_DASH_STEPS_DIFFER(a vs b)` | CLI step events ≠ steps stored in the dashboard |

## Setup (once)

```bash
npm install -g @testmuai/kane-cli
kane-cli login --oauth          # or --username/--access-key
cd qa/kane-harness && npm install
```

Chrome must exist locally (`google-chrome`). Without a display, explorations need
`--headless` (the harness passes it).

## Run

```bash
cd qa/kane-harness
node harness.js                        # all functional cases in cases.json
node harness.js login_wrong_password   # one case
node explore.js --leases 8             # exploration + findings cross-check
node groundtruth.js                    # ground truth only (no credits)
node report.js                         # rebuild results/REPORT.md
```

`loop.sh` runs both on a schedule. Results accumulate in `results/results.jsonl`,
`results/explore-results.jsonl`, and per-run folders (NDJSON, stderr, dashboard
screenshots). Test Manager tests go to the **Knot QA Harness** project, one folder
per feature area.

## Adding a case

Add an entry to `cases.json` (`id`, `feature`, `url`, `objective`, optional `window`)
and a matching function in `groundtruth.js` that returns `{ pass, observed }`.
Write the objective as a checkable expectation ("verify X"), so both sides judge the
same thing.

See `FINDINGS.md` for what the harness found.
