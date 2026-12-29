<script lang="ts">
	import Rechtstext from '#lib/components/sections/Rechtstext.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Datenschutz – {data.einstellungen.marke}</title>
</svelte:head>

<Rechtstext id="datenschutz" titel="Datenschutz" text={data.text} />
