---
mode: testing
max_steps: 25
timeout: 600
target: chrome
headless: true
---

# Session: harness_post_ride_past_date_url

## Step 1
This form opens prefilled with a date in January 2020. Without changing the date, pick any departure time and submit. Verify the site refuses the ride because the date is in the past and does not continue to sign up.
