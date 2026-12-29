<script lang="ts">
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import Entwurfshinweis from '#lib/components/layout/Entwurfshinweis.svelte';
	import Footer from '#lib/components/layout/Footer.svelte';
	import Header from '#lib/components/layout/Header.svelte';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<meta name="theme-color" content="#131211" />
	{#if data.einstellungen.entwurf}<meta name="robots" content="noindex" />{/if}
</svelte:head>

{#if data.einstellungen.entwurf}<Entwurfshinweis />{/if}
<Header
	marke={data.einstellungen.marke}
	firmenevents={Boolean(data.einstellungen.firmenevents)}
/>
<main>{@render children()}</main>
<Footer stand={data.stand} />
