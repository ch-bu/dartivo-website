<script lang="ts">
	// Maße einer Steeldart-Scheibe in Millimetern, Mittelpunkt bei 0/0.
	const zahlen = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
	const ringe = [
		{ innen: 15.9, aussen: 99, farben: ['#1b1a19', '#efe3c4'] },
		{ innen: 99, aussen: 107, farben: ['#c51f2d', '#0a6b43'] },
		{ innen: 107, aussen: 162, farben: ['#1b1a19', '#efe3c4'] },
		{ innen: 162, aussen: 170, farben: ['#c51f2d', '#0a6b43'] }
	];

	const punkt = (radius: number, grad: number) => {
		const w = ((grad - 90) * Math.PI) / 180;
		return `${(radius * Math.cos(w)).toFixed(2)} ${(radius * Math.sin(w)).toFixed(2)}`;
	};
	const feld = (innen: number, aussen: number, i: number) => {
		const [a, b] = [i * 18 - 9, i * 18 + 9];
		return `M${punkt(innen, a)}L${punkt(aussen, a)}A${aussen} ${aussen} 0 0 1 ${punkt(aussen, b)}L${punkt(innen, b)}A${innen} ${innen} 0 0 0 ${punkt(innen, a)}Z`;
	};
</script>

<svg viewBox="-226 -226 452 452" aria-hidden="true">
	<circle r="225" fill="#211f1e" />
	<g stroke="#8f8c87" stroke-width="0.9">
		{#each ringe as ring (ring.innen)}
			{#each zahlen as zahl, i (zahl)}
				<path d={feld(ring.innen, ring.aussen, i)} fill={ring.farben[i % 2]} />
			{/each}
		{/each}
		<circle r="15.9" fill="#0a6b43" />
		<circle r="6.35" fill="#c51f2d" />
	</g>
	{#each zahlen as zahl, i (zahl)}
		<text transform="translate({punkt(196, i * 18)})" dy="0.35em">{zahl}</text>
	{/each}
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: auto;
	}
	text {
		fill: #f4f2ee;
		font: 700 34px var(--schrift-titel);
		text-anchor: middle;
	}
</style>
