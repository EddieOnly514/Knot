---
assurance:
  id: t-64
  base: sha256:19bb2a1f95f829da943297446ee54ca0fe31b7e80282cd9badc383b201f82cc8
---
# Missing first name rejects profile setup with persistent inline alert

> A signed-in half-onboarded rider submits without First name, sees that field marked invalid and its persistent inline red alert directly beneath it, remains on onboarding, and saves nothing.

## Step 1

Open {{start_url}} in the Knot browser app and go to /signup; register with a unique new-<timestamp>@knot-test.dev email and {{knot_test_password}} so the new rider reaches /onboarding.

## Step 2 @verifies ac-25, ac-126

On the Knot /onboarding page, inspect the First name field and the setup submission control, then assert the First name label is marked with * and the button reads Finish setup.

## Step 3 @verifies ac-129, ac-130, ac-128, ac-74, ac-75, ac-76

On the Knot /onboarding page, leave First name empty and submit Finish setup, then assert the First name field is invalid, a red inline error reading Please enter your first name is directly beneath it with role="alert", and the browser URL remains at /onboarding.

## Step 4 @verifies ac-77

On the rejected Knot /onboarding form, leave First name unedited for about four seconds, then assert the Please enter your first name inline error remains visible.

## Step 5 @verifies ac-78

On the same Knot /onboarding form, edit First name to {{rider_first_name}} without submitting Finish setup, then assert the Please enter your first name inline error is no longer present.
