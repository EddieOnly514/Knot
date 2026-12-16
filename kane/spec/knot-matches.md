# Knot web: responding to incoming ride requests

Version: 8
Product: Knot, web app built with Next.js and Supabase. When other riders want to share a ride with you, their requests appear on the Matches page, where you accept or decline them.

## Environments

- Production: https://knotride.com. Never run tests against production.
- Local test environment: the address in the `start_url` variable. All tests start from `start_url` and navigate by path (`/matches`, `/messages`), never by a full production address.
- Sign in as the returning rider `casey@knot-test.dev` (password in `knot_test_password`). The test data gives casey exactly five pending incoming requests: Ava S., Liam B., Sam L., Jamie P. and Morgan L.
- Tests run in parallel on the same account. To keep them independent, **only accept Ava S. and only decline Liam B.**. Sam L., Jamie P. and Morgan L. are for read-only checks. Never accept or decline anyone else.

## Messages

- Success confirmations ("Request accepted! Starting chat...", "Request declined") are courtesy toasts. Their wording and timing are not acceptance criteria and must not be tested. Success is proven by what the page shows afterwards.

## Scope

Out of scope: sending requests, the ranking and sort tabs of suggested matches (except R8.1), withdrawing requests, the chat itself beyond the new group appearing, notifications and email.

## R7. Respond to incoming requests

- R7.1 "Matches" in the sidebar opens `/matches`, which has an "Incoming Requests" section with a count such as "5 pending".
- R7.2 Each incoming request shows the requester as first name plus last initial (for example "Ava S."), their school, their pickup → destination, their departure time, "Party of N", and two buttons: "Decline" and "Approve". Approving a request is what this spec calls accepting it.
- R7.6 Privacy: until a request is accepted, a requester's last name is never shown in full anywhere on `/matches`. The name text is exactly the first name, a space, one capital letter and a period (for example exactly "Ava S."). "Ava Singh" or any longer last name is a privacy failure, even though it contains "Ava S".
- R7.3 Declining a request removes it from Incoming Requests and lowers the pending count by one. No chat is started: `/messages` has no group with the declined requester (an empty Messages page, or one with only other groups, satisfies this).
- R7.4 Accepting a request takes the rider to `/messages`, where a group with that requester appears, showing "<First name> <last initial>. joined the group." and the route of **casey's own ride** that the request was made for (casey's pickup → casey's destination, not the requester's).
- R7.5 A declined or accepted request does not come back when `/matches` is opened again.
- R7.7 When two or more requests are pending, the Incoming Requests header shows a "Decline all" button. Pressing it asks for confirmation ("Decline all N requests?"). Cancelling changes nothing. Confirming declines every pending request: the Incoming Requests section stays on the page, shows "0 pending" and the message "No pending requests", and no chat is started with any of them. Groups the rider already accepted are not affected.

- R7.8 The dashboard (`/home`) also shows the rider's pending incoming requests. Each one there offers the same two actions with exactly the same labels as on `/matches`: "Decline" and "Approve" (never "Accept"). Check this read-only on casey's dashboard: look at the buttons on the cards for Sam L., Jamie P. or Morgan L. and do not press them.
## R8. Suggested matches

- R8.1 The Suggested Matches list on `/matches` never offers the signed-in rider their own ride, and never offers the ride group they already belong to. A host whose group already has accepted members must not see a suggestion card carrying their own name (for example, the isolated rider in `bulk_decline_email`, whose name is David K., must never see a "David K." suggestion; the rider in `two_pending_email`, Maya R., must never see "Maya R."). Check this read-only: do not press Match Request, Approve or Decline in these checks.

