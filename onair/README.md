# ON AIR by the sea — event QR landing page

Public URL (unchanged): https://have-a-rehat.github.io/onair/

## Review before merging

- The programme is transcribed from the 29 December compact newspaper timeline (19 entries). The four giveaway windows are cross-checked against the later Check In / Take a Memory artwork.
- This page uses Malaysia time (UTC+08:00) irrespective of the visitor's local timezone. It shows scheduled activities, not verified live telemetry; staff announcements can override the programme.
- There is no music playback, and a song request is not a promise it will be played. Only the host should decide what to broadcast.

## Required: connect real song requests and dedications

**The landing page intentionally does not accept submissions until a Google Forms responder URL is configured in `index.html` (the `data-form-url` attribute).** It never simulates submission success or stores requests on a visitor's device. Google Forms keeps form responses out of this public GitHub repository.

Suggested setup (once, from the Have A Rehat Google account):

1. Open Google Forms and create a dedicated form named **ON AIR by the sea · Song requests & dedications**. Alternatively, create an Apps Script project at script.google.com, paste `setup-google-form.gs` into Code.gs, then run `createOnAirRequestForm` once. Authorize only the required Forms/Sheets permissions. The script logs the responder link, owner edit link and private staff response spreadsheet.
2. The form should allow **Request a song (with optional dedication)** or **Leave a message only**, with an optional name/nickname and recipient, song title and artist (where relevant), and dedication/message. Require the appropriate content, not a name. Disable email collection, sign-in/domain restrictions and limit-to-one-response. Do not publicly share form responses or summaries.
3. Publish the form to anyone with the responder link. Link its responses to a private Google Sheet (script does this automatically). Share the **Sheet** with authorized host/production staff only. Never add the Sheet or editor URL to this repository.
4. Copy the published responder URL, not the editor link, to `data-form-url=""` in `onair/index.html`. A full `https://docs.google.com/forms/d/e/.../viewform` URL enables the optional inline embedded form and a reliable external-link fallback. A `https://forms.gle/...` URL enables the external form only.
5. Before the event, verify that an anonymous/incognito visitor can open the response form without signing in, test one song and one message-only submission, and confirm both arrive in the correct private response sheet. Remove clearly labeled test rows after verification if desired.
6. In the staff sheet, use the form's actual submission timestamp (MYT) to choose the next session: before 7:05 PM → 7:45 PM; from 7:05 PM to before 10:15 PM → 10:55 PM; from 10:15 PM to before 11:05 PM → 11:45 PM. Ignore late entries. Host must review every dedication before airing; not all requests will be selected. Manually close Google Forms at 11:05 PM MYT. The website hides the form outside 5:00–11:05 PM but a directly opened Google Form can outlive the website's gate.
7. Review on a real mobile device, merge this PR and verify the existing printed QR opens the updated page.

## Test / maintain

- Programme and cut-off details are in `index.html`; update both the timeline and JavaScript session array if times change.
- The URL and directory name must remain `/onair/`.
- No build step or remote libraries needed. Open `index.html` directly for a local layout preview.
