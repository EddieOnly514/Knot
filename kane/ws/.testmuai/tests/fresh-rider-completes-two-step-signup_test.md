---
assurance:
  id: t-44
  base: sha256:4e2cf3f45e1eb17d932f23f67349511537a8650818ad6aefe020127233a3ae14
---
# Fresh rider completes two-step signup

> A fresh valid email advances to step 2 with the selected email and password field; a password at or above six characters signs up and lands on /onboarding without waiting for welcome-email delivery, regardless of any optional success toast.

## Step 1 @verifies ac-1, ac-2, ac-81, ac-82, ac-83

Open {{start_url}} in a browser and navigate by path to Knot's /signup first step, then assert the URL path is /signup, the only input is the email field with placeholder "Enter email", Continue is shown, and Sign up is not shown.

## Step 2

On the local Knot test domain, prepare an unused rider email of the form new-<current timestamp>@knot-test.dev and store it as fresh_signup_email.

## Step 3 @verifies ac-80

On Knot's /signup step 1, enter the fresh email stored earlier, then assert Continue is enabled.

## Step 4 @verifies ac-84, ac-85, ac-86, ac-3

On Knot's /signup step 1, select Continue for the fresh email stored earlier, then assert step 2 shows that chosen email, a Change link, a Sign up button, and a password field with placeholder "Enter password".

## Step 5 @verifies ac-6, ac-7

On Knot's /signup step 2, enter the six-character password "abcdef" and select Sign up; continue immediately without waiting for welcome-email delivery, then assert the browser URL path is /onboarding and the rider can continue there without awaiting email.
