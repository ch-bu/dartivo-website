<script lang="ts">
	import { resolve } from '$app/paths';
	import Section from '#lib/components/ui/Section.svelte';
	import type { Turnier } from '#lib/data/schema.ts';

	let { turniere }: { turniere: Turnier[] } = $props();
</script>

<!-- Platzhalter: Inhalt und Gestaltung folgen nach Klärung der Anforderungen. -->
<Section id="turniere" titel="Turniere">
	<ul>
		{#each turniere as turnier (turnier.id)}
			<li><a href={resolve('/turniere/[id]', { id: turnier.id })}>{turnier.name}</a></li>
		{/each}
	</ul>
</Section>
