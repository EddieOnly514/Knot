---
assurance:
  id: t-3
  base: sha256:2b174a4205bb7dc24d92d4751e56fc01e88b7b52d4da2299e3fd8b25763a214b
---
# First-name setup uses defaults and unlocks dashboard

> First-name-only setup saves a profile with default preferences and opens the dashboard with welcome message.

## Step 1

Open https://knotride.com/signup; generate a fresh rider email by joining 'new-', the current timestamp and '@knot-test.dev', and store it as 'new_rider_email'.

## Step 2

On the Knot signup page, register the fresh rider using {{new_rider_email}} and {{secrets.user.knot_test_password}} so the new rider reaches onboarding.

## Step 3 @verifies ac-15, ac-16, ac-17, ac-18, ac-19, ac-20, ac-21

On /onboarding review the profile setup heading, introductory line, optional fields, preference choices and settings note, then assert the page shows heading 'Knot', 'Set up your profile to start matching with ride partners', fields Last name, School / company, Phone and Bio, choices Chatty, Chill, Quiet, Yes please, No thanks, Any music, No preference, Male and Female, and 'You can always update these later in your profile settings.'.

## Step 4 @verifies ac-11, ac-12, ac-13

On /onboarding inspect the initial conversation, music and gender selections without changing them, then assert they are Chill, Any music and No preference respectively.

## Step 5 @verifies ac-6, ac-7

On /onboarding enter 'Ari' as First name and submit Complete Setup, then assert 'Welcome to Knot! 🎉' is shown and the browser location is /home.

## Step 6 @verifies ac-5

From the unlocked dashboard navigate to /profile, then assert the saved rider profile displays first name 'Ari'.
