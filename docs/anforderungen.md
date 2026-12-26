# Anforderungen

## Bekannt

- Beliebig viele Events pro Ort, zum Start in Buch, Gerlenhofen und Burgau
- Der Veranstalter legt neue Events selbst in Google Drive an, sie erscheinen automatisch
- Turnierinfos und Bilder der Location je Turnier
- Darstellung der Werbepartner auf den Turnierseiten, nicht auf der Startseite
- Anmeldung nur über Google Forms, ein Formular pro Event, nicht per E-Mail
- Zwei Knöpfe je Turnier: Anmeldung und Teilnehmerübersicht bei Darthelfer (externer Dienst, nur verlinkt)
- Essen und Trinken je Turnier auf der Turnierseite, nicht auf der Startseite
- Statische Seite auf GitHub Pages, Inhalte einfach pflegbar, täglicher Build
- Svelte mit Modulen und Komponenten
- Teilnehmerstand wird einmal täglich aktualisiert (Tab „Anmeldungen“), keine Live-Einbindung. Die Zahlen kommen automatisch aus den Google-Formularen. Die Seite zeigt dazu das Datum des Stands.

## Inhalte der bisherigen Seite

Quelle: https://sites.google.com/view/dartivo/startseite (Stand 25.12.2026)

| Inhalt | Ziel in der neuen Struktur |
| --- | --- |
| Plakat, Datum, Einlass, Startgeld, Modus | Tab „Events“ |
| Hinweis „ausgebucht“ und Warteliste | „Status“ im Tab „Events“, „Hinweis auf der Startseite“ im Tab „Allgemein“ |
| Foto des Dorfstadls, Hallenplan, Karte | Tab „Orte“ und Ordner „Orte“ |
| Speisekarte der Metzgerei Thoma | Tab „Essen“ |
| Partner mit Adressen und Logos | Tab „Partner“ und Ordner „Partner-Logos“ |
| 7 Fragen und Antworten | Tab „Fragen“ |
| E-Mail, Telefon, Social Media, QR-Codes | Tab „Allgemein“ |
| Countdown | noch offen |
| Teilnehmerstand (Google Apps Script, minütlich) | Tab „Anmeldungen“, täglich |

Speisekarte, FAQ und Partner sind in `data/vorlage` übernommen und sprachlich geglättet. Platzhalter sind: alle Termine, Startgeld und Teilnehmerzahlen, die Hallen in Gerlenhofen und Burgau, Darthelfer-Links (führen zur Startseite von Darthelfer), Fotos, Logos, Telefonnummer, Impressum und Datenschutz.

## Offen

### Turniere
1. Termine, Uhrzeiten, Startgeld und Teilnehmerzahl für Buch, Gerlenhofen und Burgau?
2. Name und Adresse der Locations in Gerlenhofen und Burgau?
3. Das 1. Turnier vom 21.11.2026 steht unter „Vergangene Turniere“. Soll es bleiben, und gibt es Fotos oder Ergebnisse?
4. Gelten FAQ und Partner für alle Turniere oder je Turnier? Wer liefert Essen und Getränke in Gerlenhofen und Burgau?

### Anmeldung und Teilnehmerstand
5. Passen die Fragen im Musterformular (Name, E-Mail, Telefon, Spielklasse, Damenwertung, Zahlungsart, Mindestalter, Datenschutz)?
6. Sollen die Zahlungsdaten automatisch per E-Mail verschickt werden?

### Pflege
7. Soll es in der Tabelle ein Menü „Jetzt veröffentlichen“ geben, oder reicht der tägliche Lauf?
8. Sollen Fehlermeldungen des Syncs in der Tabelle erscheinen?

### Gestaltung
9. Stil der Plakate übernehmen (Schwarz, Gold, Rot) oder neu gestalten? Gibt es ein Logo?
10. Bildrechte und Originaldateien der Logos und Fotos vorhanden?

### Technik und Recht
11. Eigene Domain oder `<name>.github.io`?
12. GitHub-Konto und öffentliches Repo? Private Repos brauchen für Pages einen bezahlten Tarif.
13. Angaben für Impressum und Datenschutz? Google Maps erst nach Klick laden?
