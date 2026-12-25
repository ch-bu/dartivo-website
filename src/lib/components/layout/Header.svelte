<script lang="ts">
	import { resolve } from '$app/paths';

	const start = resolve('/');
	const links = [
		['turniere', 'Turniere'],
		['partner', 'Partner'],
		['essen', 'Essen'],
		['fragen', 'Fragen'],
		['kontakt', 'Kontakt']
	];
</script>

<header class="auf-dunkel">
	<div class="inhalt">
		<a class="marke" href={start}>Dartivo</a>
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
		font: 900 2.25rem/1 var(--schrift-titel);
		text-transform: uppercase;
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
		nav a {
			font-size: 0.9375rem;
		}
	}
	@media (min-width: 40rem) {
		.inhalt {
			padding-block: 0.75rem;
		}
		nav {
			gap: 1.75rem;
			width: auto;
		}
	}
</style>
