---
assurance:
  id: t-68
  base: sha256:6aad859e422627577f8b3da7f5823de7abbe80aac869b7a4361a206c7beacd03
---
# Special notes cap and counter

> With empty and near-limit notes, observe N/300 and ensure typing a 301st character leaves no more than 300 accepted.

## Step 1

Open {{start_url}} in a browser, sign in to Knot as the completed rider casey@knot-test.dev with {{knot_test_password}}, and reach the Post Ride form at /post.

## Step 2 @verifies ac-100

In the Special notes section of /post, enter a string of 299 letter-a characters, then assert its character counter reads 299/300.

## Step 3 @verifies ac-99, ac-100

In that Special notes field, add a 300th letter-a character and attempt a 301st, then assert the field contains at most 300 characters and the counter reads 300/300.
