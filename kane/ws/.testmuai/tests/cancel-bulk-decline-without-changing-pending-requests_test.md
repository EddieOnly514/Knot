---
assurance:
  id: t-84
  base: sha256:ce51bf4a007d01b37a482dddf9000b849756057d123ddcadf02ecbd47e1d26b7
---
# Cancel bulk decline without changing pending requests

> On the shared returning-rider account with five seeded requests, open bulk-decline confirmation and cancel, leaving all pending requests unchanged.

## Step 1

Open the Knot local test environment at {{start_url}}, sign in as casey@knot-test.dev with {{knot_test_password}}, and reach Incoming Requests on /matches.

## Step 2

capture baseline: set of pending requester identities in Incoming Requests on /matches

## Step 3 @verifies ac-168

Inspect the Incoming Requests header with the seeded pending requests, then assert Decline all appears while at least two requests are pending.

## Step 4 @verifies ac-169

Open Decline all from the Incoming Requests header, then assert the confirmation reads 'Decline all N requests?' with N equal to the pending count shown immediately before opening it.

## Step 5 @verifies ac-173

Cancel the Decline all confirmation and revisit Incoming Requests on /matches, then assert the pending requester identities are exactly the set captured in the baseline.
