---
assurance:
  id: t-74
  base: sha256:07e0913dae0019dbb4c376e5989224d445fc53e6742b9aeaab6bfa9eccdd6ea5
---
# Accept Ava S. into Messages and show Casey's ride route

> Accept only Ava S.; navigate to Messages, see the new requester group with join text and the route of Casey's own ride for which Ava requested a share, not Ava's request route, then revisit Matches to check absence.

## Step 1

Open the local Knot web app at {{start_url}} and sign in as returning rider casey@knot-test.dev using {{knot_test_password}}.

## Step 2

On Casey's Knot /home dashboard under Requested ride(s), identify Casey's own ride for which Ava S. requested a share and store its pickup → destination as casey_ride_route.

## Step 3 @verifies ac-132

From the Knot sidebar open Matches, then assert the browser location contains /matches.

## Step 4 @verifies ac-133

On /matches locate Ava S.'s incoming request, then assert the Incoming Requests section is shown.

## Step 5

On Ava S.'s request in Incoming Requests, store Ava's pickup → destination as ava_request_route.

## Step 6 @verifies ac-146

In Incoming Requests, accept Ava S.'s request, then assert the browser location contains /messages.

## Step 7 @verifies ac-147, ac-148, ac-152, ac-153

On /messages inspect the resulting group for Ava S.; compare its ride route with casey_ride_route stored from Casey's own ride and, if ava_request_route differs, with that route too, then assert the group with Ava S. appears, displays "Ava S. joined the group.", displays casey_ride_route, and does not display the different ava_request_route as the group's ride route.

## Step 8 @verifies ac-150

From the Knot sidebar reopen /matches and inspect Incoming Requests, then assert Ava S. has not returned to the pending list.
