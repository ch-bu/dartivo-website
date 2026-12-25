<script lang="ts">
	import Location from '#lib/components/sections/Location.svelte';
	import Teilnehmerstand from '#lib/components/sections/Teilnehmerstand.svelte';
	import Turnierinfos from '#lib/components/sections/Turnierinfos.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>{data.turnier.name} – Dartivo</title>
</svelte:head>

<h1>{data.turnier.name}</h1>
<Turnierinfos turnier={data.turnier} />
<Location ort={data.ort} />
{#if data.stand}
	<Teilnehmerstand stand={data.stand} />
{/if}
