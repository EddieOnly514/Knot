---
assurance:
  id: t-32
  base: sha256:dc69b9d69f3dfb28a0e9ce84d6764eee8f8ab6087eddc5de8378fbbb02626193
---
# Five-character password signup shows a persistent inline alert

> A fresh valid email and a five-character password enable Sign up but produce an inline red role=alert error that persists until the password is edited, without creating an account; a six-character password belongs to the success path.

## Step 1 @verifies ac-1, ac-2, ac-3

Open {{start_url}} in a browser, navigate by path to Knot's /signup and inspect the signup form, then assert the URL path is /signup, the email placeholder is "Enter email", and the password placeholder is "Enter password".

## Step 2

On the documented local Knot test domain, prepare an unused rider address of the form new-<current timestamp>@knot-test.dev and store it as short_password_signup_email.

## Step 3 @verifies ac-60

On Knot's /signup form, fill the email field with the fresh address stored earlier and fill the password field with the five-character value "abcde", then assert Sign up is enabled with both fields nonempty.

## Step 4 @verifies ac-14, ac-61, ac-62, ac-63, ac-64

On Knot's /signup form, submit the fresh email and five-character password already entered, leave that password field unedited while observing the result, then assert an error for the short password appears in a red inline role="alert" beside the related password field or form, not in a toast, and remains visible until the password field is edited.
