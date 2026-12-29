/**
 * Holt die Inhalte aus Google Drive, prüft sie und schreibt
 * src/lib/data/generated/inhalte.json sowie die Bilder. Bei einem Fehler bricht
 * der Build ab, die zuletzt veröffentlichte Seite bleibt dann unverändert online.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import Papa from 'papaparse';
import {
	AUSBLENDEN,
	angaben,
	einstellungenSchema,
	kennung,
	tabs,
	type Inhalte,
	type TabName,
	type Zeilen
} from '../src/lib/data/schema.ts';
import { holeFotos, holeLogos, leereBilder } from './bilder.ts';
import { Google, ladeDienstkonto, type DriveDatei } from './google.ts';

const wurzel = new URL('../', import.meta.url);
const zielordner = new URL('src/lib/data/generated/', wurzel);
const tabNamen = Object.keys(tabs) as TabName[];
type Zellen = Record<TabName, string[][]>;

async function ladeVorlage(): Promise<Zellen> {
	const eintraege = tabNamen.map(async (tab) => {
		const csv = await readFile(new URL(`data/vorlage/${tabs[tab].titel.toLowerCase()}.csv`, wurzel), 'utf8');
		return [tab, Papa.parse<string[]>(csv).data];
	});
	return Object.fromEntries(await Promise.all(eintraege));
}

async function ladeTabelle(google: Google, inhaltDesOrdners: DriveDatei[]): Promise<Zellen> {
	const tabelle = inhaltDesOrdners.find(
		(d) => d.name.trim() === 'Inhalte' && d.mimeType === 'application/vnd.google-apps.spreadsheet'
	);
	if (!tabelle) throw new Error('Im Drive-Ordner fehlt die Google-Tabelle „Inhalte“.');
	const titel = tabNamen.map((tab) => tabs[tab].titel);
	try {
		const zellen = await google.zellen(tabelle.id, titel);
		return Object.fromEntries(tabNamen.map((tab, i) => [tab, zellen[i]])) as Zellen;
	} catch (fehler) {
		if (String(fehler).includes('Unable to parse range')) {
			throw new Error(`Ein Tab fehlt oder wurde umbenannt. Erwartet werden: ${titel.join(', ')}.`);
		}
		throw fehler;
	}
}

/** Fehler ohne Dopplungen, falls zwei Felder dieselbe Spalte lesen. */
type Fehler = Set<string>;

/** Prüft einen Tab und sammelt alle Fehler mit Zeilennummer. */
function pruefe<T extends TabName>(
	tab: T,
	zellen: string[][],
	fehler: Fehler,
	verborgen: Set<string>
): Zeilen[T] {
	const { titel, schema, freiwillig } = tabs[tab];
	const spalten = Object.entries(tabs[tab].spalten) as [string, string][];
	const kopf = (zellen[0] ?? []).map((name) => name.trim());

	const fehlend = spalten
		.map(([, name]) => name)
		.filter((name) => !kopf.includes(name) && !freiwillig.includes(name));
	if (fehlend.length) {
		fehler.add(`Tab „${titel}“: Es fehlen die Spalten ${fehlend.join(', ')}.`);
		return [] as unknown as Zeilen[T];
	}

	const ergebnis: unknown[] = [];
	zellen.slice(1).forEach((zeile, i) => {
		const wert = (name: string) => (zeile[kopf.indexOf(name)] ?? '').trim();
		const eintrag = Object.fromEntries(spalten.map(([feld, name]) => [feld, wert(name)]));
		if (Object.values(eintrag).every((w) => !w)) return;
		if (/^(true|wahr|ja|x)$/i.test(wert(AUSBLENDEN))) {
			if (tab === 'turniere') verborgen.add(kennung(eintrag.id));
			return;
		}

		// Ohne die erste Spalte (Event, Ort, Partner …) ist nicht klar, wozu die Zeile gehört.
		if (!wert(spalten[0][1])) {
			console.warn(`Tab „${titel}“, Zeile ${i + 2}: „${spalten[0][1]}“ ist leer, die Zeile wird übersprungen.`);
			return;
		}

		const geprueft = schema.safeParse(eintrag);
		if (geprueft.success) ergebnis.push(geprueft.data);
		else
			for (const { path, message } of geprueft.error.issues) {
				const feld = String(path[0]);
				const name = spalten.find(([f]) => f === feld)?.[1];
				fehler.add(`Tab „${titel}“, Zeile ${i + 2}, ${name}: „${eintrag[feld]}“ ${message}.`);
			}
	});
	return ergebnis as Zeilen[T];
}

function pruefeEinstellungen(zeilen: Zeilen['allgemein'], fehler: Fehler) {
	const werte = Object.fromEntries(
		Object.entries(angaben).map(([feld, { name, standard = '' }]) => [
			feld,
			zeilen.find((z) => z.angabe === name)?.wert ?? standard
		])
	);
	const geprueft = einstellungenSchema.safeParse(werte);
	if (geprueft.success) return geprueft.data;
	for (const { path, message } of geprueft.error.issues) {
		const feld = path[0] as keyof typeof angaben;
		fehler.add(`Tab „Allgemein“, ${angaben[feld].name}: „${werte[feld]}“ ${message}.`);
	}
}

