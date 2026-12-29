<script lang="ts">
	import Section from '#lib/components/ui/Section.svelte';
	import { mailto } from '#lib/data/anzeige.ts';

	let { text, email }: { text: string; email: string | null } = $props();
</script>

<Section id="firmenevents" titel="Firmenevents">
	<p>{text}</p>
	{#if email}
		<a href={mailto(email, 'Anfrage Firmenevent')}>Firmenevent anfragen</a>
	{/if}
</Section>

<style>
	p {
		white-space: pre-line;
	}
	a {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 3.25rem;
		margin-top: 1.5rem;
		padding: 0.5rem 1.5rem;
		border-radius: 4px;
		background: var(--schwarz);
		color: var(--weiss);
		font-weight: 700;
		text-decoration: none;
	}
	a:hover {
		background: var(--rot);
	}
</style>
