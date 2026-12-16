# Knot web: account creation and onboarding requirements

Version: 6
Product: Knot, web app built with Next.js and Supabase.

## Environments

- Production: https://knotride.com. Never run tests against production.
- Local test environment: the address in the `start_url` variable (for example http://localhost:3000). All tests start from `start_url` and navigate by path (`/signup`, `/onboarding`, `/home`), never by a full production address.

## Scope

Scope: what a brand-new rider goes through from the signup page to their first view of the dashboard. Signing in as an existing rider is included, because returning riders take the same path.

Out of scope for this document: Google sign-in, email verification links, photo upload, posting rides, matching, messages.

## Actors

- **New rider**: a person with no Knot account.
- **Returning rider**: a person with an account who has finished onboarding.
- **Half-onboarded rider**: a person with an account who never finished onboarding (no first name saved).

## Messages

- **Errors are inline.** Validation and sign-in errors appear in a red alert (`role="alert"`) on the page, next to the form or field they belong to, and stay visible until the rider edits that field. They are not toasts.
- **Success confirmations are courtesy toasts, not requirements.** "Account created…" (R1.5) and "Welcome to Knot! 🎉" (R2.6) may appear briefly. Their wording, timing and disappearance are not acceptance criteria and must not be tested. Success is proven only by where the rider lands (`/onboarding`, `/home`) and what is saved.

## R1. Create an account with email and password

- R1.1 The signup page is at `/signup` and works in two steps. Step 1 shows only an email field (placeholder "Enter email") and a "Continue" button. After a valid email, step 2 shows the chosen email with a "Change" link, a password field (placeholder "Enter password") and the "Sign up" button. "Change" goes back to step 1.
- R1.2 If the email is not a valid address, pressing "Continue" stays on step 1 and shows the inline error "Please enter a valid email address." The "Continue" button is enabled whenever the email field has text.
- R1.3 Passwords shorter than 6 characters are refused with an inline error, and no account is created.
- R1.4 If the email already belongs to an account, signup does not create a second account and shows an inline error.
- R1.5 After a successful signup the rider lands on `/onboarding`.
- R1.6 Signup also sends a welcome email. It never blocks the rider from continuing.

## R2. Set up a profile (onboarding)

- R2.1 The onboarding page is at `/onboarding`. It shows the heading "Knot", the line "Set up your profile to start matching with ride partners", and a "Complete Setup" button.
- R2.2 Fields: First name (required, marked with *), Last name, School / company, Phone (optional), Bio (optional).
- R2.3 The bio is limited to 160 characters. A counter under the field shows the number used, as "N/160", and typing past 160 has no effect.
- R2.4 Ride preferences, each with a default:
  - Conversation: Chatty, Chill (default), Quiet
  - Music: Yes please, No thanks, Any music (default)
  - Gender preference: No preference (default), Male, Female
- R2.5 If the rider presses "Complete Setup" without a first name, nothing is saved, the First name field is marked invalid and the inline error "Please enter your first name" appears directly under it. They stay on the onboarding page.
- R2.6 If a first name is given, the profile is saved and the rider lands on the dashboard at `/home`.
- R2.7 The page says "You can always update these later in your profile settings."
- R2.8 Values entered during onboarding show up on the rider's profile page at `/profile` (first name, last name, school, bio, and the three preferences).

## R3. Onboarding gate

- R3.1 A signed-in rider with no first name who opens any app page (`/home`, `/post`, `/matches`, `/messages`, `/settings`, `/profile`, `/history`) is sent to `/onboarding` instead.
- R3.2 A rider who has finished onboarding is never sent back to `/onboarding` when they sign in again.
- R3.3 A signed-out visitor who opens an app page is sent to `/login`.

## R4. Sign in as a returning rider

- R4.1 The login page is at `/login`. It shows "Welcome back", an email field and a password field.
- R4.2 Correct credentials take a returning rider to `/home`.
- R4.3 A wrong password keeps the rider on `/login` and shows an inline error. No session is created.

## R5. First view of the dashboard

- R5.1 A rider who has just finished onboarding and has never posted a ride sees the dashboard with stat tiles "Total Saved", "Rides Shared" and "CO2 Reduced".
- R5.2 The dashboard's Suggested Matches area says "Post a ride to find matches" and offers a way to post a ride.
- R5.3 The sidebar navigation shows Dashboard, Post Ride, Matches, Messages and Settings.

## Test data

The local test environment seeds riders on the `knot-test.dev` domain, all with the password in the `knot_test_password` variable. `casey@knot-test.dev` is a returning rider who has finished onboarding. New riders for signup tests should use a fresh address on the same domain, such as `new-<timestamp>@knot-test.dev`.
