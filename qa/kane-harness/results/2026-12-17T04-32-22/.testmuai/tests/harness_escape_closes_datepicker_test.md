---
mode: testing
max_steps: 25
timeout: 600
target: chrome
headless: true
---

# Session: harness_escape_closes_datepicker

## Step 1
Open the date picker by clicking 'Select date'. Then press the Escape key and verify the calendar closes without a date being selected (the button still says 'Select date').
