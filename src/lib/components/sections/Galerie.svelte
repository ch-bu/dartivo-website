<script lang="ts">
	import Bild from '#lib/components/ui/Bild.svelte';
	import Section from '#lib/components/ui/Section.svelte';
	import type { Turnier } from '#lib/data/schema.ts';

	let { turnier }: { turnier: Turnier } = $props();
</script>

<Section id="bilder" titel="Bilder">
	<div>
		{#each turnier.bilder as datei, i (datei)}
			<Bild {datei} alt="{turnier.name}, Bild {i + 1}" ganz />
		{/each}
	</div>
</Section>

<style>
	div {
		display: grid;
		gap: 1rem;
	}
	@media (min-width: 44rem) {
		div {
			grid-template-columns: repeat(auto-fill, minmax(20rem, 1fr));
			align-items: start;
		}
	}
</style>
