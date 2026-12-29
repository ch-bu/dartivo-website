<script lang="ts">
	import Section from '#lib/components/ui/Section.svelte';
	import type { Seiteneinstellungen } from '#lib/data/schema.ts';

	let { einstellungen }: { einstellungen: Seiteneinstellungen } = $props();
	const kanaele = $derived(
		[
			['WhatsApp-Kanal', einstellungen.whatsapp],
			['Instagram', einstellungen.instagram],
			['Facebook', einstellungen.facebook]
		].filter((k): k is [string, string] => Boolean(k[1]))
	);
</script>

<Section id="kontakt" titel="Kontakt" gelb>
	<div class="raster">
		<div>
			{#if einstellungen.email}
				<p><a class="email" href="mailto:{einstellungen.email}">{einstellungen.email}</a></p>
			{/if}
			<p>
				{#if einstellungen.telefon}
					<a class="link" href="tel:{einstellungen.telefon.replace(/[^\d+]/g, '')}">{einstellungen.telefon}</a>
				{:else}
					Telefonnummer folgt
				{/if}
			</p>
		</div>
		<div>
			<p>Neuigkeiten zu den Turnieren gibt es zuerst im WhatsApp-Kanal.</p>
			<ul>
				{#each kanaele as [name, url] (name)}
					<li><a class="link" href={url} rel="noopener">{name}</a></li>
				{/each}
			</ul>
		</div>
	</div>
</Section>

<style>
	.raster {
		display: grid;
		gap: 2rem;
	}
	.email {
		font: 800 clamp(1.75rem, 8vw, 2.75rem)/1.2 var(--schrift-titel);
		overflow-wrap: anywhere;
	}
	ul {
		display: flex;
		flex-wrap: wrap;
		gap: 0 1.5rem;
	}
	.link {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		font-weight: 700;
	}
	@media (min-width: 48rem) {
		.raster {
			grid-template-columns: 1fr 1fr;
		}
	}
</style>
