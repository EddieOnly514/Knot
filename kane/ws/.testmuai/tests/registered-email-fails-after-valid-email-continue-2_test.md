---
assurance:
  id: t-47
  base: sha256:a73abbebc694ddadf4db7efb8f39504c54596b00b86f4af6bf41eab10c21dbba
---
# Registered email fails after valid-email Continue

> A valid registered email advances through Continue to the password step; Sign up with an acceptable password shows a persistent inline red role=alert beside the related form or field without creating a second account.

## Step 1 @verifies ac-1, ac-2, ac-81, ac-82

Open {{start_url}} in a browser and navigate by path to Knot's /signup first step, then assert the URL path is /signup, the only input is the email field with placeholder "Enter email", and Continue is shown.

## Step 2 @verifies ac-80

In Knot's /signup step 1, enter the seeded existing rider email {{knot_returning_email}} in the email field, then assert Continue is enabled.

## Step 3 @verifies ac-84, ac-85, ac-86, ac-3

On Knot's /signup step 1, continue with {{knot_returning_email}} to step 2, then assert the chosen email matches {{knot_returning_email}}, Change and Sign up are displayed, and the password field placeholder reads "Enter password".

## Step 4 @verifies ac-10, ac-61, ac-62, ac-63, ac-64

On Knot's signup step 2 with chosen email {{knot_returning_email}}, enter {{knot_test_password}} and select Sign up; leave the related field unedited while observing the response, then assert the browser URL path remains /signup and an error for the already-registered email appears beside its related form or field in a red inline role="alert", not a toast, and remains visible while the field is unedited.
