---
assurance:
  id: t-53
  base: sha256:88a993fdc3da4cea26dbdbf75a42f4f29471f27879995e0a0cb33bc7b7ff45f1
---
# Past calendar days cannot be selected

> On the Date picker, past calendar days cannot be selected, independently of a submission made with an already elapsed departure window.

## Step 1

At {{start_url}}, sign in to Knot as completed rider casey@knot-test.dev with {{knot_test_password}} and open Post Ride in the sidebar.

## Step 2 @verifies ac-93

On /post open the When section's Select date picker and inspect yesterday and today relative to the app's current day, then assert no past day is selectable.
