# ON AIR by the sea — PR #20

Public QR (unchanged): https://have-a-rehat.github.io/onair/
This branch does not publish itself. Keep PR in draft until backend acceptance testing.

## Schedule and request rules (MYT, 31 Dec 2026)

| Accepted server time | Allocated session |
|---|---|
| Before 10:00 AM | Closed (not yet open) |
| 10:00 AM – before 7:05 PM | 7:45 PM · First ON AIR |
| 7:05 PM – before 10:15 PM | 10:55 PM · Late-night Dedications |
| 10:15 PM – before 11:05 PM | 11:45 PM · One Last Song |
| 11:05 PM onward | Closed |

The backend uses the server receipt time, not a client timestamp. At an intermediate cut-off, unsent fields stay intact; accepted receipts report the allocated session. Either song title or message is required; artist and both names are optional. Consent is mandatory and versioned. Selection and publication are not guaranteed. The programme is schedule-based, not live stage telemetry; point events have no invented duration. The next cutoff and giveaway are highlighted within 15 minutes, and giveaway windows show their scheduled status only (stock is not tracked).

## Backend: owner authorization/deployment required

1. Sign in to the official Have A Rehat Google account at https://script.google.com/ and create a standalone Apps Script project. Paste `setup-google-form.gs` into Code.gs and create an HTML file named **Request** with the full contents of `Request.html`.
2. Under Project Settings set timezone to Asia/Kuala_Lumpur. In the editor run `setupOnAirCrewDashboard_` once and authorize Google Sheets. If the editor doesn't list underscore-suffixed functions, temporarily add `function ownerSetup(){setupOnAirCrewDashboard_();}`, run it, then remove ownerSetup **before** deploying. The execution log returns the private spreadsheet URL; open it as owner and verify General access is Restricted. Share only with individually authorized crew Google accounts; do not publish it on the web or use Anyone with the link.
3. Deploy > New deployment > Web app. Execute as **Me**; access **Anyone** (anonymous visitors, subject to Workspace policy). Copy the published HTTPS /exec URL into `data-form-url` in index.html on this branch. Do not use /dev, an editor link, or Sheet URL. The iframe uses google.script.run, so no cross-origin fetch or public response API is needed; direct open fallback is available.
4. Before the public launch, verify the production /exec link in an incognito browser, including mobile embedding; verify real accepted row, timestamp, allocation, acknowledgement, consent and crew-only sheet access. For pre-event live testing deploy a separate test project + separate sheet with test-only modified dates, then discard its deployment. Never change production dates to test on live data. The deployment needs the owner's Google account and authorization; this PR intentionally has no /exec URL until connected.
5. In Crew Dashboard, filter Session and Status. Mark submissions New → Reviewed → Selected → Played (or Skipped); use Crew notes. Review for private, offensive or inappropriate content before reading aloud. Only share authorized recordings. Do not copy real responses to public GitHub or preview. Limit access and retain data only as necessary.
6. Monitor Apps Script quotas and abuse; no CAPTCHA is installed. If abusive traffic or quota issues occur, stop publishing the web app and use the venue's manual fallback.

## Local tests
Run `node onair/test-requests.cjs` from repository root. Tests mock Apps Script services and exercise server validation, time boundaries, row write and duplicate retry. They do not prove a real Google deployment or sheet write.
