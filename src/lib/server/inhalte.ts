import type { Inhalte, Turnier } from '#lib/data/schema.ts';
import daten from '#lib/data/generated/inhalte.json';

/**
 * Geprüfte Inhalte aus dem letzten Sync. Über `unknown`, weil TypeScript den Typ sonst
 * aus den aktuellen Daten ableitet und der Check dann vom Inhalt der Tabelle abhinge.
 */
export const inhalte = daten as unknown as Inhalte;

/** Nach dem Turniertag gilt ein Event als beendet, ohne dass jemand den Status ändert. */
const turniere: Turnier[] = inhalte.turniere.map((t) =>
	t.datum && t.datum < inhalte.stand ? { ...t, status: 'beendet' } : t
);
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
