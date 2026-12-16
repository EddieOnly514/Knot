---
assurance:
  id: t-75
  base: sha256:174ccc8ccb27cd2674076dc652a7fa83832c9002a2a9677ffd7f4a24f01056c5
---
# Decline Liam B. without creating his Messages group

> Decline only Liam B.; the pending count decreases, /messages has no group for Liam B. whether it is otherwise empty or shows other groups, and the request remains absent after reopening Matches.

## Step 1

Open the local Knot web app at {{start_url}} and sign in as returning rider casey@knot-test.dev using {{knot_test_password}}.

## Step 2 @verifies ac-132

From the Knot sidebar open Matches, then assert the browser location contains /matches.

## Step 3 @verifies ac-133

On /matches locate Liam B. within Incoming Requests, then assert the Incoming Requests section is shown.

## Step 4

capture baseline: pending count in Incoming Requests immediately before declining Liam B.

## Step 5 @verifies ac-142, ac-143

On /matches in Incoming Requests, decline Liam B.'s request, then assert Liam B. is absent from Incoming Requests and the pending count has decreased by one from the captured baseline.

## Step 6 @verifies ac-151

Open Knot's /messages after declining Liam B. and inspect all displayed groups, including when other requesters' groups remain, then assert no group with Liam B. is present.

## Step 7 @verifies ac-145

From the Knot sidebar reopen /matches and inspect Incoming Requests, then assert Liam B. has not returned to the pending list.
