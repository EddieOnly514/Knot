---
assurance:
  id: t-37
  base: sha256:cdd2c3d6caed43f5a93833ef64bff146fd02dc5676ca5f35d762f028692faf0a
---
# First-name-only setup uses defaults and reaches home

> A half-onboarded rider enters only First name, leaves optional fields untouched, and completes onboarding with the documented default preferences.

## Step 1

Open {{start_url}} in the Knot browser app and go to /signup; register with a unique new-<timestamp>@knot-test.dev email and {{knot_test_password}} so the new rider reaches /onboarding.

## Step 2 @verifies ac-28, ac-29, ac-30

On the Knot /onboarding page, inspect the default Conversation, Music, and Gender preference choices without changing them, then assert Chill, Any music, and No preference are selected respectively.

## Step 3 @verifies ac-45, ac-46

On the Knot /onboarding page, enter {{rider_first_name}} in First name, leave Last name, School / company, Phone, and Bio empty, and submit Complete Setup, then immediately assert a toast reads Welcome to Knot! 🎉 and the browser URL reaches /home.

## Step 4 @verifies ac-79

On Knot /home after completing first-name-only setup, wait until about four seconds after the Welcome to Knot! 🎉 toast appeared, then assert the toast has disappeared.

## Step 5 @verifies ac-47

From Knot /home, open /profile for this rider, then assert the displayed first name equals {{rider_first_name}}.
