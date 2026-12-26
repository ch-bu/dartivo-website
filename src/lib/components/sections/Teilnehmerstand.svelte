<script lang="ts">
	import Section from '#lib/components/ui/Section.svelte';
	import { datumKurz } from '#lib/data/anzeige.ts';
	import type { Anmeldestand } from '#lib/data/schema.ts';

	interface Props {
		stand: Anmeldestand;
		max: number | null;
		datum: string;
	}
	let { stand, max, datum }: Props = $props();
	const gesamt = $derived(stand.hobby + stand.liga);
</script>

<Section id="teilnehmer" titel="{gesamt} {gesamt === 1 ? 'Anmeldung' : 'Anmeldungen'}">
	{#if max}
		<!-- Breite je Gruppe im Verhältnis zu allen Plätzen -->
		<div class="balken" aria-hidden="true">
			<span class="hobby" style:width="{(stand.hobby / max) * 100}%"></span>
			<span class="liga" style:width="{(stand.liga / max) * 100}%"></span>
		</div>
	{/if}
	<dl>
		<div class="hobby"><dt>Hobby</dt><dd>{stand.hobby}</dd></div>
		<div class="liga"><dt>Liga</dt><dd>{stand.liga}</dd></div>
		<div><dt>davon Damen</dt><dd>{stand.damen}</dd></div>
		{#if max}<div><dt>Freie Plätze</dt><dd>{Math.max(0, max - gesamt)}</dd></div>{/if}
	</dl>
	<p>Stand: {datumKurz(datum)}, wird täglich aktualisiert.</p>
</Section>

<style>
	.balken {
		display: flex;
		height: 1.5rem;
		margin-bottom: 1.5rem;
		overflow: hidden;
		border-radius: 3px;
		background: var(--linie);
	}
	.balken .hobby {
		background: var(--gruen);
	}
	.balken .liga {
		background: var(--rot);
	}
	dl {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 1.25rem 1rem;
	}
	dl .hobby dd {
		color: var(--gruen);
	}
	dl .liga dd {
		color: var(--rot);
	}
	dd {
		font: 850 3rem/1 var(--schrift-titel);
	}
	p {
		margin-top: 1.5rem;
		color: var(--text-leise);
	}
	@media (min-width: 44rem) {
		dl {
			grid-template-columns: repeat(4, 1fr);
		}
	}
</style>
