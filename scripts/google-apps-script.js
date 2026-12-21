/**
 * Beauty Empire — Google Sheets lead logger (Google Apps Script Web App)
 * ---------------------------------------------------------------------------
 * Appends one row per booking to the first sheet of the spreadsheet this script
 * is bound to. The Next.js app POSTs booking data to this web app's /exec URL.
 *
 * SETUP
 *  1. Open the Google Sheet that should hold the leads.
 *  2. Extensions → Apps Script. Delete any sample code and paste this file.
 *  3. Set SECRET below to the same value you put in SHEETS_WEBHOOK_SECRET.
 *  4. Deploy → New deployment → type "Web app".
 *       - Execute as: Me
 *       - Who has access: Anyone
 *     Copy the Web app URL (ends in /exec) into SHEETS_WEBHOOK_URL.
 *  5. Re-deploy after any edit (Deploy → Manage deployments → Edit → Deploy).
 */

const SECRET = "CHANGE_ME_to_match_SHEETS_WEBHOOK_SECRET";

const HEADERS = [
  "timestamp", "reference", "name", "phone", "email",
  "services", "when", "staff", "total", "status", "payment",
];

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    if (SECRET && body.secret !== SECRET) {
      return json({ ok: false, error: "unauthorized" });
    }
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);
    sheet.appendRow(HEADERS.map(function (h) { return body[h] != null ? body[h] : ""; }));
    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

function doGet() {
  return ContentService.createTextOutput("Beauty Empire lead logger is running.");
}

function json(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
