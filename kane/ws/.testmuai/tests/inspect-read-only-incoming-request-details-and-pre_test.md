---
assurance:
  id: t-82
  base: sha256:0cbf8f0d637f2f2a470ee021a12c8f9395b970259330f9f9eb5c900676349d90
---
# Inspect read-only incoming request details and pre-acceptance privacy

> Inspect the pending count, requester details, exact abbreviated names and absence of full surnames anywhere on /matches without responding.

## Step 1

Open the local Knot web app at {{start_url}} and sign in as returning rider casey@knot-test.dev using {{knot_test_password}}.

## Step 2 @verifies ac-156

From the Knot sidebar open Matches, then assert the browser location contains /matches.

## Step 3 @verifies ac-157

On /matches inspect Incoming Requests, then assert the Incoming Requests section is shown.

## Step 4 @verifies ac-158

In Incoming Requests, count the currently pending request rows independently and compare with the displayed pending count, then assert the pending count equals the number of pending request rows.

## Step 5 @verifies ac-159, ac-160, ac-161, ac-162, ac-163, ac-164, ac-167

In Incoming Requests, inspect every pending request row without responding, including Sam L., Jamie P. and Morgan L., then assert each row shows the requester's first name and last initial, the school, pickup → destination, departure time, Party of N, a Decline button, and an Approve button.

## Step 6 @verifies ac-155

On /matches, inspect the complete displayed name text of every pending requester in Incoming Requests before any response, then assert each name is exactly their first name, one space, a single uppercase last initial and a period, with no trailing surname or other characters.

## Step 7 @verifies ac-154

On /matches before accepting any request, inspect all visible text and rendered DOM text across the page against the independently supplied pending requester surnames in {{pending_requester_full_last_names}}, then assert none of those pending requesters' full last names appears anywhere on /matches.
