<script lang="ts">
	import Section from '#lib/components/ui/Section.svelte';
	import type { Turnier } from '#lib/data/schema.ts';

	let { turnier }: { turnier: Turnier } = $props();
</script>

<Section id="ablauf" titel="So wird gespielt">
	{#if turnier.beschreibung}<p>{turnier.beschreibung}</p>{/if}
	{#if turnier.modus}
		<ul>
			{#each turnier.modus.split('\n') as zeile (zeile)}<li>{zeile}</li>{/each}
		</ul>
	{/if}
</Section>

<style>
	ul {
		max-width: 48rem;
		margin-top: 1.5rem;
		border-bottom: 1px solid var(--linie);
	}
	li {
		padding-block: 0.75rem;
		border-top: 1px solid var(--linie);
		font-weight: 650;
	}
</style>
