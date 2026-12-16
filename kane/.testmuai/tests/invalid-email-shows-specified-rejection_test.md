---
assurance:
  id: t-7
  base: sha256:c79f0a6ff3c8c514fd258e7b1d9e3c65da8ddc36fd0077a6a077cb9f160bd41e
---
# Invalid email shows specified rejection

> Submitting an invalid email does not create an account and shows the exact invalid-address error.

## Step 1 @verifies ac-22, ac-23

Open the Knot web app at {{global.start_url}} and reach the signup page; then assert the email field placeholder equals "Enter email" and the password field placeholder equals "Enter password".

## Step 2 @verifies ac-27

On the Knot signup page, submit invalid email {{global.invalid_signup_email}} with password {{secrets.user.knot_test_password}}; then assert the error reads "Please enter a valid email address.".
