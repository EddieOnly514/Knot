---
assurance:
  id: t-69
  base: sha256:ed0e18298b77e227a56b085f8423e9a219b441a7fa9bf375954de9ad22fd0ec0
---
# Past-date choices in the posting calendar

> On the Date picker, past calendar days cannot be selected, independently of a submission made with an already elapsed departure window.

## Step 1

Open {{start_url}} in a browser, sign in to Knot as the completed rider casey@knot-test.dev with {{knot_test_password}}, and reach the Post Ride form at /post.

## Step 2 @verifies ac-93

On /post, open the When section's Select date picker and attempt to select yesterday relative to the app's current calendar day, then assert no past day in the picker is selectable.
