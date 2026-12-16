# Knot: notes for the Kane agent

- The app under test runs locally at http://localhost:3000 (Next.js dev server). The first load of a page can take a few seconds while it compiles. Wait for the page rather than failing.
- The database is a disposable local copy that is reset and reseeded before every run. Creating accounts and data is safe.
- Test riders use the `knot-test.dev` email domain and the password in `{{knot_test_password}}`.
- `casey@knot-test.dev` has finished onboarding. Use it for returning-rider and dashboard checks.
- For new-rider signups, invent a unique address such as `new-<random digits>@knot-test.dev`. Never reuse a seeded address for signup.
- Email verification is off locally: signup goes straight to /onboarding.
- Address fields are plain text boxes locally (no Google autocomplete).
- Toast messages appear at the top of the page and fade after a few seconds. Check them right after the action.
- NEVER use the yellow developer panel on /login or /signup ("Seed test data", "Sign in as Casey/David/Maya", mock login buttons). It reseeds the shared database and breaks other tests running at the same time. Always sign in by typing the email and password into the normal form.
- `knot-test.dev` is ONLY the email domain of test riders. It is not a website: never open or navigate to knot-test.dev. The app is always at `{{start_url}}`.
- **Never navigate to make an assertion true.** When a step submits something and then asserts where the app lands (a URL or page), observe where the app went on its own. Do not click links, use the sidebar or type a URL between the submit and that assertion. If the app landed somewhere else, the step fails.
- **Check what you created, not something similar.** When a test creates something (a ride, a profile) and later inspects it, find it ONLY by the unique value the test typed (for example the exact "Kane Pickup <timestamp>" text). Never inspect a different item that merely has a similar route, date or time. If the exact item is missing or shows different values, the step fails.
- **Never retry the action under test.** Submit or save exactly once. If an error message appears or nothing happens after that single submit, the step fails. Do not click the button again.
- **Signup emails are single-use.** A test that creates a new rider must use a new `new-<YYYYMMDDHHMMSS>@knot-test.dev` address on *every* attempt. If signup says the email is already registered, an earlier attempt in this same run already used it: sign up again with a freshly generated address (current time, with seconds) and continue. Do not report that as a test-data problem.
- **Do only what the current step says.** Each step is a separate checkpoint. Never perform an action that belongs to a later step (for example, do not press "Decline all", Approve, Decline or any submit button in a step that only asks you to read, inspect or store values). Later steps depend on the page still being in its earlier state.
