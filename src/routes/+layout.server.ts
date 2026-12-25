import { einstellungen, inhalte } from '#lib/server/inhalte.ts';

export const load = () => ({ einstellungen, entwurf: inhalte.entwurf, stand: inhalte.stand });
