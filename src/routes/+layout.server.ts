import { inhalte } from '#lib/server/inhalte.ts';

export const load = () => ({ einstellungen: inhalte.einstellungen, stand: inhalte.stand });
