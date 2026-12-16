---
assurance:
  id: t-43
  base: sha256:bacb5db6ae5628942086dd91e71676821e69bb4965bd0f03606c67613e0045c6
---
# Five-character password fails after Continue

> A fresh valid email advances through Continue to step 2; a five-character password yields an inline persistent error and does not create an account.

## Step 1 @verifies ac-1, ac-2, ac-81, ac-82, ac-83

Open {{start_url}} in a browser and navigate by path to Knot's /signup first step, then assert the URL path is /signup, the only input is the email field with placeholder "Enter email", Continue is shown, and Sign up is not shown.

## Step 2

On the local Knot test domain, prepare an unused rider email of the form new-<current timestamp>@knot-test.dev and store it as short_password_signup_email.

## Step 3 @verifies ac-80

On Knot's /signup step 1, enter the fresh email stored earlier, then assert Continue is enabled.

## Step 4 @verifies ac-84, ac-85, ac-86, ac-3

On Knot's /signup step 1, select Continue for the fresh email stored earlier, then assert step 2 shows that chosen email, a Change link, a Sign up button, and a password field with placeholder "Enter password".

## Step 5 @verifies ac-14, ac-61, ac-62, ac-63, ac-64

On Knot's /signup step 2, enter the five-character password "abcde" and select Sign up; leave the password field unedited while observing the response, then assert an inline red role="alert" error related to the short password is beside the password field or form, not in a toast, and remains visible while the password field is unedited.
