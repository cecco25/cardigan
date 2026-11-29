<script lang="ts">
	import type { Snippet } from 'svelte';
	import { BARCODE_FORMATS, canDrawBarcode, guessFormat, type BarcodeFormat } from './barcode';
	import type { CardFields } from './cards.svelte';
	import { CARD_COLORS } from './colors';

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

	// The form edits a copy of the card, so it reads `initial` only once.
	// svelte-ignore state_referenced_locally
	let fields = $state({
		name: initial.name ?? '',
		code: initial.code ?? '',
		// `null` means "work it out from the number", for numbers typed by hand.
		chosenFormat: initial.format ?? (null as BarcodeFormat | null),
		color: initial.color
	});
	let advancedOpen = $state(false);
	let formatError = $state('');

	let code = $derived(fields.code.trim());
	let format = $derived(fields.chosenFormat ?? guessFormat(code));

	function submit(event: SubmitEvent) {
		event.preventDefault();
		if (!canDrawBarcode(code, format)) {
			formatError = `This number cannot be drawn as ${BARCODE_FORMATS[format]}. Pick another format.`;
			advancedOpen = true;
			return;
		}
		onsave({ name: fields.name.trim(), code, format, color: fields.color });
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
				<label class="swatch" style:background={color.hex}>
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
		</div>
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
		grid-template-columns: repeat(5, 44px);
		gap: var(--space-3);
	}

	.swatch {
		width: 44px;
		height: 44px;
		border: 1px solid rgb(0 0 0 / 0.1);
		border-radius: 50%;
		cursor: pointer;

		&:has(:checked) {
			outline: 2px solid var(--text);
			outline-offset: 2px;
		}

		&:has(:focus-visible) {
			outline: 2px solid var(--accent);
			outline-offset: 2px;
		}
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
