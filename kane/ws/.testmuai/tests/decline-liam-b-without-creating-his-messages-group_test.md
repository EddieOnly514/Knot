---
assurance:
  id: t-81
  base: sha256:7f5db48fa9947ced006429c7421f08d1dbcda9b5f4958a6fe70670302c521801
---
# Decline Liam B. without creating his Messages group

> Decline only Liam B.; after declining, Liam B. is absent from Incoming Requests and the displayed pending count equals the number of currently visible incoming request rows, /messages has no group for Liam B. whether it is otherwise empty or shows other groups, and the request remains absent after reopening Matches.

## Step 1

Open the local Knot web app at {{start_url}} and sign in as returning rider casey@knot-test.dev using {{knot_test_password}}.

## Step 2 @verifies ac-156

From the Knot sidebar open Matches, then assert the browser location contains /matches.

## Step 3 @verifies ac-157

On /matches locate Liam B. within Incoming Requests, then assert the Incoming Requests section is shown.

## Step 4 @verifies ac-142, ac-158

On /matches in Incoming Requests, decline only Liam B.'s request and inspect the resulting rows and displayed pending count at that moment, then assert Liam B. is absent from Incoming Requests and the displayed pending count equals the number of incoming request rows currently visible.

## Step 5 @verifies ac-151

Open Knot's /messages after declining Liam B. and inspect all displayed groups, including when other requesters' groups remain, then assert no group with Liam B. is present.

## Step 6 @verifies ac-145

From the Knot sidebar reopen /matches and inspect Incoming Requests, then assert Liam B. has not returned to the pending list.
