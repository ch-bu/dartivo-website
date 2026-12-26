<script lang="ts">
	import Ablauf from '#lib/components/sections/Ablauf.svelte';
	import Location from '#lib/components/sections/Location.svelte';
	import Partner from '#lib/components/sections/Partner.svelte';
	import Teilnehmerstand from '#lib/components/sections/Teilnehmerstand.svelte';
	import Turnierkopf from '#lib/components/sections/Turnierkopf.svelte';
	import Verpflegung from '#lib/components/sections/Verpflegung.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>{data.turnier.name} – Dartivo</title>
	<meta name="description" content="{data.turnier.name}: Termin, Ablauf, Anmeldung und Anfahrt." />
</svelte:head>

<Turnierkopf turnier={data.turnier} ort={data.ort} einstellungen={data.einstellungen} />
<Ablauf turnier={data.turnier} />
<Location ort={data.ort} />
<Verpflegung turnier={data.turnier} speisen={data.speisen} einstellungen={data.einstellungen} />
{#if data.teilnehmer}
	<Teilnehmerstand stand={data.teilnehmer} max={data.turnier.max_teilnehmer} datum={data.stand} />
{/if}
<Partner partner={data.partner} />
