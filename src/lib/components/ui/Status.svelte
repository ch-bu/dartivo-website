<script lang="ts">
	import { statusText } from '#lib/data/anzeige.ts';
	import type { Turnier } from '#lib/data/schema.ts';

	let { status }: { status: Turnier['status'] } = $props();
</script>

<span class={status === 'anmeldung offen' ? 'offen' : status}>{statusText[status]}</span>

<style>
	span {
		display: inline-block;
		padding: 0.2rem 0.6rem;
		border-radius: 3px;
		background: var(--schwarz-hell);
		color: var(--weiss);
		font-size: 0.9375rem;
		font-weight: 650;
		line-height: 1.35;
	}
	.offen {
		background: var(--gruen);
	}
	.ausgebucht {
		background: var(--rot);
	}
</style>
