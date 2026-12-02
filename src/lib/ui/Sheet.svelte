<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		open = $bindable(false),
		title,
		children
	}: { open?: boolean; title: string; children: Snippet } = $props();

	const titleId = $props.id();
	let dialog: HTMLDialogElement;

	let dragging = $state(false);
	let dragFrom = 0;
	let dragOffset = $state(0);

	$effect(() => {
		if (open && !dialog.open) dialog.showModal();
		else if (!open && dialog.open) dialog.close();
	});

	function dragStart(event: PointerEvent) {
		dragging = true;
		dragFrom = event.clientY;
		(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
	}

	function dragMove(event: PointerEvent) {
		if (dragging) dragOffset = Math.max(0, event.clientY - dragFrom);
	}

	function dragEnd() {
		if (!dragging) return;
		dragging = false;
		if (dragOffset > 120) dialog.close();
		else dragOffset = 0;
	}

	function closeOnBackdrop(event: MouseEvent) {
		if (event.target !== dialog) return;
		const box = dialog.getBoundingClientRect();
		const { clientX: x, clientY: y } = event;
		if (x < box.left || x > box.right || y < box.top || y > box.bottom) dialog.close();
	}
</script>

<dialog
	bind:this={dialog}
	class="sheet"
	aria-labelledby={titleId}
	onclick={closeOnBackdrop}
	onclose={() => {
		dragOffset = 0;
		open = false;
	}}
	style:transform={dragOffset ? `translateY(${dragOffset}px)` : undefined}
	style:transition={dragging ? 'none' : undefined}
>
	<div
		class="grabber"
		aria-hidden="true"
		onpointerdown={dragStart}
		onpointermove={dragMove}
		onpointerup={dragEnd}
		onpointercancel={dragEnd}
	>
		<span></span>
	</div>
	<div class="sheet-header">
		<h2 id={titleId}>{title}</h2>
		<button class="button primary" type="button" onclick={() => dialog.close()}>Done</button>
	</div>
	<div class="sheet-body">
		{@render children()}
	</div>
</dialog>

<style>
	.sheet {
		margin: auto auto 0;
		width: 100%;
		max-width: var(--content-width);
		height: 85dvh;
		flex-direction: column;
		overflow: hidden;
		padding: var(--space-4) var(--space-4) 0;
		border: 1px solid var(--border);
		border-radius: 20px 20px 0 0;
		background: var(--surface);
		color: var(--text);
		transform: translateY(100%);
		transition:
			transform 250ms cubic-bezier(0.05, 0.7, 0.1, 1),
			overlay 250ms allow-discrete,
			display 250ms allow-discrete;

		&[open] {
			display: flex;
			transform: none;
		}

		@starting-style {
			&[open] {
				transform: translateY(100%);
			}
		}

		&::backdrop {
			background: rgb(31 27 22 / 0.4);
		}

		@media (prefers-reduced-motion: reduce) {
			transition: none;
		}
	}

	.grabber {
		display: flex;
		justify-content: center;
		align-items: center;
		height: 32px;
		margin: calc(-1 * var(--space-2)) calc(-1 * var(--space-4)) var(--space-2);
		cursor: grab;
		touch-action: none;
	}

	.grabber span {
		width: 36px;
		height: 4px;
		border-radius: 2px;
		background: var(--text-muted);
		opacity: 0.5;
	}

	.sheet-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: var(--space-4);
	}

	.sheet-body {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		overscroll-behavior: contain;
		margin-inline: calc(-1 * var(--space-4));
		padding: 0 var(--space-4) calc(var(--space-4) + env(safe-area-inset-bottom, 0px));
	}
</style>
