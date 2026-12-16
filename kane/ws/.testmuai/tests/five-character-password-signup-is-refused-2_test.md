---
assurance:
  id: t-18
  base: sha256:b436243b4b5057bb4b77650be1a23467a9f01539e4986609f5a70a65235aa0ac
---
# Five-character password signup is refused

> A fresh valid email and a five-character password produce an error and no account; the six-character boundary is accepted on the success path.

## Step 1 @verifies ac-1, ac-2, ac-3

Open {{start_url}} in a browser, navigate by path to /signup and inspect the signup form, then assert the URL path is /signup, the email placeholder is "Enter email", and the password placeholder is "Enter password".

## Step 2

Prepare a fresh address on the documented test domain in the form new-<current timestamp>@knot-test.dev and store it as short_password_email.

## Step 3 @verifies ac-14

On the Knot signup form, attempt to register with the fresh address stored earlier and the five-character password "abcde", then assert an error message is displayed for the short password.
