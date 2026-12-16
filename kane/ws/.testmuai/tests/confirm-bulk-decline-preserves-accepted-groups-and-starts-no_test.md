---
assurance:
  id: t-83
  base: sha256:24d6c53c8363f8f28495833ffe62fb24a15ae1ca7d714e1651a7b1bc15a5d94c
---
# Confirm bulk decline preserves accepted groups and starts no chats

> With at least two pending requests and a previously accepted group, confirm bulk decline and observe no pending requests or new chats while retaining the accepted group.

## Step 1

Open the Knot local test environment at {{start_url}} and sign in as {{bulk_decline_email}} with {{bulk_decline_password}}; reach the Matches page at /matches for this isolated rider with at least two pending requests and a previously accepted Messages group.

## Step 2 @verifies ac-168

On the Matches page, inspect the Incoming Requests header for this isolated rider, then assert the header shows Decline all while at least two requests are pending.

## Step 3

On /matches, store the names of all pending requesters as pending_requesters before bulk decline.

## Step 4

On /messages, store the existing accepted group names as previously_accepted_groups before bulk decline.

## Step 5 @verifies ac-169

Return to /matches and open Decline all from the Incoming Requests header, then assert the confirmation reads 'Decline all N requests?' with N equal to the pending count shown just before opening it.

## Step 6 @verifies ac-170

Confirm the bulk decline in the Incoming Requests confirmation on /matches, then assert Incoming Requests shows zero pending requests.

## Step 7 @verifies ac-171, ac-172

Open /messages after confirming the decline and compare its groups with the names stored earlier, then assert no group exists for any name in pending_requesters and every group in previously_accepted_groups remains.
