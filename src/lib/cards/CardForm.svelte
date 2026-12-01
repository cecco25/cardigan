<script lang="ts">
	import type { Snippet } from 'svelte';
	import {
		BARCODE_FORMATS,
		canDrawBarcode,
		guessFormat,
		type BarcodeFormat
	} from '../barcode/formats';
	import type { CardFields } from './cards.svelte';
	import CardGlyph from './CardGlyph.svelte';
	import ColorPicker from './ColorPicker.svelte';
	import { CARD_COLORS, textColorOn } from './colors';
	import { CARD_ICONS } from './icons';
	import IconPicker from './IconPicker.svelte';
	import Icon from '../ui/Icon.svelte';
	import Sheet from '../ui/Sheet.svelte';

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
		icon: initial.icon
	});
	let colorOpen = $state(false);
	let iconOpen = $state(false);
	let iconSession = $state(0);
	let pickerSession = $state(0);

	function openPicker() {
		pickerSession++;
		colorOpen = true;
	}

	let isCustom = $derived(!CARD_COLORS.some((color) => color.hex === fields.color));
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
		onsave({ name: fields.name.trim(), code, format, color: fields.color, icon: fields.icon });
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
					class:picked={fields.color === color.hex && !colorOpen}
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
				class:selected={isCustom || colorOpen}
				style:background={isCustom ? fields.color : undefined}
				style:color={isCustom
					? `color-mix(in srgb, ${textColorOn(fields.color)} 60%, ${fields.color})`
					: undefined}
				type="button"
				aria-label="Custom color"
				aria-haspopup="dialog"
				onclick={openPicker}
			>
				<Icon name={isCustom ? 'edit' : 'plus'} />
			</button>
		</div>
	</fieldset>

	<Sheet bind:open={colorOpen} title="Color">
		{#key pickerSession}
			<ColorPicker bind:value={fields.color} />
		{/key}
	</Sheet>

	<div class="field">
		<span class="label" id="icon-label">Icon</span>
		<button
			class="input icon-choice"
			type="button"
			aria-labelledby="icon-label icon-value"
			aria-haspopup="dialog"
			onclick={() => {
				iconSession++;
				iconOpen = true;
			}}
		>
			<CardGlyph icon={fields.icon} />
			<span id="icon-value">{fields.icon ? CARD_ICONS[fields.icon].label : 'None'}</span>
		</button>
	</div>

	<Sheet bind:open={iconOpen} title="Icon">
		{#key iconSession}
			<IconPicker bind:value={fields.icon} />
		{/key}
	</Sheet>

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

			&:not(:focus-visible) {
				outline: 2px solid var(--text);
				outline-offset: 2px;
			}
		}
	}

	.label {
		font-weight: 600;
	}

	.icon-choice {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		text-align: start;
		cursor: pointer;

		:global(.card-glyph) {
			width: 24px;
			height: 24px;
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
