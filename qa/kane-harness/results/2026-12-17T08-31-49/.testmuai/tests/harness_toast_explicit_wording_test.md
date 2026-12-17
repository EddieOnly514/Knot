---
mode: testing
max_steps: 25
timeout: 600
target: chrome
headless: true
---

# Session: harness_toast_explicit_wording

## Step 1
Without filling any field, click the 'Post a ride' button in the hero form. The error appears as a short pop-up message that disappears after a few seconds, so check for it immediately after clicking: verify a message asking the user to enter where they are leaving from and going to appears, and that the page URL is still the homepage.
