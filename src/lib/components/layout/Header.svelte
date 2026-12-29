<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Pfeil from '#lib/components/ui/Pfeil.svelte';

	let { marke, firmenevents }: { marke: string; firmenevents: boolean } = $props();
	const start = resolve('/');
	const links = $derived([
		['turniere', 'Turniere'],
		...(firmenevents ? [['firmenevents', 'Firmenevents']] : []),
		['fragen', 'Fragen'],
		['kontakt', 'Kontakt']
	]);
</script>

<header class="auf-dunkel">
	<div class="inhalt">
		<a class="marke" href={start}>{marke}</a>
		{#if page.route.id !== '/'}
			<a class="zurueck" href={start}><Pfeil zurueck /> Startseite</a>
		{/if}
		<nav aria-label="Hauptnavigation">
			{#each links as [anker, text] (anker)}
				<a href="{start}#{anker}">{text}</a>
			{/each}
		</nav>
	</div>
</header>

<style>
	header {
		background: var(--schwarz);
		color: var(--weiss);
	}
	.inhalt {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		padding-top: 0.5rem;
	}
	a {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		text-decoration: none;
	}
	.marke {
		color: var(--gelb);
		font: 900 2rem/1 var(--schrift-titel);
		text-transform: uppercase;
	}
	.zurueck {
		gap: 0.375rem;
		padding-inline: 0.75rem;
		border-radius: 4px;
		background: var(--gelb);
		color: var(--schwarz);
		font-weight: 700;
	}
	.zurueck:hover {
		background: var(--weiss);
	}
	nav {
		display: flex;
		justify-content: space-between;
		width: 100%;
	}
	nav a:hover {
		text-decoration: underline;
	}
	@media (max-width: 22rem) {
		.marke {
			font-size: 1.625rem;
		}
		nav a {
			font-size: 0.9375rem;
		}
	}
	@media (min-width: 52rem) {
		.marke {
			font-size: 2.25rem;
		}
		.inhalt {
			gap: 1.5rem;
			padding-block: 0.75rem;
		}
		nav {
			gap: 1.75rem;
			width: auto;
			margin-left: auto;
		}
	}
</style>
