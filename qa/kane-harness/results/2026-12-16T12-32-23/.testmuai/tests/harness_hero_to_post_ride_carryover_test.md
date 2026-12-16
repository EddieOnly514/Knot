---
mode: testing
max_steps: 25
timeout: 600
target: chrome
headless: true
---

# Session: harness_hero_to_post_ride_carryover

## Step 1
In the hero form type 'UCLA' as From and 'LAX' as To, pick the last selectable date shown in the date picker, choose 3 passengers, then click 'Post a ride'. Verify the next page shows From UCLA, To LAX, the same date you picked and 3 seats.
