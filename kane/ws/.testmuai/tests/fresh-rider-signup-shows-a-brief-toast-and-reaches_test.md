---
assurance:
  id: t-33
  base: sha256:d8e94abdb5206377804930564496525bcf9558408e48559ca332afce9931f049
---
# Fresh rider signup shows a brief toast and reaches onboarding

> A fresh rider with a valid email and a password meeting the minimum briefly sees the account-created toast with verification-email note; the toast disappears after about four seconds, while the rider reaches /onboarding without waiting for welcome email delivery.

## Step 1 @verifies ac-1, ac-2, ac-3

Open {{start_url}} in a browser, navigate by path to Knot's /signup and inspect the signup form, then assert the URL path is /signup, the email placeholder is "Enter email", and the password placeholder is "Enter password".

## Step 2

On the documented local Knot test domain, prepare an unused rider address of the form new-<current timestamp>@knot-test.dev and store it as fresh_signup_email.

## Step 3 @verifies ac-60

On Knot's /signup form, fill the email field with the fresh address stored earlier and fill the password field with the six-character value "abcdef", then assert Sign up is enabled with both fields nonempty.

## Step 4 @verifies ac-4, ac-5, ac-6, ac-7, ac-65

On Knot's /signup form, submit the fresh email and six-character password already entered and promptly observe the result, then assert a toast says "Account created. Let’s set up your profile." with a note about the verification email and the rider reaches /onboarding without waiting for the welcome email.

## Step 5 @verifies ac-66

On Knot's /onboarding page after that successful signup, remain on the page for about four seconds after the account-created toast appeared, then assert the account-created toast is no longer visible.
