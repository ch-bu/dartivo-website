<script lang="ts">
	let { zurueck = false }: { zurueck?: boolean } = $props();
</script>

<svg viewBox="0 0 24 24" class={{ zurueck }} aria-hidden="true">
	<path d="M4 12h15M13 5.5 19.5 12 13 18.5" />
</svg>

<style>
	svg {
		flex: none;
		width: 1.25em;
		height: 1.25em;
		fill: none;
		stroke: currentColor;
		stroke-width: 2.75;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.zurueck {
		transform: scaleX(-1);
	}
</style>
