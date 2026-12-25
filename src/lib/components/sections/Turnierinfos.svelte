<script lang="ts">
	import Section from '#lib/components/ui/Section.svelte';
	import type { Turnier } from '#lib/data/schema.ts';

	let { turnier }: { turnier: Turnier } = $props();
</script>

<!-- Platzhalter: Inhalt und Gestaltung folgen nach Klärung der Anforderungen. -->
<Section id="infos" titel="Turnierinfos">
	<p>{turnier.datum ?? 'Termin folgt'}</p>
</Section>
