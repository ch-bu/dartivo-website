/**
 * Anmeldeformulare für die Dartivo-Webseite.
 *
 * Dieses Skript gehört in die Google-Tabelle „Inhalte“ (Erweiterungen → Apps Script).
 * Es legt pro Event ein Google-Formular an, sammelt die Antworten in einer eigenen
 * privaten Tabelle und trägt nur die Summen in den Tab „Anmeldungen“ ein.
 * Die Einrichtung steht in google/EINRICHTUNG.md im Repository.
 */

const PRIVATER_ORDNER = 'Dartivo Anmeldungen (privat)';
const PRIVATE_TABELLE = 'Anmeldungen (privat)';
const MUSTERFORMULAR = 'Musterformular Anmeldung';

/** Diese Fragen wertet das Skript aus. Im Musterformular bitte nicht umbenennen. */
const FRAGE_KLASSE = 'Spielklasse';
const FRAGE_DAMEN = 'Damenwertung';

const SPALTE_STATUS = 'Status';
const STATUS = ['angemeldet', 'bezahlt', 'Warteliste', 'abgesagt'];
/** Nur diese Anmeldungen belegen einen Platz. */
const BELEGT = ['angemeldet', 'bezahlt'];

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Webseite')
    .addItem('Anmeldeformular erstellen', 'formularErstellen')
    .addItem('Anmeldezahlen aktualisieren', 'zahlenPerMenue')
    .addSeparator()
    .addItem('Einmalig einrichten', 'einrichten')
    .addToUi();
}

// ---------------------------------------------------------------- Einrichtung

/** Legt Ordner, private Tabelle und Musterformular an. Mehrfaches Ausführen schadet nicht. */
function einrichten() {
  inhalteTabelle_();
  const ablage = PropertiesService.getScriptProperties();
  if (!ablage.getProperty('ordner')) {
    // Im Hauptordner, nicht in „Dartivo Neu“: Dort könnte die Webseite mitlesen.
    ablage.setProperty('ordner', DriveApp.createFolder(PRIVATER_ORDNER).getId());
  }
  const ordner = DriveApp.getFolderById(ablage.getProperty('ordner'));

  if (!ablage.getProperty('tabelle')) {
    const tabelle = SpreadsheetApp.create(PRIVATE_TABELLE);
    tabelle.setSpreadsheetLocale('de_DE');
    tabelle.setSpreadsheetTimeZone('Europe/Berlin');
    tabelle.getSheets()[0].setName('Hinweise').getRange('A1:A4').setValues([
      ['Hier landen die Anmeldungen, ein Tab pro Event.'],
      ['Diese Tabelle enthält persönliche Daten. Bitte nur mit Personen teilen, die sie wirklich brauchen.'],
      ['In der Spalte „Status“ kannst du auswählen: angemeldet, bezahlt, Warteliste oder abgesagt.'],
      ['Nur „angemeldet“ und „bezahlt“ belegen einen Platz.']
    ]);
    DriveApp.getFileById(tabelle.getId()).moveTo(ordner);
    ablage.setProperty('tabelle', tabelle.getId());
  }

  if (!ablage.getProperty('muster')) {
    const formular = musterAnlegen_();
    DriveApp.getFileById(formular.getId()).moveTo(ordner);
    ablage.setProperty('muster', formular.getId());
  }

  ScriptApp.getProjectTriggers().forEach((t) => ScriptApp.deleteTrigger(t));
  const tabelle = SpreadsheetApp.openById(ablage.getProperty('tabelle'));
  ScriptApp.newTrigger('imHintergrund').forSpreadsheet(tabelle).onFormSubmit().create();
  ScriptApp.newTrigger('imHintergrund').forSpreadsheet(tabelle).onEdit().create();
  // Sicherheitsnetz, falls Google eine Anmeldung nicht sofort meldet
  ScriptApp.newTrigger('imHintergrund').timeBased().everyHours(1).create();

  melde_(
    'Fertig eingerichtet',
    `In deinem Google Drive gibt es jetzt den Ordner „${PRIVATER_ORDNER}“ mit der Tabelle für die ` +
      'Anmeldungen und dem Musterformular.\n\nNächster Schritt: Im Tab „Events“ in die Zeile eines ' +
      'Events klicken und im Menü „Webseite“ auf „Anmeldeformular erstellen“ gehen.'
  );
}

