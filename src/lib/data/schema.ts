/**
 * Datenmodell der Seite: ein Eintrag pro Tab in der Google-Tabelle „Inhalte“.
 * Wird nur von den Skripten ausgeführt. In Komponenten bitte nur die Typen
 * importieren (`import type`), damit zod nicht im Browser-Bundle landet.
 */
import { z } from 'zod';

/** „Bäckerei Brenner“ → „baeckerei-brenner“. Für Verweise, Adressen und Dateinamen. */
export const kennung = (name: string) =>
	name
		.normalize('NFC')
		.toLowerCase()
		.replaceAll('ä', 'ae')
		.replaceAll('ö', 'oe')
		.replaceAll('ü', 'ue')
		.replaceAll('ß', 'ss')
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');

const pflicht = z.string().min(1, 'darf nicht leer sein');
const text = z.string().transform((wert) => wert || null);

/** Leere Zellen werden zu null, alles andere prüft das übergebene Schema. */
const optional = <T extends z.ZodType>(schema: T) =>
	z.preprocess((wert) => (wert === '' ? null : wert), schema.nullable());

const verweis = pflicht.transform(kennung).pipe(z.string().min(1, 'braucht Buchstaben oder Ziffern'));

/** Leer bedeutet: gilt für alle Events. Mehrere durch Komma getrennt. */
const turnierauswahl = z.string().transform((wert) => wert.split(',').map(kennung).filter(Boolean));

/** Akzeptiert 21.11.2026 oder 2026-11-21 und liefert immer 2026-11-21. */
const datum = z
	.string()
	.transform((wert) => {
		const de = wert.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
		return de ? `${de[3]}-${de[2].padStart(2, '0')}-${de[1].padStart(2, '0')}` : wert;
	})
	.pipe(z.iso.date('ist kein gültiges Datum (erwartet: TT.MM.JJJJ)'));

