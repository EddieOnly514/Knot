---
assurance:
  id: t-12
  base: sha256:9c16df85dde98621c4f4ee4f637010db971cff2de1d73d7a9798a7abded76949
---
# Bio overflow is ignored at the 240-character cap

> A half-onboarded rider enters 241 characters of Bio, observes only 240 retained and the counter reading 240/240.

## Step 1

Open {{start_url}} in the Knot browser app and go to /signup; register with a unique new-<timestamp>@knot-test.dev email and {{knot_test_password}} so the new rider reaches /onboarding.

## Step 2 @verifies ac-26, ac-27

On the Knot /onboarding page, type 241 copies of the character a into the Bio field, then assert the field contains no more than 240 characters and its counter reads 240/240.
