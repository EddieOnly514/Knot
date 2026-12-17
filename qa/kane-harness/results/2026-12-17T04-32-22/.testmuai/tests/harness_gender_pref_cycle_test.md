---
mode: testing
max_steps: 25
timeout: 600
target: chrome
headless: true
---

# Session: harness_gender_pref_cycle

## Step 1
In the Ride preferences section, find the gender preference button (it starts as 'Any gender'). Click it, note its new label, then click it again. Verify the first click changes it to a same-gender preference and the second click returns it to 'Any gender'.
