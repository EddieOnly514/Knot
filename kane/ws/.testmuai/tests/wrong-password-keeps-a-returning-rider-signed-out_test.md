---
assurance:
  id: t-34
  base: sha256:abdb15d571dd297827780a4251e664f10ef44f6a5fb0054a8be99c1f1f0939c9
---
# Wrong password keeps a returning rider signed out

> For an onboarded returning rider, a wrong password leaves /login showing an inline red role=alert error next to the form or password field until that field is edited and does not establish a session.

## Step 1 @verifies ac-15, ac-16, ac-17

In a fresh signed-out browser session, open {{start_url}} for Knot and navigate by path to /login, then assert “Welcome back”, an email field, and a password field are shown.

## Step 2 @verifies ac-19, ac-20, ac-67, ac-68, ac-69, ac-70

On Knot's /login page, attempt to sign in as casey@knot-test.dev with {{wrong_password}}, then assert the browser URL remains at /login and the sign-in error is inline, red, carries role="alert", and appears next to its form or relevant field.

## Step 3 @verifies ac-71

On Knot's /login page after the rejected sign-in, move focus to the email field without editing the field responsible for the error, then assert the same sign-in error remains visible.

## Step 4 @verifies ac-72

On Knot's /login page, edit the field responsible for the wrong-password error, then assert that sign-in error is no longer visible.

## Step 5 @verifies ac-18

After that failed sign-in, navigate by path to /home in the same browser session, then assert the signed-out gate redirects to /login rather than granting an authenticated session.
