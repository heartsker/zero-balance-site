// Deploy as a web app that executes as the owner. See docs/app-return-notifications.md.
function doPost(event) {
  try {
    const properties = PropertiesService.getScriptProperties();
    const token = properties.getProperty('INGEST_TOKEN');
    const spreadsheetId = properties.getProperty('SPREADSHEET_ID');
    const body = event && event.postData && event.postData.contents;
    if (!token || !spreadsheetId || !body || body.length > 2048) return result_(false);

    const submission = JSON.parse(body);
    if (submission.token !== token ||
        typeof submission.email !== 'string' ||
        typeof submission.lang !== 'string') return result_(false);

    const lock = LockService.getScriptLock();
    if (!lock.tryLock(2500)) return result_(false);

    try {
      const sheet = SpreadsheetApp.openById(spreadsheetId).getSheetByName('Notifications');
      if (!sheet || sheet.getLastRow() < 1) return result_(false);

      const lastRow = sheet.getLastRow();
      const existing = lastRow > 1 && sheet.getRange(2, 2, lastRow - 1, 1)
        .createTextFinder(submission.email).matchEntireCell(true).matchCase(false).findNext();

      if (!existing) {
        // A leading apostrophe stores the address as text even if it starts with '='.
        sheet.appendRow([new Date(), "'" + submission.email, submission.lang]);
        SpreadsheetApp.flush();
      }
      return result_(true);
    } finally {
      lock.releaseLock();
    }
  } catch {
    return result_(false);
  }
}

function result_(ok) {
  return ContentService.createTextOutput(JSON.stringify({ ok }))
    .setMimeType(ContentService.MimeType.JSON);
}
