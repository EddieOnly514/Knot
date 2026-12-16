---
assurance:
  id: t-60
  base: sha256:f0a332bfbbd35d515a9bd335cc622d418c0845238109bcddb68d5888b21e1798
---
# Expired departure does not post a ride

> With otherwise complete input, choose a date/time whose departure window has already passed and observe the specified refusal and no posting.

## Step 1

At {{start_url}}, as a signed-out visitor open Knot's /signup first step and prepare a fresh unused email of the form new-<current timestamp>@knot-test.dev; store the generated email as fresh_rider_email.

## Step 2

On Knot's /signup step 1 enter the fresh rider email stored earlier and continue to step 2; enter the six-character password "abcdef" and complete Sign up to reach /onboarding.

## Step 3

On Knot's /onboarding page enter only {{rider_first_name}} in the required First name field, leave the other profile fields empty and complete setup to reach this new rider's /home dashboard.

## Step 4

capture baseline: on the new rider's /home count rides under Requested ride(s) and store the count as baseline_count_expired before submitting the expired-window form.

## Step 5 @verifies ac-114, ac-116, ac-117

From this rider's Knot sidebar open Post Ride at /post; enter {{pickup_location}} and {{destination_location}}, choose today and an available departure hour with a 00/15/30/45 minute and AM/PM whose full departure window has already passed according to the app clock, then submit Post ride request, then assert a red inline role=alert beside the form or Departure time reads "Departure time must be in the future" and no validation-error toast appears.

## Step 6 @verifies ac-118

Without changing the departure field, inspect another section of the posting form, then assert the same inline future-time error remains visible.

## Step 7 @verifies ac-115

After the refused submission, open this rider's /home and count the rides under Requested ride(s), then assert the count equals baseline_count_expired stored before submission (a change of zero rides).
