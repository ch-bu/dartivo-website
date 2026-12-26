import { naechstesTurnier } from '#lib/data/anzeige.ts';
import { inhalte } from '#lib/server/inhalte.ts';

export const load = () => {
	const { turniere, orte, teilnehmerstand, faq, stand } = inhalte;
	return {
		turniere,
		orte,
		teilnehmerstand,
		faq,
		naechstes: naechstesTurnier(turniere, stand)
	};
};
