import { naechstesTurnier } from '#lib/data/anzeige.ts';
import { inhalte } from '#lib/server/inhalte.ts';

export const load = () => {
	const { turniere, orte, teilnehmerstand, speisen, faq, stand } = inhalte;
	return {
		turniere,
		orte,
		teilnehmerstand,
		speisen,
		faq,
		naechstes: naechstesTurnier(turniere, stand)
	};
};
