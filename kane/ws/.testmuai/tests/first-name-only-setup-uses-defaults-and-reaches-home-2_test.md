---
assurance:
  id: t-29
  base: sha256:0b9b6c919d3e801c7947e4cf7ee177c9b70bc48e5e215c8c7170e1371eac4463
---
# First-name-only setup uses defaults and reaches home

> A half-onboarded rider enters only First name, leaves optional fields untouched, and completes onboarding with the documented default preferences.

## Step 1

Open {{start_url}} in the Knot browser app and go to /signup; register with a unique new-<timestamp>@knot-test.dev email and {{knot_test_password}} so the new rider reaches /onboarding.

## Step 2 @verifies ac-28, ac-29, ac-30

On the Knot /onboarding page, inspect the default Conversation, Music, and Gender preference choices without changing them, then assert Chill, Any music, and No preference are selected respectively.

## Step 3 @verifies ac-45, ac-46

On the Knot /onboarding page, enter {{rider_first_name}} in First name, leave Last name, School / company, Phone, and Bio empty, and submit Complete Setup, then immediately assert the transient message reads Welcome to Knot! 🎉 before leaving this step or navigating, and assert the browser URL reaches /home.

## Step 4 @verifies ac-47

From Knot /home, open /profile for this rider, then assert the displayed first name equals {{rider_first_name}}.
