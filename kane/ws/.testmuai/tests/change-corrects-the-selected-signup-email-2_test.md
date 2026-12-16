---
assurance:
  id: t-48
  base: sha256:b9c4956fe67cc3fdcdb997ab8c64b18f3383e8fe0cb5bd74b830c2db47641dd1
---
# Change corrects the selected signup email

> After Continue with a valid email, Change returns to step 1 where the rider can correct the email and continue to step 2 with the corrected chosen email.

## Step 1 @verifies ac-1, ac-2, ac-81, ac-82, ac-83

Open {{start_url}} in a browser and navigate by path to Knot's /signup first step, then assert the URL path is /signup, the only input is the email field with placeholder "Enter email", Continue is shown, and Sign up is not shown.

## Step 2 @verifies ac-80

On Knot's /signup step 1, enter the valid seeded address casey@knot-test.dev, then assert Continue is enabled.

## Step 3 @verifies ac-84, ac-85, ac-86, ac-3

On Knot's /signup step 1, select Continue with casey@knot-test.dev, then assert step 2 shows casey@knot-test.dev as the chosen email alongside Change, Sign up and the password placeholder "Enter password".

## Step 4 @verifies ac-88

On Knot's /signup step 2, select Change beside the chosen email, then assert the rider returns to step 1 with the email field and Continue.

## Step 5 @verifies ac-89

On Knot's /signup step 1 after Change, replace the email with a different valid rider address of the form new-<current timestamp>@knot-test.dev and store the corrected email as corrected_signup_email at the moment it is entered; select Continue, then assert step 2 displays the email stored as corrected_signup_email as the chosen email.
