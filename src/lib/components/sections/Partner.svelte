<script lang="ts">
	import { bildUrl } from '#lib/data/bilder.ts';
	import Section from '#lib/components/ui/Section.svelte';
	import type { Partner } from '#lib/data/schema.ts';

	let { partner }: { partner: Partner[] } = $props();
</script>

<Section id="partner" titel="Unsere Partner" einleitung="Danke an alle, die unsere Turniere unterstützen." ton="grau">
	<ul>
		{#each partner as p (p.name)}
			<li>
				<div class="logo">
					{#if p.logo}
						<img src={bildUrl(`partner/${p.logo}`)} alt="" loading="lazy" />
					{:else}
						<span aria-hidden="true">{p.name}</span>
					{/if}
				</div>
				<h3>
					{#if p.website}<a href={p.website} rel="noopener">{p.name}</a>{:else}{p.name}{/if}
				</h3>
				{#if p.adresse}<p>{p.adresse}</p>{/if}
				{#if p.telefon}<p><a class="telefon" href="tel:{p.telefon.replace(/[^\d+]/g, '')}">{p.telefon}</a></p>{/if}
			</li>
		{/each}
	</ul>
</Section>

<style>
	ul {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 2rem 1rem;
	}
	.logo {
		display: grid;
		place-items: center;
		aspect-ratio: 3 / 2;
		margin-bottom: 0.75rem;
		padding: 0.75rem;
		border-radius: 4px;
		background: var(--weiss);
	}
	.logo img {
		width: 100%;
		height: 100%;
		min-height: 0;
		object-fit: contain;
	}
	.logo span {
		color: var(--text-leise);
		font: 800 clamp(1.25rem, 5.5vw, 1.75rem)/1 var(--schrift-titel);
		text-align: center;
		text-wrap: balance;
	}
	h3 {
		font: 700 1.0625rem/1.3 var(--schrift);
	}
	h3 a {
		display: inline-block;
		padding-block: 0.25rem;
	}
	p {
		font-size: 0.9375rem;
		line-height: 1.4;
	}
	.telefon {
		display: inline-block;
		padding-block: 0.4rem;
	}
	@media (min-width: 44rem) {
		ul {
			grid-template-columns: repeat(auto-fill, minmax(12rem, 1fr));
			gap: 2.5rem 1.5rem;
		}
	}
</style>
