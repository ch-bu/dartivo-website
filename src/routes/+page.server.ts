import { inhalte, kommende, ortsnamen, vergangene } from '#lib/server/inhalte.ts';

export const load = () => {
	const { orte, anmeldungen, fragen } = inhalte;
	return { kommende, vergangene, ortsnamen, orte, anmeldungen, fragen };
};
