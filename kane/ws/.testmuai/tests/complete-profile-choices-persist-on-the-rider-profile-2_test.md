---
assurance:
  id: t-28
  base: sha256:24b8f1bbaa7bbac8372a425481c325144d07b79ed5818a1f84411260c92d410d
---
# Complete profile choices persist on the rider profile

> A half-onboarded rider completes the profile with optional details and nondefault conversation, music, and gender choices, then observes saved specified fields on /profile.

## Step 1

Open {{start_url}} in the Knot browser app and go to /signup; register with a unique new-<timestamp>@knot-test.dev email and {{knot_test_password}} so the new rider reaches /onboarding.

## Step 2

On the Knot /onboarding page, enter {{rider_first_name}} in First name, {{rider_last_name}} in Last name, {{rider_school}} in School / company, and {{rider_bio}} in Bio; choose Chatty for Conversation, Yes please for Music, and Female for Gender preference.

## Step 3 @verifies ac-45, ac-46

On the filled Knot /onboarding page, submit Complete Setup, then immediately assert the transient message reads Welcome to Knot! 🎉 before leaving this step or navigating, and assert the browser URL reaches /home.

## Step 4 @verifies ac-47, ac-48, ac-49, ac-50, ac-51, ac-52, ac-53

From Knot /home, open /profile for this rider, then assert that the displayed first name is {{rider_first_name}}, last name is {{rider_last_name}}, school is {{rider_school}}, bio is {{rider_bio}}, conversation preference is Chatty, music preference is Yes please, and gender preference is Female.
