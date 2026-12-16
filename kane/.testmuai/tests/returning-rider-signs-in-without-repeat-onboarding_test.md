---
assurance:
  id: t-12
  base: sha256:9ccecad94b9808c6324a7382188b6455d1d1a182014844ca3a9196121e7ef9ce
---
# Returning rider signs in without repeat onboarding

> Correct credentials take the already-onboarded returning rider to /home, never /onboarding.

## Step 1 @verifies ac-33, ac-34, ac-35

In a signed-out browser context, open Knot at {{global.start_url}}/login, then assert the page shows "Welcome back", an email field, and a password field.

## Step 2 @verifies ac-38, ac-41

On Knot's /login page, sign in as casey@knot-test.dev with {{secrets.user.knot_test_password}}, then assert the browser lands at /home with no redirect through /onboarding.
