---
assurance:
  id: t-88
  base: sha256:9ed3b0a09bb458cdcb98fe913b161133e644ac123123f8bd13e4b2b919a1a35e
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

From /matches, actually navigate to /messages and open the isolated rider’s previously accepted Ride Group; identify the group by its accepted members rather than its generic 'Ride Group' title, and require at least one accepted member in addition to the rider.

## Step 5

capture baseline: rider count and displayed member names in the open previously accepted Ride Group on /messages; store the count, member-name set and group identity as accepted_group_baseline before returning to /matches.

## Step 6 @verifies ac-169

Return to /matches and press the Incoming Requests header’s Decline all exactly once to open its confirmation, then assert the confirmation reads 'Decline all N requests?' with N equal to the pending count shown just before opening it.

## Step 7 @verifies ac-170, ac-174, ac-175, ac-176

In the already-open Decline all confirmation on /matches, confirm the bulk decline without pressing the header’s Decline all again, then assert the Incoming Requests section remains visible, shows zero pending requests, reads '0 pending', and displays 'No pending requests'.

## Step 8 @verifies ac-171

Navigate to /messages after confirming the decline and inspect the groups’ member lists, not their generic titles, then assert no Messages group includes any requester stored in pending_requesters.

## Step 9 @verifies ac-172

On /messages, reopen the same previously accepted Ride Group identified in accepted_group_baseline and inspect its rider count, displayed member names and system messages, then assert the group still exists with exactly the baseline rider count and exactly the baseline member-name set, with no 'left the group' system message.
