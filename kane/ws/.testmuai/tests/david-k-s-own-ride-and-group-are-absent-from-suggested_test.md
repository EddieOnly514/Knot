---
assurance:
  id: t-94
  base: sha256:7ae95ba2386cd25fd5b289b4ec361c0760b3ffa0992c08096fa60a3161878ed3
---
# David K.'s own ride and group are absent from suggested matches

> Sign in only as David K. and inspect Suggested Matches read-only; his own ride, existing ride group, and own named suggestion must not be offered.

## Step 1

Open {{start_url}} in a fresh browser session, sign in to Knot as {{bulk_decline_email}} with {{bulk_decline_password}}, and reach the Matches page at /matches.

## Step 2 @verifies ac-177, ac-178, ac-179

On Knot's /matches page, inspect the Suggested Matches cards for the signed-in host David K. without pressing Match Request, Approve, or Decline, then assert no card offers David K.'s own ride or the ride group he already belongs to and no suggestion card carries the name "David K.".
