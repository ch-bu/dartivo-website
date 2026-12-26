/**
 * Datenmodell der Seite: ein Schema pro Tab im Google Sheet.
 * Wird nur vom Sync-Skript ausgeführt. In Komponenten bitte nur die Typen
 * importieren (`import type`), damit zod nicht im Browser-Bundle landet.
 */
import { z } from 'zod';

const pflicht = z.string().min(1, 'darf nicht leer sein');
const text = z.string().transform((wert) => wert || null);

/** Leere Zellen werden zu null, alles andere prüft das übergebene Schema. */
const optional = <T extends z.ZodType>(schema: T) =>
	z.preprocess((wert) => (wert === '' ? null : wert), schema.nullable());

/** Kennung für Verweise und Adressen, z. B. /turniere/buch */
const id = z
	.string()
	.regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'darf nur Kleinbuchstaben, Ziffern und Bindestriche enthalten');

/** Akzeptiert 21.11.2026 oder 2026-11-21 und liefert immer 2026-11-21. */
const datum = z
	.string()
	.transform((wert) => {
		const de = wert.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
		return de ? `${de[3]}-${de[2].padStart(2, '0')}-${de[1].padStart(2, '0')}` : wert;
	})
	.pipe(z.iso.date('ist kein gültiges Datum (erwartet: TT.MM.JJJJ)'));

const uhrzeit = z
	.string()
	.regex(/^([01]?\d|2[0-3]):[0-5]\d$/, 'ist keine Uhrzeit (erwartet: HH:MM)');

const anzahl = z.string().regex(/^\d+$/, 'ist keine ganze Zahl').transform(Number);

/** „www.beispiel.de“ wird zu https ergänzt. */
const link = z
	.string()
	.transform((wert) => (/^[a-z]+:/i.test(wert) ? wert : `https://${wert}`))
	.pipe(z.url({ protocol: /^https?$/, error: 'ist keine gültige Webadresse' }));

/** Dateinamen, durch Komma getrennt. */
const dateien = z.string().transform((wert) =>
	wert
		.split(',')
		.map((name) => name.trim())
		.filter(Boolean)
);

export const schemas = {
	einstellungen: z.object({ schluessel: pflicht, wert: z.string() }),
	orte: z.object({ id, name: pflicht, adresse: text, beschreibung: text, bilder: dateien }),
	turniere: z.object({
		id,
		name: pflicht,
		ort_id: pflicht,
		datum: optional(datum),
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
	teilnehmerstand: z.object({ turnier_id: pflicht, hobby: anzahl, liga: anzahl, damen: anzahl }),
	partner: z.object({
		name: pflicht,
		adresse: text,
		telefon: text,
		website: optional(link),
		logo: text
	}),
	faq: z.object({ frage: pflicht, antwort: pflicht }),
	// turnier_id leer: Das Gericht gibt es bei allen Turnieren.
	speisen: z.object({ turnier_id: text, kategorie: pflicht, gericht: pflicht })
};

export type TabName = keyof typeof schemas;
export type Inhalte = { [T in TabName]: z.infer<(typeof schemas)[T]>[] };

/** Was der Sync schreibt: die Tabs plus Angaben zum Lauf. */
export type SyncErgebnis = Inhalte & {
	/** true, wenn die Inhalte aus data/vorlage stammen und nicht aus dem Sheet. */
	entwurf: boolean;
	/** Tag des Syncs, z. B. 2026-12-26 */
	stand: string;
};

export type Einstellungen = Partial<Record<string, string>>;
export type Ort = Inhalte['orte'][number];
export type Turnier = Inhalte['turniere'][number];
export type Teilnehmerstand = Inhalte['teilnehmerstand'][number];
export type Partner = Inhalte['partner'][number];
export type FaqEintrag = Inhalte['faq'][number];
export type Speise = Inhalte['speisen'][number];
