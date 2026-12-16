---
assurance:
  id: t-42
  base: sha256:dc899428a381eb53d73b5c09648bc124ffb3a93c20d27b8923b1fb7bc8a0f7b8
---
# Invalid email is refused at Continue

> Nonempty invalid email enables Continue; pressing it stays on step 1 with the exact inline red role=alert error, which remains until email is edited; the password and Sign up controls are not exposed.

## Step 1 @verifies ac-1, ac-2, ac-81, ac-82, ac-83

Open {{start_url}} in a browser and navigate by path to Knot's /signup first step, then assert the URL path is /signup, the only input is the email field with placeholder "Enter email", Continue is shown, and Sign up is not shown.

## Step 2 @verifies ac-80

On Knot's /signup step 1, enter {{app_invalid_email}}, an email that passes browser input validation but fails Knot application validation, then assert Continue is enabled despite the invalid address.

## Step 3 @verifies ac-87, ac-12, ac-61, ac-62, ac-63, ac-64

On Knot's /signup step 1, select Continue with {{app_invalid_email}} and leave the email field unedited while observing the response, then assert the email field and Continue remain on step 1, the inline red role="alert" beside the email field or form reads "Please enter a valid email address.", the error is not a toast, and it remains visible while the email field is unedited.
