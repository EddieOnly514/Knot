---
assurance:
  id: t-31
  base: sha256:133992b242d9e46a1b137d9dc6200c748bb47213118dd07df57fe3f7e9c6850a
---
# Registered email signup shows a persistent inline alert

> Submitting the seeded existing rider email with an acceptable password shows an inline red role=alert error beside the related form or field that persists until the related field is edited, without creating a second account.

## Step 1 @verifies ac-1, ac-2, ac-3

Open {{start_url}} in a browser, navigate by path to Knot's /signup and inspect the signup form, then assert the URL path is /signup, the email placeholder is "Enter email", and the password placeholder is "Enter password".

## Step 2 @verifies ac-60

On Knot's /signup form, fill the email field with the seeded already-registered rider {{knot_returning_email}} and fill the password field with {{knot_test_password}}, then assert Sign up is enabled with both fields nonempty.

## Step 3 @verifies ac-10, ac-61, ac-62, ac-63, ac-64

On Knot's /signup form, submit the already-registered email and password already entered, leave that email field unedited while observing the result, then assert a signup error for the already-registered email appears in a red inline role="alert" beside the related email field or form, not in a toast, and remains visible until the email field is edited.
