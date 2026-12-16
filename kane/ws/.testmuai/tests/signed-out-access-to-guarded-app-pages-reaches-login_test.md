---
assurance:
  id: t-7
  base: sha256:c439cf68d84b6f3d5f908ac9305d7da9faf119703af45d08d641c4b4f76eee12
---
# Signed-out access to guarded app pages reaches login

> For each of the seven named app pages, signed-out access reaches /login.

## Step 1 @verifies ac-22

In a signed-out browser session, open {{start_url}}/home on Knot, then assert the browser URL path is /login.

## Step 2 @verifies ac-22

As the same signed-out visitor, open {{start_url}}/post, then assert the browser URL path is /login.

## Step 3 @verifies ac-22

As the same signed-out visitor, open {{start_url}}/matches, then assert the browser URL path is /login.

## Step 4 @verifies ac-22

As the same signed-out visitor, open {{start_url}}/messages, then assert the browser URL path is /login.

## Step 5 @verifies ac-22

As the same signed-out visitor, open {{start_url}}/settings, then assert the browser URL path is /login.

## Step 6 @verifies ac-22

As the same signed-out visitor, open {{start_url}}/profile, then assert the browser URL path is /login.

## Step 7 @verifies ac-22

As the same signed-out visitor, open {{start_url}}/history, then assert the browser URL path is /login.
