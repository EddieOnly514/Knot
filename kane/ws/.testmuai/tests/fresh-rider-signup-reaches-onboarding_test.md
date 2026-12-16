---
assurance:
  id: t-38
  base: sha256:7d2776f910b7a46308ed47f91fdebf372a08f1e62cc6cf394bf69847ed5fe793
---
# Fresh rider signup reaches onboarding

> A fresh rider with a valid email and a password meeting the minimum reaches /onboarding without waiting for welcome email delivery; the optional success toast is not checked.

## Step 1 @verifies ac-1, ac-2, ac-3

Open {{start_url}} in a browser, navigate by path to Knot's /signup and inspect the signup form, then assert the URL path is /signup, the email placeholder is "Enter email", and the password placeholder is "Enter password".

## Step 2

On the documented local Knot test domain, prepare an unused rider address of the form new-<current timestamp>@knot-test.dev and store it as fresh_signup_email.

## Step 3 @verifies ac-60

On Knot's /signup form, fill the email field with the fresh address stored earlier and fill the password field with the six-character value "abcdef", then assert Sign up is enabled with both fields nonempty.

## Step 4 @verifies ac-6, ac-7

On Knot's /signup form, submit the fresh email and six-character password already entered and continue immediately to onboarding without checking email delivery, then assert the URL path is /onboarding and the rider can continue there without waiting for a welcome email.
