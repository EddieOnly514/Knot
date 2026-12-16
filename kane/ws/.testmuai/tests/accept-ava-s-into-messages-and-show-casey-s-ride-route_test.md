---
assurance:
  id: t-80
  base: sha256:3456be79aedb20eeda3a8c1d85608cb6cf1028d2c7b73595b5d26062bbad5782
---
# Accept Ava S. into Messages and show Casey's ride route

> Accept only Ava S.; navigate to Messages, see the new requester group with join text and the route of Casey's own ride for which Ava requested a share, not Ava's request route, then revisit Matches to check absence.

## Step 1

Open the local Knot web app at {{start_url}} and sign in as returning rider casey@knot-test.dev using {{knot_test_password}}.

## Step 2

On Casey's Knot /home dashboard under Requested ride(s), locate Casey's own seeded ride from UCLA Ackerman Union to LAX Terminal B and store that ride's pickup → destination as casey_ride_route; do not take casey_ride_route from Ava S.'s incoming request card.

## Step 3 @verifies ac-156

From the Knot sidebar open Matches, then assert the browser location contains /matches.

## Step 4 @verifies ac-157

On /matches locate Ava S.'s incoming request, then assert the Incoming Requests section is shown.

## Step 5

On Ava S.'s request in Incoming Requests, store Ava's pickup → destination as ava_request_route, keeping this separate from casey_ride_route.

## Step 6 @verifies ac-146

In Incoming Requests, approve Ava S.'s request with its Approve button, then assert the browser location contains /messages.

## Step 7 @verifies ac-147, ac-148, ac-152, ac-153

On /messages inspect the resulting group for Ava S.; compare its ride route with casey_ride_route captured from Casey's Requested ride(s) on /home and, if ava_request_route differs, compare it with Ava's route too, then assert the Ava S. group appears, displays "Ava S. joined the group.", shows Casey's UCLA Ackerman Union → LAX Terminal B route matching casey_ride_route, and does not show the different ava_request_route as the group's ride route.

## Step 8 @verifies ac-150

From the Knot sidebar reopen /matches and inspect Incoming Requests, then assert Ava S. has not returned to the pending list.
