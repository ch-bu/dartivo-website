<script lang="ts">
	import type { Snippet } from 'svelte';

	let { id, titel, children }: { id: string; titel: string; children: Snippet } = $props();
</script>

<section {id}>
	<h2>{titel}</h2>
	{@render children()}
</section>
