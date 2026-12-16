---
assurance:
  id: t-59
  base: sha256:2575e04fc11f860ba711616d484d475a4155bb237b2c541ac60aec22b633a1fb
---
# Required omissions do not post a ride

> For each missing pickup, destination, date or departure hour, submit an otherwise complete future request; stay on /post, receive the specified inline alert and create no request.

## Step 1

At {{start_url}}, as a signed-out visitor open Knot's /signup first step and prepare a fresh unused email of the form new-<current timestamp>@knot-test.dev; store the generated email as fresh_rider_email.

## Step 2

On Knot's /signup step 1 enter the fresh rider email stored earlier and continue to step 2; enter the six-character password "abcdef" and complete Sign up to reach /onboarding.

## Step 3

On Knot's /onboarding page enter only {{rider_first_name}} in the required First name field, leave the other profile fields empty and complete setup to reach this new rider's /home dashboard.

## Step 4

capture baseline: on the new rider's /home count rides under Requested ride(s) and store the count as baseline_count_pickup before the missing-pickup submission.

## Step 5 @verifies ac-108, ac-109, ac-111, ac-113

From the new rider's Knot sidebar open Post Ride at /post; enter {{destination_location}} as Destination, choose a future Date and 9:00 AM as Departure time, leave Pickup location empty and submit Post ride request, then assert the URL remains /post, a red inline role=alert beside the form or Pickup location reads "Please fill in all required fields", and no validation-error toast appears.

## Step 6 @verifies ac-112

Without changing Pickup location, inspect other posting form sections, then assert the same inline missing-field error is still visible.

## Step 7 @verifies ac-110

From the refused form open this rider's /home and count the rides under Requested ride(s), then assert the count equals baseline_count_pickup stored before the refused submission (a change of zero rides).

## Step 8

capture baseline: on this new rider's /home count rides under Requested ride(s) and store the count as baseline_count_destination before the missing-destination submission.

## Step 9 @verifies ac-108, ac-109, ac-111, ac-113

From this rider's Knot sidebar open Post Ride at /post; enter {{pickup_location}} as Pickup location, choose a future Date and 9:00 AM as Departure time, leave Destination empty and submit Post ride request, then assert the URL remains /post, a red inline role=alert beside the form or Destination reads "Please fill in all required fields", and no validation-error toast appears.

## Step 10 @verifies ac-112

Without changing Destination, inspect other posting form sections, then assert the same inline missing-field error remains visible.

## Step 11 @verifies ac-110

From the refused form open this rider's /home and count the rides under Requested ride(s), then assert the count equals baseline_count_destination stored before the refused submission (a change of zero rides).

## Step 12

capture baseline: on this new rider's /home count rides under Requested ride(s) and store the count as baseline_count_date before the missing-date submission.

## Step 13 @verifies ac-108, ac-109, ac-111, ac-113

From this rider's Knot sidebar open Post Ride at /post; enter {{pickup_location}} and {{destination_location}}, set Departure time to 9:00 AM, leave Date empty and submit Post ride request, then assert the URL remains /post, a red inline role=alert beside Date or the form reads "Please fill in all required fields", and no validation-error toast appears.

## Step 14 @verifies ac-112

Without changing Date, inspect other posting form sections, then assert the same inline missing-field error remains visible.

## Step 15 @verifies ac-110

From the refused form open this rider's /home and count the rides under Requested ride(s), then assert the count equals baseline_count_date stored before the refused submission (a change of zero rides).

## Step 16

capture baseline: on this new rider's /home count rides under Requested ride(s) and store the count as baseline_count_hour before the missing-hour submission.

## Step 17 @verifies ac-108, ac-109, ac-111, ac-113

From this rider's Knot sidebar open Post Ride at /post; enter {{pickup_location}} and {{destination_location}}, choose a future Date, leave Departure time hour unselected and submit Post ride request, then assert the URL remains /post, a red inline role=alert beside Departure time or the form reads "Please fill in all required fields", and no validation-error toast appears.

## Step 18 @verifies ac-112

Without changing Departure time hour, inspect other posting form sections, then assert the same inline missing-field error remains visible.

## Step 19 @verifies ac-110

From the refused form open this rider's /home and count the rides under Requested ride(s), then assert the count equals baseline_count_hour stored before the refused submission (a change of zero rides).
