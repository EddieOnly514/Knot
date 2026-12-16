---
assurance:
  id: t-10
  base: sha256:a3e9959c2497bd0faa0aaaf705d00355e4a63122a0c7326f48faacd0d62a7cf1
---
# Missing first name rejects profile setup

> A signed-in half-onboarded rider submits without First name, sees the prescribed error, stays on onboarding, and saves nothing.

## Step 1

Open {{start_url}} in the Knot browser app and go to /signup; register with a unique new-<timestamp>@knot-test.dev email and {{knot_test_password}} so the new rider reaches /onboarding.

## Step 2 @verifies ac-25

On the Knot /onboarding page, inspect the First name field, then assert its label marks it required with *.

## Step 3 @verifies ac-42, ac-43

On the Knot /onboarding page, leave First name empty and submit Complete Setup, then assert the message reads Please enter your first name and the browser remains at /onboarding.
