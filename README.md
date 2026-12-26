# Dartivo Website

Statische Webseite für die Dartivo-Dartturniere, gebaut mit SvelteKit und gehostet auf GitHub Pages. Die Inhalte kommen aus einem Google Sheet.

Stand: Entwurf mit Platzhaltern für das Feedback des Auftraggebers. Die offenen Punkte stehen in [docs/anforderungen.md](docs/anforderungen.md).

## So kommen die Daten auf die Seite

1. Inhalte im Google Sheet ändern.
2. Die GitHub Action läuft täglich gegen 4 bis 5 Uhr, bei jedem Push auf `main` und auf Knopfdruck (Actions → „Seite bauen und veröffentlichen“ → Run workflow).
3. `scripts/sync-data.ts` lädt alle Tabs und prüft sie. Bei Fehlern, etwa einem ungültigen Datum, bricht der Lauf mit einer Meldung ab und die bisherige Seite bleibt online.

## Lokal entwickeln

Benötigt Node 24.

```bash
npm install
npm run dev
```

Ohne `GOOGLE_SHEET_ID` nutzt die Seite die Beispieldaten aus `data/vorlage`. Für echte Daten `.env.example` nach `.env` kopieren und die ID eintragen.

## Struktur

| Pfad | Inhalt |
| --- | --- |
| `src/routes` | Startseite und `/turniere/[id]` |
| `src/lib/components` | `layout`, `sections` (Seitenabschnitte), `ui` (Bausteine) |
| `src/app.css` | Farben, Schriften und Abstände |
| `src/lib/data/schema.ts` | Datenmodell: ein Schema pro Tab |
| `scripts/sync-data.ts` | Google Sheet → geprüftes JSON |
| `data/vorlage` | CSV-Vorlagen für das Sheet, zugleich Beispieldaten |
| `data/tabs.json` | Zuordnung Tab → `gid` |
| `static/images` | Bilder der Orte und Logos der Partner |

## Entwurf veröffentlichen

Ohne Sheet bricht die Action ab, damit keine Beispieldaten versehentlich live gehen. Für einen Entwurf zum Zeigen die Repository-Variable `ENTWURF` auf `ja` setzen. Die Seite zeigt dann oben einen roten Hinweis und bittet Suchmaschinen, sie nicht aufzunehmen. Sobald `GOOGLE_SHEET_ID` gesetzt ist, verschwindet der Hinweis.

## Google Sheet einrichten

1. Neues Google Sheet anlegen und jede Datei aus `data/vorlage` als eigenen Tab importieren (Datei → Importieren → „Neues Tabellenblatt einfügen“).
2. Freigabe auf „Jeder mit dem Link: Betrachter“ stellen.
3. Die `gid` jedes Tabs (steht in der URL hinter `gid=`) als Text in `data/tabs.json` eintragen, z. B. `"turniere": "123456"`.
4. In GitHub unter Settings → Secrets and variables → Actions → Variables `GOOGLE_SHEET_ID` anlegen.
5. In GitHub unter Settings → Pages als Source „GitHub Actions“ wählen.

**Wichtig:** Das Sheet ist mit dem Link für alle lesbar. Namen, E-Mail-Adressen und Zahlungsdaten der Teilnehmer gehören nicht hinein, nur die Anzahl.

Hinweise zu den Spalten:

- `sichtbar`: `nein` blendet eine Zeile aus.
- `status`: `geplant`, `anmeldung offen`, `ausgebucht` oder `beendet`.
- `ort_id` verweist auf die `id` im Tab `orte`, `turnier_id` auf die `id` im Tab `turniere`.
- `turnier_id` im Tab `speisen`: leer lassen, wenn es das Gericht bei allen Turnieren gibt.
- `modus`: eine Zeile pro Regel (Zeilenumbruch in der Zelle mit Alt/Option + Enter).
- `anmeldung_url`: bleibt sie leer, öffnet der Anmeldeknopf eine E-Mail.
- `darthelfer_url`: Link zur Teilnehmerübersicht des Turniers bei Darthelfer. Bleibt er leer, fehlt der Knopf.
- `bilder` und `logo`: Dateinamen aus `static/images/orte` bzw. `static/images/partner`, mehrere durch Komma getrennt.

## Teilnehmerstand automatisch übernehmen

Die Summen werden in der privaten Anmeldeliste gebildet. Nur dieser Summen-Tab wird ins öffentliche Sheet übernommen.

1. In der Anmeldeliste einen Tab `Summen` anlegen, mit den Überschriften `turnier_id`, `hobby`, `liga`, `damen` in Zeile 1 und einer Zeile pro Turnier. Die Zahlen liefert `ZÄHLENWENNS`. Beispiel, Tab- und Spaltennamen sind noch anzupassen:

   ```
   =ZÄHLENWENNS(Anmeldungen!C:C; "Hobby")
   ```

2. Im öffentlichen Sheet den Tab `teilnehmerstand` leeren und in Zelle A1 eintragen:

   ```
   =IMPORTRANGE("<URL der Anmeldeliste>"; "Summen!A1:D10")
   ```

3. Den Zugriff einmalig in der Zelle bestätigen.

Das öffentliche Sheet sollten nur Personen bearbeiten, die auch die Anmeldeliste sehen dürfen: Die Bestätigung gilt für die ganze Liste, nicht nur für den Tab `Summen`. Schlägt die Verknüpfung fehl, bricht der Build ab und die bisherige Seite bleibt online.

## Gut zu wissen

GitHub schaltet zeitgesteuerte Workflows in öffentlichen Repositories nach 60 Tagen ohne Aktivität ab. Sie lassen sich im Actions-Tab wieder einschalten.