/** Prüft, was ein einzelner Tab nicht wissen kann: Verweise und doppelte Namen. */
function pruefeZusammenhang(zeilen: Zeilen, fehler: Fehler, verborgen: Set<string>) {
	const orte = zeilen.orte.map((o) => o.id);
	const turniere = zeilen.turniere.map((t) => t.id);

	for (const [titel, ids] of [['Orte', orte], ['Events', turniere]] as const) {
		for (const id of new Set(ids.filter((id, i) => ids.indexOf(id) !== i))) {
			fehler.add(`Tab „${titel}“: „${id}“ kommt mehrfach vor.`);
		}
	}
	for (const t of zeilen.turniere) {
		if (!orte.includes(t.ort_id)) {
			fehler.add(`Tab „Events“, ${t.name}: Der Ort „${t.ort_id}“ fehlt im Tab „Orte“.`);
		}
	}
	const verweise = {
		Anmeldungen: zeilen.anmeldungen.map((a) => a.turnier_id),
		Essen: zeilen.essen.flatMap((e) => e.turniere),
		Partner: zeilen.partner.flatMap((p) => p.turniere)
	};
	// Nur ein Hinweis: Nach einer Umbenennung bleibt oft der alte Name stehen. Solche
	// Einträge erscheinen bei keinem Event, sollen aber nicht die ganze Seite aufhalten.
	for (const [titel, ids] of Object.entries(verweise)) {
		for (const id of new Set(ids)) {
			if (!turniere.includes(id) && !verborgen.has(id)) {
				console.warn(
					`Tab „${titel}“: Das Event „${id}“ fehlt im Tab „Events“ und wird übersprungen. Wurde es umbenannt?`
				);
			}
		}
	}
}

async function main() {
	const konto = ladeDienstkonto();
	// Verhindert, dass bei fehlender Konfiguration Beispieldaten live gehen.
	if (!konto && process.env.CI) throw new Error('Das Secret mit dem Dienstkonto ist nicht gesetzt.');

	const google = konto && (await Google.anmelden(konto));
	const { ordner } = JSON.parse(await readFile(new URL('data/drive.json', wurzel), 'utf8'));
	const imOrdner = google ? await google.liste(ordner) : [];
	const zellen = google ? await ladeTabelle(google, imOrdner) : await ladeVorlage();

	const fehler: Fehler = new Set();
	const verborgen = new Set<string>();
	const zeilen = Object.fromEntries(
		tabNamen.map((tab) => [tab, pruefe(tab, zellen[tab], fehler, verborgen)])
	) as unknown as Zeilen;
	const einstellungen = pruefeEinstellungen(zeilen.allgemein, fehler);
	if (!fehler.size) pruefeZusammenhang(zeilen, fehler, verborgen);
	if (fehler.size || !einstellungen) throw new Error([...fehler].join('\n'));

	await leereBilder();
	const unterordner = (name: string) => imOrdner.find((d) => d.name.trim() === name)?.id;
	const [fotos, { logos, titelbild }] = google
		? await Promise.all([
				holeFotos(google, unterordner('Orte'), zeilen.orte.map((o) => o.id), zeilen.turniere),
				holeLogos(google, unterordner('Partner-Logos'), zeilen.partner.map((p) => p.name))
			])
		: [{ orte: new Map<string, string[]>(), events: new Map<string, string[]>() }, { logos: new Map<string, string>(), titelbild: null }];

	const { anmeldungen, essen, fragen } = zeilen;
	const inhalte: Inhalte = {
		turniere: zeilen.turniere.map((t) => ({ ...t, bilder: fotos.events.get(t.id) ?? [] })),
		orte: zeilen.orte.map((o) => ({ ...o, name: o.name ?? o.ort, bilder: fotos.orte.get(o.id) ?? [] })),
		partner: zeilen.partner.map((p) => ({ ...p, logo: logos.get(kennung(p.name)) ?? null })),
		anmeldungen,
		essen,
		fragen,
		// Ohne Google sind es immer Beispieldaten.
		einstellungen: { ...einstellungen, entwurf: einstellungen.entwurf || !google },
		titelbild,
		stand: new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' })
	};
	await mkdir(zielordner, { recursive: true });
	await writeFile(new URL('inhalte.json', zielordner), JSON.stringify(inhalte, null, '\t') + '\n');

	const anzahl = tabNamen.map((t) => `${tabs[t].titel} ${zeilen[t].length}`).join(', ');
	const bilder = [...fotos.orte.values(), ...fotos.events.values()].flat().length + logos.size + (titelbild ? 1 : 0);
	console.log(`Inhalte aus ${google ? 'Google Drive' : 'data/vorlage'}: ${anzahl}, Bilder ${bilder}`);
}

main().catch((fehler) => {
	console.error(`Sync fehlgeschlagen:\n${fehler.message}`);
	process.exitCode = 1;
});
