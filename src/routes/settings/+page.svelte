<script lang="ts">
	import { exportCards, importCards, listCards } from '#lib/cards/cards.svelte.js';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import { resolve } from '$app/paths';

	let importMessage = $state('');
	let importFailed = $state(false);

	function downloadBackup() {
		const file = new Blob([exportCards()], { type: 'application/json' });
		const link = document.createElement('a');
		link.href = URL.createObjectURL(file);
		link.download = `cardigan-${new Date().toISOString().slice(0, 10)}.json`;
		link.click();
		// Safari can cancel the download if the URL is revoked in the same task
		setTimeout(() => URL.revokeObjectURL(link.href));
	}

	async function restoreBackup(event: Event & { currentTarget: HTMLInputElement }) {
		const input = event.currentTarget;
		const file = input.files?.[0];
		if (!file) return;
		input.value = '';

		const changed = importCards(await file.text());
		importFailed = changed === null;
		if (changed === null) importMessage = 'This file is not a Cardigan backup.';
		else if (changed === 0) importMessage = 'Your cards were already up to date.';
		else importMessage = `Imported ${changed} ${changed === 1 ? 'card' : 'cards'}.`;
	}
</script>

<div class="page">
	<PageHeader title="Settings" backHref={resolve('/')} />

	<section>
		<h2>Backup</h2>
		<p>
			Your cards are stored only on this device. Export them now and then so you do not lose them.
		</p>
		<button
			class="button full"
			type="button"
			onclick={downloadBackup}
			disabled={listCards().length === 0}
		>
			Export cards
		</button>
		<label class="button full">
			Import cards
			<input
				class="visually-hidden"
				type="file"
				accept=".json,application/json"
				onchange={restoreBackup}
			/>
		</label>
		{#if importMessage}
			<p class={[importFailed && 'error']} role="status">{importMessage}</p>
		{/if}
	</section>

	<section>
		<h2>About</h2>
		<p class="wordmark">Cardigan</p>
		<p class="muted">
			Keeps your loyalty cards in one place and shows their barcode at the checkout.
		</p>
	</section>
</div>

<style>
	section {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
	}

	.button:has(:focus-visible) {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	.wordmark {
		font-weight: 600;
	}
</style>
