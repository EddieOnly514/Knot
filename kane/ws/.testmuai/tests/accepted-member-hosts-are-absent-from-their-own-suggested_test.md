---
assurance:
  id: t-89
  base: sha256:5cc6ad2e6039a6f8a34ff836be63d6b2917f2636ce077402b9bc485bbbeee91b
---
# Accepted-member hosts are absent from their own suggested matches

> Sign in as either seeded host with accepted group members and inspect Suggested Matches without taking action; the host's own named suggestion and existing ride group must not be offered.

## Step 1

Open {{start_url}} in a fresh browser session, sign in to Knot as {{bulk_decline_email}} with {{bulk_decline_password}}, and reach the Matches page at /matches.

## Step 2 @verifies ac-177, ac-178, ac-179

On Knot's /matches page, inspect the Suggested Matches cards for the signed-in host David K. without pressing Match Request, Approve, or Decline, then assert no card offers David K.'s own ride or the ride group he already belongs to and no suggestion card carries the name "David K.".

## Step 3

In a separate fresh browser session starting at {{start_url}}, sign in to Knot as {{two_pending_email}} with {{two_pending_password}} and reach the Matches page at /matches.

## Step 4 @verifies ac-177, ac-178, ac-179

On Knot's /matches page, inspect the Suggested Matches cards for the signed-in host Maya R. without pressing Match Request, Approve, or Decline, then assert no card offers Maya R.'s own ride or the ride group she already belongs to and no suggestion card carries the name "Maya R.".
