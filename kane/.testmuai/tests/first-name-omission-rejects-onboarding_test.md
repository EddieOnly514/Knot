---
assurance:
  id: t-2
  base: sha256:1fe9913081ebb4d6b0266b0954d710b087baff1a579990cbced5e2093143d0d0
---
# First-name omission rejects onboarding

> Submitting optional entries but no first name displays the required error, stays on onboarding and saves nothing.

## Step 1

Open https://knotride.com/signup; generate a fresh rider email by joining 'new-', the current timestamp and '@knot-test.dev', and store it as 'new_rider_email'.

## Step 2

On the Knot signup page, register the fresh rider using {{new_rider_email}} and {{secrets.user.knot_test_password}} so the new rider reaches onboarding.

## Step 3 @verifies ac-14

On /onboarding, locate the required First name field, then assert it is marked with *.

## Step 4 @verifies ac-3

On /onboarding leave First name empty, enter 'Lane' in Last name and 'North School' in School / company, and submit Complete Setup, then assert the page shows 'Please enter your first name'.

## Step 5 @verifies ac-4

After the rejected Complete Setup submission, revisit the onboarding page in the browser, then assert the browser location remains /onboarding.
