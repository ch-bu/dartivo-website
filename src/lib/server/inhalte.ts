import type { Einstellungen, SyncErgebnis } from '#lib/data/schema.ts';
import daten from '#lib/data/generated/inhalte.json';

/** Geprüfte Inhalte aus dem letzten Sync. */
export const inhalte = daten as SyncErgebnis;

export const einstellungen: Einstellungen = Object.fromEntries(
	inhalte.einstellungen.map(({ schluessel, wert }) => [schluessel, wert])
);
