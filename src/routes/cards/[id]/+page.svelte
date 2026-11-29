<script lang="ts">
	import Barcode from '#lib/Barcode.svelte';
	import { canDrawBarcode, groupDigits } from '#lib/barcode.js';
	import { getCard, takeBrightnessHint } from '#lib/cards.svelte.js';
	import { textColorOn } from '#lib/colors.js';
	import Icon from '#lib/Icon.svelte';
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';

	let { params }: PageProps = $props();

	let card = $derived(getCard(params.id));
	let drawable = $derived(card && canDrawBarcode(card.code, card.format));

	const showBrightnessHint = takeBrightnessHint();

	let wakeLock: WakeLockSentinel | undefined;
	let leaving = false;

	// The browser drops the wake lock whenever the page is hidden, so it is asked for again on return.
	async function keepScreenAwake() {
		if (leaving || document.visibilityState !== 'visible') return;
		// Not every browser has a wake lock, and it can be refused, for example on low battery.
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
			<h1>{card.name}</h1>
			<a
				class="icon-button"
				href={resolve('/cards/[id]/edit', { id: card.id })}
				aria-label="Edit {card.name}"
			>
				<Icon name="edit" />
			</a>
		</header>

		{#if drawable}
			<div class="panel">
				<Barcode code={card.code} format={card.format} label="Barcode for {card.name}" />
			</div>
		{:else}
			<p class="error">This barcode could not be drawn. Show the number to the cashier.</p>
		{/if}

		<p class="number">{groupDigits(card.code)}</p>

		{#if showBrightnessHint}
			<p class="muted">Turn your brightness up if the scanner struggles.</p>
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

		.icon-button {
			flex-shrink: 0;
			color: inherit;
		}
	}

	/* White with black bars in both themes: scanners at real tills fail on dark barcodes. */
	.panel {
		padding: var(--space-4);
		border-radius: var(--radius);
		background: #fff;
		color: #000;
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
