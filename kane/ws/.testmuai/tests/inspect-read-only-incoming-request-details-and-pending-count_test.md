---
assurance:
  id: t-73
  base: sha256:02125a69c89d2e29aea94d7c283f15c7d3aae9a65a886c8796a25e23d8e1845c
---
# Inspect read-only incoming request details and pending count

> Inspect the pending count and requester details and controls without changing any request.

## Step 1

Open the local Knot web app at {{start_url}} and sign in as returning rider casey@knot-test.dev using {{knot_test_password}}.

## Step 2 @verifies ac-132

From the Knot sidebar open Matches, then assert the browser location contains /matches.

## Step 3 @verifies ac-133

On /matches inspect Incoming Requests, then assert the Incoming Requests section is shown.

## Step 4 @verifies ac-134

In Incoming Requests, count the currently pending request rows independently and compare with the displayed pending count, then assert the pending count equals the number of pending request rows.

## Step 5 @verifies ac-135, ac-136, ac-137, ac-138, ac-139, ac-140, ac-141

In Incoming Requests, inspect every pending request row without responding, including Sam L., Jamie P. and Morgan L., then assert each row shows the requester's first name and last initial, the school, pickup → destination, departure time, Party of N, a Decline button, and an Accept button.
