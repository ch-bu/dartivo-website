<script lang="ts">
	import type { Snippet } from 'svelte';

	let { href, children }: { href: string; children: Snippet } = $props();
</script>

<a {href}>{@render children()}</a>

<style>
	a {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 3.25rem;
		padding: 0.5rem 1.5rem;
		border-radius: 4px;
		background: var(--gelb);
		color: var(--schwarz);
		font-weight: 700;
		text-align: center;
		text-decoration: none;
	}
	a:hover {
		background: var(--weiss);
	}
	@media (max-width: 30rem) {
		a {
			width: 100%;
		}
	}
</style>
