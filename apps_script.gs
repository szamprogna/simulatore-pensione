function doGet(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName('SimulatorePensione');
    if (!sheet) {
      sheet = ss.insertSheet('SimulatorePensione');
      sheet.getRange('A1').setValue('{}');
    }
    const data = sheet.getRange('A1').getValue() || '{}';
    return ContentService
      .createTextOutput(data)
      .setMimeType(ContentService.MimeType.JSON);
  } catch(e) {
    return ContentService
      .createTextOutput(JSON.stringify({error: e.message}))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doPost(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName('SimulatorePensione');
    if (!sheet) sheet = ss.insertSheet('SimulatorePensione');
    
    const payload = e.postData.contents;
    const parsed = JSON.parse(payload);
    
    // Salva JSON completo in A1
    sheet.getRange('A1').setValue(payload);
    
    // Salva anche in colonne leggibili (A2+ = chiave, B2+ = valore)
    const keys = Object.keys(parsed);
    if (keys.length > 0) {
      sheet.getRange(2, 1, keys.length, 2).setValues(
        keys.map(k => [k, parsed[k]])
      );
    }
    
    // Registra timestamp ultimo salvataggio
    sheet.getRange('C1').setValue(new Date().toLocaleString('it-IT'));
    
    return ContentService
      .createTextOutput(JSON.stringify({status: 'ok', saved: keys.length + ' parametri', ts: new Date().toISOString()}))
      .setMimeType(ContentService.MimeType.JSON);
  } catch(err) {
    return ContentService
      .createTextOutput(JSON.stringify({error: err.message}))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
