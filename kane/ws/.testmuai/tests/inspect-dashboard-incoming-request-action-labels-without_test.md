---
assurance:
  id: t-97
  base: sha256:0394009fcf52ab27c96d711774a1b50f59e604cd66b955fffa8b2e7c8abd55e7
---
# Inspect dashboard incoming-request action labels without responding

> On Casey's /home dashboard inspect pending cards for Sam L., Jamie P. or Morgan L. read-only; each has Decline and Approve labels, never Accept.

## Step 1

At {{start_url}}, sign in to Knot as the returning rider casey@knot-test.dev using {{knot_test_password}} and reach the rider's dashboard at /home.

## Step 2 @verifies ac-184

On Casey's /home dashboard, inspect the pending incoming request cards for Sam L., Jamie P. and Morgan L. without responding, then assert those pending incoming requests appear on the dashboard.

## Step 3 @verifies ac-185, ac-186, ac-187

On Casey's /home dashboard, inspect the action labels on each pending incoming request card for Sam L., Jamie P. and Morgan L. without pressing them, then assert each card offers Decline and Approve and none offers Accept.
