/** Kleine Helfer für die Darstellung der Inhalte. */
import type { Turnier } from './schema.ts';

const formatiere = (optionen: Intl.DateTimeFormatOptions) => {
	const format = new Intl.DateTimeFormat('de-DE', { ...optionen, timeZone: 'UTC' });
	return (datum: string) => format.format(new Date(datum));
};

/** Samstag, 13. März 2027 */
export const datumLang = formatiere({
	weekday: 'long',
	day: 'numeric',
	month: 'long',
	year: 'numeric'
});
/** 13.03.2027 */
export const datumKurz = formatiere({ day: '2-digit', month: '2-digit', year: 'numeric' });
/** 13. März 2027 */
export const tagMonatJahr = formatiere({ day: 'numeric', month: 'long', year: 'numeric' });
/** Samstag */
export const wochentag = formatiere({ weekday: 'long' });

export const heute = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' });

export const tageBis = (datum: string) =>
	Math.round((Date.parse(datum) - Date.parse(heute())) / 86_400_000);

/** Das nächste Turnier mit Termin, sonst das erste ohne. */
export function naechstesTurnier(turniere: Turnier[], ab: string): Turnier | undefined {
	const offen = turniere.filter((t) => t.status !== 'beendet');
	return (
		offen
			.filter((t) => t.datum && t.datum >= ab)
			.sort((a, b) => a.datum!.localeCompare(b.datum!))[0] ?? offen.find((t) => !t.datum)
	);
}

export const statusText: Record<Turnier['status'], string> = {
	geplant: 'Anmeldung öffnet bald',
	'anmeldung offen': 'Anmeldung offen',
	ausgebucht: 'Ausgebucht',
	beendet: 'Beendet'
};

export const mailto = (email: string, betreff: string) =>
	`mailto:${email}?subject=${encodeURIComponent(betreff)}`;
