# Anforderungen

## Bekannt

- Drei Turniere: Buch, Gerlenhofen und Burgau
- Turnierinfos und Bilder der Location je Turnier
- Darstellung der Werbepartner auf den Turnierseiten, nicht auf der Startseite
- Zwei Knöpfe je Turnier: Anmeldung und Teilnehmerübersicht bei Darthelfer (externer Dienst, nur verlinkt)
- Essen und Trinken je Turnier auf der Turnierseite, nicht auf der Startseite
- Statische Seite auf GitHub Pages, Inhalte einfach pflegbar, täglicher Build
- Svelte mit Modulen und Komponenten
- Teilnehmerstand wird einmal täglich aktualisiert (Tab `teilnehmerstand`), keine Live-Einbindung. Die Zahlen kommen automatisch aus der Anmeldeliste (siehe README). Die Seite zeigt dazu das Datum des Stands.

## Inhalte der bisherigen Seite

Quelle: https://sites.google.com/view/dartivo/startseite (Stand 25.12.2026)

| Inhalt | Ziel in der neuen Struktur |
| --- | --- |
| Plakat, Datum, Einlass, Startgeld, Modus | Tab `turniere` |
| Hinweis „ausgebucht“ und Warteliste | `status` in `turniere`, `hinweis` in `einstellungen` |
| Foto des Dorfstadls, Hallenplan, Karte | Tab `orte` |
| Speisekarte der Metzgerei Thoma | Tab `speisen` |
| Partner mit Adressen und Logos | Tab `partner` |
| 7 Fragen und Antworten | Tab `faq` |
| E-Mail, Telefon, Social Media, QR-Codes | Tab `einstellungen` |
| Countdown | noch offen |
| Teilnehmerstand (Google Apps Script, minütlich) | Tab `teilnehmerstand`, täglich |

Speisekarte, FAQ und Partner sind in `data/vorlage` übernommen und sprachlich geglättet. Platzhalter sind: alle Termine, Startgeld und Teilnehmerzahlen, die Hallen in Gerlenhofen und Burgau, Darthelfer-Links (führen zur Startseite von Darthelfer), Fotos, Logos, Telefonnummer, Impressum und Datenschutz.

## Offen

### Turniere
1. Termine, Uhrzeiten, Startgeld und Teilnehmerzahl für Buch, Gerlenhofen und Burgau?
2. Name und Adresse der Locations in Gerlenhofen und Burgau?
3. Bleibt das 1. Turnier vom 21.11.2026 als Rückblick mit Fotos oder Ergebnissen?
4. Gelten FAQ und Partner für alle Turniere oder je Turnier? Wer liefert Essen und Getränke in Gerlenhofen und Burgau?

### Anmeldung und Teilnehmerstand
5. Wie läuft die Anmeldung: bestehendes Google-Formular verlinken oder einbetten?
6. Wie ist die Anmeldeliste aufgebaut (Spaltenüberschriften, eine Liste pro Turnier oder eine gemeinsame)? Zählen alle Anmeldungen oder nur bezahlte, und wie sind Absagen und Warteliste markiert?

### Pflege
7. Wer pflegt das Sheet, und reicht täglich plus Knopf in GitHub? Alternative: ein „Veröffentlichen“-Menü direkt im Sheet.
8. Bilder ins Repo legen oder über einen Google-Drive-Ordner pflegen?

### Gestaltung
9. Stil der Plakate übernehmen (Schwarz, Gold, Rot) oder neu gestalten? Gibt es ein Logo?
10. Bildrechte und Originaldateien der Logos und Fotos vorhanden?

### Technik und Recht
11. Eigene Domain oder `<name>.github.io`?
12. GitHub-Konto und öffentliches Repo? Private Repos brauchen für Pages einen bezahlten Tarif.
13. Angaben für Impressum und Datenschutz? Google Maps erst nach Klick laden?
