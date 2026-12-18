---
mode: testing
max_steps: 25
timeout: 600
target: chrome
headless: true
local_context: >-
  # Testing notes for this site


  - Error and confirmation messages appear as short pop-up toasts that disappear
  after about 4 seconds. Check for them immediately after the action that
  triggers them, and judge that check at that moment.

  - Address fields (From, To) use autocomplete. Type into them one character at
  a time, like a person typing; never paste or fill the whole value at once.

  - Do only the actions the objective names. Do not click extra links or buttons
  to reach the expected page; verify the page reached directly by the named
  action.
---

# Session: harness_ctx_toast

## Step 1
Without filling any field, click the 'Post a ride' button in the hero form. Verify that an error message asking the user to enter where they are leaving from and going to appears, and that the page URL is still the homepage.
