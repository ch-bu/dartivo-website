<script lang="ts">
	import Section from '#lib/components/ui/Section.svelte';
	import type { Ort } from '#lib/data/schema.ts';

	let { ort }: { ort: Ort } = $props();
</script>

<!-- Platzhalter: Inhalt und Gestaltung folgen nach Klärung der Anforderungen. -->
<Section id="location" titel="Location">
	<p>{ort.name}, {ort.bilder.length} Bilder</p>
</Section>
