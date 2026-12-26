/**
 * Holt alle Tabs aus dem Google Sheet, prüft sie und schreibt
 * src/lib/data/generated/inhalte.json. Bei einem Fehler bricht der Build ab,
 * die zuletzt veröffentlichte Seite bleibt dann unverändert online.
 */
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import Papa from 'papaparse';
import { schemas, type Inhalte, type SyncErgebnis, type TabName } from '../src/lib/data/schema.ts';

const wurzel = new URL('../', import.meta.url);
const zielordner = new URL('src/lib/data/generated/', wurzel);
const sheetId = process.env.GOOGLE_SHEET_ID?.trim();
const tabNamen = Object.keys(schemas) as TabName[];

async function ladeCsv(tab: TabName, gid: string | null): Promise<string> {
	if (!sheetId) return readFile(new URL(`data/vorlage/${tab}.csv`, wurzel), 'utf8');
	if (gid === null) throw new Error(`${tab}: In data/tabs.json fehlt die gid.`);

	const url = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${gid}`;
	const antwort = await fetch(url, { signal: AbortSignal.timeout(30_000) });
	// Nicht freigegebene Sheets liefern eine HTML-Anmeldeseite statt CSV.
	if (!antwort.ok || !antwort.headers.get('content-type')?.includes('text/csv')) {
		throw new Error(
			`${tab}: Sheet nicht lesbar (HTTP ${antwort.status}). Freigabe „Jeder mit dem Link“ und gid prüfen.`
		);
	}
	return antwort.text();
}

function pruefe(tab: TabName, csv: string) {
	const { data, meta } = Papa.parse<Record<string, string>>(csv, {
		header: true,
		skipEmptyLines: 'greedy',
		transformHeader: (name) => name.trim().toLowerCase(),
		transform: (wert) => wert.trim()
	});

	const fehlend = Object.keys(schemas[tab].shape).filter((s) => !meta.fields?.includes(s));
	if (fehlend.length) throw new Error(`${tab}: Spalten fehlen: ${fehlend.join(', ')}`);

	const fehler: string[] = [];
	const zeilen: unknown[] = [];
	data.forEach((zeile, i) => {
		if (zeile.sichtbar?.toLowerCase() === 'nein') return;
		const ergebnis = schemas[tab].safeParse(zeile);
		if (ergebnis.success) zeilen.push(ergebnis.data);
		else
			for (const { path, message } of ergebnis.error.issues) {
				const spalte = String(path[0]);
				fehler.push(`${tab}, Eintrag ${i + 1}, Spalte „${spalte}“: „${zeile[spalte] ?? ''}“ ${message}`);
			}
	});
	if (fehler.length) throw new Error(fehler.join('\n'));
	return zeilen;
}

/** Prüft, was ein einzelner Tab nicht wissen kann: Verweise, doppelte ids, Bilddateien. */
function pruefeZusammenhang({ orte, turniere, teilnehmerstand, partner, speisen }: Inhalte) {
	const fehler: string[] = [];
	const ortIds = orte.map((o) => o.id);
	const turnierIds = turniere.map((t) => t.id);

	for (const [tab, ids] of [['orte', ortIds], ['turniere', turnierIds]] as const) {
		for (const id of new Set(ids.filter((id, i) => ids.indexOf(id) !== i))) {
			fehler.push(`${tab}: id „${id}“ kommt mehrfach vor`);
		}
	}
	for (const t of turniere) {
		if (!ortIds.includes(t.ort_id)) fehler.push(`turniere, „${t.id}“: Ort „${t.ort_id}“ fehlt im Tab orte`);
	}
	for (const [tab, zeilen] of [['teilnehmerstand', teilnehmerstand], ['speisen', speisen]] as const) {
		for (const id of new Set(zeilen.map((z) => z.turnier_id))) {
			// Kein Abbruch: Das Turnier kann absichtlich auf „sichtbar = nein“ stehen.
			if (id && !turnierIds.includes(id)) console.warn(`${tab}: kein sichtbares Turnier „${id}“`);
		}
	}

	const bilder = [
		...orte.flatMap((o) => o.bilder.map((datei) => `orte/${datei}`)),
		...partner.flatMap((p) => (p.logo ? [`partner/${p.logo}`] : []))
	];
	for (const bild of bilder) {
		if (!existsSync(new URL(`static/images/${bild}`, wurzel))) fehler.push(`Bild fehlt: static/images/${bild}`);
	}
	if (fehler.length) throw new Error(fehler.join('\n'));
}

async function main() {
	// Verhindert, dass bei fehlender Konfiguration versehentlich Beispieldaten live gehen.
	if (!sheetId && process.env.CI && process.env.ENTWURF !== 'ja') {
		throw new Error(
			'Repository-Variable GOOGLE_SHEET_ID ist nicht gesetzt. Für einen Entwurf mit Platzhaltern ENTWURF auf „ja“ setzen.'
		);
	}

	const gids: Record<TabName, string | null> = JSON.parse(
		await readFile(new URL('data/tabs.json', wurzel), 'utf8')
	);
	const ergebnisse = await Promise.allSettled(
		tabNamen.map(async (tab) => [tab, pruefe(tab, await ladeCsv(tab, gids[tab]))] as const)
	);

	const fehler = ergebnisse.flatMap((e) => (e.status === 'rejected' ? [e.reason.message] : []));
	if (fehler.length) throw new Error(fehler.join('\n'));

	const inhalte = Object.fromEntries(
		ergebnisse.flatMap((e) => (e.status === 'fulfilled' ? [e.value] : []))
	) as Inhalte;
	pruefeZusammenhang(inhalte);

	const ergebnis: SyncErgebnis = {
		...inhalte,
		entwurf: !sheetId,
		stand: new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' })
	};
	await mkdir(zielordner, { recursive: true });
	await writeFile(new URL('inhalte.json', zielordner), JSON.stringify(ergebnis, null, '\t') + '\n');

	const quelle = sheetId ? 'Google Sheet' : 'Beispieldaten (data/vorlage)';
	console.log(`Inhalte aus ${quelle}: ${tabNamen.map((t) => `${t} ${inhalte[t].length}`).join(', ')}`);
}

main().catch((fehler) => {
	console.error(`Sync fehlgeschlagen:\n${fehler.message}`);
	process.exitCode = 1;
});
