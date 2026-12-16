---
assurance:
  id: t-17
  base: sha256:eb2d17ab460d68d2eb6e5e43a092732ee41acb52310dd21064ca67aa718cae98
---
# Invalid email signup shows the prescribed error

> Submitting a malformed email with an otherwise acceptable password shows the exact invalid-address error and creates no account.

## Step 1 @verifies ac-1, ac-2, ac-3

Open {{start_url}} in a browser, navigate by path to /signup and inspect the signup form, then assert the URL path is /signup, the email placeholder is "Enter email", and the password placeholder is "Enter password".

## Step 2 @verifies ac-12

On the Knot signup form, attempt to register with the malformed address "not-an-email" and password {{knot_test_password}}, then assert "Please enter a valid email address." is displayed.
