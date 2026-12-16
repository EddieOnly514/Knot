---
assurance:
  id: t-16
  base: sha256:138ac64b18049e060833dceaa9b0f1dad894f789926a5a92292b9bba1d8ccad1
---
# Registered email signup shows an error

> Submitting the seeded existing rider email with an acceptable password shows an error and does not create a second account.

## Step 1 @verifies ac-1, ac-2, ac-3

Open {{start_url}} in a browser, navigate by path to /signup and inspect the signup form, then assert the URL path is /signup, the email placeholder is "Enter email", and the password placeholder is "Enter password".

## Step 2 @verifies ac-10

On the Knot signup form, attempt to register with the already-registered address {{knot_returning_email}} and password {{knot_test_password}}, then assert a signup error is displayed for the existing address.
