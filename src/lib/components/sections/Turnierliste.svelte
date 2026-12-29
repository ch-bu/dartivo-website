<script lang="ts">
	import { resolve } from '$app/paths';
	import Pfeil from '#lib/components/ui/Pfeil.svelte';
	import Section from '#lib/components/ui/Section.svelte';
	import Status from '#lib/components/ui/Status.svelte';
	import { tagMonatJahr, wochentag } from '#lib/data/anzeige.ts';
	import type { Ort, Anmeldestand, Turnier } from '#lib/data/schema.ts';

	interface Props {
		id: string;
		titel: string;
		turniere: Turnier[];
		orte: Ort[];
		staende?: Anmeldestand[];
		/** Text, wenn es keine Einträge gibt. */
		leer?: string;
	}
	let { id, titel, turniere, orte, staende = [], leer }: Props = $props();

	const zeilen = $derived(
		turniere.map((turnier) => {
			const stand = staende.find((s) => s.turnier_id === turnier.id);
			return {
				turnier,
				ort: orte.find((o) => o.id === turnier.ort_id),
				angemeldet: stand ? stand.hobby + stand.liga : null
			};
		})
	);
</script>

<Section {id} {titel}>
	<ul>
		{#each zeilen as { turnier, ort, angemeldet } (turnier.id)}
			<li>
				<p class="datum">
					{#if turnier.datum}
						<strong>{tagMonatJahr(turnier.datum)}</strong>
						{wochentag(turnier.datum)}{#if turnier.beginn}, {turnier.beginn} Uhr{/if}
					{:else if turnier.zeitraum}
						<strong>{turnier.zeitraum.text}</strong>
						Genauer Termin folgt
					{:else}
						<strong>Termin folgt</strong>
					{/if}
				</p>
				<div class="name">
					<h3><a href={resolve('/turniere/[id]', { id: turnier.id })}>{turnier.name}</a></h3>
					<p>{ort?.name}</p>
				</div>
				<div class="stand">
					<Status status={turnier.status} />
					{#if angemeldet !== null}
						<p>
							{angemeldet}{#if turnier.max_teilnehmer}&nbsp;von {turnier.max_teilnehmer}{/if} Plätzen belegt
						</p>
					{/if}
				</div>
				<!-- Optischer Hinweis: Der Link in der Überschrift deckt die ganze Zeile ab -->
				<span class="oeffnen" aria-hidden="true">Zum Turnier <Pfeil /></span>
			</li>
		{:else}
			<li>{leer}</li>
		{/each}
	</ul>
</Section>

<style>
	li {
		position: relative;
		display: grid;
		gap: 0.75rem;
		padding-block: 1.5rem;
		border-top: 2px solid var(--schwarz);
	}
	li:last-child {
		border-bottom: 2px solid var(--schwarz);
	}
	.datum strong {
		display: block;
		color: var(--rot);
		font: 850 2.25rem/1.05 var(--schrift-titel);
	}
	/* Ganze Zeile antippbar */
	h3 a {
		text-decoration: none;
	}
	h3 a::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	li:hover h3 a {
		text-decoration: underline;
	}
	.oeffnen {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		min-height: 3rem;
		padding: 0.5rem 1.25rem;
		border-radius: 4px;
		background: var(--gelb);
		color: var(--schwarz);
		font-weight: 700;
	}
	li:hover .oeffnen {
		background: var(--schwarz);
		color: var(--weiss);
	}
	.stand p {
		margin-top: 0.35rem;
	}
	@media (min-width: 48rem) {
		li {
			grid-template-columns: 13rem 1fr 12rem auto;
			align-items: center;
			gap: 2rem;
		}
		h3 {
			font-size: 2.25rem;
		}
	}
</style>
