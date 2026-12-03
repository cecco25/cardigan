<script lang="ts">
	import { account } from '#lib/account/account.svelte.js';
	import { exportCards, importCards, listCards } from '#lib/cards/cards.svelte.js';
	import Icon from '#lib/ui/Icon.svelte';
	import Logo from '#lib/ui/Logo.svelte';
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
			{account.email
				? 'Your cards are saved to your account. You can still export them to a file.'
				: 'Your cards are stored only on this device. Export them now and then so you do not lose them.'}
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
		<div class="brand">
			<Logo width={40} />
			<p class="wordmark">Cardigan</p>
		</div>
		<p class="muted">
			Keeps your loyalty cards in one place and shows their barcode at the checkout.
		</p>
		<div class="credit">
			<p class="muted">Made by <a href="https://github.com/cecco25" target="_blank">cecco25</a>.</p>
			<a
				class="icon-button"
				href="https://github.com/cecco25/cardigan"
				target="_blank"
				aria-label="Source code on GitHub"
			>
				<Icon name="github" />
			</a>
		</div>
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

	.brand {
		display: flex;
		align-items: center;
		gap: var(--space-3);
	}

	.credit {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-block: calc(-1 * var(--space-3));
	}

	.credit .icon-button {
		margin-right: calc(-1 * var(--space-3));
		color: var(--text-muted);
	}

	.wordmark {
		font-size: 1.125rem;
		font-weight: 600;
	}
</style>
