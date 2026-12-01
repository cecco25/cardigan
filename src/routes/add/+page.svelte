<script lang="ts">
	import type { BarcodeFormat } from '#lib/barcode/formats.js';
	import CardForm from '#lib/cards/CardForm.svelte';
	import { addCard, listCards, type CardFields } from '#lib/cards/cards.svelte.js';
	import { CARD_COLORS } from '#lib/cards/colors.js';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import Scanner from '#lib/barcode/Scanner.svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';

	let scanned = $state<{ code: string; format: BarcodeFormat }>();
	let typing = $state(false);
	let cameraError = $state('');

	const defaultColor = CARD_COLORS[listCards().length % CARD_COLORS.length].hex;

	async function save(fields: CardFields) {
		const card = addCard(fields);
		await goto(resolve('/cards/[id]', { id: card.id }), { replaceState: true });
	}
</script>

<div class="page">
	<PageHeader title="Add card" backHref={resolve('/')} />

	{#if scanned || typing}
		<CardForm initial={{ ...scanned, color: defaultColor }} submitLabel="Save" onsave={save} />
	{:else}
		<Scanner
			onscan={(code: string, format: BarcodeFormat) => (scanned = { code, format })}
			oncameraerror={(message: string) => {
				cameraError = message;
				typing = true;
			}}
		/>
		<p class="muted">Point the camera at the barcode on the back of the card.</p>
		<button class="text-button" type="button" onclick={() => (typing = true)}>
			Type the number instead
		</button>
	{/if}

	{#if cameraError}
		<p class="error" role="alert">{cameraError}</p>
	{/if}
</div>
