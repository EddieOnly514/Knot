---
assurance:
  id: t-6
  base: sha256:1283ba2e7537adbf69fd236f2c0fff5fa5b17d773d4c1f390b41d87018f6414b
---
# Fresh signup confirms onboarding handoff

> A new rider registers with a fresh valid email and a password of at least six characters; the confirmation, verification-email note, and onboarding destination appear.

## Step 1 @verifies ac-22, ac-23

Open the Knot web app at {{global.start_url}} and reach the signup page; then assert the email field placeholder equals "Enter email" and the password field placeholder equals "Enter password".

## Step 2 @verifies ac-24, ac-25, ac-26

On the Knot signup page, register with fresh unused email {{global.fresh_signup_email}} on knot-test.dev and password {{secrets.user.knot_test_password}}; then assert the page displays "Account created. Let’s set up your profile.", includes a note about the verification email, and the browser URL contains /onboarding.
