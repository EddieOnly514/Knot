---
mode: testing
max_steps: 25
timeout: 600
target: chrome
headless: true
---

# Session: harness_xss_url_params

## Step 1
This page was opened with HTML/script code in its From and To URL parameters. Verify no alert dialog appears and the From and To fields show the code as plain text rather than running it.
