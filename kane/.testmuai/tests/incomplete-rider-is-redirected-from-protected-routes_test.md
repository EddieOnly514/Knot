---
assurance:
  id: t-1
  base: sha256:0059b8a8685a7b914530cd5a49a15c0b25a6aea217df3483a6b3183739977a28
---
# Incomplete rider is redirected from protected routes

> A signed-in rider with no saved first name is redirected to onboarding from each of the seven specified app routes.

## Step 1

Open https://knotride.com/signup; generate a fresh rider email by joining 'new-', the current timestamp and '@knot-test.dev', and store it as 'new_rider_email'.

## Step 2

On the Knot signup page, register the fresh rider using {{new_rider_email}} and {{secrets.user.knot_test_password}} so the signed-in, first-name-free rider reaches onboarding.

## Step 3 @verifies ac-1

While signed in without completing onboarding, open https://knotride.com/home, then assert the browser location is /onboarding.

## Step 4 @verifies ac-1

While still signed in without a saved first name, open https://knotride.com/post, then assert the browser location is /onboarding.

## Step 5 @verifies ac-1

While still signed in without a saved first name, open https://knotride.com/matches, then assert the browser location is /onboarding.

## Step 6 @verifies ac-1

While still signed in without a saved first name, open https://knotride.com/messages, then assert the browser location is /onboarding.

## Step 7 @verifies ac-1

While still signed in without a saved first name, open https://knotride.com/settings, then assert the browser location is /onboarding.

## Step 8 @verifies ac-1

While still signed in without a saved first name, open https://knotride.com/profile, then assert the browser location is /onboarding.

## Step 9 @verifies ac-1

While still signed in without a saved first name, open https://knotride.com/history, then assert the browser location is /onboarding.