const MONATE = ['jan', 'feb', 'mär', 'apr', 'mai', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dez'];

/**
 * Grober Termin wie „Oktober/November 2027“, solange der Tag nicht feststeht.
 * `von` und `bis` dienen nur zum Sortieren: „Dezember/Januar 2028“ beginnt 2027,
 * „Frühjahr 2027“ zählt als ganzes Jahr, ohne Jahreszahl steht das Event am Ende.
 */
const zeitraum = z.string().transform((wert) => {
	const text = wert.replace(/\s*\/\s*/g, ' / ');
	const jahre = wert.match(/\b20\d{2}\b/g)?.map(Number);
	if (!jahre) return { text, von: null, bis: null };

	const monate = [...wert.toLowerCase().matchAll(/\p{L}{3,}/gu)]
		.map(([wort]) => MONATE.indexOf(wort.replace('mae', 'mär').slice(0, 3)))
		.filter((monat) => monat >= 0);
	const [erster, letzter] = [monate[0] ?? 0, monate.at(-1) ?? 11];
	const bis = jahre.at(-1)!;
	const von = jahre.length > 1 ? jahre[0] : erster > letzter ? bis - 1 : bis;
	const tag = (jahr: number, monat: number, tag: number) =>
		new Date(Date.UTC(jahr, monat, tag)).toISOString().slice(0, 10);
	return { text, von: tag(von, erster, 1), bis: tag(bis, letzter + 1, 0) };
});

const uhrzeit = z
	.string()
	.regex(/^([01]?\d|2[0-3]):[0-5]\d$/, 'ist keine Uhrzeit (erwartet: HH:MM)');

const anzahl = z.string().regex(/^\d+$/, 'ist keine ganze Zahl').transform(Number);

/** „www.beispiel.de“ wird zu https ergänzt. */
const link = z
	.string()
	.transform((wert) => (/^[a-z]+:/i.test(wert) ? wert : `https://${wert}`))
	.pipe(z.url({ protocol: /^https?$/, error: 'ist keine gültige Webadresse' }));

/**
 * `titel` heißt der Tab, `spalten` ordnet unseren Feldern die Überschriften zu.
 * Zwei Felder dürfen dieselbe Spalte lesen, z. B. den Namen und die Kennung daraus.
 */
const tab = <T extends z.ZodRawShape>(
	titel: string,
	spalten: { [K in keyof T]: string },
	schema: z.ZodObject<T>,
	/** Spalten, die in der Tabelle auch fehlen dürfen. */
	freiwillig: string[] = []
) => ({ titel, spalten, schema, freiwillig });

export const tabs = {
	turniere: tab(
		'Events',
		{
			id: 'Event',
			name: 'Event',
			ort_id: 'Ort',
			datum: 'Datum',
			zeitraum: 'Zeitraum',
			einlass: 'Einlass',
			beginn: 'Beginn',
			startgeld: 'Startgeld',
			max_teilnehmer: 'Plätze',
			status: 'Status',
			beschreibung: 'Beschreibung',
			modus: 'Spielmodus',
			verpflegung: 'Text zum Essen',
			anmeldung_url: 'Link zur Anmeldung',
			darthelfer_url: 'Link zu Darthelfer'
		},
		z.object({
			id: verweis,
			name: pflicht,
			ort_id: verweis,
			datum: optional(datum),
			zeitraum: optional(zeitraum),
			einlass: optional(uhrzeit),
			beginn: optional(uhrzeit),
			startgeld: text,
			max_teilnehmer: optional(anzahl),
			status: z.enum(
				['geplant', 'anmeldung offen', 'ausgebucht', 'beendet'],
				'muss geplant, anmeldung offen, ausgebucht oder beendet sein'
			),
			beschreibung: text,
			modus: text,
			verpflegung: text,
			anmeldung_url: optional(link),
			darthelfer_url: optional(link)
		}),
		['Zeitraum']
	),
	orte: tab(
		'Orte',
		{ id: 'Ort', ort: 'Ort', name: 'Name der Halle', adresse: 'Adresse', beschreibung: 'Beschreibung' },
		z.object({ id: verweis, ort: pflicht, name: text, adresse: text, beschreibung: text })
	),
	partner: tab(
		'Partner',
		{
			name: 'Partner',
			adresse: 'Adresse',
			telefon: 'Telefon',
			website: 'Webseite',
			turniere: 'Nur bei Event'
		},
		z.object({
			name: pflicht,
			adresse: text,
			telefon: text,
			website: optional(link),
			turniere: turnierauswahl
		})
	),
	anmeldungen: tab(
		'Anmeldungen',
		{ turnier_id: 'Event', hobby: 'Hobby', liga: 'Liga', damen: 'Damen' },
		z.object({ turnier_id: verweis, hobby: anzahl, liga: anzahl, damen: anzahl })
	),
	essen: tab(
		'Essen',
		{ kategorie: 'Kategorie', gericht: 'Gericht', turniere: 'Nur bei Event' },
		z.object({ kategorie: pflicht, gericht: pflicht, turniere: turnierauswahl })
	),
	fragen: tab(
		'Fragen',
		{ frage: 'Frage', antwort: 'Antwort' },
		z.object({ frage: pflicht, antwort: pflicht })
	),
	allgemein: tab(
		'Allgemein',
		{ angabe: 'Angabe', wert: 'Wert' },
		z.object({ angabe: pflicht, wert: z.string() })
	)
};

/** Zusätzliche Spalte in allen Tabs, die Zeilen vorübergehend verbergen können. */
export const AUSBLENDEN = 'Ausblenden';

const RECHTSTEXT =
	'Platzhalter: Dieser Text folgt, sobald die Angaben des Veranstalters vorliegen.';

/**
 * Tab „Allgemein“: feste Zeilen, hier als Felder. `standard` gilt, solange die Zeile
 * in der Tabelle fehlt. Steht sie dort mit leerem Wert, bleibt das Feld leer.
 */
export const angaben: Record<
	keyof typeof einstellungenSchema.shape,
	{ name: string; standard?: string }
> = {
	email: { name: 'E-Mail' },
	telefon: { name: 'Telefon' },
	whatsapp: { name: 'WhatsApp-Kanal' },
	instagram: { name: 'Instagram' },
	facebook: { name: 'Facebook' },
	hinweis: { name: 'Hinweis auf der Startseite' },
	entwurf: { name: 'Entwurfshinweis anzeigen' },
	ueberschrift: {
		name: 'Startseite Überschrift',
		standard: 'Steeldart-Turniere für Hobby- und Ligaspieler'
	},
	einleitung: {
		name: 'Startseite Einleitung',
		standard:
			'Steeldart-Turnier in Burgau auf 20 Boards mit gutem Essen und Trinken, Musik und jeder Menge Gaudi.'
	},
	darthelfer: {
		name: 'Text Darthelfer-Knopf',
		standard: 'Teilnehmerübersicht bei Darthelfer (öffnet 3 Wochen vor Turnierbeginn)'
	},
	impressum: { name: 'Impressum', standard: RECHTSTEXT },
	datenschutz: { name: 'Datenschutz', standard: RECHTSTEXT },
	marke: { name: 'Name der Webseite', standard: 'Dartivo.Events' },
	firmenevents: {
		name: 'Firmenevents',
		standard:
			'Platzhalter: Du planst ein Dartevent für deine Firma oder deinen Verein? Hier steht bald, was wir anbieten. Schreib uns gerne schon jetzt.'
	}
};
export const einstellungenSchema = z.object({
	email: optional(z.email('ist keine gültige E-Mail-Adresse')),
	telefon: text,
	whatsapp: optional(link),
	instagram: optional(link),
	facebook: optional(link),
	hinweis: text,
	entwurf: z.enum(['ja', 'nein'], 'muss ja oder nein sein').transform((wert) => wert === 'ja'),
	ueberschrift: text,
	einleitung: text,
	darthelfer: text,
	impressum: text,
	datenschutz: text,
	marke: z.string().transform((wert) => wert || 'Dartivo.Events'),
	firmenevents: text
});

export type TabName = keyof typeof tabs;
export type Zeilen = { [T in TabName]: z.infer<(typeof tabs)[T]['schema']>[] };

/** Bildpfade relativ zu static/images, aus dem Drive-Ordner „Orte/<Ort>/<Event>“. */
export type Turnier = Zeilen['turniere'][number] & { bilder: string[] };
/** Bilder direkt aus dem Drive-Ordner „Orte/<Ort>“. */
export type Ort = Zeilen['orte'][number] & { name: string; bilder: string[] };
/** Logo aus dem Drive-Ordner „Partner-Logos“. */
export type Partner = Zeilen['partner'][number] & { logo: string | null };
export type Anmeldestand = Zeilen['anmeldungen'][number];
export type Gericht = Zeilen['essen'][number];
export type FaqEintrag = Zeilen['fragen'][number];
export type Einstellungen = z.infer<typeof einstellungenSchema>;
/** Ohne die langen Rechtstexte, die nur auf ihrer eigenen Seite gebraucht werden. */
export type Seiteneinstellungen = Omit<Einstellungen, 'impressum' | 'datenschutz'>;

/** Was der Sync schreibt und die Seiten lesen. */
export interface Inhalte {
	turniere: Turnier[];
	orte: Ort[];
	partner: Partner[];
	anmeldungen: Anmeldestand[];
	essen: Gericht[];
	fragen: FaqEintrag[];
	einstellungen: Einstellungen;
	/** Bild auf der Startseite, ohne Datei erscheint die gezeichnete Dartscheibe. */
	titelbild: string | null;
	/** Tag des Syncs, z. B. 2026-12-26 */
	stand: string;
}
