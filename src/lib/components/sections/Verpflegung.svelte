<script lang="ts">
	import Section from '#lib/components/ui/Section.svelte';
	import type { Speise } from '#lib/data/schema.ts';

	let { speisen }: { speisen: Speise[] } = $props();
	const kategorien = $derived([...new Set(speisen.map((s) => s.kategorie))]);
</script>

<Section
	id="essen"
	titel="Essen und Trinken"
	ton="grau"
	einleitung="Warme und kalte Speisen gibt es am Abend von der Metzgerei Thoma, Getränke den ganzen Tag von der Schloßbrauerei Autenried. Bezahlt wird vor Ort."
>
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
	<p>Teilnehmer fragen wir einige Wochen vorher per E-Mail nach ihrem Essenswunsch. Zuschauer bestellen per E-Mail mit dem Betreff „Essen“.</p>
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
