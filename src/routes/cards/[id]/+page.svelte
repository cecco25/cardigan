<script lang="ts">
	import Barcode from '#lib/barcode/Barcode.svelte';
	import { canDrawBarcode, groupDigits } from '#lib/barcode/formats.js';
	import FullscreenBarcode from '#lib/barcode/FullscreenBarcode.svelte';
	import CardGlyph from '#lib/cards/CardGlyph.svelte';
	import { getCard, takeBrightnessHint } from '#lib/cards/cards.svelte.js';
	import { textColorOn } from '#lib/cards/colors.js';
	import Icon from '#lib/ui/Icon.svelte';
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();

	let card = $derived(getCard(params.id));
	let drawable = $derived(card && canDrawBarcode(card.code, card.format));
	let enlargeable = $derived(drawable && card?.format !== 'qr_code');
	let enlarged = $state(false);

	const showBrightnessHint = takeBrightnessHint();

	let wakeLock: WakeLockSentinel | undefined;
	let leaving = false;

	async function keepScreenAwake() {
		if (leaving || document.visibilityState !== 'visible') return;

		const lock = await navigator.wakeLock?.request('screen').catch(() => undefined);
		if (leaving) void lock?.release();
		else wakeLock = lock;
	}

	$effect(() => {
		void keepScreenAwake();
		return () => {
			leaving = true;
			void wakeLock?.release();
		};
	});
</script>

<svelte:document onvisibilitychange={keepScreenAwake} />

{#if card}
	<div class="page">
		<header
			style:background={card.color}
			style:color={textColorOn(card.color)}
			style:view-transition-name="card-{card.id}"
		>
			<CardGlyph icon={card.icon} />
			<h1>{card.name}</h1>
			<a
				class="icon-button"
				href={resolve('/cards/[id]/edit', { id: card.id })}
				aria-label="Edit {card.name}"
			>
				<Icon name="edit" />
			</a>
		</header>

		{#if enlargeable}
			<button
				class="panel enlarge"
				type="button"
				aria-label="Enlarge barcode for {card.name}"
				onclick={() => (enlarged = true)}
			>
				<Barcode code={card.code} format={card.format} label="Barcode for {card.name}" />
			</button>
			<FullscreenBarcode
				bind:open={enlarged}
				code={card.code}
				format={card.format}
				label="Barcode for {card.name}"
			/>
		{:else if drawable}
			<div class="panel">
				<Barcode code={card.code} format={card.format} label="Barcode for {card.name}" />
			</div>
		{:else}
			<p class="error">This barcode could not be drawn. Show the number to the cashier.</p>
		{/if}

		<p class="number">{groupDigits(card.code)}</p>

		{#if showBrightnessHint}
			<p class="muted">
				{#if enlargeable}
					Tap the barcode to enlarge it, and turn your brightness up if the scanner struggles.
				{:else}
					Turn your brightness up if the scanner struggles.
				{/if}
			</p>
		{/if}

		<div class="bottom-bar">
			<a class="button primary full" href={resolve('/')}>Done</a>
		</div>
	</div>
{:else}
	<div class="page">
		<p>This card is not in your wallet.</p>
		<a class="button" href={resolve('/')}>Back to your cards</a>
	</div>
{/if}

<style>
	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-2);
		padding: var(--space-4);
		border-radius: var(--radius-card);
		overflow-wrap: anywhere;

		h1 {
			flex: 1;
		}

		.icon-button {
			flex-shrink: 0;
			color: inherit;
		}

		:global(.card-glyph) {
			flex-shrink: 0;
			width: 32px;
			height: 32px;
		}
	}

	.panel {
		padding: var(--space-4);
		border-radius: var(--radius);
		background: #fff;
		color: #000;
	}

	.enlarge {
		display: block;
		width: 100%;
		border: 0;
		cursor: zoom-in;
	}

	.number {
		font-size: 1.5rem;
		font-weight: 600;
		text-align: center;
		font-variant-numeric: tabular-nums;
		letter-spacing: 0.05em;
		overflow-wrap: anywhere;
	}
</style>
