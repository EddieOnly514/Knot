---
assurance:
  id: t-58
  base: sha256:5d9b043d67a5a8d5f9bf1726aad478b4eb8f4339718deab3cd4061e0acca5070
---
# Expired departure does not post a ride

> With otherwise complete input, choose a date/time whose departure window has already passed and observe the specified refusal and no posting.

## Step 1

At {{start_url}}, sign in to Knot as completed rider casey@knot-test.dev with {{knot_test_password}} and open /home.

## Step 2

capture baseline: open /home, count the rides under Requested ride(s), and store that number as baseline_count_expired before submitting the expired-window form.

## Step 3 @verifies ac-114, ac-116, ac-117

From the Knot sidebar open Post Ride at /post; enter {{pickup_location}} and {{destination_location}}, choose today and an available departure hour with a 00/15/30/45 minute and AM/PM whose full departure window has already passed according to the app clock, then submit Post ride request, then assert a red inline role=alert beside the form or Departure time reads "Departure time must be in the future" and no validation-error toast appears.

## Step 4 @verifies ac-118

Without changing the departure field, inspect another section of the posting form, then assert the same inline future-time error remains visible.

## Step 5 @verifies ac-115

After the refused submission, open /home and count the rides under Requested ride(s), then assert that count equals baseline_count_expired stored before submission (a change of zero rides).
