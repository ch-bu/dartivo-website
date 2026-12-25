<script lang="ts">
	import Section from '#lib/components/ui/Section.svelte';
	import type { Einstellung } from '#lib/data/schema.ts';

	let { einstellungen }: { einstellungen: Einstellung[] } = $props();
</script>

<!-- Platzhalter: Inhalt und Gestaltung folgen nach Klärung der Anforderungen. -->
<Section id="kontakt" titel="Kontakt">
	<p>{einstellungen.length} Einträge</p>
</Section>
