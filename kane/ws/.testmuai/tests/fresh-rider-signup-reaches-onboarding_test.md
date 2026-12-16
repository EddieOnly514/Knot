---
assurance:
  id: t-1
  base: sha256:a8e4bec9cbf8061cc805f80f1815869ae6aea96019ec39a6bb48ebdd253fb302
---
# Fresh rider signup reaches onboarding

> A fresh rider with a valid email and a password meeting the minimum sees the creation message and verification-email note, reaches /onboarding, and can continue without waiting for welcome-email delivery.

## Step 1 @verifies ac-1, ac-2, ac-3

Open https://knotride.com/signup in a browser and inspect the signup form, then assert the URL path is /signup, the email placeholder is "Enter email", and the password placeholder is "Enter password".

## Step 2

Prepare a fresh address on the documented test domain in the form new-<current timestamp>@knot-test.dev and store it as fresh_signup_email.

## Step 3 @verifies ac-4, ac-5, ac-6, ac-7

On the Knot signup page, register the rider with the fresh address stored earlier and the six-character password "abcdef"; continue into profile setup, then assert the rider can reach /onboarding without waiting for a welcome email, the URL path is /onboarding, the message includes "Account created. Let’s set up your profile.", and that message includes a note about the verification email.
