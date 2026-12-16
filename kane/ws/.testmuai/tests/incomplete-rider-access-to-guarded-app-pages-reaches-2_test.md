---
assurance:
  id: t-46
  base: sha256:bfe6d4b5b97efc85eb382e9a2525dd47377acfca15fd913aab450b1fbe032be1
---
# Incomplete rider access to guarded app pages reaches onboarding

> For each of the seven named app pages, signed-in access without a saved first name reaches /onboarding.

## Step 1

Open {{start_url}}/signup on the local Knot test environment in a fresh browser session.

## Step 2

Prepare an unused rider email on knot-test.dev in the form new-<current timestamp>@knot-test.dev and store it as fresh_gate_email.

## Step 3

On Knot's /signup first step, provide the fresh rider email stored earlier and continue to the password step.

## Step 4

On Knot's /signup password step, sign up the fresh rider with the six-character password "abcdef" and reach /onboarding; do not interact with or submit the onboarding form.

## Step 5 @verifies ac-23

Without touching the onboarding form, open {{start_url}}/home directly while still signed in as the freshly registered rider, then assert the browser URL path is /onboarding.

## Step 6 @verifies ac-23

Without touching the onboarding form, open {{start_url}}/post directly while still signed in as the freshly registered rider, then assert the browser URL path is /onboarding.

## Step 7 @verifies ac-23

Without touching the onboarding form, open {{start_url}}/matches directly while still signed in as the freshly registered rider, then assert the browser URL path is /onboarding.

## Step 8 @verifies ac-23

Without touching the onboarding form, open {{start_url}}/messages directly while still signed in as the freshly registered rider, then assert the browser URL path is /onboarding.

## Step 9 @verifies ac-23

Without touching the onboarding form, open {{start_url}}/settings directly while still signed in as the freshly registered rider, then assert the browser URL path is /onboarding.

## Step 10 @verifies ac-23

Without touching the onboarding form, open {{start_url}}/profile directly while still signed in as the freshly registered rider, then assert the browser URL path is /onboarding.

## Step 11 @verifies ac-23

Without touching the onboarding form, open {{start_url}}/history directly while still signed in as the freshly registered rider, then assert the browser URL path is /onboarding.
