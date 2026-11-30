<script lang="ts">
	import type { Snippet } from 'svelte';
	import {
		BARCODE_FORMATS,
		canDrawBarcode,
		guessFormat,
		type BarcodeFormat
	} from '../barcode/formats';
	import type { CardFields } from './cards.svelte';
	import ColorPicker from './ColorPicker.svelte';
	import { CARD_COLORS } from './colors';
	import Icon from '../ui/Icon.svelte';

	const MAX_IMAGE_SIDE = 800;

	let {
		initial,
		submitLabel,
		onsave,
		children
	}: {
		initial: Partial<CardFields> & Pick<CardFields, 'color'>;
		submitLabel: string;
		onsave: (fields: CardFields) => void;
		children?: Snippet;
	} = $props();

	// svelte-ignore state_referenced_locally
	let fields = $state({
		name: initial.name ?? '',
		code: initial.code ?? '',
		chosenFormat: initial.format ?? (null as BarcodeFormat | null),
		color: initial.color,
		image: initial.image
	});
	let customOpen = $state(false);
	let picker: HTMLDialogElement;

	let dragging = $state(false);
	let dragFrom = 0;
	let dragOffset = $state(0);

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
		if (dragOffset > 120) picker.close();
		else dragOffset = 0;
	}

	function openPicker() {
		customOpen = true;
		picker.showModal();
	}

	function closeOnBackdrop(event: MouseEvent) {
		const box = picker.getBoundingClientRect();
		const { clientX: x, clientY: y } = event;
		if (x < box.left || x > box.right || y < box.top || y > box.bottom) picker.close();
	}
	let isCustom = $derived(!CARD_COLORS.some((color) => color.hex === fields.color));
	let advancedOpen = $state(false);
	let formatError = $state('');
	let imageError = $state('');

	let code = $derived(fields.code.trim());
	let format = $derived(fields.chosenFormat ?? guessFormat(code));

	function submit(event: SubmitEvent) {
		event.preventDefault();
		if (!canDrawBarcode(code, format)) {
			formatError = `This number cannot be drawn as ${BARCODE_FORMATS[format]}. Pick another format.`;
			advancedOpen = true;
			return;
		}
		onsave({ name: fields.name.trim(), code, format, color: fields.color, image: fields.image });
	}

	let photoInput: HTMLInputElement;

	async function pickImage(event: Event & { currentTarget: HTMLInputElement }) {
		const input = event.currentTarget;
		const file = input.files?.[0];
		if (!file) return;
		try {
			const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
			const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(bitmap.width, bitmap.height));
			const canvas = document.createElement('canvas');
			canvas.width = Math.round(bitmap.width * scale);
			canvas.height = Math.round(bitmap.height * scale);
			const context = canvas.getContext('2d');
			if (context) {
				context.fillStyle = '#FFFFFF';
				context.fillRect(0, 0, canvas.width, canvas.height);
				context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
			}
			bitmap.close();
			fields.image = canvas.toDataURL('image/jpeg', 0.8);
			imageError = '';
		} catch {
			imageError = 'This photo could not be read. Try a JPEG or PNG.';
		} finally {
			input.value = '';
		}
	}
</script>

