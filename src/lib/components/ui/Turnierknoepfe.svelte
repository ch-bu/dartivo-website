<script lang="ts">
	import { mailto } from '#lib/data/anzeige.ts';
	import type { Einstellungen, Turnier } from '#lib/data/schema.ts';
	import Knopf from './Knopf.svelte';

	let { turnier, einstellungen }: { turnier: Turnier; einstellungen: Einstellungen } = $props();
	const email = $derived(einstellungen.email ?? '');
</script>

<div>
	{#if turnier.status === 'anmeldung offen'}
		<Knopf href={turnier.anmeldung_url ?? mailto(email, `Anmeldung ${turnier.name}`)}>Jetzt anmelden</Knopf>
	{:else if turnier.status === 'ausgebucht'}
		<Knopf href={mailto(email, `Warteliste ${turnier.name}`)}>Auf die Warteliste</Knopf>
	{:else if turnier.status === 'geplant' && einstellungen.whatsapp}
		<Knopf href={einstellungen.whatsapp}>Per WhatsApp informiert werden</Knopf>
	{/if}
	{#if turnier.darthelfer_url}
		<Knopf href={turnier.darthelfer_url} umriss>Teilnehmer bei Darthelfer</Knopf>
	{/if}
</div>

<style>
	div {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
	}
</style>
