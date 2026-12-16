# Knot web: posting a ride request

Version: 2
Product: Knot, web app built with Next.js and Supabase. Riders who finished onboarding post a ride request (where from, where to, when) so Knot can match them with other riders going the same way.

## Environments

- Production: https://knotride.com. Never run tests against production.
- Local test environment: the address in the `start_url` variable (for example http://localhost:3000). All tests start from `start_url` and navigate by path (`/post`, `/home`, `/matches`), never by a full production address.
- Sign in as the returning rider `casey@knot-test.dev` (password in `knot_test_password`), who has finished onboarding.

## Messages

- **Errors are inline**, the same rule as the rest of Knot: validation errors appear in a red alert (`role="alert"`) on the page, next to the form or field they belong to, and stay visible until the rider changes that field. They are not toasts.
- Success confirmations ("Ride posted") are courtesy toasts. Their wording and timing are not acceptance criteria and must not be tested. Success is proven by where the rider lands and what the dashboard shows.

## Scope

Out of scope: editing or cancelling a ride, accepting or declining requests, matching quality, messages, payments, Google address autocomplete (locally the pickup and destination fields are plain text boxes).

## R6. Post a ride request

- R6.1 The page is at `/post` and is reached from "Post Ride" in the sidebar. It shows the heading "Post a ride", the sections Route, When, Travel details, Ride preferences and Special notes, and a "Post ride request" button.
- R6.2 Route has two fields: Pickup location (placeholder "Where are you leaving from?") and Destination (placeholder "Where are you heading?").
- R6.3 When has a Date picker ("Select date"; past days cannot be picked), a Departure time (hour, minute 00/15/30/45, AM/PM) and Flexibility: 15 min (default), 30 min, 1 hr, 2 hr, Custom (hr), All day.
- R6.4 Travel details has Seats needed (default "1 person", up to 4 people) and Luggage / space needed: No extra space needed, Small bag (backpack/purse) (default), One suitcase, Multiple or bulky items.
- R6.5 Ride preferences are three toggles: Quiet ride, Music OK, Any gender.
- R6.6 Special notes are optional and limited to 300 characters, with a counter "N/300".
- R6.7 Pressing "Post ride request" with pickup, destination, date or departure hour missing posts nothing and shows the error "Please fill in all required fields". The rider stays on `/post`.
- R6.8 A departure window that has already passed is refused with "Departure time must be in the future". Nothing is posted.
- R6.9 A complete request is posted and the rider lands on `/matches` for that ride (the URL carries `?ride=`), which says "Showing rides from <pickup> to <destination>".
- R6.10 Back on the dashboard (`/home`), the new ride is listed under "Requested ride(s)" with its pickup, destination, date, departure time with its flexibility, displayed in 24-hour time with two-digit hours and no AM/PM (a 9:00 AM ride with 15 min flexibility shows exactly "09:00 ±15 min"; a 6:30 PM ride with 30 min shows exactly "18:30 ±30 min", never "6:30 PM ±30 min") and the status "Finding matches".
