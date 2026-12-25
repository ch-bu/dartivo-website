<script lang="ts">
	import Section from '#lib/components/ui/Section.svelte';
	import type { Speise } from '#lib/data/schema.ts';

	let { speisen }: { speisen: Speise[] } = $props();
</script>

<!-- Platzhalter: Inhalt und Gestaltung folgen nach Klärung der Anforderungen. -->
<Section id="verpflegung" titel="Verpflegung">
	<p>{speisen.length} Einträge</p>
</Section>
