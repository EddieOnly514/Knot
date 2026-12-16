---
assurance:
  id: t-5
  base: sha256:687a19d3e576a01c8cca0de0c6db09812aa524ea574d0fbb2a7ffa6154ce5aff
---
# Wrong password keeps a returning rider signed out

> For an onboarded returning rider, a wrong password leaves /login showing an error and does not establish a session.

## Step 1 @verifies ac-15, ac-16, ac-17

In a fresh signed-out browser session, open https://knotride.com/login for Knot, then assert “Welcome back”, an email field, and a password field are shown.

## Step 2 @verifies ac-19, ac-20

On Knot's /login page, attempt to sign in as casey@knot-test.dev with {{wrong_password}}, then assert the URL remains at /login and a sign-in error is shown.

## Step 3 @verifies ac-18

After that failed sign-in, open https://knotride.com/home in the same browser session, then assert the signed-out gate redirects to /login rather than granting an authenticated session.
