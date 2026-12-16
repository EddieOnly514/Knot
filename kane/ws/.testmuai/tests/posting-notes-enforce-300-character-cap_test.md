---
assurance:
  id: t-52
  base: sha256:f9937df80447c6a5115d8a43bbecdb622e4febb16124118b7cc5aae3cf6b416e
---
# Posting notes enforce 300-character cap

> With empty and near-limit notes, observe N/300 and ensure typing a 301st character leaves no more than 300 accepted.

## Step 1

At {{start_url}}, sign in to Knot as completed rider casey@knot-test.dev with {{knot_test_password}} and open Post Ride in the sidebar.

## Step 2

On /post locate Special notes; leave it empty and observe the initial counter.

## Step 3 @verifies ac-100

In Special notes type the letter a 299 times and inspect its counter, then assert the counter reads 299/300.

## Step 4 @verifies ac-99, ac-100

In Special notes add one more a, then attempt one further a, then assert the field contains no more than 300 characters and its counter reads 300/300.
