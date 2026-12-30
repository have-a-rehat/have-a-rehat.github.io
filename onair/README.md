# ON AIR by the sea — PR #20

Public QR (unchanged): https://have-a-rehat.github.io/onair/
This branch does not publish itself. Keep PR in draft until owner approval and anonymous/mobile acceptance testing.

## Schedule and request rules (MYT, 31 Dec 2026)

| Accepted server time | Allocated session |
|---|---|
| Before 10:00 AM | Closed (not yet open) |
| 10:00 AM – before 7:05 PM | 7:45 PM · First ON AIR |
| 7:05 PM – before 10:15 PM | 10:55 PM · Late-night Dedications |
| 10:15 PM – before 11:05 PM | 11:45 PM · One Last Song |
| 11:05 PM onward | Closed |

The backend uses the server receipt time, not a client timestamp. At an intermediate cut-off, unsent fields stay intact; accepted receipts report the allocated session. Either song title or message is required; artist and both names are optional. Consent is mandatory and versioned. Selection and publication are not guaranteed. The programme is schedule-based, not live stage telemetry; point events have no invented duration. The next cutoff and giveaway are highlighted within 15 minutes, and giveaway windows show their scheduled status only (stock is not tracked).

## Backend: private Google Sheet only (no separate Crew Dashboard)

The official Have A Rehat Google account owns two separate spreadsheets, one for live requests and one for isolated tests. They are not public and no private sheet IDs or links are committed here. In both spreadsheets the tab name is **Song Requests** with columns A:J: Request ID, Received MYT, Session, Song, Artist, Message, From, To, Consent, Consent version. The official Sheet has no sample records.

1. Sign in to the official Google account at https://script.google.com/home and create a standalone Apps Script project. Paste `setup-google-form.gs` into Code.gs and create an HTML file named **Request** with the full contents of `Request.html`.
2. In Project Settings use GMT+08:00; the spreadsheet must use Asia/Kuala_Lumpur. Under Script properties add **ON_AIR_SHEET_ID** with the ID of the owner's production spreadsheet (not the test spreadsheet). Never put this ID in the public repository. In the editor run `verifyOnAirSheet_` if selectable; alternatively temporarily add `function ownerVerify(){verifyOnAirSheet_();}`, run, then remove ownerVerify before deployment. Authorize only the requested Google Sheets permission. Confirm the spreadsheet's General access is Restricted.
3. For isolated integration testing create a separate Apps Script project for the TEST ONLY spreadsheet. In that project's code only, change EXPECTED_BOOK_TITLE to the test spreadsheet's exact title and use that spreadsheet's ID. Adjust the copied dates to a controlled test window; never change production dates or accept client-supplied timestamps. Test the HTML form + actual Sheet write, validation and consent, and compare allocation to the receipt timestamp. Remove/archive the test deployment after testing. Local boundary tests use the unchanged production dates.
4. Deploy the production project as a Web app; Execute as Me, access Anyone (anonymous visitors, subject to Workspace policy). Copy the published HTTPS /exec URL into production branch's `data-form-url` in index.html. Do not use /dev, an editor link, or Sheet URL. The iframe uses google.script.run; a direct open fallback is available.
5. Verify anonymous access, mobile embedding, and before opening time verify the production form is closed. Do not submit fake data into the production sheet. Review actual submissions directly in Google Sheets. Filter by Session as needed. Share only with individually authorized staff; never publish the sheet or grant Anyone with link access.
6. Monitor Apps Script quotas and abuse; no CAPTCHA is installed. If abuse or quota issues occur, stop publishing the web app and use venue manual fallback. If session times change, update both webpage and Apps Script schedule and redeploy; a website-only time change does not enforce the server rules.

## Local tests
Run `node onair/test-requests.cjs` from repository root. Tests mock Apps Script services and exercise server validation, time boundaries, row write and duplicate retry. Live Sheets connector writes/readbacks on the isolated test workbook validate storage structure, not deployed form-to-Sheet integration. The production endpoint is deployed and configured on this branch.

## Deployment verification — 30 Dec 2026
- Production deployment v1 completed under the official account; Execute as Me, access Anyone. Production form loaded and reported opening at 10 AM MYT on 31 Dec; submit was disabled before opening.
- Owner-only read-only verification successfully checked the production spreadsheet title, headers and timezone. Temporary editor verification entry point was removed; it was never deployed.
- Isolated test deployment used a server-only fixed MYT clock at 7:05 PM. A genuine form submission containing both song and message returned reference `e31a6aa1` and the 10:55 PM session; that matching row was read back from the isolated spreadsheet. No test records were sent to production.
- Remaining acceptance checks: signed-out browsing and mobile embedding in the actual deployed GitHub Pages page. Access Anyone is configured, but the browser used for verification was signed in. Do not merge until the owner approves.


## Request card resilience (v2)
The form saves its draft, pending immutable payload and confirmed receipt on the visitor's browser. Where embedded storage is restricted, the public landing page provides a first-party storage bridge restricted to the Apps Script iframe. Storage is best effort, cleared on expiry (3 Jan 2027), and works only in the same browser/device; do not use a shared device for sensitive content. The form prevents Enter submission, preserves the pending ID on a network timeout, and allows safe retry even after closing to retrieve a previously accepted receipt. Mobile browsers may suppress leave warnings. The server serializes writes with a script lock and binds the request ID to the device token and payload digest. Exact same-device content within 10 minutes is deduplicated across cutoffs; other devices and changed payloads are accepted. The ten-column private Sheet schema remains unchanged. The success card shows the confirmed payload, actual allocated session, receipt time and short reference; empty fields are hidden. No read endpoint for other visitors' receipts.


## Request ID alias resilience (v3)
When the server deduplicates a new ID against a canonical request, the alias is persisted in a private note on the original Request ID cell, under the existing script lock. Exact retries recover the canonical receipt even after ten minutes or the final cutoff. A reused alias with altered content is rejected. Do not clear or copy over Request ID cell notes. No new columns or tabs are required.
Regression tests cover delayed alias retry, changed alias rejection and cutoff. On 30 Dec 2026, isolated Apps Script owner execution verified one row only and a persisted note; test deployment Version 3 was updated at the unchanged endpoint. Two concurrent form submissions produced individual receipts and a new-ID repeat returned the original receipt. Signed-out/actual mobile network tests are still pending. Production endpoint remains unchanged until the remaining acceptance checks pass.
