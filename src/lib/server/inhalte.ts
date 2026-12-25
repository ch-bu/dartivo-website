import type { Inhalte } from '#lib/data/schema.ts';
import daten from '#lib/data/generated/inhalte.json';

/** Geprüfte Inhalte aus dem letzten Sync. */
export const inhalte = daten as Inhalte;
