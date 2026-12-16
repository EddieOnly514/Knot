---
assurance:
  id: t-13
  base: sha256:a90d2ec74ae80769dd3dd4a9a795ff9ed2c6c70300e83006c0b71b4db6a4bf82
---
# Fresh rider sees first dashboard guidance and navigation

> After completing onboarding without posting a ride, the rider views /home and finds the three promised stat tiles, the Suggested Matches next step, and the five sidebar destinations.

## Step 1

Open the Knot web app at knotride.com/signup and reach the signup page.

## Step 2

Generate a fresh rider email by joining 'new-', the current timestamp and '@knot-test.dev', and store it as 'new_rider_email'.

## Step 3

On the Knot signup page, register a new rider using {{new_rider_email}} and {{secrets.user.knot_test_password}} so the rider reaches onboarding.

## Step 4

On the Knot /onboarding profile setup page, enter {{global.onboarding_first_name}} as First name and complete setup to reach /home without posting a ride.

## Step 5 @verifies ac-44, ac-45, ac-46

On the Knot /home dashboard for the newly onboarded rider, inspect the stat tiles, then assert the dashboard shows stat tiles "Total Saved", "Rides Shared" and "CO2 Reduced".

## Step 6 @verifies ac-42, ac-43

On the same /home dashboard, inspect the Suggested Matches area without posting a ride, then assert it says "Post a ride to find matches" and offers a way to post a ride.

## Step 7 @verifies ac-47, ac-48, ac-49, ac-50, ac-51

On the same /home dashboard, inspect the sidebar navigation, then assert it shows Dashboard, Post Ride, Matches, Messages and Settings.
