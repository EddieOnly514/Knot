---
assurance:
  id: t-87
  base: sha256:dbf3d48af2f3b208cfcf84472d7acdef3fa22cd8010fd05a076df31543078a02
---
# Confirm bulk decline preserves accepted groups and starts no chats

> With at least two pending requests and a previously accepted group, confirm bulk decline and observe Incoming Requests remaining visible with “0 pending” and “No pending requests”, no new chats, and the accepted group retained.

## Step 1

Open the Knot local test environment at {{start_url}} and sign in as {{bulk_decline_email}} with {{bulk_decline_password}}; reach the Matches page at /matches for this isolated rider with at least two pending requests and a previously accepted Messages group.

## Step 2 @verifies ac-168

On the Matches page, inspect the Incoming Requests header for this isolated rider, then assert the header shows Decline all while at least two requests are pending.

## Step 3

On /matches, read and store the names of all pending requesters as pending_requesters before bulk decline; this is a read-only collection step: do not press Decline all, Decline, Approve, or any confirmation control.

## Step 4

On /messages, read and store the existing accepted group names as previously_accepted_groups before bulk decline; do not press any action or confirmation control.

## Step 5 @verifies ac-169

Return to /matches and press the Incoming Requests header’s Decline all exactly once to open its confirmation, then assert the confirmation reads 'Decline all N requests?' with N equal to the pending count shown just before opening it.

## Step 6 @verifies ac-170, ac-174, ac-175, ac-176

In the already-open Decline all confirmation on /matches, confirm the bulk decline without pressing the header’s Decline all again, then assert the Incoming Requests section remains visible, shows zero pending requests, reads '0 pending', and displays 'No pending requests'.

## Step 7 @verifies ac-171, ac-172

Open /messages after confirming the decline and compare its groups with the names stored earlier, then assert no group exists for any name in pending_requesters and every group in previously_accepted_groups remains.
