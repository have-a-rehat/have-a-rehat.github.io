/** ON AIR request web app. Deploy from the event owner's Google account.
 * All privileged helpers end in "_" so google.script.run cannot invoke them.
 * Never publish the response spreadsheet or its ID in the public website.
 */
const OPEN = Date.parse('2026-12-31T10:00:00+08:00');
const SESSIONS = [
  {id: 'first', label: '7:45 PM · First ON AIR', cutoff: Date.parse('2026-12-31T19:05:00+08:00')},
  {id: 'late', label: '10:55 PM · Late-night Dedications', cutoff: Date.parse('2026-12-31T22:15:00+08:00')},
  {id: 'last', label: '11:45 PM · One Last Song', cutoff: Date.parse('2026-12-31T23:05:00+08:00')}
];
const CONSENT_VERSION = '2026-12-30-v1';
const HEADERS = ['Request ID','Received MYT','Session','Song','Artist','Message','From','To','Consent','Consent version'];
// This title guards against accidentally pointing production at the isolated test sheet.
const EXPECTED_BOOK_TITLE = 'ON AIR by the sea — Song Requests';
function sessionAt_(ms) {
  if (ms < OPEN) return {state:'early', cutoff:OPEN};
  const session = SESSIONS.find(s=>ms<s.cutoff);
  return session ? {state:'open', ...session} : {state:'closed'};
}
function getStatus() {
  const now = Date.now();
  return {...sessionAt_(now), now, ready:!!PropertiesService.getScriptProperties().getProperty('ON_AIR_SHEET_ID')};
}
function doGet() {
  return HtmlService.createHtmlOutputFromFile('Request').setTitle('ON AIR · Request card')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
function validate_(p) {
  if (!p || typeof p !== 'object' || p.consent !== true || p.version !== CONSENT_VERSION)
    throw new Error('Please confirm the recording and public-reading notice.');
  if (typeof p.id !== 'string' || !/^[a-zA-Z0-9_-]{16,80}$/.test(p.id)) throw new Error('Invalid request ID. Reload and try again.');
  const out = {id:p.id};
  for (const [key,max] of Object.entries({song:160,artist:120,message:500,from:60,to:60})) {
    const val = p[key] == null ? '' : p[key];
    if (typeof val !== 'string' || val.length>max) throw new Error('Please check the length of your entries.');
    out[key] = val.trim();
  }
  if (!out.song && !out.message) throw new Error('Enter a song title, a message, or both.');
  return out;
}
// Prevent sheet formula injection, including prefixes after control/space characters.
function safeCell_(s) { return /^[\s\u0000-\u001f]*[=+\-@']/.test(s) ? "'" + s : s; }
function submitRequest(p) {
  const received = Date.now();
  const clean = validate_(p);
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sheet = responseSheet_();
    const last = sheet.getLastRow();
    const existing = last>1 ? sheet.getRange(2,1,last-1,1).createTextFinder(clean.id).matchEntireCell(true).matchCase(true).findNext() : null;
    if (existing) {
      const row = sheet.getRange(existing.getRow(),1,1,3).getValues()[0];
      return {ok:true,id:clean.id,session:String(row[2])};
    }
    const allocation = sessionAt_(received);
    if (allocation.state !== 'open') throw new Error(allocation.state==='early'?'Requests open at 10:00 AM MYT on 31 December.':'Requests have closed.');
    sheet.appendRow([clean.id,new Date(received),allocation.label,...['song','artist','message','from','to'].map(k=>safeCell_(clean[k])),'Agreed',CONSENT_VERSION]);
    SpreadsheetApp.flush();
    return {ok:true,id:clean.id,session:allocation.label};
  } finally { lock.releaseLock(); }
}
function responseSheet_() {
  const id = PropertiesService.getScriptProperties().getProperty('ON_AIR_SHEET_ID');
  if (!id) throw new Error('Requests are not connected. Please speak to our crew.');
  const book = SpreadsheetApp.openById(id);
  if (book.getName() !== EXPECTED_BOOK_TITLE) throw new Error('Request storage is not configured.');
  const sheet = book.getSheetByName('Song Requests');
  if (!sheet) throw new Error('Request storage is not configured.');
  return sheet;
}
// Owner-only preflight (private helper, not callable from public Web app).
// Set ON_AIR_SHEET_ID in Project Settings > Script properties first.
function verifyOnAirSheet_() {
  const sheet = responseSheet_();
  const actual = sheet.getRange(1,1,1,HEADERS.length).getValues()[0];
  if (actual.join('|') !== HEADERS.join('|')) throw new Error('Unexpected headers; do not deploy.');
  if (sheet.getParent().getSpreadsheetTimeZone() !== 'Asia/Kuala_Lumpur') throw new Error('Set spreadsheet timezone to Asia/Kuala_Lumpur.');
  console.log('Song Requests sheet verified; header and timezone match.');
}
