---
assurance:
  id: t-10
  base: sha256:5c736c523e3654c7558014a5469189a3468894bd7bd8369c2279749eda29ce35
---
# Wrong password blocks returning rider authentication

> A returning rider's wrong password shows an error at /login, does not create a session, and does not grant access to an app page.

## Step 1 @verifies ac-33, ac-34, ac-35

In a signed-out browser context, open Knot at {{global.start_url}}/login, then assert the login page shows "Welcome back", an email field, and a password field.

## Step 2 @verifies ac-39, ac-40

On Knot's /login page, attempt sign-in for casey@knot-test.dev with {{secrets.user.wrong_login_password}}, then assert a sign-in error is shown and the browser remains at /login.

## Step 3 @verifies ac-36

After the refused sign-in, inspect the browser's authentication state and attempt to open {{global.start_url}}/home, then assert no authenticated session was created and the protected page redirects to /login.