function musterAnlegen_() {
  const f = FormApp.create(MUSTERFORMULAR);
  f.setDescription('Vorlage für alle neuen Anmeldeformulare. Diesen Link bitte nicht verschicken.');
  f.addTextItem().setTitle('Vorname').setRequired(true);
  f.addTextItem().setTitle('Nachname').setRequired(true);
  f.addTextItem()
    .setTitle('E-Mail')
    .setHelpText('An diese Adresse schicken wir die Zahlungsdaten.')
    .setRequired(true)
    .setValidation(
      FormApp.createTextValidation()
        .setHelpText('Bitte eine gültige E-Mail-Adresse eingeben.')
        .requireTextIsEmail()
        .build()
    );
  f.addTextItem().setTitle('Telefon').setHelpText('Freiwillig, für kurzfristige Rückfragen.');
  f.addMultipleChoiceItem()
    .setTitle(FRAGE_KLASSE)
    .setChoiceValues(['Hobby', 'Liga'])
    .setRequired(true);
  f.addMultipleChoiceItem()
    .setTitle(FRAGE_DAMEN)
    .setHelpText('Möchtest du in der Damenwertung mitspielen?')
    .setChoiceValues(['Ja', 'Nein'])
    .setRequired(true);
  f.addMultipleChoiceItem()
    .setTitle('Zahlungsart')
    .setChoiceValues(['Überweisung', 'PayPal'])
    .setRequired(true);
  f.addCheckboxItem()
    .setTitle('Mindestalter')
    .setChoiceValues(['Ich bin am Turniertag mindestens 14 Jahre alt.'])
    .setRequired(true);
  f.addCheckboxItem()
    .setTitle('Datenschutz')
    .setChoiceValues(['Ich bin einverstanden, dass meine Angaben für die Organisation dieses Turniers gespeichert werden.'])
    .setRequired(true);
  return f;
}

// ------------------------------------------------------------------ Formulare

/** Legt für das Event in der angeklickten Zeile ein Formular an. */
function formularErstellen() {
  const ui = SpreadsheetApp.getUi();
  const ablage = PropertiesService.getScriptProperties();
  if (!ablage.getProperty('muster') || !ablage.getProperty('tabelle')) {
    return melde_('Noch nicht eingerichtet', 'Bitte zuerst im Menü „Webseite“ auf „Einmalig einrichten“ gehen.');
  }

  const blatt = SpreadsheetApp.getActiveSheet();
  const zeile = blatt.getActiveCell().getRow();
  if (blatt.getName() !== 'Events' || zeile < 2) {
    return melde_('Kein Event ausgewählt', 'Bitte im Tab „Events“ in die Zeile des Events klicken und dann noch einmal starten.');
  }
  const kopf = kopfzeile_(blatt);
  const zelle = (name) => blatt.getRange(zeile, spalte_(kopf, name));
  const event = zelle('Event').getDisplayValue().trim();
  if (!event) return melde_('Kein Event ausgewählt', 'In dieser Zeile steht noch kein Name in der Spalte „Event“.');
  if (zelle('Link zur Anmeldung').getValue()) {
    return melde_('Formular gibt es schon', `Bei „${event}“ steht bereits ein Link. Für ein neues Formular bitte zuerst den Link löschen.`);
  }
  const antwort = ui.alert(
    'Anmeldeformular erstellen',
    `Formular für „${event}“ anlegen und die Anmeldung öffnen?`,
    ui.ButtonSet.OK_CANCEL
  );
  if (antwort !== ui.Button.OK) return;

  const kopie = DriveApp.getFileById(ablage.getProperty('muster')).makeCopy(
    `Anmeldung ${event}`,
    DriveApp.getFolderById(ablage.getProperty('ordner'))
  );
  const formular = FormApp.openById(kopie.getId());
  const angaben = ['Datum', 'Einlass', 'Beginn', 'Ort', 'Startgeld']
    .map((name) => [name, zelle(name).getDisplayValue().trim()])
    .filter(([, wert]) => wert)
    .map(([name, wert]) => `${name}: ${wert}`);
  formular
    .setTitle(`Anmeldung: ${event}`)
    .setDescription(angaben.join('\n'))
    .setConfirmationMessage('Danke, deine Anmeldung ist da! Du bekommst eine E-Mail mit den Zahlungsdaten.')
    .setDestination(FormApp.DestinationType.SPREADSHEET, ablage.getProperty('tabelle'));
  // Neue Formulare sind bei Google zunächst Entwürfe
  if (formular.supportsAdvancedResponderPermissions()) formular.setPublished(true);
  formular.setAcceptingResponses(true);

  const link = formular.getPublishedUrl();
  ablage.setProperty(`link:${formular.getId()}`, link);
  antwortblattEinrichten_(formular.getId(), event);

  zelle('Link zur Anmeldung').setValue(link);
  if (zelle(SPALTE_STATUS).getValue() === 'geplant') zelle(SPALTE_STATUS).setValue('anmeldung offen');
  zahlenAktualisieren();
  melde_('Formular ist fertig', `Der Link steht jetzt bei „${event}“. Der Knopf auf der Webseite erscheint nach der nächsten Aktualisierung in der Nacht.`);
}

