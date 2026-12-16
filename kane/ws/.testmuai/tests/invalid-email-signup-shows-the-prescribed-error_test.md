---
assurance:
  id: t-3
  base: sha256:e74ed2ba0a707b9b74ab59e1b5c92194ec9d360c458db93f80857613feaf9b09
---
# Invalid email signup shows the prescribed error

> Submitting a malformed email with an otherwise acceptable password shows the exact invalid-address error and creates no account.

## Step 1 @verifies ac-1, ac-2, ac-3

Open https://knotride.com/signup in a browser and inspect the signup form, then assert the URL path is /signup, the email placeholder is "Enter email", and the password placeholder is "Enter password".

## Step 2 @verifies ac-12

On the Knot signup form, attempt to register with the malformed address "not-an-email" and password {{knot_test_password}}, then assert "Please enter a valid email address." is displayed.
