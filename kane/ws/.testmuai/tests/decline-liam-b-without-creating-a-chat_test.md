---
assurance:
  id: t-71
  base: sha256:edac67844fdbb05da485338b900b9dfd88f131c15fb9f5462980a0ff54581255
---
# Decline Liam B. without creating a chat

> Decline only Liam B.; the pending count decreases, no chat starts, and the request remains absent after reopening Matches.

## Step 1

Open the local Knot web app at {{start_url}} and sign in as returning rider casey@knot-test.dev using {{knot_test_password}}.

## Step 2

On the Knot web app, open Messages to inspect any existing group with Liam B.

## Step 3

capture baseline: number of Messages groups with Liam B. before declining

## Step 4 @verifies ac-132

From the Knot sidebar, open Matches, then assert the browser location contains /matches.

## Step 5 @verifies ac-133

On /matches, locate Liam B. within Incoming Requests, then assert the Incoming Requests section is shown.

## Step 6

capture baseline: pending count in Incoming Requests immediately before declining Liam B.

## Step 7 @verifies ac-142, ac-143

On /matches in Incoming Requests, decline Liam B.'s request, then assert Liam B. is absent from Incoming Requests and its pending count has decreased by one from the captured baseline.

## Step 8 @verifies ac-144

In Messages after declining Liam B., inspect the groups with Liam B., then assert their count has not changed from the captured baseline.

## Step 9 @verifies ac-145

From the Knot sidebar reopen /matches and inspect Incoming Requests, then assert Liam B. has not returned to the pending list.