/** Benennt den neuen Antwort-Tab nach dem Event und ergänzt die Spalte „Status“. */
function antwortblattEinrichten_(formularId, event) {
  let blatt;
  // Google legt den Tab mit etwas Verzögerung an
  for (let versuch = 0; versuch < 10 && !blatt; versuch++) {
    if (versuch) Utilities.sleep(1000);
    SpreadsheetApp.flush();
    blatt = antwortblaetter_().find((b) => b.formularId === formularId);
  }
  if (!blatt) throw new Error('Google hat den Tab für die Antworten nicht angelegt. Bitte noch einmal versuchen.');
  const { sheet } = blatt;
  const namen = sheet.getParent().getSheets().map((s) => s.getName());
  sheet.setName(namen.includes(event) ? `${event} (${formularId.slice(-4)})` : event);
  const spalte = sheet.getLastColumn() + 1;
  sheet.getRange(1, spalte).setValue(SPALTE_STATUS).setFontWeight('bold');
  sheet.getRange(2, spalte, sheet.getMaxRows() - 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(STATUS, true).setAllowInvalid(false).build()
  );
  sheet.setFrozenRows(1);
}

// --------------------------------------------------------------------- Zahlen

/** Für die Trigger: läuft bei neuen Anmeldungen, Änderungen und stündlich. */
function imHintergrund() {
  zahlenAktualisieren();
}

/** Für das Menü: aktualisiert und zeigt das Ergebnis an. */
function zahlenPerMenue() {
  inhalteTabelle_();
  const zeilen = zahlenAktualisieren();
  melde_('Anmeldezahlen', zeilen.length ? zeilen.join('\n') : 'Es gibt noch kein Event mit einem Anmeldeformular.');
}

/** Vergibt fehlende Status und überträgt die Summen in den Tab „Anmeldungen“. */
function zahlenAktualisieren() {
  const sperre = LockService.getScriptLock();
  sperre.waitLock(30000);
  try {
    const ablage = PropertiesService.getScriptProperties();
    const bericht = [];
    if (!ablage.getProperty('tabelle')) return bericht;
    const inhalte = inhalteTabelle_();
    const events = inhalte.getSheetByName('Events');
    const kopf = kopfzeile_(events);
    const zeilen = events.getDataRange().getDisplayValues();
    const spalte = (name) => spalte_(kopf, name) - 1;

    antwortblaetter_().forEach(({ sheet, formularId }) => {
      const link = ablage.getProperty(`link:${formularId}`);
      // Verbunden über den Link, damit ein Event umbenannt werden darf
      const nr = zeilen.findIndex((z, i) => i > 0 && link && z[spalte('Link zur Anmeldung')].trim() === link);
      if (nr < 0) {
        bericht.push(`${sheet.getName()}: Der Link zu diesem Formular steht bei keinem Event.`);
        return;
      }
      const plaetze = parseInt(zeilen[nr][spalte('Plätze')], 10) || Infinity;

      const [antwortkopf, ...antworten] = sheet.getDataRange().getDisplayValues();
      const ergebnis = werteAus(antwortkopf, antworten, plaetze);
      ergebnis.neu.forEach(({ index, status }) => {
        sheet.getRange(index + 2, antwortkopf.indexOf(SPALTE_STATUS) + 1).setValue(status);
      });
      summenEintragen_(inhalte.getSheetByName('Anmeldungen'), zeilen[nr][spalte('Event')].trim(), ergebnis);

      const voll = ergebnis.hobby + ergebnis.liga >= plaetze;
      if (voll && zeilen[nr][spalte(SPALTE_STATUS)] === 'anmeldung offen') {
        events.getRange(nr + 1, spalte(SPALTE_STATUS) + 1).setValue('ausgebucht');
      }
      bestaetigungAnpassen_(formularId, voll, ablage);
      bericht.push(
        `${zeilen[nr][spalte('Event')].trim()}: Hobby ${ergebnis.hobby}, Liga ${ergebnis.liga}, davon Damen ${ergebnis.damen}`
      );
    });
    // Sofort schreiben: Sonst wartet die letzte Zahl, bis jemand das Meldungsfenster schließt
    SpreadsheetApp.flush();
    return bericht;
  } finally {
    sperre.releaseLock();
  }
}

/**
 * Reine Auswertung ohne Google-Zugriff: Wer noch keinen Status hat, bekommt in der
 * Reihenfolge der Anmeldung einen Platz oder kommt auf die Warteliste.
 */
