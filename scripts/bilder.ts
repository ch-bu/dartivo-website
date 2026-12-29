/**
 * Holt Fotos und Logos aus Drive, verkleinert sie und legt sie unter
 * static/images/generiert ab. Die Zuordnung läuft über die Namen:
 * „Orte/Buch“ gehört zum Ort Buch, „Orte/Buch/Sommerturnier“ zum Event Sommerturnier,
 * „Metzgerei Thoma.png“ zum Partner Metzgerei Thoma.
 */
import { mkdir, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp, { type ResizeOptions } from 'sharp';
import { kennung } from '../src/lib/data/schema.ts';
import type { DriveDatei, Google } from './google.ts';

const ziel = new URL('../static/images/generiert/', import.meta.url);
const FOTO: ResizeOptions = { width: 1600, height: 1600 };
const TITELBILD: ResizeOptions = { width: 1400, height: 1400 };
const LOGO: ResizeOptions = { width: 600, height: 400 };
const MAX_FOTOS = 12;

const istBild = (datei: DriveDatei) => datei.mimeType.startsWith('image/');
const istOrdner = (datei: DriveDatei) => datei.mimeType === 'application/vnd.google-apps.folder';
/** „dartivo_website_quadrat_….png“ im Ordner „Partner-Logos“ */
const istTitelbild = (datei: DriveDatei) => kennung(datei.name).startsWith('dartivo-website');
const ohneEndung = (name: string) => name.replace(/\.[a-z0-9]{2,5}$/i, '');

export const leereBilder = () => rm(ziel, { recursive: true, force: true });

/** Speichert als WebP und entfernt dabei Metadaten wie den Aufnahmeort. */
async function speichere(google: Google, datei: DriveDatei, name: string, groesse: ResizeOptions) {
	const url = new URL(`${name}.webp`, ziel);
	await mkdir(new URL('.', url), { recursive: true });
	const schreibe = async (quelle: string) =>
		sharp(Buffer.from(await (await google.hole(quelle)).arrayBuffer()))
			.rotate() // Drehung aus den Kameradaten übernehmen
			.resize({ ...groesse, fit: 'inside', withoutEnlargement: true })
			.webp({ quality: 80 })
			.toFile(fileURLToPath(url));
	try {
		await schreibe(`https://www.googleapis.com/drive/v3/files/${datei.id}?alt=media`);
	} catch (fehler) {
		// iPhone-Fotos (HEIC) kann sharp nicht lesen, die Vorschau von Google schon.
		if (!datei.thumbnailLink) {
			throw new Error(`Bild „${datei.name}“ ist nicht lesbar.`, { cause: fehler });
		}
		await schreibe(datei.thumbnailLink.replace(/=s\d+$/, `=s${groesse.width}`));
	}
	return `generiert/${name}.webp`;
}

async function speichereAlle(google: Google, dateien: DriveDatei[], pfad: string, ordner: string) {
	const bilder = dateien.filter(istBild);
	if (bilder.length > MAX_FOTOS) {
		console.warn(`Ordner „${ordner}“ hat ${bilder.length} Bilder, gezeigt werden ${MAX_FOTOS}.`);
	}
	return Promise.all(
		bilder.slice(0, MAX_FOTOS).map((b, i) => speichere(google, b, `${pfad}/${i + 1}`, FOTO))
	);
}

/**
 * Bilder direkt im Ordner eines Ortes zeigen die Location, Unterordner gehören zum
 * gleichnamigen Event. Liefert die Bildpfade je Ort und je Event nach Dateiname sortiert.
 */
export async function holeFotos(
	google: Google,
	ordnerId: string | undefined,
	orte: string[],
	events: { id: string; ort_id: string }[]
) {
	const fotos = { orte: new Map<string, string[]>(), events: new Map<string, string[]>() };
	if (!ordnerId) return fotos;

	const holeOrt = async (ordner: DriveDatei) => {
		const ort = kennung(ordner.name);
		if (!orte.includes(ort)) {
			console.warn(`Ordner „${ordner.name}“: Diesen Ort gibt es im Tab „Orte“ nicht.`);
			return;
		}
		const inhalt = await google.liste(ordner.id);
		fotos.orte.set(ort, await speichereAlle(google, inhalt, `orte/${ort}`, ordner.name));

		for (const unterordner of inhalt.filter(istOrdner)) {
			const pfad = `${ordner.name}/${unterordner.name}`;
			const event = events.find((e) => e.id === kennung(unterordner.name) && e.ort_id === ort);
			if (!event) {
				console.warn(`Ordner „${pfad}“: Kein sichtbares Event mit diesem Namen und Ort.`);
				continue;
			}
			const dateien = await google.liste(unterordner.id);
			fotos.events.set(event.id, await speichereAlle(google, dateien, `events/${event.id}`, pfad));
		}
	};
	await Promise.all((await google.liste(ordnerId)).filter(istOrdner).map(holeOrt));
	return fotos;
}

/** Liefert je Partner den Pfad zum Logo und das Titelbild der Startseite. */
export async function holeLogos(google: Google, ordnerId: string | undefined, partner: string[]) {
	const logos = new Map<string, string>();
	if (!ordnerId) return { logos, titelbild: null };
	const bilder = (await google.liste(ordnerId)).filter(istBild);

	// Das quadratische Format passt am besten in das Layout
	const titelbilder = bilder.filter(istTitelbild);
	const datei = titelbilder.find((b) => b.name.includes('quadrat')) ?? titelbilder[0];
	const titelbild = datei ? await speichere(google, datei, 'titelbild', TITELBILD) : null;

	const namen = partner.map(kennung);
	const passend = new Map<string, DriveDatei>();
	for (const datei of bilder.filter((b) => !istTitelbild(b))) {
		const name = kennung(ohneEndung(datei.name));
		if (namen.includes(name)) passend.set(name, datei);
		else console.warn(`Partner-Logos: Zur Datei „${datei.name}“ gibt es keinen Partner in der Tabelle.`);
	}
	await Promise.all(
		[...passend].map(async ([name, datei]) => {
			logos.set(name, await speichere(google, datei, `partner/${name}`, LOGO));
		})
	);
	return { logos, titelbild };
}
