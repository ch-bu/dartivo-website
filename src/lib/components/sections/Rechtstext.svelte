<script lang="ts">
	import Section from '#lib/components/ui/Section.svelte';

	let { id, titel, text }: { id: string; titel: string; text: string | null } = $props();
	/** Leerzeilen trennen Absätze, einfache Umbrüche bleiben erhalten. */
	const absaetze = $derived((text ?? '').split(/\n\s*\n/).filter(Boolean));
</script>

<Section {id} {titel}>
	{#each absaetze as absatz, i (i)}
		<p>{absatz}</p>
	{:else}
		<p>Der Text folgt.</p>
	{/each}
</Section>

<style>
	p {
		white-space: pre-line;
		overflow-wrap: anywhere;
	}
	p + p {
		margin-top: 1rem;
	}
</style>
