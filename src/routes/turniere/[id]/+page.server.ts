import { error } from '@sveltejs/kit';
import { inhalte } from '#lib/server/inhalte.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () => inhalte.turniere.map(({ id }) => ({ id }));

export const load: PageServerLoad = ({ params }) => {
	const turnier = inhalte.turniere.find((t) => t.id === params.id);
	const ort = inhalte.orte.find((o) => o.id === turnier?.ort_id);
	if (!turnier || !ort) error(404, 'Turnier nicht gefunden');

	const teilnehmer = inhalte.teilnehmerstand.find((s) => s.turnier_id === turnier.id) ?? null;
	const speisen = inhalte.speisen.filter((s) => !s.turnier_id || s.turnier_id === turnier.id);
	return { turnier, ort, teilnehmer, speisen, partner: inhalte.partner };
};
