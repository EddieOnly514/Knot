---
assurance:
  id: t-22
  base: sha256:4ab8be107a31c9048ebb7ae17483f1ef30fa480e86148e1f8aa0e57516f8df53
---
# Fresh rider signup reaches onboarding

> A fresh rider with a valid email and a password meeting the minimum sees the creation message and verification-email note, reaches /onboarding, and can continue without waiting for welcome-email delivery.

## Step 1 @verifies ac-1, ac-2, ac-3

Open {{start_url}} in a browser, navigate by path to Knot's /signup and inspect the signup form, then assert the URL path is /signup, the email placeholder is "Enter email", and the password placeholder is "Enter password".

## Step 2

Prepare a fresh address on the documented test domain in the form new-<current timestamp>@knot-test.dev and store it as fresh_signup_email.

## Step 3 @verifies ac-4, ac-5, ac-6, ac-7

On Knot's /signup form, submit the fresh address stored earlier with the six-character password "abcdef", then immediately assert the account-created toast reads "Account created. Let’s set up your profile." and includes a note about the verification email; after observing that toast, assert the browser reaches /onboarding and the rider can continue there without waiting for welcome-email delivery.
