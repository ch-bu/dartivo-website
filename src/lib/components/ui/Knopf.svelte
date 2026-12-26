<script lang="ts">
	import type { Snippet } from 'svelte';

	/** `umriss`: zweitrangiger Knopf, nur für dunklen Hintergrund. */
	let { href, umriss = false, children }: { href: string; umriss?: boolean; children: Snippet } =
		$props();
</script>

<a {href} class={{ umriss }}>{@render children()}</a>

<style>
	a {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 3.25rem;
		padding: 0.5rem 1.5rem;
		border: 2px solid var(--gelb);
		border-radius: 4px;
		background: var(--gelb);
		color: var(--schwarz);
		font-weight: 700;
		text-align: center;
		text-decoration: none;
	}
	.umriss {
		border-color: var(--weiss);
		background: transparent;
		color: var(--weiss);
	}
	a:hover {
		border-color: var(--weiss);
		background: var(--weiss);
		color: var(--schwarz);
	}
	@media (max-width: 30rem) {
		a {
			width: 100%;
		}
	}
</style>
