<script lang="ts">
	import Faq from '#lib/components/sections/Faq.svelte';
	import Kontakt from '#lib/components/sections/Kontakt.svelte';
	import Partner from '#lib/components/sections/Partner.svelte';
	import Turnierliste from '#lib/components/sections/Turnierliste.svelte';
	import Verpflegung from '#lib/components/sections/Verpflegung.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Dartivo</title>
</svelte:head>

<h1>Dartivo</h1>
<Turnierliste turniere={data.turniere} />
<Partner partner={data.partner} />
<Verpflegung speisen={data.speisen} />
<Faq eintraege={data.faq} />
<Kontakt einstellungen={data.einstellungen} />
