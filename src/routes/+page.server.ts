import { inhalte, kommende, ortsnamen, vergangene } from '#lib/server/inhalte.ts';

export const load = () => {
	const { orte, anmeldungen, fragen, titelbild } = inhalte;
	return { kommende, vergangene, ortsnamen, orte, anmeldungen, fragen, titelbild };
};
