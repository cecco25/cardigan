<script lang="ts">
	import Barcode from './Barcode.svelte';
	import type { BarcodeFormat } from './formats';

	let {
		open = $bindable(false),
		code,
		format,
		label
	}: { open?: boolean; code: string; format: BarcodeFormat; label: string } = $props();

	let dialog: HTMLDialogElement;
	let screenArea: HTMLDivElement;

	$effect(() => {
		if (open && !dialog.open) {
			dialog.showModal();
			void enterLandscape();
		} else if (!open && dialog.open) {
			dialog.close();
		}
	});

	async function enterLandscape() {
		await screenArea.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {});
		await screen.orientation?.lock?.('landscape').catch(() => {});
	}

	function leaveLandscape() {
		screen.orientation?.unlock?.();
		if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
	}
</script>

<svelte:document
	onfullscreenchange={() => {
		if (!document.fullscreenElement && dialog.open) dialog.close();
	}}
/>

<dialog
	bind:this={dialog}
	aria-label={label}
	onclick={() => dialog.close()}
	onclose={() => {
		leaveLandscape();
		open = false;
	}}
>
	<div class="screen" bind:this={screenArea}>
		<div class="stage">
			<Barcode {code} {format} {label} />
		</div>
	</div>
</dialog>

<style>
	dialog {
		width: 100dvw;
		height: 100dvh;
		max-width: none;
		max-height: none;
		margin: 0;
		padding: 0;
		border: 0;
		background: #fff;
		color: #000;
		cursor: zoom-out;
		opacity: 0;
		transition:
			opacity 150ms ease-out,
			overlay 150ms allow-discrete,
			display 150ms allow-discrete;

		&[open] {
			opacity: 1;
		}

		@starting-style {
			&[open] {
				opacity: 0;
			}
		}

		&::backdrop {
			background: #fff;
		}

		@media (prefers-reduced-motion: reduce) {
			transition: none;
		}
	}

	.screen {
		position: relative;
		width: 100%;
		height: 100%;
		background: #fff;
	}

	.stage {
		position: absolute;
		inset: 0;
		padding: max(var(--space-4), env(safe-area-inset-top))
			max(var(--space-4), env(safe-area-inset-right))
			max(var(--space-4), env(safe-area-inset-bottom))
			max(var(--space-4), env(safe-area-inset-left));

		@media (orientation: portrait) {
			inset: auto;
			top: 50%;
			left: 50%;
			width: 100dvh;
			height: 100dvw;
			padding: var(--space-4);
			padding-left: max(var(--space-4), env(safe-area-inset-top));
			padding-right: max(var(--space-4), env(safe-area-inset-bottom));
			transform: translate(-50%, -50%) rotate(90deg);
		}

		:global(svg) {
			width: 100%;
			height: 100%;
			max-height: none;
		}
	}
</style>
