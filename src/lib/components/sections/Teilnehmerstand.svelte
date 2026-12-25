<script lang="ts">
	import Section from '#lib/components/ui/Section.svelte';
	import type { Teilnehmerstand as Stand } from '#lib/data/schema.ts';

	let { stand }: { stand: Stand } = $props();
</script>

<!-- Platzhalter: Inhalt und Gestaltung folgen nach Klärung der Anforderungen. -->
<Section id="teilnehmerstand" titel="Teilnehmerstand">
	<p>{stand.hobby + stand.liga} Anmeldungen</p>
</Section>
