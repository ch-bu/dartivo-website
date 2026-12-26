import { error } from '@sveltejs/kit';
import { inhalte, kommende, vergangene } from '#lib/server/inhalte.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

const turniere = [...kommende, ...vergangene];

export const entries: EntryGenerator = () => turniere.map(({ id }) => ({ id }));

export const load: PageServerLoad = ({ params }) => {
	const turnier = turniere.find((t) => t.id === params.id);
	const ort = inhalte.orte.find((o) => o.id === turnier?.ort_id);
	if (!turnier || !ort) error(404, 'Turnier nicht gefunden');

	const gilt = ({ turniere }: { turniere: string[] }) =>
		!turniere.length || turniere.includes(turnier.id);
	return {
		turnier,
		ort,
		anmeldestand: inhalte.anmeldungen.find((a) => a.turnier_id === turnier.id) ?? null,
		essen: inhalte.essen.filter(gilt),
		partner: inhalte.partner.filter(gilt)
	};
};
