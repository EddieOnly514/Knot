---
assurance:
  id: t-30
  base: sha256:e00fa71521bcaf846372f48c3f1b2397710f9f893baa77c58ffd8e797fa93cd9
---
# Invalid email signup shows a persistent inline alert

> A nonempty invalid email with an otherwise acceptable password enables Sign up before validation, then submitting shows the exact invalid-address message in a red inline role=alert near the related field, persisting until that field is edited; no account is created.

## Step 1 @verifies ac-1, ac-2, ac-3

Open {{start_url}} in a browser, navigate by path to Knot's /signup and inspect the signup form, then assert the URL path is /signup, the email placeholder is "Enter email", and the password placeholder is "Enter password".

## Step 2 @verifies ac-60

On Knot's /signup form, fill the email field with {{app_invalid_email}}, an address accepted by the browser's email input but rejected by Knot's application validation, and fill the password field with {{knot_test_password}}, then assert Sign up is enabled despite the invalid email.

## Step 3 @verifies ac-12, ac-61, ac-62, ac-63, ac-64

On Knot's /signup form, submit the nonempty invalid email and password already entered, leave that email field unedited while observing the result, then assert "Please enter a valid email address." appears in a red inline role="alert" beside the related email field or form, not in a toast, and remains visible until the email field is edited.
