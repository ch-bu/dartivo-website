# Dartivo Website

Statische Webseite für die Dartivo-Dartturniere, gebaut mit SvelteKit und gehostet auf GitHub Pages. Alle Inhalte kommen aus einem Google-Drive-Ordner.

Die offenen Punkte stehen in [docs/anforderungen.md](docs/anforderungen.md).

## So kommen die Inhalte auf die Seite

```
Dartivo Neu/              Ordner in Google Drive
├── Inhalte               Google-Tabelle: Events, Orte, Partner, Anmeldungen, Essen, Fragen, Allgemein
├── Orte/
│   └── Buch/             Bilder der Halle, direkt im Ordner
│       └── 2. Buchi Pally Dartturnier/   Bilder des Events
└── Partner-Logos/        Datei heißt wie der Partner, z. B. „Metzgerei Thoma.png“
                          „dartivo_website_…“ ist das Titelbild der Startseite
```

1. Inhalte in der Tabelle oder in den Ordnern ändern. Wie das geht, steht im Tab „Anleitung“.
2. Die GitHub Action läuft täglich kurz nach 4 Uhr deutscher Zeit (GitHub startet sie manchmal deutlich später), bei jedem Push auf `main` und auf Knopfdruck (Actions → „Seite bauen und veröffentlichen“ → Run workflow).
3. `scripts/sync-data.ts` holt und prüft die Inhalte. Bei Fehlern bricht der Lauf mit Tab, Zeile und Spalte ab, und die bisherige Seite bleibt online. Verweise auf umbenannte oder gelöschte Events werden nur übersprungen.

**Neues Event:** eine neue Zeile im Tab „Events“. Seite, Turnierliste, „Nächstes Turnier“ und Überschrift entstehen daraus von selbst. Der Bilderordner ist freiwillig und muss genauso heißen wie das Event. Steht der Tag noch nicht fest, reicht in der Spalte „Zeitraum“ etwas wie „Oktober/November 2027“. Nach dem Eventtag rutscht es unter „Vergangene Turniere“.

Bilder werden verkleinert, in WebP umgewandelt und von Metadaten wie dem Aufnahmeort befreit. Pro Ordner erscheinen höchstens 12 Bilder, sortiert nach Dateiname.

Solange im Tab „Allgemein“ bei „Entwurfshinweis anzeigen“ `ja` steht, zeigt die Seite oben einen roten Hinweis und bittet Suchmaschinen, sie nicht aufzunehmen.

## Lokal entwickeln

Benötigt Node 24.

```bash
npm install
npm run dev
```

Ohne Schlüssel nutzt die Seite die Beispieldaten aus `data/vorlage`. Für die echten Inhalte `.env.example` nach `.env` kopieren und den Pfad zum Schlüssel des Dienstkontos eintragen. Neue Inhalte holt `npm run sync`.

## Struktur

| Pfad | Inhalt |
| --- | --- |
| `src/routes` | Startseite, `/turniere/[id]`, Impressum, Datenschutz |
| `src/lib/components` | `layout`, `sections` (Seitenabschnitte), `ui` (Bausteine) |
| `src/app.css` | Farben, Schriften und Abstände |
| `src/lib/data/schema.ts` | Datenmodell: Tabs, Spaltenüberschriften und Prüfregeln |
| `scripts` | Abruf aus Google Drive: `sync-data.ts`, `bilder.ts`, `google.ts` |
| `google` | Skript für die Anmeldeformulare, läuft bei Google und nicht hier |
| `data/drive.json` | ID des Drive-Ordners |
| `data/vorlage` | Beispieldaten, gleicher Aufbau wie die Tabelle |

Wer in der Tabelle eine Überschrift oder einen Tab umbenennt, muss das auch in `schema.ts` tun.

## Zugang zu Google

Ein Google-Dienstkonto liest den Ordner. Es braucht nur die Freigabe als „Betrachter“. Der JSON-Schlüssel liegt in GitHub als Secret `DARTIVO_MARKUS` und lokal außerhalb des Repos. Er ist wie ein Passwort und darf nie committet werden.

## Anmeldung über Google Forms

Jedes Event bekommt ein eigenes Google-Formular. Das Skript [google/Code.gs](google/Code.gs) läuft in der Tabelle „Inhalte“ und legt die Formulare an. Die Einrichtung steht in [google/EINRICHTUNG.md](google/EINRICHTUNG.md).

Die Antworten mit persönlichen Daten liegen in einer eigenen privaten Tabelle, die für das Dienstkonto **nicht** freigegeben ist. Im Tab „Anmeldungen“ stehen nur die Summen pro Event. Solange ein Event kein Formular hat, zeigt die Webseite „Anmeldung öffnet bald“.

## Gut zu wissen

GitHub schaltet zeitgesteuerte Workflows in öffentlichen Repositories nach 60 Tagen ohne Aktivität ab. Sie lassen sich im Actions-Tab wieder einschalten.
