---
assurance:
  id: t-24
  base: sha256:6480c8c1e5f48c513585eac1c72a798203185dac19647acaf5ea69172269797e
---
# Invalid email signup shows the prescribed error

> Submitting a malformed email with an otherwise acceptable password shows the exact invalid-address error and creates no account.

## Step 1 @verifies ac-1, ac-2, ac-3

Open {{start_url}} in a browser, navigate by path to Knot's /signup and inspect the signup form, then assert the URL path is /signup, the email placeholder is "Enter email", and the password placeholder is "Enter password".

## Step 2 @verifies ac-12

On Knot's /signup form, submit {{app_invalid_email}}, an email address accepted by the browser's type=email validation but rejected by Knot's application validation, with password {{knot_test_password}}, then immediately assert the app's message reads "Please enter a valid email address."; after observing that message, assert the browser has not reached /onboarding.
