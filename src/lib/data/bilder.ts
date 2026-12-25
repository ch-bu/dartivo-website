import { asset } from '$app/paths';

/**
 * Adresse eines Bildes aus static/images. Die Dateinamen kommen aus dem Sheet und
 * sind TypeScript nicht bekannt; ob es die Datei gibt, prüft scripts/sync-data.ts.
 */
export const bildUrl = (pfad: string) => asset(`images/${pfad}` as Parameters<typeof asset>[0]);
