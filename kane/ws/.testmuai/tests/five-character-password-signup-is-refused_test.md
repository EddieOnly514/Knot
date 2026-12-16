---
assurance:
  id: t-4
  base: sha256:aa332e2ac43d1cf1b1dde7c849984467a5eb54de6a0c85f8c70b14a1208732b1
---
# Five-character password signup is refused

> A fresh valid email and a five-character password produce an error and no account; the six-character boundary is accepted on the success path.

## Step 1 @verifies ac-1, ac-2, ac-3

Open https://knotride.com/signup in a browser and inspect the signup form, then assert the URL path is /signup, the email placeholder is "Enter email", and the password placeholder is "Enter password".

## Step 2

Prepare a fresh address on the documented test domain in the form new-<current timestamp>@knot-test.dev and store it as short_password_email.

## Step 3 @verifies ac-14

On the Knot signup form, attempt to register with the fresh address stored earlier and the five-character password "abcde", then assert an error message is displayed for the short password.
