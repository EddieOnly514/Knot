# Change backlog for the Kane loop (onboarding first)

Each cycle takes the next change, makes it in Knot, and checks what Kane does about it.
There are two kinds of change:

- **spec change**: the requirement changes on purpose. The spec in `kane/spec/` is updated in the same cycle. Expected from Kane: `maintain reconcile` notices the spec change, the affected tests get redesigned (`maintain evolve`), and the suite passes again without anyone hand-editing a test.
- **silent regression**: the code breaks a requirement and the spec stays the same. Expected from Kane: the suite fails on exactly the tests covering that requirement, with a clear reason. A run that passes is a miss.

| # | Kind | Change | Requirement | What Kane should do |
|---|------|--------|-------------|---------------------|
| 1 | spec change | Rename the onboarding button "Complete Setup" → "Finish setup" | R2.1 | Reconcile flags R2.1; tests that click the button are redesigned; suite green |
| 2 | silent regression | After onboarding, send riders to `/profile` instead of `/home` | R2.6 | Fail the "complete onboarding lands on dashboard" test |
| 3 | spec change | Bio limit 240 → 160 characters, counter "N/160" | R2.3 | Bio-limit test redesigned to 160; suite green |
| 4 | silent regression | Whitespace-only first name is accepted (drop `.trim()` from the check) | R2.5 | Fail the "first name required" test, if it covers whitespace; otherwise a coverage gap |
| 5 | spec change | School / company becomes required, error "Please enter your school or company" | R2.2, new R2.5b | New criterion and test appear; existing happy-path tests that left school blank get updated |
| 6 | silent regression | Default conversation preference becomes "Quiet" instead of "Chill" | R2.4 | Fail the defaults test, if one exists; otherwise a coverage gap |
| 7 | spec change | Signup password minimum 6 → 8 characters, with message "Password must be at least 8 characters" | R1.3 | Short-password test redesigned; suite green |
| 8 | silent regression | Wrong password on `/login` gives no error toast (the error is swallowed) | R4.3 | Fail the wrong-password test |

After onboarding, the loop moves on to posting a ride, then matches, then messages. A new spec file is added for each area.
