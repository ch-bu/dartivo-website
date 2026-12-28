/** Anmeldung bei Google mit dem Dienstkonto, ohne zusätzliche Bibliothek. */
import { createSign } from 'node:crypto';
import { readFileSync } from 'node:fs';

export interface Dienstkonto {
	client_email: string;
	private_key: string;
}

/** In der Action steckt der Schlüssel im Secret, lokal in einer Datei außerhalb des Repos. */
export function ladeDienstkonto(): Dienstkonto | null {
	const { GOOGLE_DIENSTKONTO, GOOGLE_DIENSTKONTO_DATEI } = process.env;
	const json =
		GOOGLE_DIENSTKONTO?.trim() ||
		(GOOGLE_DIENSTKONTO_DATEI && readFileSync(GOOGLE_DIENSTKONTO_DATEI, 'utf8'));
	if (!json) return null;
	try {
		const { client_email, private_key } = JSON.parse(json);
		if (client_email && private_key) return { client_email, private_key };
	} catch {
		// Fällt durch zur Meldung unten: Den Inhalt des Schlüssels nie ausgeben.
	}
	throw new Error('Der Schlüssel des Dienstkontos ist unvollständig oder kein gültiges JSON.');
}

/** Wiederholt eine Anfrage bei Netzstörungen und kurzzeitigen Fehlern von Google. */
async function frage(url: string, optionen: RequestInit): Promise<Response> {
	for (let versuch = 1; ; versuch++) {
		const letzter = versuch === 4;
		try {
			const antwort = await fetch(url, { ...optionen, signal: AbortSignal.timeout(60_000) });
			if (letzter || (antwort.status !== 429 && antwort.status < 500)) return antwort;
		} catch (fehler) {
			if (letzter) throw new Error('Google ist gerade nicht erreichbar.', { cause: fehler });
		}
		await new Promise((weiter) => setTimeout(weiter, versuch * 2000));
	}
}

/** Tauscht den Schlüssel gegen ein Zugriffstoken, das eine Stunde gilt. */
export async function holeToken(konto: Dienstkonto, scopes: string[]): Promise<string> {
	const teil = (wert: object) => Buffer.from(JSON.stringify(wert)).toString('base64url');
	const jetzt = Math.floor(Date.now() / 1000);
	const anfrage = `${teil({ alg: 'RS256', typ: 'JWT' })}.${teil({
		iss: konto.client_email,
		scope: scopes.map((s) => `https://www.googleapis.com/auth/${s}`).join(' '),
		aud: 'https://oauth2.googleapis.com/token',
		iat: jetzt,
		exp: jetzt + 3600
	})}`;
	const signatur = createSign('RSA-SHA256').update(anfrage).sign(konto.private_key, 'base64url');

	const antwort = await frage('https://oauth2.googleapis.com/token', {
		method: 'POST',
		body: new URLSearchParams({
			grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
			assertion: `${anfrage}.${signatur}`
		})
	});
	if (!antwort.ok) throw new Error(`Anmeldung bei Google fehlgeschlagen (HTTP ${antwort.status}).`);
	return (await antwort.json()).access_token;
}

export interface DriveDatei {
	id: string;
	name: string;
	mimeType: string;
	/** Von Google erzeugte JPEG-Vorschau, gibt es für alle Bildformate einschließlich HEIC. */
	thumbnailLink?: string;
}

/** Lesender Zugriff auf Drive und Tabellen. */
export class Google {
	#token: string;

	private constructor(token: string) {
		this.#token = token;
	}

	static async anmelden(konto: Dienstkonto) {
		return new Google(await holeToken(konto, ['drive.readonly', 'spreadsheets.readonly']));
	}

	async hole(url: string): Promise<Response> {
		const antwort = await frage(url, { headers: { authorization: `Bearer ${this.#token}` } });
		if (!antwort.ok) {
			const { error } = await antwort.json().catch(() => ({}));
			throw new Error(`Google meldet HTTP ${antwort.status}: ${error?.message ?? 'unbekannter Fehler'}`);
		}
		return antwort;
	}

	/** Alle Dateien und Unterordner eines Ordners, nach Namen sortiert (2 vor 10). */
	async liste(ordnerId: string): Promise<DriveDatei[]> {
		const dateien: DriveDatei[] = [];
		let seite = '';
		do {
			const suche = new URLSearchParams({
				q: `'${ordnerId}' in parents and trashed = false`,
				fields: 'nextPageToken, files(id, name, mimeType, thumbnailLink)',
				orderBy: 'name_natural',
				pageSize: '200',
				...(seite && { pageToken: seite })
			});
			const antwort = await this.hole(`https://www.googleapis.com/drive/v3/files?${suche}`);
			const { files, nextPageToken = '' } = await antwort.json();
			dateien.push(...files);
			seite = nextPageToken;
		} while (seite);
		return dateien;
	}

	/** Zellen mehrerer Tabs, so formatiert wie in der Tabelle angezeigt. */
	async zellen(tabelleId: string, tabs: string[]): Promise<string[][][]> {
		const suche = new URLSearchParams({ valueRenderOption: 'FORMATTED_VALUE' });
		for (const tab of tabs) suche.append('ranges', `'${tab}'!A:Z`);
		const antwort = await this.hole(
			`https://sheets.googleapis.com/v4/spreadsheets/${tabelleId}/values:batchGet?${suche}`
		);
		const { valueRanges } = await antwort.json();
		return valueRanges.map((bereich: { values?: string[][] }) => bereich.values ?? []);
	}
}
