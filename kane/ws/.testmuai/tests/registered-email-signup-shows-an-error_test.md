---
assurance:
  id: t-2
  base: sha256:c6981fb144339a371b9ecf187cda620b5a4a96224ee3325e08a26b1aa17376ab
---
# Registered email signup shows an error

> Submitting the seeded existing rider email with an acceptable password shows an error and does not create a second account.

## Step 1 @verifies ac-1, ac-2, ac-3

Open https://knotride.com/signup in a browser and inspect the signup form, then assert the URL path is /signup, the email placeholder is "Enter email", and the password placeholder is "Enter password".

## Step 2 @verifies ac-10

On the Knot signup form, attempt to register with the already-registered address {{knot_returning_email}} and password {{knot_test_password}}, then assert a signup error is displayed for the existing address.
