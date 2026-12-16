---
assurance:
  id: t-55
  base: sha256:1a02078896f1c5c345562cffdd2d10929a61ee157e6efef098c722ee88b978f0
---
# Incomplete rider access to guarded app pages reaches onboarding

> For each of the seven named app pages, signed-in access without a saved first name reaches /onboarding.

## Step 1

Open {{start_url}}/signup on the local Knot test environment in a fresh browser session.

## Step 2

On Knot's /signup first step at {{start_url}}/signup, enter a fresh rider address formed inline as new-<current timestamp>@knot-test.dev into the email field and continue to the password step.

## Step 3

On Knot's /signup password step, sign up the fresh rider with the six-character password "abcdef" and reach /onboarding; do not interact with or submit the onboarding form.

## Step 4 @verifies ac-23

Without touching the onboarding form, open {{start_url}}/home directly while still signed in as the freshly registered rider, then assert the browser URL path is /onboarding.

## Step 5 @verifies ac-23

Without touching the onboarding form, open {{start_url}}/post directly while still signed in as the freshly registered rider, then assert the browser URL path is /onboarding.

## Step 6 @verifies ac-23

Without touching the onboarding form, open {{start_url}}/matches directly while still signed in as the freshly registered rider, then assert the browser URL path is /onboarding.

## Step 7 @verifies ac-23

Without touching the onboarding form, open {{start_url}}/messages directly while still signed in as the freshly registered rider, then assert the browser URL path is /onboarding.

## Step 8 @verifies ac-23

Without touching the onboarding form, open {{start_url}}/settings directly while still signed in as the freshly registered rider, then assert the browser URL path is /onboarding.

## Step 9 @verifies ac-23

Without touching the onboarding form, open {{start_url}}/profile directly while still signed in as the freshly registered rider, then assert the browser URL path is /onboarding.

## Step 10 @verifies ac-23

Without touching the onboarding form, open {{start_url}}/history directly while still signed in as the freshly registered rider, then assert the browser URL path is /onboarding.
