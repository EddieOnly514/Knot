---
assurance:
  id: t-11
  base: sha256:1c13914b500642220f737b701d8069455f287e40872dedd85f8e09cccd9db019
---
# Signed-out visitors are redirected from every protected route

> For each stated protected app page, opening it signed out sends the visitor to /login.

## Step 1 @verifies ac-37, ac-33, ac-34, ac-35

In a signed-out browser context, open Knot's {{global.start_url}}/home, then assert the browser lands at /login showing "Welcome back", an email field, and a password field.

## Step 2 @verifies ac-37

Still signed out, open {{global.start_url}}/post, then assert the browser lands at /login.

## Step 3 @verifies ac-37

Still signed out, open {{global.start_url}}/matches, then assert the browser lands at /login.

## Step 4 @verifies ac-37

Still signed out, open {{global.start_url}}/messages, then assert the browser lands at /login.

## Step 5 @verifies ac-37

Still signed out, open {{global.start_url}}/settings, then assert the browser lands at /login.

## Step 6 @verifies ac-37

Still signed out, open {{global.start_url}}/profile, then assert the browser lands at /login.

## Step 7 @verifies ac-37

Still signed out, open {{global.start_url}}/history, then assert the browser lands at /login.
