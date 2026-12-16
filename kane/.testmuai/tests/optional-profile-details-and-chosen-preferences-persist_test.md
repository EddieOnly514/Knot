---
assurance:
  id: t-4
  base: sha256:81ca2b438d783f079a8187a50a90cf51aabba607c56fe11efa7c887bafb9c69b
---
# Optional profile details and chosen preferences persist

> Complete setup with optional text and deliberately changed conversation, music and gender choices, then inspect /profile.

## Step 1

Open https://knotride.com/signup; generate a fresh rider email by joining 'new-', the current timestamp and '@knot-test.dev', and store it as 'new_rider_email'.

## Step 2

On the Knot signup page, register the fresh rider using {{new_rider_email}} and {{secrets.user.knot_test_password}} so the new rider reaches onboarding.

## Step 3 @verifies ac-11, ac-12, ac-13

On /onboarding inspect the initially selected conversation, music and gender preferences, then assert they are Chill, Any music and No preference respectively.

## Step 4 @verifies ac-10

On /onboarding fill First name 'Ari', Last name 'Lane', School / company 'North School', Phone '5550100' and Bio 'Rides to campus', and select Chatty, Yes please and Female, then assert the Bio counter shows 15/240.

## Step 5 @verifies ac-6, ac-7

On /onboarding submit Complete Setup with these details, then assert 'Welcome to Knot! 🎉' appears and the browser location is /home.

## Step 6 @verifies ac-5, ac-8

From /home open /profile for the newly completed rider, then assert first name 'Ari', last name 'Lane', school 'North School', bio 'Rides to campus', conversation 'Chatty', music 'Yes please' and gender preference 'Female' appear as saved values.
