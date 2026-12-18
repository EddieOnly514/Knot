# Docs-path scorecard

A step passes if it works or tells the user exactly what to do next.

| Step | What the user wants | 0.10.4 | 0.10.11 | 0.10.19 | 0.10.20 | Data it explains |
|---|---|---|---|---|---|---|
| docs-node-version | Install page names the Node version the CLI really needs | **stuck** | **stuck** | **stuck** | **stuck** |  |
| docs-sample-version | Sample output looks like what the user sees | **stuck** | **stuck** | **stuck** | **stuck** |  |
| docs-quickstart-no-account | quickstart page tells a person with no account what to do | **stuck** | **stuck** | **stuck** | pass | about 85 machines never tried login |
| docs-authentication-no-account | authentication page tells a person with no account what to do | **stuck** | **stuck** | **stuck** | pass | about 85 machines never tried login |
| docs-prompt-agrees-with-agents-md | Setup prompt and AGENTS.md give the same sign-in instruction | **stuck** | **stuck** | **stuck** | **stuck** |  |
| docs-headless-mentioned | Quickstart tells container/SSH users about --headless | pass | pass | pass | pass | run exit 2: 170+ users |
| whoami-signed-out | Am I signed in? If not, how? | **stuck** | **stuck** | **stuck** | **stuck** | 266 signed-out machines got whoami exit 1; 71 left right after it |
| config-signed-out | Check setup | **stuck** | **stuck** | **stuck** | **stuck** | 29 signed-out machines' last command was config |
| balance-signed-out | Check credits | pass | pass | pass | pass | 28 left after balance exit 2 |
| run-signed-out | Just try a test | **stuck** | **stuck** | pass | pass | 46 signed-out machines tried run |
| login-no-terminal | Agent runs the docs' sign-in command: needs a link to hand the user | **stuck** | **stuck** | **stuck** | **stuck** | 147 machines had login exit 1 with no reason logged |
| login-oauth-no-browser | Sign in over SSH / in a container: needs a link | **stuck** | **stuck** | **stuck** | **stuck** | about 95 machines tried login and never got in |
| login-oauth-prints-link | Browser opened in the wrong place or not at all: needs a link to copy | **stuck** | **stuck** | **stuck** | **stuck** | 47 machines killed login (exit 143) |
| login-wizard-default | Quickstart says `kane-cli login` opens the browser | **stuck** | **stuck** | **stuck** | **stuck** | 27% take over 10 minutes to sign in |
| login-bad-key | Typo in the key | pass | pass | pass | pass |  |
| no-account-path | I have no account. What now? | **stuck** | **stuck** | **stuck** | **stuck** | about 85 machines never tried login at all |
| help-start-here | What do I type first? | **stuck** | **stuck** | **stuck** | **stuck** | about 110 users signed in and never ran a test |
| bare-command-hint | Agent runs kane-cli with no arguments | **stuck** | **stuck** | **stuck** | **stuck** | run exit 2: 170+ users |
| login-existing-account | Sign in with my account | pass | pass | pass | pass |  |
| login-says-next-step | I'm in. What now? | **stuck** | **stuck** | **stuck** | **stuck** | about 110 users signed in and never ran a test |
| whoami-signed-in | Confirm sign-in | pass | pass | pass | pass | 52 signed-in machines got whoami exit 1 |
| balance-signed-in | Check credits | pass | pass | pass | pass |  |
| typo-timeout | Mistyped a flag | **stuck** | **stuck** | **stuck** | **stuck** | run exit 2: 170+ users |
| bad-browser | Try Firefox | pass | **stuck** | **stuck** | **stuck** | run exit 2 with no reason logged |
| old-habit-objective | Forgot the word run | pass | pass | pass | pass |  |
| no-screen-no-headless | Agent in a container forgets --headless | – | – | **stuck** | **stuck** | run exit 2: 170+ users |
| no-url | Quickstart example with no site named | – | – | pass | pass | first test fails for 29% |
| quickstart-example-1 | Paste the quickstart's first test, on a desktop | – | – | pass | pass | first test fails for 29% |
| prompt-proof-run | The setup prompt's proof-it-works test | – | – | pass | pass | 52% of signed-in users reach a pass |
| localhost | Test my own app on localhost | – | – | pass | pass | 67 users failed on unreachable/localhost sites |

| Version | Score |
|---|---|
| 0.10.4 (2026-12-17) | 8/25 |
| 0.10.11 (2026-12-17) | 7/25 |
| 0.10.19 (2026-12-16) | 12/30 |
| 0.10.20 (2026-12-18) | 14/30 |
