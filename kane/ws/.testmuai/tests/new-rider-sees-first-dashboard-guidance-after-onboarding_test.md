---
assurance:
  id: t-14
  base: sha256:ee4d4dade32740e93fcfbdae93bcd0211d83cd077e8c03fdd9612a9af5accd39
---
# New rider sees first dashboard guidance after onboarding

> A newly onboarded rider who has never posted a ride sees the stat tiles, Suggested Matches guidance and posting affordance, and sidebar navigation at /home.

## Step 1

Open https://knotride.com/signup in the browser to begin a new Knot rider account.

## Step 2

Prepare a fresh address on the documented test domain in the form new-<current timestamp>@knot-test.dev and store it as fresh_dashboard_email.

## Step 3

On Knot's signup page, register with the fresh address stored earlier and {{knot_test_password}} to reach the onboarding page.

## Step 4 @verifies ac-54, ac-55, ac-56

On Knot's onboarding page, enter Alex as the required First name and complete setup to reach the new rider's /home dashboard, then assert the dashboard displays stat tiles labeled "Total Saved", "Rides Shared", and "CO2 Reduced".

## Step 5 @verifies ac-57, ac-58

On the new rider's /home dashboard, inspect the Suggested Matches area, then assert it says "Post a ride to find matches" and offers an actionable way to post a ride.

## Step 6 @verifies ac-59

On the new rider's /home dashboard, inspect the sidebar navigation, then assert it displays Dashboard, Post Ride, Matches, Messages, and Settings.
