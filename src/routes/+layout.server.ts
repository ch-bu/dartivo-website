import { inhalte } from '#lib/server/inhalte.ts';

export const load = () => {
	const { impressum: _i, datenschutz: _d, ...einstellungen } = inhalte.einstellungen;
	return { einstellungen, stand: inhalte.stand };
};
