<script lang="ts">
	import Faq from '#lib/components/sections/Faq.svelte';
	import Firmenevents from '#lib/components/sections/Firmenevents.svelte';
	import Hero from '#lib/components/sections/Hero.svelte';
	import Kontakt from '#lib/components/sections/Kontakt.svelte';
	import Turnierliste from '#lib/components/sections/Turnierliste.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const ueberschrift = $derived(
		data.einstellungen.ueberschrift ??
			(data.ortsnamen ? `Steeldart in ${data.ortsnamen}` : 'Steeldart')
	);
</script>

<svelte:head>
	<title>{data.einstellungen.marke} – {ueberschrift}</title>
	<meta name="description" content={data.einstellungen.einleitung ?? `${ueberschrift}: Termine, Anmeldung und Infos.`} />
</svelte:head>

<Hero
	{ueberschrift}
	titelbild={data.titelbild}
	naechstes={data.kommende[0]}
	orte={data.orte}
	einstellungen={data.einstellungen}
/>
<Turnierliste
	id="turniere"
	titel="Turniere"
	turniere={data.kommende}
	orte={data.orte}
	staende={data.anmeldungen}
	leer="Das nächste Turnier wird gerade geplant."
/>
{#if data.einstellungen.firmenevents}
	<Firmenevents text={data.einstellungen.firmenevents} email={data.einstellungen.email} />
{/if}
{#if data.vergangene.length}
	<Turnierliste
		id="vergangene"
		titel="Vergangene Turniere"
		turniere={data.vergangene}
		orte={data.orte}
	/>
{/if}
<Faq eintraege={data.fragen} />
<Kontakt einstellungen={data.einstellungen} />
