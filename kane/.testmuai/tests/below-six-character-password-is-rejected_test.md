---
assurance:
  id: t-8
  base: sha256:d01de1527f6440247a26d89d9409bfffe0b3f1f82a46672352b4902bc6465af6
---
# Below-six-character password is rejected

> With a fresh valid email, a password shorter than six characters shows an error and does not create an account.

## Step 1 @verifies ac-22, ac-23

Open the Knot web app at {{global.start_url}} and reach the signup page; then assert the email field placeholder equals "Enter email" and the password field placeholder equals "Enter password".

## Step 2 @verifies ac-29

On the Knot signup page, submit a fresh unused address {{global.short_password_signup_email}} on knot-test.dev with the five-character password {{secrets.user.short_signup_password}}; then assert a password rejection error is visible.
