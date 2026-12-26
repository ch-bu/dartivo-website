import { asset } from '$app/paths';

/**
 * Adresse eines Bildes aus static/images. Die Pfade schreibt scripts/bilder.ts,
 * deshalb sind sie TypeScript nicht bekannt.
 */
export const bildUrl = (pfad: string) => asset(`images/${pfad}` as Parameters<typeof asset>[0]);
