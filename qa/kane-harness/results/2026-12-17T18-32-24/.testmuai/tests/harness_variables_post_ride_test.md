---
mode: testing
max_steps: 25
timeout: 600
target: chrome
headless: true
variables:
  global.ride_from:
    value: UCLA
    secret: false
    syntax: '{{ride_from}}'
    type: global
  global.ride_to:
    value: LAX
    secret: false
    syntax: '{{ride_to}}'
    type: global
---

# Session: harness_variables_post_ride

## Step 1
Type {{ride_from}} into the From field and {{ride_to}} into the To field, then click 'Post a ride'. Verify the ride form page opens with From set to {{ride_from}} and To set to {{ride_to}}.