<form onsubmit={submit}>
	<div class="field">
		<label for="card-name">Name</label>
		<input
			id="card-name"
			class="input"
			bind:value={fields.name}
			required
			autocomplete="off"
			placeholder="Corner Bakery"
		/>
	</div>

	<div class="field">
		<label for="card-code">Number</label>
		<input
			id="card-code"
			class="input code"
			bind:value={fields.code}
			oninput={() => (formatError = '')}
			required
			autocomplete="off"
			autocapitalize="characters"
			spellcheck="false"
		/>
		{#if code}
			<p class="muted">Format: {BARCODE_FORMATS[format]}</p>
		{/if}
	</div>

	<fieldset class="field">
		<legend>Color</legend>
		<div class="swatches">
			{#each CARD_COLORS as color (color.hex)}
				<label
					class="swatch"
					class:picked={fields.color === color.hex && !customOpen}
					style:background={color.hex}
				>
					<input
						class="visually-hidden"
						type="radio"
						name="color"
						value={color.hex}
						bind:group={fields.color}
					/>
					<span class="visually-hidden">{color.name}</span>
				</label>
			{/each}
			<button
				class="swatch custom"
				class:selected={isCustom || customOpen}
				style:background={isCustom ? fields.color : undefined}
				type="button"
				aria-label="Custom color"
				aria-haspopup="dialog"
				onclick={openPicker}
			>
				{#if !isCustom}
					<Icon name="plus" />
				{/if}
			</button>
		</div>
	</fieldset>

	<dialog
		bind:this={picker}
		class="sheet"
		aria-labelledby="picker-title"
		onclick={closeOnBackdrop}
		onclose={() => {
			customOpen = false;
			dragOffset = 0;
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
			<h2 id="picker-title">Color</h2>
			<button class="button primary" type="button" onclick={() => picker.close()}>Done</button>
		</div>
		<ColorPicker bind:value={fields.color} />
	</dialog>

	<fieldset class="field">
		<legend>Photo</legend>
		{#if fields.image}
			<img class="photo" src={fields.image} alt="" />
		{/if}
		<div class="photo-actions">
			<button class="button" type="button" onclick={() => photoInput.click()}>
				{fields.image ? 'Replace photo' : 'Choose photo'}
			</button>
			{#if fields.image}
				<button class="text-button" type="button" onclick={() => (fields.image = undefined)}>
					Remove photo
				</button>
			{/if}
		</div>
		<input
			bind:this={photoInput}
			class="visually-hidden"
			type="file"
			accept="image/*"
			tabindex="-1"
			aria-hidden="true"
			onchange={pickImage}
		/>
		{#if imageError}
			<p class="error" role="alert">{imageError}</p>
		{/if}
	</fieldset>

	<details bind:open={advancedOpen}>
		<summary>Advanced</summary>
		<div class="field">
			<label for="card-format">Barcode format</label>
			<select
				id="card-format"
				class="input"
				bind:value={fields.chosenFormat}
				onchange={() => (formatError = '')}
			>
				<option value={null}>Automatic</option>
				{#each Object.entries(BARCODE_FORMATS) as [value, label] (value)}
					<option {value}>{label}</option>
				{/each}
			</select>
		</div>
	</details>

	{#if formatError}
		<p class="error" role="alert">{formatError}</p>
	{/if}

	<button class="button primary full" type="submit">{submitLabel}</button>
	{@render children?.()}
</form>

<style>
	form {
		display: flex;
		flex-direction: column;
		gap: var(--space-5);
	}

	fieldset {
		margin: 0;
		padding: 0;
		border: none;
		min-width: 0;
	}

	legend {
		margin-bottom: var(--space-2);
	}

	.code {
		font-variant-numeric: tabular-nums;
		letter-spacing: 0.05em;
	}

	.swatches {
		display: grid;
		grid-template-columns: repeat(
			auto-fill,
			minmax(min(58px, (100% - 4 * var(--space-3)) / 5 - 0.1px), 1fr)
		);
		gap: var(--space-3);
	}

	.swatch {
		justify-self: center;
		width: 100%;
		max-width: 64px;
		aspect-ratio: 1;
		border: 1px solid rgb(0 0 0 / 0.1);
		border-radius: 50%;
		cursor: pointer;

		&.picked {
			outline: 2px solid var(--text);
			outline-offset: 2px;
		}

		&:has(:focus-visible) {
			outline: 2px solid var(--accent);
			outline-offset: 2px;
		}
	}

	.photo {
		display: block;
		width: 100%;
		height: 160px;
		object-fit: cover;
		border-radius: var(--radius);
		margin-bottom: var(--space-2);
	}

	.photo-actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2);
	}

	.swatch.custom {
		position: relative;
		min-width: 0;
		min-height: 0;
		padding: 0;
		border-style: dashed;
		border-color: var(--text-muted);
		background: var(--surface);
		color: var(--text-muted);

		:global(svg) {
			position: absolute;
			inset: 0;
			margin: auto;
			width: 40%;
			height: 40%;
		}

		&.selected {
			border-style: solid;
			border-color: rgb(0 0 0 / 0.1);
		}
	}

	.sheet {
		margin: auto auto 0;
		width: 100%;
		max-width: var(--content-width);
		max-height: 85dvh;
		overflow-y: auto;
		padding: var(--space-4);
		padding-bottom: calc(var(--space-4) + env(safe-area-inset-bottom, 0px));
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
			transform: none;
		}

		@starting-style {
			&[open] {
				transform: translateY(100%);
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

		&::backdrop {
			background: rgb(31 27 22 / 0.4);
		}

		@media (prefers-reduced-motion: reduce) {
			transition: none;
		}
	}

	.sheet-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: var(--space-4);
	}

	summary {
		min-height: 44px;
		display: flex;
		align-items: center;
		color: var(--accent);
		font-weight: 600;
		cursor: pointer;
	}
</style>
