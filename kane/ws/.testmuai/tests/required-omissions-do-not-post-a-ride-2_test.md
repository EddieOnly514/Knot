---
assurance:
  id: t-57
  base: sha256:44ddc66d1a72308114defbfc3e8c80dc14f79895447171c52057f6351af1aaf2
---
# Required omissions do not post a ride

> For each missing pickup, destination, date or departure hour, submit an otherwise complete future request; stay on /post, receive the specified inline alert and create no request.

## Step 1

At {{start_url}}, sign in to Knot as the completed rider casey@knot-test.dev with {{knot_test_password}} and reach the dashboard.

## Step 2

capture baseline: open /home, count the rides under Requested ride(s), and store that number as baseline_count_pickup before submitting the missing-pickup form.

## Step 3 @verifies ac-108, ac-109, ac-111, ac-113

From the Knot sidebar open Post Ride at /post; enter {{destination_location}} as Destination, choose a future Date and 9:00 AM as Departure time, leave Pickup location empty and submit Post ride request, then assert the URL remains /post, a red inline role=alert beside the form or Pickup location reads "Please fill in all required fields", and no validation-error toast appears.

## Step 4 @verifies ac-112

Without changing Pickup location, inspect other posting form sections, then assert the same inline missing-field error is still visible.

## Step 5 @verifies ac-110

From the refused form open /home and count the rides under Requested ride(s), then assert that count equals baseline_count_pickup stored before the refused submission (a change of zero rides).

## Step 6

capture baseline: open /home, count the rides under Requested ride(s), and store that number as baseline_count_destination before submitting the missing-destination form.

## Step 7 @verifies ac-108, ac-109, ac-111, ac-113

From the Knot sidebar open Post Ride at /post; enter {{pickup_location}} as Pickup location, choose a future Date and 9:00 AM as Departure time, leave Destination empty and submit Post ride request, then assert the URL remains /post, a red inline role=alert beside the form or Destination reads "Please fill in all required fields", and no validation-error toast appears.

## Step 8 @verifies ac-112

Without changing Destination, inspect other posting form sections, then assert the same inline missing-field error remains visible.

## Step 9 @verifies ac-110

From the refused form open /home and count the rides under Requested ride(s), then assert that count equals baseline_count_destination stored before the refused submission (a change of zero rides).

## Step 10

capture baseline: open /home, count the rides under Requested ride(s), and store that number as baseline_count_date before submitting the missing-date form.

## Step 11 @verifies ac-108, ac-109, ac-111, ac-113

From the Knot sidebar open Post Ride at /post; enter {{pickup_location}} and {{destination_location}}, set Departure time to 9:00 AM, leave Date empty and submit Post ride request, then assert the URL remains /post, a red inline role=alert beside Date or the form reads "Please fill in all required fields", and no validation-error toast appears.

## Step 12 @verifies ac-112

Without changing Date, inspect other posting form sections, then assert the same inline missing-field error remains visible.

## Step 13 @verifies ac-110

From the refused form open /home and count the rides under Requested ride(s), then assert that count equals baseline_count_date stored before the refused submission (a change of zero rides).

## Step 14

capture baseline: open /home, count the rides under Requested ride(s), and store that number as baseline_count_hour before submitting the missing-hour form.

## Step 15 @verifies ac-108, ac-109, ac-111, ac-113

From the Knot sidebar open Post Ride at /post; enter {{pickup_location}} and {{destination_location}}, choose a future Date, leave Departure time hour unselected and submit Post ride request, then assert the URL remains /post, a red inline role=alert beside Departure time or the form reads "Please fill in all required fields", and no validation-error toast appears.

## Step 16 @verifies ac-112

Without changing Departure time hour, inspect other posting form sections, then assert the same inline missing-field error remains visible.

## Step 17 @verifies ac-110

From the refused form open /home and count the rides under Requested ride(s), then assert that count equals baseline_count_hour stored before the refused submission (a change of zero rides).
