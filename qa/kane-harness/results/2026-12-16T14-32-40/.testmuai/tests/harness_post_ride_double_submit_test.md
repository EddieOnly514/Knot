---
mode: testing
max_steps: 25
timeout: 600
target: chrome
headless: true
---

# Session: harness_post_ride_double_submit

## Step 1
Fill From 'UCLA' and To 'LAX', pick any future date and any departure time, then click the submit button twice very quickly. Verify the user ends on a single sign-up page and only one message is shown (no duplicate submissions or duplicate messages).
