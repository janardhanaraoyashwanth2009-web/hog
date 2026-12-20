/**
 * House of Growth — Google Sheet bi-directional sync backend
 *
 * Setup:
 * 1. Open a new Google Sheet (e.g. "House of Growth - Moodboard Data").
 * 2. Go to Extensions -> Apps Script.
 * 3. Delete any code in Code.gs and paste this file.
 * 4. Click Deploy -> New deployment -> Select type: Web app.
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Authorize and copy the Web App URL.
 * 6. Paste that URL into hog-moodboard.html (click "☁️ Sheet" button)
 *    or set SHEET_API_URL directly in the HTML before hosting.
 */

const SHEET_NAME = 'Moodboard';
const HEADERS = [
  'id', 'type', 'x', 'y', 'w', 'h', 'z',
  'col', 't', 'b', 'img', 'cap',
  'fs', 'tfs', 'bold', 'lock', 'who', 'extra_json'
];

function getOrCreateSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sh.setFrozenRows(1);
  } else if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sh.setFrozenRows(1);
  }
  return sh;
}

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  try {
    const sh = getOrCreateSheet_();
    const lastRow = sh.getLastRow();
    if (lastRow <= 1) {
      return jsonOut_({ ok: true, items: [], count: 0 });
    }
    const rows = sh.getRange(2, 1, lastRow - 1, HEADERS.length).getValues();
    const known = new Set(HEADERS.slice(0, -1));
    const items = rows
      .filter(r => r[0] !== '' && r[0] !== null)
      .map(r => {
        const obj = {};
        for (let i = 0; i < HEADERS.length - 1; i++) {
          const k = HEADERS[i];
          const v = r[i];
          if (v === '' || v === null || v === undefined) continue;
          if (['x', 'y', 'w', 'h', 'z', 'fs', 'tfs'].includes(k)) {
            obj[k] = Number(v);
          } else if (['bold', 'lock', 'who'].includes(k)) {
            obj[k] = v === true || String(v).toLowerCase() === 'true';
          } else {
            obj[k] = String(v);
          }
        }
        const extraRaw = r[HEADERS.length - 1];
        if (extraRaw) {
          try {
            const extra = JSON.parse(String(extraRaw));
            Object.keys(extra).forEach(ek => {
              if (!known.has(ek)) obj[ek] = extra[ek];
            });
          } catch (_) {}
        }
        return obj;
      });
    return jsonOut_({ ok: true, items: items, count: items.length, updatedAt: new Date().toISOString() });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const body = JSON.parse((e.postData && e.postData.contents) || '{}');
    const items = Array.isArray(body.items) ? body.items : null;
    if (!items) {
      return jsonOut_({ ok: false, error: 'Missing "items" array in POST body.' });
    }
    const sh = getOrCreateSheet_();
    const known = new Set(HEADERS.slice(0, -1));
    const rows = items.map(it => {
      const extra = {};
      Object.keys(it).forEach(k => {
        if (!known.has(k) && it[k] !== undefined) extra[k] = it[k];
      });
      const base = HEADERS.slice(0, -1).map(k => (it[k] === undefined || it[k] === null) ? '' : it[k]);
      base.push(Object.keys(extra).length ? JSON.stringify(extra) : '');
      return base;
    });

    const lastRow = sh.getLastRow();
    if (lastRow > 1) {
      sh.getRange(2, 1, lastRow - 1, HEADERS.length).clearContent();
    }
    if (rows.length > 0) {
      sh.getRange(2, 1, rows.length, HEADERS.length).setValues(rows);
    }
    return jsonOut_({ ok: true, count: rows.length, updatedAt: new Date().toISOString() });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

function setupSheet() {
  getOrCreateSheet_();
}
