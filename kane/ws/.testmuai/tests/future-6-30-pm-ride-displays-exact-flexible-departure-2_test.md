---
assurance:
  id: t-61
  base: sha256:aa5bb8c5f66ba2ede949f86d93658029e955b76e45b35a90bc70a4db4165e3ec
---
# Future 6:30 PM ride displays exact flexible departure

> Post a complete future request with a 6:30 PM departure and 30 min selected in the Flexibility dropdown, then check that the matching requested ride on /home displays exactly 6:30 PM ±30 min.

## Step 1

At {{start_url}}, sign in to Knot as the onboarded rider casey@knot-test.dev with {{knot_test_password}} and reach the dashboard.

## Step 2 @verifies ac-119

On Knot's /post posting form, form a unique pickup as the literal text "Kane Pickup <current timestamp>" and store that exact text as unique_pickup; type that exact generated text into Pickup location, enter {{destination_location}} as Destination, choose a future Date, set Departure time to 6:30 PM, choose 30 min from the Flexibility dropdown and submit Post ride request, then assert the landing URL contains /matches?ride=.

## Step 3 @verifies ac-121, ac-123

From the ride's matches page open the Knot dashboard /home; under Requested ride(s) locate a card ONLY by Pickup location equal to the exact unique_pickup text stored earlier, failing if there is no such card and never substituting a date, destination, or partial pickup match; inspect that card, then assert the exact-pickup card is listed with its submitted destination, chosen future date, 6:30 PM departure and 30 min flexibility, and its departure-time-with-flexibility text is exactly "6:30 PM ±30 min".
