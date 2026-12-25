<script lang="ts">
	import Section from '#lib/components/ui/Section.svelte';
	import type { FaqEintrag } from '#lib/data/schema.ts';

	let { eintraege }: { eintraege: FaqEintrag[] } = $props();
</script>

<Section id="fragen" titel="Fragen und Antworten" ton="grau">
	{#each eintraege as { frage, antwort } (frage)}
		<details>
			<summary>{frage}</summary>
			<p>{antwort}</p>
		</details>
	{/each}
</Section>

<style>
	details {
		max-width: 48rem;
		border-top: 1px solid #b9b7b2;
	}
	details:last-child {
		border-bottom: 1px solid #b9b7b2;
	}
	summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		min-height: 3.5rem;
		padding-block: 0.75rem;
		font-weight: 700;
		line-height: 1.35;
		cursor: pointer;
		list-style: none;
	}
	summary::-webkit-details-marker {
		display: none;
	}
	summary::after {
		content: '+';
		color: var(--rot);
		font: 800 2rem/1 var(--schrift-titel);
	}
	details[open] summary::after {
		content: '–';
	}
	p {
		padding-bottom: 1.25rem;
	}
</style>
