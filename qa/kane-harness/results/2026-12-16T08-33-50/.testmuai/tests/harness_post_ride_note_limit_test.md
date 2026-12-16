---
mode: testing
max_steps: 25
timeout: 600
target: chrome
headless: true
---

# Session: harness_post_ride_note_limit

## Step 1
Type a note of 350 characters (repeat 'abcdefghij' 35 times) into the notes field for your ride buddy. Verify the field keeps at most 300 characters and the counter under it reads 300/300.
