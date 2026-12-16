---
assurance:
  id: t-50
  base: sha256:55781e342f1bf77a844946a450d34e4ba6cf98afa9488fcb232d0ddbf3b40563
---
# Expired departure does not post a ride

> With otherwise complete input, choose a date/time whose departure window has already passed and observe the specified refusal and no posting.

## Step 1

At {{start_url}}, sign in to Knot as completed rider casey@knot-test.dev with {{knot_test_password}} and open /home.

## Step 2

capture baseline: Requested ride(s) count on /home

## Step 3 @verifies ac-114, ac-116, ac-117

From the Knot sidebar open Post Ride at /post; enter {{pickup_location}} and {{destination_location}}, choose today and an available departure hour with a 00/15/30/45 minute and AM/PM whose full departure window has already passed according to the app clock, then submit Post ride request, then assert a red inline role=alert beside the form or Departure time reads "Departure time must be in the future" and no validation-error toast appears.

## Step 4 @verifies ac-118

Without changing the departure field, inspect another section of the posting form, then assert the same inline future-time error remains visible.

## Step 5 @verifies ac-115

After the refused submission, open /home and inspect Requested ride(s), then assert the count changed by zero from the captured baseline.
