---
assurance:
  id: t-63
  base: sha256:e37e916772ccf6f3ba9ebfa48d4a95e16d8066d0f4d4e26f12c70a7ab9abfd7f
---
# Bio overflow is ignored at the 160-character cap

> A half-onboarded rider enters 161 characters of Bio, observes only 160 retained and the counter reading 160/160.

## Step 1

Open {{start_url}} in the Knot browser app and go to /signup; register with a unique new-<timestamp>@knot-test.dev email and {{knot_test_password}} so the new rider reaches /onboarding.

## Step 2 @verifies ac-124, ac-125

On the Knot /onboarding page, type 161 copies of the character a into the Bio field, then assert the field contains no more than 160 characters and its counter reads 160/160.
