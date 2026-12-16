---
assurance:
  id: t-56
  base: sha256:14a9845c12f1860d79766b898539403a75330923767e8f4f4bef212abbf1b820
---
# Future 6:30 PM ride displays exact flexible departure

> Post a complete future request with a 6:30 PM departure and 30 min selected in the Flexibility dropdown, then check that the matching requested ride on /home displays exactly 6:30 PM ±30 min.

## Step 1

At {{start_url}}, sign in to Knot as the onboarded rider casey@knot-test.dev with {{knot_test_password}} and reach the dashboard.

## Step 2 @verifies ac-119

On the Knot /post posting form, enter {{pickup_location}} as Pickup location and {{destination_location}} as Destination, choose a future Date, set Departure time to 6:30 PM, choose 30 min from the Flexibility dropdown and submit Post ride request, then assert the landing URL contains /matches?ride=.

## Step 3 @verifies ac-121, ac-123

From the ride's matches page open the Knot dashboard /home and locate under Requested ride(s) the newly submitted {{pickup_location}} to {{destination_location}} ride for the chosen future date, then assert that ride is listed and its departure-time-with-flexibility text is exactly "6:30 PM ±30 min".
