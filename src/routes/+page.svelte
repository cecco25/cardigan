<script lang="ts">
	import { account } from '#lib/account/account.svelte.js';
	import CardGlyph from '#lib/cards/CardGlyph.svelte';
	import { listCards } from '#lib/cards/cards.svelte.js';
	import { textColorOn } from '#lib/cards/colors.js';
	import InstallPrompt from '#lib/install/InstallPrompt.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Logo from '#lib/ui/Logo.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import { resolve } from '$app/paths';

	const SEARCH_THRESHOLD = 8;

	let query = $state('');

	let sortedCards = $derived(listCards().toSorted((a, b) => a.name.localeCompare(b.name)));
	let visibleCards = $derived(
		sortedCards.filter((card) => card.name.toLowerCase().includes(query.trim().toLowerCase()))
	);
</script>

<div class="page">
	<PageHeader title="Cards">
		{#snippet actions()}
			{#if account.enabled}
				<a class="icon-button" href={resolve('/account')} aria-label="Account">
					<Icon name="user" />
				</a>
			{/if}
			<a class="icon-button" href={resolve('/settings')} aria-label="Settings">
				<Icon name="settings" />
			</a>
		{/snippet}
	</PageHeader>

	{#if sortedCards.length === 0 && account.restoring}
		<ul class="wallet" aria-busy="true">
			<li class="visually-hidden" role="status">Loading your cards</li>
			{#each { length: 4 }, i (i)}
				<li class="tile skeleton"></li>
			{/each}
		</ul>
	{:else if sortedCards.length === 0}
		<div class="empty">
			<Logo width={96} />
			<p>No cards yet. Scan the barcode on the back of a loyalty card to add it.</p>
		</div>
	{:else}
		{#if sortedCards.length > SEARCH_THRESHOLD}
			<label class="search">
				<Icon name="search" />
				<span class="visually-hidden">Search cards</span>
				<input class="input" type="search" placeholder="Search" bind:value={query} />
			</label>
		{/if}

		<ul class="wallet">
			{#each visibleCards as card (card.id)}
				<li>
					<a
						class="tile"
						href={resolve('/cards/[id]', { id: card.id })}
						style:background={card.color}
						style:color={textColorOn(card.color)}
						style:view-transition-name="card-{card.id}"
					>
						<CardGlyph icon={card.icon} />
						<span class="name">{card.name}</span>
					</a>
				</li>
			{:else}
				<li class="muted">No card matches “{query}”.</li>
			{/each}
		</ul>
	{/if}

	<div class="bottom-bar">
		<a class="button primary full" href={resolve('/add')}>Add card</a>
	</div>
</div>

<InstallPrompt />

<style>
	.empty {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-5);
		margin-block: auto;
		text-align: center;
		color: var(--text-muted);

		p {
			max-width: 32ch;
		}
	}

	.search {
		position: relative;
		display: flex;
		color: var(--text-muted);

		:global(svg) {
			position: absolute;
			left: var(--space-3);
			top: 50%;
			translate: 0 -50%;
		}

		input {
			flex: 1;
			padding-left: var(--space-7);
			color: var(--text);
		}
	}

	.wallet {
		display: grid;
		gap: var(--space-3);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	@media (min-width: 360px) {
		.wallet {
			grid-template-columns: 1fr 1fr;
		}
	}

	.tile {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		aspect-ratio: 85.6 / 54;
		padding: var(--space-3);
		border-radius: var(--radius-card);
		box-shadow: var(--card-shadow);
		font-size: 1.0625rem;
		font-weight: 600;
		line-height: 1.2;
		text-decoration: none;
		overflow-wrap: anywhere;

		:global(.card-glyph) {
			width: 44px;
			height: 44px;
		}
	}

	.name {
		margin-top: auto;
	}

	.skeleton {
		background: var(--border);
		animation: pulse 1.4s ease-in-out infinite alternate;
	}

	@keyframes pulse {
		to {
			opacity: 0.5;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.skeleton {
			animation: none;
		}
	}
</style>
