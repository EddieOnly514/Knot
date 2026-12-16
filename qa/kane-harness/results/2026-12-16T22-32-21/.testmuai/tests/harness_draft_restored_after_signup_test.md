---
mode: testing
max_steps: 25
timeout: 600
target: chrome
headless: true
---

# Session: harness_draft_restored_after_signup

## Step 1
Fill From with 'UCLA' and To with 'LAX', pick any future date and any departure time, then submit. You will be sent to the sign-up page; its URL has a 'next' parameter. Open the page that 'next' points to (the post-ride page with resume=true) and verify the From and To fields are filled with UCLA and LAX again.
