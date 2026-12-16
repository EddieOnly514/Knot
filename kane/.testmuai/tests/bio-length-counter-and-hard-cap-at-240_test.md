---
assurance:
  id: t-5
  base: sha256:48de753e5d63b2425ac3986854c939ba791d4d204a84261ce712af52510c1591
---
# Bio length counter and hard cap at 240

> On onboarding Bio counter reflects entered length and typing beyond 240 leaves the input capped.

## Step 1

Open https://knotride.com/signup; generate a fresh rider email by joining 'new-', the current timestamp and '@knot-test.dev', and store it as 'new_rider_email'.

## Step 2

On the Knot signup page, register the fresh rider using {{new_rider_email}} and {{secrets.user.knot_test_password}} so the new rider reaches onboarding.

## Step 3 @verifies ac-10

On /onboarding clear Bio, then assert its used-character counter is 0/240.

## Step 4 @verifies ac-10

On /onboarding enter one 'x' into Bio, then assert its used-character counter is 1/240.

## Step 5 @verifies ac-10

On /onboarding replace Bio with 239 consecutive 'x' characters, then assert its used-character counter is 239/240.

## Step 6 @verifies ac-10

On /onboarding add one 'x' to Bio, then assert its used-character counter is 240/240.

## Step 7 @verifies ac-9, ac-10

On /onboarding attempt to add one more 'x' to the 240-character Bio, then assert the field still contains exactly 240 characters and its counter remains 240/240.
