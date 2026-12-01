<script lang="ts">
	import CardForm from '#lib/cards/CardForm.svelte';
	import { deleteCard, getCard, updateCard, type CardFields } from '#lib/cards/cards.svelte.js';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();

	let card = $derived(getCard(params.id));

	async function save(fields: CardFields) {
		updateCard(params.id, fields);
		await goto(resolve('/cards/[id]', { id: params.id }), { replaceState: true });
	}

	async function remove(name: string) {
		if (!confirm(`Delete ${name}? This cannot be undone.`)) return;
		deleteCard(params.id);
		await goto(resolve('/'), { replaceState: true });
	}
</script>

<div class="page">
	<PageHeader title="Edit card" backHref={resolve('/cards/[id]', { id: params.id })} />

	{#if card}
		<CardForm initial={card} submitLabel="Save" onsave={save}>
			<button class="button danger full" type="button" onclick={() => remove(card.name)}>
				Delete card
			</button>
		</CardForm>
	{:else}
		<p>This card is not in your wallet.</p>
	{/if}
</div>
