---
assurance:
  id: t-26
  base: sha256:9716eb0cf2aac26fbead3a9ccd81e69ca7eebc3a3699d7e531f270608808105e
---
# Wrong password keeps a returning rider signed out

> For an onboarded returning rider, a wrong password leaves /login showing an error and does not establish a session.

## Step 1 @verifies ac-15, ac-16, ac-17

In a fresh signed-out browser session, open {{start_url}} for Knot and navigate by path to /login, then assert “Welcome back”, an email field, and a password field are shown.

## Step 2 @verifies ac-20, ac-19

On Knot's /login page, attempt to sign in as casey@knot-test.dev with {{wrong_password}}; immediately after submitting, assert the sign-in error is visible, whether presented as a transient toast or an inline message, then assert the browser URL remains at /login.

## Step 3 @verifies ac-18

After that failed sign-in, navigate by path to /home in the same browser session, then assert the signed-out gate redirects to /login rather than granting an authenticated session.
