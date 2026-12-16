---
assurance:
  id: t-25
  base: sha256:a425e6be086c75b2982a6a1dca59977d6520d6b2b45a92087545392ba64b093b
---
# Five-character password signup is refused

> A fresh valid email and a five-character password produce an error and no account; the six-character boundary is accepted on the success path.

## Step 1 @verifies ac-1, ac-2, ac-3

Open {{start_url}} in a browser, navigate by path to Knot's /signup and inspect the signup form, then assert the URL path is /signup, the email placeholder is "Enter email", and the password placeholder is "Enter password".

## Step 2

Prepare a fresh address on the documented test domain in the form new-<current timestamp>@knot-test.dev and store it as short_password_email.

## Step 3 @verifies ac-14

On Knot's /signup form, submit the fresh address stored earlier with the five-character password "abcde", then immediately assert an error message for the short password is displayed; after observing that message, assert the browser has not reached /onboarding.
