---
assurance:
  id: t-92
  base: sha256:f9368fa7e56f1074f749c1a75fd6d50f87a4cb64b740b04a421095a8a29f535d
---
# Future ride reaches matches and requested rides

> Post a complete future ride with optional preferences and check ride-specific matches route and the Requested ride(s) dashboard record with Finding matches status.

## Step 1

At {{start_url}}, sign in to Knot as completed rider casey@knot-test.dev with {{knot_test_password}} and reach the dashboard.

## Step 2 @verifies ac-101, ac-90, ac-91, ac-92

From the Knot sidebar open Post Ride, then assert the page URL contains /post and the posting form initially selects 15 min flexibility, 1 person, and Small bag (backpack/purse).

## Step 3 @verifies ac-119, ac-120

On /post form a unique pickup as the literal text "Kane Pickup <current timestamp>" and store that exact text as unique_pickup; type that exact generated text into Pickup location and enter {{destination_location}} as Destination, select tomorrow's Date and 9:00 AM departure with 15 min flexibility, retain 1 person and Small bag (backpack/purse), and submit Post ride request, then assert the landing URL contains /matches?ride= and its route text reads "Showing rides from <the exact unique_pickup text stored earlier> to {{destination_location}}" with the stored pickup substituted literally.

## Step 4 @verifies ac-121, ac-122, ac-180, ac-182

From the matches page open the Knot dashboard /home; under Requested ride(s) locate a card ONLY by Pickup location equal to the exact unique_pickup text stored earlier, failing if there is no such card and never substituting a date, destination, or partial pickup match; inspect that card, then assert the exact-pickup card shows its submitted destination, tomorrow's date, exactly "09:00 ±15 min" in 24-hour time with two-digit hour and no AM/PM, and Finding matches status.
