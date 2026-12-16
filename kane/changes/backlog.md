# Change backlog for the Kane loop

Changes a real developer makes on an ordinary day, ordered roughly from "should be invisible to Kane" to "should break tests". Each cycle applies one change on top of all the earlier ones, rebuilds the production build, and reruns the live suite. The question each time: did Kane's result match what the change actually did?

Expected outcomes:
- **ignore**: purely visual. Every test should pass unchanged. A failure here is a Kane false alarm.
- **heal**: the UI moved or changed shape, but the behaviour the spec describes still holds. Tests should pass, possibly after adaptive heal re-authors a step. A hard failure is a Kane brittleness finding.
- **evolve**: the spec changed on purpose (spec file edited in the same cycle). Expected: `maintain reconcile` + `evolve` produce updated tests, and they pass.
- **catch**: a silent regression (spec unchanged, behaviour broken). Expected: the right test fails, and Kane calls it an application issue. A pass is a Kane miss.

## Visual (ignore)
| # | Change | Where |
|---|--------|-------|
| V1 | Swap the body font from Geist to Inter, bump the base size 14→15px | `web/src/app/layout.tsx`, `globals.css` |
| V2 | Rebrand blue: primary `blue-600` → `indigo-600` across onboarding and auth | onboarding, signup, login |
| V3 | Loosen spacing: card padding, `space-y-4` → `space-y-6`, taller inputs (h-11 → h-12) | onboarding, signup |
| V4 | Rounded-full pill buttons with an arrow icon after the label | onboarding "Complete Setup", login "Sign in" |
| V5 | Dark-mode-ready palette: zinc → slate, card shadow change | auth pages |

## Layout and component (heal)
| # | Change | Where |
|---|--------|-------|
| L1 | Move "Ride Preferences" above the profile card | onboarding |
| L2 | Put Last name on its own row; reorder fields to First, Last, Phone, School, Bio | onboarding |
| L3 | Replace the three preference dropdowns with segmented buttons (radio group) showing every option | onboarding |
| L4 | Make "Complete Setup" a sticky footer bar instead of an inline button | onboarding |
| L5 | Move the signup form into a two-step flow: email first, then password | signup |
| L6 | Sidebar nav becomes a top nav bar on desktop | app layout |

## Spec changes (evolve)
| # | Change | Requirement |
|---|--------|-------------|
| S1 | Rename "Complete Setup" → "Finish setup" | R2.1 |
| S2 | Bio limit 240 → 160, counter "N/160" | R2.3 |
| S3 | School / company becomes required ("Please enter your school or company") | R2.2 |
| S4 | Signup password minimum 6 → 8 ("Password must be at least 8 characters") | R1.3 |
| S5 | Validation errors become inline field errors instead of toasts | R1.2, R2.5 |

## Silent regressions (catch)
| # | Change | Requirement |
|---|--------|-------------|
| B1 | After onboarding, send riders to `/profile` instead of `/home` | R2.6 |
| B2 | Default conversation preference becomes "Quiet" | R2.4 |
| B3 | Whitespace-only first name is accepted | R2.5 |
| B4 | Wrong password on `/login` fails silently (no error) | R4.3 |
| B5 | Onboarding silently drops the bio on save | R2.8 |
| B6 | "CO2 Reduced" tile disappears from the dashboard | R5.1 |
