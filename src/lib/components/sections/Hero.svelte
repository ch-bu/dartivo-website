<script lang="ts">
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import Turnierknoepfe from '#lib/components/ui/Turnierknoepfe.svelte';
	import Dartscheibe from '#lib/components/ui/Dartscheibe.svelte';
	import { datumLang, tageBis } from '#lib/data/anzeige.ts';
	import { bildUrl } from '#lib/data/bilder.ts';
	import type { Seiteneinstellungen, Ort, Turnier } from '#lib/data/schema.ts';

	interface Props {
		ueberschrift: string;
		titelbild: string | null;
		naechstes?: Turnier;
		orte: Ort[];
		einstellungen: Seiteneinstellungen;
	}
	let { ueberschrift, titelbild, naechstes, orte, einstellungen }: Props = $props();
	const ort = $derived(orte.find((o) => o.id === naechstes?.ort_id));

	// Erst im Browser rechnen, damit der Wert nicht vom letzten Build stammt.
	let tage = $state<number | null>(null);
	onMount(() => {
		if (naechstes?.datum) tage = tageBis(naechstes.datum);
	});
</script>

<div class="hero auf-dunkel">
	<div class="inhalt">
		<div class="text">
			<h1>{ueberschrift}</h1>
			{#if einstellungen.einleitung}<p class="einleitung">{einstellungen.einleitung}</p>{/if}
			{#if einstellungen.hinweis}<p class="hinweis">{einstellungen.hinweis}</p>{/if}
			{#if naechstes}
				<div class="naechstes">
					<p>Nächstes Turnier</p>
					<h2><a href={resolve('/turniere/[id]', { id: naechstes.id })}>{naechstes.name}</a></h2>
					<p>
						{naechstes.datum ? datumLang(naechstes.datum) : 'Termin folgt'}{#if naechstes.beginn}, {naechstes.beginn} Uhr{/if}<br />
						{ort?.name}
					</p>
					{#if tage !== null && tage >= 0}
						<p class="tage">{tage === 0 ? 'Heute' : tage === 1 ? 'Morgen' : `Noch ${tage} Tage`}</p>
					{/if}
				</div>
				<Turnierknoepfe turnier={naechstes} {einstellungen} />
			{/if}
		</div>
		<div class={['scheibe', { foto: titelbild }]}>
			{#if titelbild}
				<img src={bildUrl(titelbild)} alt="Brennende Dartscheibe von Dartivo" fetchpriority="high" />
			{:else}
				<Dartscheibe />
			{/if}
		</div>
	</div>
</div>

<style>
	.hero {
		overflow: hidden;
		background: var(--schwarz);
		color: var(--weiss);
	}
	.inhalt {
		position: relative;
		padding-top: 2rem;
	}
	.einleitung {
		margin-top: 1rem;
		font-size: 1.1875rem;
		white-space: pre-line;
	}
	.hinweis {
		margin-top: 1rem;
		color: var(--gelb);
		font-weight: 650;
	}
	h1 {
		font-size: clamp(3rem, 13vw, 5rem);
	}
	.naechstes {
		margin-block: 1.75rem 1.5rem;
		padding-top: 1.25rem;
		border-top: 4px solid var(--gelb);
	}
	h2 {
		margin-block: 0.25rem 0.5rem;
		color: var(--gelb);
		font-size: 2.25rem;
		text-transform: none;
	}
	h2 a {
		text-decoration: none;
	}
	h2 a:hover {
		text-decoration: underline;
	}
	.tage {
		min-height: 1.55em;
		font-weight: 700;
	}
	/* Handy: Scheibe unter dem Text, unten angeschnitten */
	.scheibe {
		width: 118%;
		height: 58vw;
		margin: 2.5rem -9% 0;
		overflow: hidden;
	}
	.foto {
		width: calc(100% + 2 * var(--rand));
		height: auto;
		margin: 1rem calc(-1 * var(--rand)) 0;
	}
	img {
		display: block;
		width: 100%;
		height: auto;
		/* Das Schwarz des Bildes verschwindet im Hintergrund, die Flammen laufen weich aus */
		mix-blend-mode: lighten;
		mask-image: radial-gradient(closest-side, #000 88%, transparent);
	}
	@media (min-width: 52rem) {
		.inhalt {
			padding-block: clamp(2.5rem, 5vw, 4rem);
		}
		.text {
			position: relative;
			max-width: 34rem;
		}
		.naechstes {
			max-width: 26rem;
		}
		.scheibe {
			position: absolute;
			top: 50%;
			left: 56%;
			width: 46rem;
			height: auto;
			margin: 0;
			overflow: visible;
			transform: translateY(-50%);
		}
		.foto {
			left: 50%;
			width: min(46rem, 52vw);
		}
	}
</style>
