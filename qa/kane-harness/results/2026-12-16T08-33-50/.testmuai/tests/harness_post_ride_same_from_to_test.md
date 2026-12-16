---
mode: testing
max_steps: 25
timeout: 600
target: chrome
headless: true
---

# Session: harness_post_ride_same_from_to

## Step 1
Type 'LAX' in both the From and the To fields, pick any future date and any departure time, then submit. Verify the site tells the user that the starting point and destination must be different and does not continue to sign up.
