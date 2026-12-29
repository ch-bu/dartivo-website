<script lang="ts">
	import type { Seiteneinstellungen, Turnier } from '#lib/data/schema.ts';
	import Knopf from './Knopf.svelte';

	let { turnier, einstellungen }: { turnier: Turnier; einstellungen: Seiteneinstellungen } = $props();
</script>

<div>
	{#if turnier.status === 'geplant' && einstellungen.whatsapp}
		<Knopf href={einstellungen.whatsapp}>Per WhatsApp informiert werden</Knopf>
	{:else if turnier.status !== 'beendet' && turnier.anmeldung_url}
		<!-- Ein Formular für beides: Ist alles belegt, landet man automatisch auf der Warteliste. -->
		<Knopf href={turnier.anmeldung_url}>
			{turnier.status === 'ausgebucht' ? 'Auf die Warteliste' : 'Jetzt anmelden'}
		</Knopf>
	{/if}
	{#if turnier.darthelfer_url}
		<Knopf href={turnier.darthelfer_url} umriss>
			{einstellungen.darthelfer ?? 'Teilnehmerübersicht bei Darthelfer'}
		</Knopf>
	{/if}
</div>

<style>
	div {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
	}
</style>
