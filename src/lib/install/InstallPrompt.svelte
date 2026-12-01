<script lang="ts">
	import {
		closeInstallPrompt,
		dismissInstallPrompt,
		install,
		installPrompt
	} from './install.svelte.js';

	function syncOpen(dialog: HTMLDialogElement) {
		if (!installPrompt.open) dialog.close();
		else if (!dialog.open) dialog.showModal();
	}
</script>

<dialog {@attach syncOpen} aria-labelledby="install-title" onclose={closeInstallPrompt}>
	<div class="brand">
		<img src="/icon-192.png" alt="" width="48" height="48" />
		<h2 id="install-title">Cardigan</h2>
	</div>

	{#if installPrompt.manual}
		<p>
			Add Cardigan to your home screen to open your cards in one tap, even offline. Tap Share, then
			Add to Home Screen.
		</p>
	{:else}
		<p>Install Cardigan to open your cards in one tap, even offline.</p>
	{/if}

	<div class="actions">
		{#if installPrompt.manual}
			<button class="button full" onclick={closeInstallPrompt}>Close</button>
		{:else}
			<button class="button primary full" onclick={install}>Install</button>
		{/if}
		<button class="text-button" onclick={dismissInstallPrompt}>Don’t show again</button>
	</div>
</dialog>

<style>
	dialog {
		flex-direction: column;
		gap: var(--space-4);
		width: 100%;
		max-width: var(--content-width);
		margin: auto auto 0;
		padding: var(--space-5) var(--space-4);
		padding-bottom: max(var(--space-4), env(safe-area-inset-bottom));
		border: 1px solid var(--border);
		border-bottom: none;
		border-radius: var(--radius) var(--radius) 0 0;
		background: var(--surface);
		color: var(--text);
		translate: 0 100%;
		transition:
			translate 200ms ease-out,
			display 200ms allow-discrete,
			overlay 200ms allow-discrete;

		&[open] {
			display: flex;
			translate: 0 0;

			@starting-style {
				translate: 0 100%;
			}
		}

		&::backdrop {
			background: rgb(0 0 0 / 0.3);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		dialog {
			transition: none;
		}
	}

	.brand {
		display: flex;
		align-items: center;
		gap: var(--space-3);
	}

	.actions {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-2);
	}
</style>
