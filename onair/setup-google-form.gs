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
  if (p.device != null && (typeof p.device !== 'string' || !/^[a-f0-9]{32}$/.test(p.device))) throw new Error('Invalid device token.');
  out.device = p.device || '';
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
// A server-generated digest binds each receipt to its precise payload. No extra Sheet columns.
const FIELDS = ['song','artist','message','from','to'];
const DUP_WINDOW = 10 * 60 * 1000;
// Persist aliases in private notes on the canonical Request ID cell. This preserves
// the A:J schema, original receipt ID and session, without a second request row.
const ALIAS_MARKER = 'ON_AIR_ALIAS_V1:';
function aliases_(note) {
  return String(note || '').split('\n').filter(line=>line.startsWith(ALIAS_MARKER))
    .map(line=>line.slice(ALIAS_MARKER.length));
}
function rememberAlias_(sheet, rowIndex, note, id) {
  if (aliases_(note).includes(id)) return;
  sheet.getRange(rowIndex+2,1).setNote((note ? note+'\n' : '')+ALIAS_MARKER+id);
  SpreadsheetApp.flush();
}
function digest_(clean) {
  return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,
    JSON.stringify(FIELDS.map(k=>clean[k])), Utilities.Charset.UTF_8)).replace(/=+$/,'');
}
function receipt_(id, received, session, clean, duplicate) {
  return {ok:true,id,received:new Date(received).toISOString(),session,duplicate,
    content:Object.fromEntries(FIELDS.map(k=>[k,clean[k]]))};
}
function submitRequest(p) {
  const received = Date.now();
  const clean = validate_(p);
  // Legacy clients retain their original IDs; upgraded clients have a device + payload binding.
  const suffix = clean.device ? '.'+clean.device+'.'+digest_(clean) : '';
  const storedId = clean.id + suffix;
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sheet = responseSheet_();
    const last = sheet.getLastRow();
    const rows = last>1 ? sheet.getRange(2,1,last-1,3).getValues() : [];
    const exact = rows.find(row=>String(row[0])===storedId);
    if (exact) return receipt_(storedId,exact[1],String(exact[2]),clean,true);
    if (clean.device) {
      const prefix=clean.id+'.'+clean.device+'.';
      if (rows.some(row=>String(row[0]).startsWith(prefix)))
        throw new Error('Request ID has already been used with different content.');
      const notes = last>1 ? sheet.getRange(2,1,last-1,1).getNotes().map(row=>row[0]) : [];
      // Exact alias retries remain valid after the dedupe window and after closure.
      const aliasIndex=notes.findIndex(note=>aliases_(note).includes(storedId));
      if (aliasIndex>=0) {
        const row=rows[aliasIndex];
        if (!String(row[0]).endsWith(suffix)) throw new Error('Request storage is not configured.');
        return receipt_(String(row[0]),row[1],String(row[2]),clean,true);
      }
      if (notes.some(note=>aliases_(note).some(id=>id.startsWith(prefix))))
        throw new Error('Request ID has already been used with different content.');
      // Same device + exact payload, within 10 minutes, across intermediate cut-offs.
      for(let i=rows.length-1;i>=0;i--) {
        const row=rows[i], age=received-new Date(row[1]).getTime();
        if (String(row[0]).endsWith(suffix) && age>=0 && age<=DUP_WINDOW) {
          rememberAlias_(sheet,i,notes[i],storedId);
          return receipt_(String(row[0]),row[1],String(row[2]),clean,true);
        }
      }
    }
    const allocation = sessionAt_(received);
    if (allocation.state !== 'open') throw new Error(allocation.state==='early'?'Requests open at 10:00 AM MYT on 31 December.':'Requests have closed.');
    sheet.appendRow([storedId,new Date(received),allocation.label,...FIELDS.map(k=>safeCell_(clean[k])),'Agreed',CONSENT_VERSION]);
    SpreadsheetApp.flush();
    return receipt_(storedId,received,allocation.label,clean,false);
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

