---
assurance:
  id: t-90
  base: sha256:1106bdf44f436bc142bc2bc9b4118734f16814ce3a199df0c5f01f52ea207bc7
---
# Casey's own ride is absent from suggested matches

> Sign in as Casey and inspect Suggested Matches read-only; Casey's own ride is not offered.

## Step 1

Open {{start_url}} in a fresh browser session, sign in to Knot as casey@knot-test.dev with {{knot_test_password}}, and reach the Matches page at /matches.

## Step 2 @verifies ac-177

On Knot's /matches page, inspect Suggested Matches without pressing Match Request, Approve, or Decline, then assert no suggestion offers Casey's own ride.