function werteAus(kopf, antworten, plaetze) {
  const spalte = (name) => {
    const i = kopf.findIndex((k) => k.trim() === name);
    if (i < 0) throw new Error(`In den Antworten fehlt die Spalte „${name}“. Wurde die Frage umbenannt?`);
    return i;
  };
  const [s, k, d] = [spalte(SPALTE_STATUS), spalte(FRAGE_KLASSE), spalte(FRAGE_DAMEN)];
  const echte = antworten.map((zeile, index) => ({ zeile, index })).filter(({ zeile }) => zeile[0]);

  const belegt = echte.filter(({ zeile }) => BELEGT.includes(zeile[s]));
  const neu = [];
  echte
    .filter(({ zeile }) => !zeile[s])
    .forEach((eintrag) => {
      const frei = belegt.length < plaetze;
      neu.push({ index: eintrag.index, status: frei ? 'angemeldet' : 'Warteliste' });
      if (frei) belegt.push(eintrag);
    });

  const zaehle = (i, wert) => belegt.filter(({ zeile }) => zeile[i] === wert).length;
  return { neu, hobby: zaehle(k, 'Hobby'), liga: zaehle(k, 'Liga'), damen: zaehle(d, 'Ja') };
}

/** Schreibt die Summen in die Zeile des Events oder legt sie an. */
function summenEintragen_(blatt, event, { hobby, liga, damen }) {
  const kopf = kopfzeile_(blatt);
  const namen = blatt.getRange(1, spalte_(kopf, 'Event'), blatt.getMaxRows()).getDisplayValues().map(([n]) => n.trim());
  let zeile = namen.indexOf(event);
  if (zeile < 1) zeile = namen.findIndex((n, i) => i > 0 && !n);
  if (zeile < 1) zeile = blatt.insertRowAfter(blatt.getMaxRows()).getMaxRows() - 1;
  Object.entries({ Event: event, Hobby: hobby, Liga: liga, Damen: damen }).forEach(([name, wert]) => {
    const zelle = blatt.getRange(zeile + 1, spalte_(kopf, name));
    if (zelle.getValue() !== wert) zelle.setValue(wert);
  });
}

/** Sagt nach dem Absenden ehrlich, ob es noch Plätze gibt. */
function bestaetigungAnpassen_(formularId, voll, ablage) {
  const schluessel = `voll:${formularId}`;
  if ((ablage.getProperty(schluessel) === 'ja') === voll) return;
  FormApp.openById(formularId).setConfirmationMessage(
    voll
      ? 'Danke! Zurzeit sind alle Plätze vergeben, du stehst auf der Warteliste. Wir melden uns, sobald ein Platz frei wird.'
      : 'Danke, deine Anmeldung ist da! Du bekommst eine E-Mail mit den Zahlungsdaten.'
  );
  ablage.setProperty(schluessel, voll ? 'ja' : 'nein');
}

// --------------------------------------------------------------------- Helfer

/**
 * Die Tabelle „Inhalte“. Bei einer neuen Anmeldung ist für Google die private Tabelle
 * die aktive, deshalb merken wir uns die Kennung, sobald „Inhalte“ einmal offen war.
 */
function inhalteTabelle_() {
  const ablage = PropertiesService.getScriptProperties();
  const aktiv = SpreadsheetApp.getActiveSpreadsheet();
  if (aktiv && aktiv.getSheetByName('Events')) {
    if (ablage.getProperty('inhalte') !== aktiv.getId()) ablage.setProperty('inhalte', aktiv.getId());
    return aktiv;
  }
  const id = ablage.getProperty('inhalte');
  if (!id) throw new Error('Bitte in „Inhalte“ einmal „Webseite“ → „Anmeldezahlen aktualisieren“ wählen.');
  return SpreadsheetApp.openById(id);
}

/** Alle Tabs der privaten Tabelle, die zu einem Formular gehören. */
function antwortblaetter_() {
  const id = PropertiesService.getScriptProperties().getProperty('tabelle');
  return SpreadsheetApp.openById(id)
    .getSheets()
    .filter((sheet) => sheet.getFormUrl())
    .map((sheet) => ({ sheet, formularId: FormApp.openByUrl(sheet.getFormUrl()).getId() }));
}

function kopfzeile_(blatt) {
  return blatt.getRange(1, 1, 1, blatt.getLastColumn()).getDisplayValues()[0].map((name) => name.trim());
}

function spalte_(kopf, name) {
  const i = kopf.indexOf(name);
  if (i < 0) throw new Error(`Die Spalte „${name}“ fehlt. Bitte die Überschriften nicht umbenennen.`);
  return i + 1;
}

function melde_(titel, text) {
  const ui = SpreadsheetApp.getUi();
  ui.alert(titel, text, ui.ButtonSet.OK);
}
