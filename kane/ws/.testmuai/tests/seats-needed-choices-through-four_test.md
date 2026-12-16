---
assurance:
  id: t-70
  base: sha256:5a652dccafcda9b6bfb23032058efeed01d3e7a31dfa5541687dc009ebadca36
---
# Seats needed choices through four

> Check the Seats needed dropdown offers one through four and allows four but not five people.

## Step 1

Open {{start_url}} in a browser, sign in to Knot as the completed rider casey@knot-test.dev with {{knot_test_password}}, and reach the Post Ride form at /post.

## Step 2 @verifies ac-91

On the newly opened /post form, inspect Travel details' Seats needed field before changing it, then assert its selection reads 1 person.

## Step 3 @verifies ac-97

In Travel details, open Seats needed and choose 4 people, then assert that the available choices are exactly 1 person, 2 people, 3 people and 4 people, with 4 people selected and no 5 people choice.
