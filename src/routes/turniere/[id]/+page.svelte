<script lang="ts">
	import Ablauf from '#lib/components/sections/Ablauf.svelte';
	import Galerie from '#lib/components/sections/Galerie.svelte';
	import Location from '#lib/components/sections/Location.svelte';
	import Partner from '#lib/components/sections/Partner.svelte';
	import Teilnehmerstand from '#lib/components/sections/Teilnehmerstand.svelte';
	import Turnierkopf from '#lib/components/sections/Turnierkopf.svelte';
	import Verpflegung from '#lib/components/sections/Verpflegung.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>{data.turnier.name} – {data.einstellungen.marke}</title>
	<meta name="description" content="{data.turnier.name}: Termin, Ablauf, Anmeldung und Anfahrt." />
</svelte:head>

<Turnierkopf turnier={data.turnier} ort={data.ort} einstellungen={data.einstellungen} />
<Ablauf turnier={data.turnier} />
{#if data.turnier.bilder.length}
	<Galerie turnier={data.turnier} />
{/if}
<Location ort={data.ort} />
{#if data.essen.length || data.turnier.verpflegung}
	<Verpflegung turnier={data.turnier} speisen={data.essen} einstellungen={data.einstellungen} />
{/if}
{#if data.anmeldestand}
	<Teilnehmerstand stand={data.anmeldestand} max={data.turnier.max_teilnehmer} datum={data.stand} />
{/if}
{#if data.partner.length}
	<Partner partner={data.partner} />
{/if}
