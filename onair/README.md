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

## Backend: private Google Sheet only (no separate Crew Dashboard)

The official Have A Rehat Google account owns two separate spreadsheets, one for live requests and one for isolated tests. They are not public and no private sheet IDs or links are committed here. In both spreadsheets the tab name is **Song Requests** with columns A:J: Request ID, Received MYT, Session, Song, Artist, Message, From, To, Consent, Consent version. The official Sheet has no sample records.

1. Sign in to the official Google account at https://script.google.com/home and create a standalone Apps Script project. Paste `setup-google-form.gs` into Code.gs and create an HTML file named **Request** with the full contents of `Request.html`.
2. In Project Settings set timezone to Asia/Kuala_Lumpur. Under Script properties add **ON_AIR_SHEET_ID** with the ID of the owner's production spreadsheet (not the test spreadsheet). Never put this ID in the public repository. In the editor run `verifyOnAirSheet_` if selectable; alternatively temporarily add `function ownerVerify(){verifyOnAirSheet_();}`, run, then remove ownerVerify before deployment. Authorize only the requested Google Sheets permission. Confirm the spreadsheet's General access is Restricted.
3. For isolated integration testing create a separate Apps Script project for the TEST ONLY spreadsheet. In that project's code only, change EXPECTED_BOOK_TITLE to the test spreadsheet's exact title and use that spreadsheet's ID. Adjust the copied dates to a controlled test window; never change production dates or accept client-supplied timestamps. Test the HTML form + actual Sheet write, validation and consent, and compare allocation to the receipt timestamp. Remove/archive the test deployment after testing. Local boundary tests use the unchanged production dates.
4. Deploy the production project as a Web app; Execute as Me, access Anyone (anonymous visitors, subject to Workspace policy). Copy the published HTTPS /exec URL into production branch's `data-form-url` in index.html. Do not use /dev, an editor link, or Sheet URL. The iframe uses google.script.run; a direct open fallback is available.
5. Verify anonymous access, mobile embedding, and before opening time verify the production form is closed. Do not submit fake data into the production sheet. Review actual submissions directly in Google Sheets. Filter by Session as needed. Share only with individually authorized staff; never publish the sheet or grant Anyone with link access.
6. Monitor Apps Script quotas and abuse; no CAPTCHA is installed. If abuse or quota issues occur, stop publishing the web app and use venue manual fallback. If session times change, update both webpage and Apps Script schedule and redeploy; a website-only time change does not enforce the server rules.

## Local tests
Run `node onair/test-requests.cjs` from repository root. Tests mock Apps Script services and exercise server validation, time boundaries, row write and duplicate retry. Live Sheets connector writes/readbacks on the isolated test workbook validate storage structure, not deployed form-to-Sheet integration. The production endpoint remains unconfigured until deployment and integration testing.
