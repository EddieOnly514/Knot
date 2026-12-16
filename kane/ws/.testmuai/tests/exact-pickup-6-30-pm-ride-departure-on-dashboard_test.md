---
assurance:
  id: t-67
  base: sha256:5c123889a21434bf9e618087870a6a40c1ec596cc68e9eafb7238c0ed04b407b
---
# Exact-pickup 6:30 PM ride departure on dashboard

> Post a complete future request with a 6:30 PM departure and 30 min selected in the Flexibility dropdown, then check that the matching requested ride on /home displays exactly 6:30 PM ±30 min.

## Step 1

At {{start_url}}, sign in to the Knot web app as the onboarded rider casey@knot-test.dev using {{knot_test_password}}, and reach the dashboard.

## Step 2

On Knot's /post page, generate a current timestamp, construct the pickup text as "Kane Pickup " followed by that timestamp, store the complete exact text as unique_pickup, and fill Pickup location with precisely that stored text; enter {{destination_location}} as Destination, select tomorrow's date, set Departure time to 6:30 PM, and choose 30 min in Flexibility.

## Step 3 @verifies ac-119

On the completed /post form, submit Post ride request, then assert the landing URL contains /matches?ride=.

## Step 4 @verifies ac-121, ac-123

From the matches page, open /home and, under Requested ride(s), find a card whose Pickup location equals the exact unique_pickup text stored earlier; fail if no exact match exists, do not substitute or inspect a different card's departure, and store the departure-time-with-flexibility text from only that card as posted_departure; then assert that same card contains the submitted pickup, destination, tomorrow's date, 6:30 PM departure with 30 min flexibility, and that posted_departure equals exactly "6:30 PM ±30 min".
