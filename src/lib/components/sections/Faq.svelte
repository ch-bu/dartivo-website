<script lang="ts">
	import Section from '#lib/components/ui/Section.svelte';
	import type { FaqEintrag } from '#lib/data/schema.ts';

	let { eintraege }: { eintraege: FaqEintrag[] } = $props();
</script>

<!-- Platzhalter: Inhalt und Gestaltung folgen nach Klärung der Anforderungen. -->
<Section id="faq" titel="Faq">
	<p>{eintraege.length} Einträge</p>
</Section>
