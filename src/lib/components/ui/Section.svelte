<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		id: string;
		titel: string;
		einleitung?: string;
		gelb?: boolean;
		children: Snippet;
	}
	let { id, titel, einleitung, gelb = false, children }: Props = $props();
</script>

<section {id} class={{ gelb }}>
	<div class="inhalt">
		<h2>{titel}</h2>
		{#if einleitung}<p>{einleitung}</p>{/if}
		<div class="koerper">{@render children()}</div>
	</div>
</section>

<style>
	section {
		padding-block: var(--abstand);
		scroll-margin-top: 1rem;
	}
	.gelb {
		background: var(--gelb);
	}
	p {
		margin-top: 0.75rem;
	}
	.koerper {
		margin-top: clamp(1.5rem, 4vw, 2.5rem);
	}
</style>
