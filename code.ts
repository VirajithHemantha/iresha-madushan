/**
 * Iresha & Madushan Wedding – RSVP & Wishes → Google Sheets
 * ------------------------------------------------------
 * Spreadsheet: https://docs.google.com/spreadsheets/d/1zdcFdYWZGrT6o9cyIu2dyK8kgDCSSCiH6Vo4QQRMbN8/edit
 *
 * Written without type annotations so it can be pasted directly into the
 * Apps Script editor (Code.gs) or pushed with clasp as a .ts file.
 *
 * SETUP
 *  1. Open the spreadsheet → Extensions → Apps Script.
 *  2. Replace everything in Code.gs with this file and Save.
 *  3. Select the `setup` function → Run (authorise when asked).
 *     This creates the "RSVP" and "Wishes" sheets with styled headers.
 *  4. Deploy → New deployment → type "Web app"
 *        Execute as:      Me
 *        Who has access:  Anyone
 *  5. Copy the Web app URL into GOOGLE_SCRIPT_URL in src/wedding.ts.
 *     (After later edits: Deploy → Manage deployments → Edit → New version.)
 */

var SPREADSHEET_ID = "1zdcFdYWZGrT6o9cyIu2dyK8kgDCSSCiH6Vo4QQRMbN8";
var TIMEZONE = "Asia/Colombo";

var SHEETS = {
  RSVP: {
    name: "RSVP",
    headers: ["Timestamp", "Full Name", "Response", "Guests", "Note", "Invited As (Link)"],
    widths: [170, 220, 170, 80, 320, 220],
    color: "#8d6f1f",
  },
  Wishes: {
    name: "Wishes",
    headers: ["Timestamp", "Name", "Message", "Invited As (Link)"],
    widths: [170, 220, 480, 220],
    color: "#b08e28",
  },
};

/* ------------------------------------------------------------------ */
/* Web app entry points                                                */
/* ------------------------------------------------------------------ */

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000); // avoid two submissions writing the same row

    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ status: "error", message: "No data received" });
    }

    var data = JSON.parse(e.postData.contents);
    var type = String(data.type || "");
    var config = SHEETS[type];
    if (!config) {
      return jsonResponse({ status: "error", message: "Unknown type: " + type });
    }

    var sheet = getOrCreateSheet(config);
    var now = Utilities.formatDate(new Date(), TIMEZONE, "yyyy-MM-dd HH:mm:ss");
    var row;

    if (type === "RSVP") {
      var name = clean(data.fullName);
      if (!name) return jsonResponse({ status: "error", message: "Name is required" });
      var response = clean(data.attendance) || "Regretfully Decline";
      row = [
        now,
        name,
        response,
        response === "Attending" ? Number(data.guests) || 1 : 0,
        clean(data.message) || "-",
        clean(data.invitedAs) || "-",
      ];
    } else {
      var wishName = clean(data.name);
      var message = clean(data.message);
      if (!wishName || !message) {
        return jsonResponse({ status: "error", message: "Name and message are required" });
      }
      row = [now, wishName, message, clean(data.invitedAs) || "-"];
    }

    sheet.appendRow(row);

    // Highlight declines so they stand out (regrets-only RSVP)
    if (type === "RSVP" && row[2] !== "Attending") {
      sheet.getRange(sheet.getLastRow(), 3).setFontColor("#b3261e").setFontWeight("bold");
    }

    return jsonResponse({ status: "success" });
  } catch (err) {
    return jsonResponse({ status: "error", message: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/** Open the Web app URL in a browser to check it is live. */
function doGet() {
  return jsonResponse({ status: "ok", message: "Ann & Nishika wedding API is running" });
}

/* ------------------------------------------------------------------ */
/* Sheet helpers                                                       */
/* ------------------------------------------------------------------ */

/** Run once from the editor to create both sheets with headers. */
function setup() {
  getOrCreateSheet(SHEETS.RSVP);
  getOrCreateSheet(SHEETS.Wishes);
}

function getOrCreateSheet(config) {
  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  var sheet = ss.getSheetByName(config.name);

  if (!sheet) {
    sheet = ss.insertSheet(config.name);
  }

  // (Re)write headers if the sheet is new or row 1 was cleared
  var firstCell = sheet.getRange(1, 1).getValue();
  if (firstCell !== config.headers[0]) {
    if (sheet.getLastRow() > 0) sheet.insertRowBefore(1);
    writeHeaders(sheet, config);
  }

  return sheet;
}

function writeHeaders(sheet, config) {
  var range = sheet.getRange(1, 1, 1, config.headers.length);
  range
    .setValues([config.headers])
    .setFontWeight("bold")
    .setFontColor("#ffffff")
    .setBackground(config.color)
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle");

  sheet.setRowHeight(1, 32);
  sheet.setFrozenRows(1);

  for (var i = 0; i < config.widths.length; i++) {
    sheet.setColumnWidth(i + 1, config.widths[i]);
  }

  // Wrap long text columns (Note / Message)
  sheet.getRange(2, 1, sheet.getMaxRows() - 1, config.headers.length).setWrap(true).setVerticalAlignment("top");
}

function clean(value) {
  if (value === undefined || value === null) return "";
  var s = String(value).replace(/\s+/g, " ").trim();
  // Prevent spreadsheet formula injection from user input
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s.slice(0, 2000);
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
