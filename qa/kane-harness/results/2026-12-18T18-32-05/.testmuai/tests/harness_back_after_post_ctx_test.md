---
mode: testing
max_steps: 25
timeout: 600
target: chrome
headless: true
local_context: >-
  # Verification rule

  - Perform every action the objective lists (typing, clicking, browser Back) in
  order.

  - The final "verify" step is observe-only: after the last action, do not type
  into, clear or change any field. Read the values as they are and report them.
---

# Session: harness_back_after_post_ctx

## Step 1
Type UCLA in Leaving from and LAX in Going to, click Post a ride, then press the browser Back button and verify both fields on the home page still show UCLA and LAX.
