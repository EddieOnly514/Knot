---
assurance:
  id: t-8
  base: sha256:2a8fcb3271ac164a26ba2fb44dbadfe88320442c1a358b0b62257ca99173514d
---
# Incomplete rider access to guarded app pages reaches onboarding

> For each of the seven named app pages, signed-in access without a saved first name reaches /onboarding.

## Step 1

Open {{start_url}}/signup on Knot and create a fresh rider account using {{half_onboarded_email}} and {{knot_test_password}}, leaving the required onboarding first name unset.

## Step 2

On Knot’s onboarding page, remain signed in without completing setup.

## Step 3 @verifies ac-23

While signed in without a saved first name, open {{start_url}}/home, then assert the browser URL path is /onboarding.

## Step 4 @verifies ac-23

While signed in without a saved first name, open {{start_url}}/post, then assert the browser URL path is /onboarding.

## Step 5 @verifies ac-23

While signed in without a saved first name, open {{start_url}}/matches, then assert the browser URL path is /onboarding.

## Step 6 @verifies ac-23

While signed in without a saved first name, open {{start_url}}/messages, then assert the browser URL path is /onboarding.

## Step 7 @verifies ac-23

While signed in without a saved first name, open {{start_url}}/settings, then assert the browser URL path is /onboarding.

## Step 8 @verifies ac-23

While signed in without a saved first name, open {{start_url}}/profile, then assert the browser URL path is /onboarding.

## Step 9 @verifies ac-23

While signed in without a saved first name, open {{start_url}}/history, then assert the browser URL path is /onboarding.
