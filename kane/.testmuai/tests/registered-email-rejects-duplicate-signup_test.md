---
assurance:
  id: t-9
  base: sha256:a74c1adc18bf28f18b84cc6f0273149abac80254eaeb54f5c1b6605cac230921
---
# Registered email rejects duplicate signup

> Submitting an email that belongs to a registered rider with a valid password shows an error and does not create a second account.

## Step 1 @verifies ac-22, ac-23

Open the Knot web app at {{global.start_url}} and reach the signup page; then assert the email field placeholder equals "Enter email" and the password field placeholder equals "Enter password".

## Step 2 @verifies ac-31

On the Knot signup page, attempt signup using registered rider email {{global.knot_returning_email}} and password {{secrets.user.knot_test_password}}; then assert an error about the registered email is visible.
