---
assurance:
  id: t-6
  base: sha256:de8e4b2ae64e4a780f96c0a374a6498ebcf26db1c29132cb9cbf1d12f55f43ae
---
# Correct credentials take a returning rider home

> An already-onboarded returning rider uses correct credentials at /login to reach /home.

## Step 1 @verifies ac-15, ac-16, ac-17

In a fresh signed-out browser session, open https://knotride.com/login for Knot, then assert “Welcome back”, an email field, and a password field are shown.

## Step 2 @verifies ac-21

On Knot's /login page, sign in as casey@knot-test.dev using {{knot_test_password}}, then assert the browser arrives at /home.
