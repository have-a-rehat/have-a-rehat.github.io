/**
 * One-time setup, executed by the Have A Rehat Google account in Apps Script.
 * This is source code, not a deployed web endpoint. Never commit editor URLs,
 * Google credentials, Sheet IDs or response data to the public website.
 */
function createOnAirRequestForm() {
  const properties = PropertiesService.getScriptProperties();
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const existing = properties.getProperty('ON_AIR_FORM_ID');
    if (existing) {
      console.log('Existing responder URL: ' + FormApp.openById(existing).getPublishedUrl());
      console.log('This project already created a form. Do not create duplicates.');
      return;
    }
    const form = FormApp.create('ON AIR by the sea · Song requests & dedications');
    // Save the ID immediately so an interrupted run will not create another form.
    properties.setProperty('ON_AIR_FORM_ID', form.getId());
    form.setDescription('31 December 2026 · Sunway Puteri Hills. Request a song or send a dedication for our ON AIR sessions. The team will review submissions; not every request can be selected. Please avoid private or sensitive information.');
    form.setCollectEmail(false);
    form.setLimitOneResponsePerUser(false);
    form.setAllowResponseEdits(false);
    form.setPublishingSummary(false);
    form.setConfirmationMessage('You’re tuned in. Thank you for sharing a little piece of your 2026. Our host will review your submission for an upcoming ON AIR session.');
    form.addTextItem().setTitle('Your name or nickname (optional)').setHelpText('Leave blank to remain anonymous.');
    form.addTextItem().setTitle('Who is this for? (optional)').setHelpText('A first name, nickname, or simply yourself.');
    const choice = form.addMultipleChoiceItem().setTitle('What would you like to send?').setRequired(true);
    const songPage = form.addPageBreakItem().setTitle('Request a song');
    form.addTextItem().setTitle('Song title').setRequired(true);
    form.addTextItem().setTitle('Artist (if known)');
    form.addParagraphTextItem().setTitle('Your dedication or message (optional)').setHelpText('A few words to someone, or to your year.');
    const messagePage = form.addPageBreakItem().setTitle('Leave a message').setGoToPage(FormApp.PageNavigationType.SUBMIT);
    form.addParagraphTextItem().setTitle('Your message').setRequired(true).setHelpText('What would you like our host to share on air?');
    choice.setChoices([choice.createChoice('Request a song (with an optional message)',songPage),choice.createChoice('Leave a message only',messagePage)]);
    const sheet = SpreadsheetApp.create('ON AIR by the sea · Staff request responses');
    sheet.setSpreadsheetTimeZone('Asia/Kuala_Lumpur');
    form.setDestination(FormApp.DestinationType.SPREADSHEET,sheet.getId());
    const notes = sheet.getSheets()[0];
    notes.setName('Session guide');
    notes.getRange(1,1,5,3).setValues([
      ['Session','Cut-off (MYT)','On air (MYT)'],
      ['First','31 Dec, 7:05 PM','7:45 PM'],
      ['Second','31 Dec, 10:15 PM','10:55 PM'],
      ['Final','31 Dec, 11:05 PM','11:45 PM'],
      ['Review rule','Use submitted timestamp; ensure suitability before reading on air.','No public access to responses.']
    ]);
    notes.setFrozenRows(1);
    notes.autoResizeColumns(1,3);
    // Publishing and responder sharing must be verified by the form owner.
    console.log('Responder URL (put this in data-form-url): ' + form.getPublishedUrl());
    console.log('Form owner/editor URL (keep private): ' + form.getEditUrl());
    console.log('Staff responses spreadsheet (share only with event crew): ' + sheet.getUrl());
  } finally {
    lock.releaseLock();
  }
}
// Optional: execute this in the same Apps Script project at the last cut-off,
// or close the form manually in Google Forms at 11:05 PM MYT.
function closeOnAirSubmissions() {
  const id = PropertiesService.getScriptProperties().getProperty('ON_AIR_FORM_ID');
  if (!id) throw new Error('Create the form first.');
  FormApp.openById(id).setAcceptingResponses(false);
}
