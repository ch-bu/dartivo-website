<script lang="ts">
	import Section from '#lib/components/ui/Section.svelte';
	import { mailto } from '#lib/data/anzeige.ts';
	import type { Seiteneinstellungen, Gericht, Turnier } from '#lib/data/schema.ts';

	interface Props {
		turnier: Turnier;
		speisen: Gericht[];
		einstellungen: Seiteneinstellungen;
	}
	let { turnier, speisen, einstellungen }: Props = $props();
	const kategorien = $derived([...new Set(speisen.map((s) => s.kategorie))]);
</script>

<Section id="essen" titel="Essen und Trinken" einleitung={turnier.verpflegung ?? undefined}>
	{#if speisen.length}
		<dl>
			{#each kategorien as kategorie (kategorie)}
				<div>
					<dt>{kategorie}</dt>
					{#each speisen.filter((s) => s.kategorie === kategorie) as { gericht } (gericht)}
						<dd>{gericht}</dd>
					{/each}
				</div>
			{/each}
		</dl>
		<p>
			Teilnehmer fragen wir einige Wochen vorher per E-Mail nach ihrem Essenswunsch.
			{#if einstellungen.email}
				Zuschauer können <a href={mailto(einstellungen.email, `Essen ${turnier.name}`)}>per E-Mail bestellen</a>.
			{/if}
		</p>
	{:else}
		<strong>Speisekarte folgt</strong>
	{/if}
</Section>

<style>
	dl {
		display: grid;
		gap: 1.75rem;
	}
	dt {
		margin-bottom: 0.5rem;
		padding-bottom: 0.5rem;
		border-bottom: 2px solid var(--schwarz);
		font: 850 1.75rem/1 var(--schrift-titel);
	}
	dd {
		padding-block: 0.2rem;
	}
	p {
		margin-top: 2rem;
	}
	@media (min-width: 44rem) {
		dl {
			grid-template-columns: repeat(3, 1fr);
			gap: 2.5rem;
		}
	}
</style>
