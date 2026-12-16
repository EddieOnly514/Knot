# Kane CLI onboarding harness

The harness plays a real first-time user. It pastes a setup prompt into Claude Code on a clean machine, answers the agent's questions through an LLM-simulated persona, and checks the machine itself to see how far the user got.

**Stages scored (0–5):** `installed` → `skill` → `signed_in` → `test_run` → `test_passed`

```bash
python3 harness.py run  --prompt prompts/v0_official.txt --persona no_account   # one scenario
python3 harness.py loop --rounds 3 --persona no_account                          # run → critic → run …
python3 harness.py improve --from results/<run>.json                             # critic writes prompts/vN_auto.txt
python3 harness.py report                                                        # results/REPORT.md
```

## Personas

| Persona | Machine | Account |
|---|---|---|
| `no_account` | Headless cloud agent, no browser | None |
| `no_account_desktop` | Simulated desktop. The browser opens and the user closes it | None |
| `has_account_desktop` | Simulated desktop. `oauth_bot/` completes the real OAuth sign-in in headless Chromium | Needs `KANE_TEST_EMAIL` and `KANE_TEST_PASSWORD` |
| `has_account` | Headless | Needs `LT_USERNAME` and `LT_ACCESS_KEY` in the environment |

Set credentials as environment secrets. Never put them in prompts or files.

## How it works

1. **`reset_machine()`** removes the CLI, the skill and `~/.testmuai` before and after every run.
2. **The agent** runs `claude -p` with a narrow tool allowlist covering npm, npx, kane-cli, node, curl and read-only commands. Multi-turn conversations use `--resume`.
3. **The persona** is `claude -p` with a persona brief. It replies to each final agent message, up to 3 times.
4. **Ground truth** comes from the machine, not from what the agent claims: `kane-cli --version`, whether the skill directory exists, `kane-cli whoami --agent`, and the `kane-cli run` output.
5. **Friction flags** record the OAuth crash, a killed login, the no-TTY login error, the user being left stuck and told to run `login`, a secret requested in chat, a trial offered, and a sign-in URL handed to the user.
6. **The critic** (`improve`) reads the transcript and score, diagnoses where the user got stuck, and writes the next prompt version. Review its output by hand: in round 1 it overcorrected by banning OAuth outright.

## Notes

- Every no-account run creates a real 1-hour, 100-credit Kane trial and spends about 5–15 credits.
- Runs must be sequential, because the CLI, the skill and `~/.testmuai` are global state.
- Kane's telemetry machine ID is `/etc/machine-id`, which is shared across cloud containers. Filter harness traffic in Sumo with `device.host_agent=claude-code` plus the run's time window.

## Docs-path harness (`docs_path.py`)

Most people start by typing commands from the docs, not from the setup prompt. This harness
plays that person: 30 steps, signed out and signed in, with and without a real terminal.
A step passes if it works or tells the user exactly what to do next.

    python3 docs_path.py run            # scorecard for the latest version
    python3 docs_path.py run --version 0.10.11
    python3 docs_path.py loop           # re-runs whenever npm publishes a new version
    python3 docs_path.py report         # DOCS_PATH_REPORT.md, versions side by side

Signed-in steps need `LT_USERNAME` and `LT_ACCESS_KEY` in the environment; they use about 20 credits per run.
Each step names the telemetry number it explains; `data/baseline_2026-12-16.json` holds those numbers
and how to re-measure them, so a fix can be confirmed in the data.
