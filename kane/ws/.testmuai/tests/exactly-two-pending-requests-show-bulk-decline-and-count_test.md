---
assurance:
  id: t-85
  base: sha256:4ea06ccb0e5d6fb0f15c4b831143acf5791c919c14d50c05ca4414c5c5c09427
---
# Exactly two pending requests show bulk decline and count

> On an isolated rider with exactly two pending requests, check the header and confirmation count without confirming the decline.

## Step 1

Open the Knot local test environment at {{start_url}} and sign in as {{two_pending_email}} with {{two_pending_password}}; reach the Incoming Requests section of /matches for this isolated rider seeded with exactly two pending requests.

## Step 2 @verifies ac-168

Inspect the Incoming Requests header for the rider with exactly two pending requests, then assert Decline all appears there.

## Step 3 @verifies ac-169

Open Decline all without confirming the decline, then assert the confirmation reads 'Decline all 2 requests?'.
