---
assurance:
  id: t-51
  base: sha256:4e7f449e439dd6b5ce12437f30c1812b693ca584fceac7d461f9a766e0707dcc
---
# Future ride reaches matches and requested rides

> Post a complete future ride with optional preferences and check ride-specific matches route and the Requested ride(s) dashboard record with Finding matches status.

## Step 1

At {{start_url}}, sign in to Knot as completed rider casey@knot-test.dev with {{knot_test_password}} and reach the dashboard.

## Step 2 @verifies ac-101, ac-90, ac-91, ac-92

From the Knot sidebar open Post Ride, then assert the page URL contains /post and the posting form initially selects 15 min flexibility, 1 person, and Small bag (backpack/purse).

## Step 3 @verifies ac-119, ac-120

On /post enter Pickup location {{pickup_location}} and Destination {{destination_location}}, select a future Date and 9:00 AM departure with 15 min flexibility, retain 1 person and Small bag (backpack/purse), and submit Post ride request, then assert the landing URL contains /matches?ride= and its route text reads "Showing rides from {{pickup_location}} to {{destination_location}}".

## Step 4 @verifies ac-121, ac-122

From the matches page open the Knot dashboard /home, then assert Requested ride(s) contains the newly submitted {{pickup_location}} to {{destination_location}} ride with its chosen date, 9:00 AM departure and 15 min flexibility, and that ride displays Finding matches.
