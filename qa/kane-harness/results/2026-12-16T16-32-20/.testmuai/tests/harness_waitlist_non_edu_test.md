---
mode: testing
max_steps: 25
timeout: 600
target: chrome
headless: true
---

# Session: harness_waitlist_non_edu

## Step 1
Choose 'UCLA' as school, type 'kane.harness.qa@gmail.com' as email (not a school address), choose 'LAX' as airport and submit. Verify the site asks for a school (.edu) email address instead of accepting the personal email.
