---
assurance:
  id: t-27
  base: sha256:9d2fd26af9af531a6a8f4f4e4ea83f409a573fd73b85af481554c7696e9bd90a
---
# Missing first name rejects profile setup

> A signed-in half-onboarded rider submits without First name, sees the prescribed error, stays on onboarding, and saves nothing.

## Step 1

Open {{start_url}} in the Knot browser app and go to /signup; register with a unique new-<timestamp>@knot-test.dev email and {{knot_test_password}} so the new rider reaches /onboarding.

## Step 2 @verifies ac-25

On the Knot /onboarding page, inspect the First name field, then assert its label marks it required with *.

## Step 3 @verifies ac-42, ac-43

On the Knot /onboarding page, leave First name empty and submit Complete Setup, then immediately assert the transient message reads Please enter your first name before leaving this step or navigating, and assert the browser URL remains at /onboarding.
