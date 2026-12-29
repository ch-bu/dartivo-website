<script lang="ts">
	import Rechtstext from '#lib/components/sections/Rechtstext.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Impressum – {data.einstellungen.marke}</title>
</svelte:head>

<Rechtstext id="impressum" titel="Impressum" text={data.text} />
