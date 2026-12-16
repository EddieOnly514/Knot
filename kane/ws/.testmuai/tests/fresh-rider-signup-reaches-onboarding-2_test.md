---
assurance:
  id: t-15
  base: sha256:67f7c5ad7c030c891a494939e28e6e904349a386ddd6f088524fec308080bd47
---
# Fresh rider signup reaches onboarding

> A fresh rider with a valid email and a password meeting the minimum sees the creation message and verification-email note, reaches /onboarding, and can continue without waiting for welcome-email delivery.

## Step 1 @verifies ac-1, ac-2, ac-3

Open {{start_url}} in a browser, navigate by path to /signup and inspect the signup form, then assert the URL path is /signup, the email placeholder is "Enter email", and the password placeholder is "Enter password".

## Step 2

Prepare a fresh address on the documented test domain in the form new-<current timestamp>@knot-test.dev and store it as fresh_signup_email.

## Step 3 @verifies ac-4, ac-5, ac-6, ac-7

On the Knot signup page, register the rider with the fresh address stored earlier and the six-character password "abcdef"; continue into profile setup, then assert the rider can reach /onboarding without waiting for a welcome email, the URL path is /onboarding, the message includes "Account created. Let’s set up your profile.", and that message includes a note about the verification email.
