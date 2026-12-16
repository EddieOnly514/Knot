---
assurance:
  id: t-65
  base: sha256:4f6f593efa3581f0aff1a76a2a53c858f15f0a71a108e9856b33f3b924edbd3d
---
# Complete profile choices persist after setup

> A half-onboarded rider completes the profile with optional details and nondefault conversation, music, and gender choices, then observes saved specified fields on /profile.

## Step 1

Open {{start_url}} in the Knot browser app and go to /signup; register with a unique new-<timestamp>@knot-test.dev email and {{knot_test_password}} so the new rider reaches /onboarding.

## Step 2

On the Knot /onboarding page, enter {{rider_first_name}} in First name, {{rider_last_name}} in Last name, {{rider_school}} in School / company, and {{rider_bio}} in Bio; choose Chatty for Conversation, Yes please for Music, and Female for Gender preference.

## Step 3 @verifies ac-131

On the filled Knot /onboarding page, submit Finish setup, then assert the browser URL reaches /home.

## Step 4 @verifies ac-47, ac-48, ac-49, ac-50, ac-51, ac-52, ac-53

From Knot /home, open /profile for this rider, then assert that the displayed first name is {{rider_first_name}}, last name is {{rider_last_name}}, school is {{rider_school}}, bio is {{rider_bio}}, conversation preference is Chatty, music preference is Yes please, and gender preference is Female.
