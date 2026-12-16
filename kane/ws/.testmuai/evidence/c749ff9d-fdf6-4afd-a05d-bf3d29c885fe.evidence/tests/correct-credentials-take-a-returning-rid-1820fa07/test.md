---
assurance:
  id: t-20
  base: sha256:d1f1b45e5eb0672c5766064dbee79adcc4008828f163c278c4afd159d00326af
---
# Correct credentials take a returning rider home

> An already-onboarded returning rider uses correct credentials at /login to reach /home.

## Step 1 @verifies ac-15, ac-16, ac-17

In a fresh signed-out browser session, open {{start_url}} for Knot and navigate by path to /login, then assert “Welcome back”, an email field, and a password field are shown.

## Step 2 @verifies ac-21

On Knot's /login page, sign in as casey@knot-test.dev using {{knot_test_password}}, then assert the browser arrives at /home.
