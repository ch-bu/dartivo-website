import type { Einstellungen, SyncErgebnis } from '#lib/data/schema.ts';
import daten from '#lib/data/generated/inhalte.json';

/**
 * Geprüfte Inhalte aus dem letzten Sync. Über `unknown`, weil TypeScript den Typ sonst
 * aus den aktuellen Daten ableitet und der Check dann vom Inhalt des Sheets abhinge.
 */
export const inhalte = daten as unknown as SyncErgebnis;

export const einstellungen: Einstellungen = Object.fromEntries(
	inhalte.einstellungen.map(({ schluessel, wert }) => [schluessel, wert])
);
