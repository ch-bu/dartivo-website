<script lang="ts">
	import { resolve } from '$app/paths';
	import { datumKurz } from '#lib/data/anzeige.ts';

	let { stand }: { stand: string } = $props();
</script>

<footer class="auf-dunkel">
	<div class="inhalt">
		<nav aria-label="Fußzeile">
			<a href={resolve('/')}>Startseite</a>
			<a href={resolve('/impressum')}>Impressum</a>
			<a href={resolve('/datenschutz')}>Datenschutz</a>
		</nav>
		<p>Stand der Inhalte: {datumKurz(stand)}</p>
	</div>
</footer>

<style>
	footer {
		padding-block: 1.5rem;
		background: var(--schwarz);
		color: var(--weiss);
	}
	.inhalt {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.25rem 2rem;
	}
	nav {
		display: flex;
		gap: 1.5rem;
	}
	a {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
	}
</style>
