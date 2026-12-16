---
assurance:
  id: t-54
  base: sha256:529e3c30afc33904de4e11c874fca3a67fd689ee3fe594f3a3a257220ea0b5c4
---
# Seat dropdown ends at four people

> Check the Seats needed dropdown offers one through four and allows four but not five people.

## Step 1

At {{start_url}}, sign in to Knot as completed rider casey@knot-test.dev with {{knot_test_password}} and open Post Ride in the sidebar.

## Step 2 @verifies ac-91

On /post inspect the Travel details Seats needed control before changing it, then assert its selected value is 1 person.

## Step 3 @verifies ac-97

In Travel details open Seats needed, select 4 people and inspect its allowed choices, then assert the available choices are exactly 1 person, 2 people, 3 people and 4 people with 4 people selected and no 5 people choice.
