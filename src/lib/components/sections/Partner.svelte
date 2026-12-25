<script lang="ts">
	import Section from '#lib/components/ui/Section.svelte';
	import type { Partner } from '#lib/data/schema.ts';

	let { partner }: { partner: Partner[] } = $props();
</script>

<!-- Platzhalter: Inhalt und Gestaltung folgen nach Klärung der Anforderungen. -->
<Section id="partner" titel="Partner">
	<p>{partner.length} Einträge</p>
</Section>
