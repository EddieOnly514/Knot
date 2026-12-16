---
assurance:
  id: t-72
  base: sha256:7ba066769b6b81e7ca88d472c29706fab1222f03f54255c3b9a0d69d31feade0
---
# Accept Ava S. into Messages and remove the pending request

> Accept only Ava S.; navigate to Messages, see the new requester group with join text and ride route, then revisit Matches to check absence.

## Step 1

Open the local Knot web app at {{start_url}} and sign in as returning rider casey@knot-test.dev using {{knot_test_password}}.

## Step 2 @verifies ac-132

From the sidebar open Matches, then assert the browser location contains /matches.

## Step 3 @verifies ac-133

On /matches locate Ava S.'s incoming request, then assert the Incoming Requests section is shown.

## Step 4

On Ava S.'s request in Incoming Requests, store its pickup → destination as the accepted ride route.

## Step 5 @verifies ac-146

In Incoming Requests, accept Ava S.'s request, then assert the browser location contains /messages.

## Step 6 @verifies ac-147, ac-148, ac-149

On /messages inspect the resulting group for Ava S., then assert a group with Ava S. is shown, the text "Ava S. joined the group." is shown, and the group route matches the accepted ride route stored earlier.

## Step 7 @verifies ac-150

From the Knot sidebar reopen /matches and inspect Incoming Requests, then assert Ava S. has not returned to the pending list.
