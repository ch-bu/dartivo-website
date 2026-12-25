<script lang="ts">
	import Bild from '#lib/components/ui/Bild.svelte';
	import Section from '#lib/components/ui/Section.svelte';
	import type { Ort } from '#lib/data/schema.ts';

	let { ort }: { ort: Ort } = $props();
	const karte = $derived(
		ort.adresse &&
			`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${ort.name}, ${ort.adresse}`)}`
	);
	const platzhalter = ['Foto: Außenansicht', 'Foto: Halle innen', 'Foto oder Hallenplan'];
</script>

<Section id="location" titel={ort.name} ton="grau">
	{#if ort.beschreibung}<p>{ort.beschreibung}</p>{/if}
	<p class="adresse">
		{ort.adresse ?? 'Adresse folgt'}
		{#if karte}<br /><a href={karte} rel="noopener">Route in Google Maps öffnen</a>{/if}
	</p>
	<div class="bilder">
		{#each ort.bilder as datei, i (datei)}
			<Bild datei="orte/{datei}" alt="{ort.name}, Bild {i + 1}" />
		{:else}
			{#each platzhalter as alt (alt)}<Bild {alt} />{/each}
		{/each}
	</div>
</Section>

<style>
	.adresse {
		margin-top: 1rem;
		font-weight: 650;
	}
	a {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
	}
	.bilder {
		display: grid;
		gap: 1rem;
		margin-top: 1.5rem;
	}
	@media (min-width: 44rem) {
		.bilder {
			grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
		}
	}
</style>
