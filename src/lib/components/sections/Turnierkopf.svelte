<script lang="ts">
	import Turnierknoepfe from '#lib/components/ui/Turnierknoepfe.svelte';
	import Status from '#lib/components/ui/Status.svelte';
	import { datumLang } from '#lib/data/anzeige.ts';
	import type { Seiteneinstellungen, Ort, Turnier } from '#lib/data/schema.ts';

	let { turnier, ort, einstellungen }: { turnier: Turnier; ort: Ort; einstellungen: Seiteneinstellungen } =
		$props();

	const fakten = $derived([
		['Einlass', turnier.einlass && `${turnier.einlass} Uhr`],
		['Beginn', turnier.beginn && `${turnier.beginn} Uhr`],
		['Startgeld', turnier.startgeld],
		['Plätze', turnier.max_teilnehmer]
	]);
</script>

<div class="kopf auf-dunkel">
	<div class="inhalt">
		<Status status={turnier.status} />
		<h1>{turnier.name}</h1>
		<p class="datum">{turnier.datum ? datumLang(turnier.datum) : 'Termin folgt'}</p>
		<p>{ort.name}{#if ort.adresse}, {ort.adresse}{/if}</p>
		<dl>
			{#each fakten as [name, wert] (name)}
				<div>
					<dt>{name}</dt>
					<dd>{wert ?? 'folgt'}</dd>
				</div>
			{/each}
		</dl>
		<Turnierknoepfe {turnier} {einstellungen} />
	</div>
</div>

<style>
	.kopf {
		padding-block: 2rem clamp(2.5rem, 6vw, 4rem);
		background: var(--schwarz);
		color: var(--weiss);
	}
	h1 {
		margin-block: 1rem;
		font-size: clamp(3rem, 12vw, 6rem);
		hyphens: auto;
	}
	.datum {
		color: var(--gelb);
		font: 800 clamp(1.75rem, 7vw, 2.5rem)/1.1 var(--schrift-titel);
	}
	dl {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 1.25rem 1rem;
		margin-block: 1.75rem;
		padding-block: 1.25rem;
		border-block: 1px solid #5b5855;
	}
	dd {
		font: 800 2.25rem/1 var(--schrift-titel);
	}
	@media (min-width: 44rem) {
		dl {
			grid-template-columns: repeat(4, 1fr);
		}
	}
</style>
