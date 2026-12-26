import type { Inhalte, Turnier } from '#lib/data/schema.ts';
import daten from '#lib/data/generated/inhalte.json';

/**
 * Geprüfte Inhalte aus dem letzten Sync. Über `unknown`, weil TypeScript den Typ sonst
 * aus den aktuellen Daten ableitet und der Check dann vom Inhalt der Tabelle abhinge.
 */
export const inhalte = daten as unknown as Inhalte;

/** Leitet ab, was sonst jemand von Hand nachpflegen müsste. */
function status({ status, datum, anmeldung_url }: Turnier): Turnier['status'] {
	if (datum && datum < inhalte.stand) return 'beendet';
	// Ohne Formular kann sich niemand anmelden: „Anmeldung öffnet bald“
	if (status === 'anmeldung offen' && !anmeldung_url) return 'geplant';
	return status;
}
const turniere: Turnier[] = inhalte.turniere.map((t) => ({ ...t, status: status(t) }));
const nachDatum = (a: Turnier, b: Turnier) => (a.datum ?? '9999').localeCompare(b.datum ?? '9999');

/** Nächstes zuerst, Events ohne Termin am Ende. */
export const kommende = turniere.filter((t) => t.status !== 'beendet').sort(nachDatum);
/** Jüngstes zuerst. */
export const vergangene = turniere
	.filter((t) => t.status === 'beendet')
	.sort(nachDatum)
	.reverse();

/** Orte mit Events, in der Reihenfolge der Tabelle: „Buch, Gerlenhofen und Burgau“ */
const mitEvents = inhalte.orte.filter((o) => turniere.some((t) => t.ort_id === o.id));
export const ortsnamen = new Intl.ListFormat('de').format(mitEvents.map((o) => o.ort));
