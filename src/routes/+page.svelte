<script lang="ts">
	import Faq from '#lib/components/sections/Faq.svelte';
	import Hero from '#lib/components/sections/Hero.svelte';
	import Kontakt from '#lib/components/sections/Kontakt.svelte';
	import Partner from '#lib/components/sections/Partner.svelte';
	import Turnierliste from '#lib/components/sections/Turnierliste.svelte';
	import Verpflegung from '#lib/components/sections/Verpflegung.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Dartivo – Steeldart-Turniere in Buch, Gerlenhofen und Burgau</title>
	<meta
		name="description"
		content="Termine, Anmeldung und Infos zu den Steeldart-Turnieren von Dartivo in Buch, Gerlenhofen und Burgau."
	/>
</svelte:head>

<Hero naechstes={data.naechstes} orte={data.orte} einstellungen={data.einstellungen} />
<Turnierliste turniere={data.turniere} orte={data.orte} staende={data.teilnehmerstand} />
<Partner partner={data.partner} />
<Verpflegung speisen={data.speisen} />
<Faq eintraege={data.faq} />
<Kontakt einstellungen={data.einstellungen} />
