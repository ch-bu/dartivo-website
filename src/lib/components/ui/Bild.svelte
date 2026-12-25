<script lang="ts">
	import { bildUrl } from '#lib/data/bilder.ts';

	/** Ohne `datei` erscheint ein beschrifteter Platzhalter. `datei` ist relativ zu static/images. */
	let { datei = null, alt }: { datei?: string | null; alt: string } = $props();
</script>

{#if datei}
	<img src={bildUrl(datei)} {alt} loading="lazy" />
{:else}
	<div><span>{alt}</span></div>
{/if}

<style>
	img,
	div {
		display: block;
		width: 100%;
		aspect-ratio: 3 / 2;
		border-radius: 4px;
	}
	img {
		object-fit: cover;
	}
	div {
		display: grid;
		place-items: center;
		padding: 1rem;
		border: 2px dashed #a9a6a1;
		color: var(--text-leise);
		text-align: center;
	}
</style>
