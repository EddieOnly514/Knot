---
assurance:
  id: t-23
  base: sha256:b2a8cf53fb6a33ceb840291fff2a0c0b8069fbec31c94fd7940f0dbcc407530f
---
# Registered email signup shows an error

> Submitting the seeded existing rider email with an acceptable password shows an error and does not create a second account.

## Step 1 @verifies ac-1, ac-2, ac-3

Open {{start_url}} in a browser, navigate by path to Knot's /signup and inspect the signup form, then assert the URL path is /signup, the email placeholder is "Enter email", and the password placeholder is "Enter password".

## Step 2 @verifies ac-10

On Knot's /signup form, submit the already-registered address {{knot_returning_email}} with password {{knot_test_password}}, then immediately assert a signup error for the already-registered address is displayed; after observing that message, assert the browser has not reached /onboarding.
