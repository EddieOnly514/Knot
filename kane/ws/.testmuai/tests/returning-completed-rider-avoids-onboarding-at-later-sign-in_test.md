---
assurance:
  id: t-9
  base: sha256:2234ebd77c7f8c7d3711a7404562928109861f054066589153c1a20382814659
---
# Returning completed rider avoids onboarding at later sign-in

> After onboarding completion, a returning rider signs in again without being sent to /onboarding.

## Step 1

Open {{start_url}}/login on Knot in a signed-out browser session for a subsequent sign-in.

## Step 2 @verifies ac-24

On Knot’s login page, sign in as the completed-onboarding returning rider casey@knot-test.dev with {{knot_test_password}}, then assert the resulting browser URL path is not /onboarding.
