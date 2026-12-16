---
mode: testing
max_steps: 25
timeout: 600
target: chrome
headless: true
---

# Session: harness_login_wrong_password

## Step 1
Type 'kane.harness.nobody@example.com' as email and 'WrongPass123!' as password, click Sign in. Verify an error message about invalid login credentials is shown and the user stays on /login.
