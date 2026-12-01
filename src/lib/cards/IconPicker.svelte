<script lang="ts">
	import Icon from '../ui/Icon.svelte';
	import { CARD_ICONS, type CardIcon } from './icons';

	let { value = $bindable() }: { value?: CardIcon } = $props();

	const icons = Object.entries(CARD_ICONS).map(([key, icon]) => ({
		key: key as CardIcon,
		label: icon.label,
		component: icon.component,
		terms: `${key} ${icon.label} ${icon.keywords}`.toLowerCase()
	}));

	let query = $state('');
	let words = $derived(query.trim().toLowerCase().split(/\s+/).filter(Boolean));
	let matches = $derived(
		words.length ? icons.filter((icon) => words.every((word) => icon.terms.includes(word))) : icons
	);
</script>

<div class="picker">
	<label class="search">
		<Icon name="search" />
		<span class="visually-hidden">Search icons</span>
		<input
			class="input"
			type="search"
			placeholder="Search icons"
			autocomplete="off"
			bind:value={query}
		/>
	</label>

	<div class="icons" role="radiogroup" aria-label="Icon">
		{#if !words.length}
			<label class="choice" class:picked={value === undefined}>
				<input
					class="visually-hidden"
					type="radio"
					name="icon"
					checked={value === undefined}
					onchange={() => (value = undefined)}
				/>
				<span class="none" aria-hidden="true">None</span>
				<span class="visually-hidden">No icon</span>
			</label>
		{/if}
		{#each matches as icon (icon.key)}
			<label class="choice" class:picked={value === icon.key}>
				<input
					class="visually-hidden"
					type="radio"
					name="icon"
					checked={value === icon.key}
					onchange={() => (value = icon.key)}
				/>
				<icon.component width="28" height="28" aria-hidden="true" />
				<span class="visually-hidden">{icon.label}</span>
			</label>
		{/each}
	</div>

	{#if !matches.length}
		<p class="muted">No icon matches “{query.trim()}”.</p>
	{/if}
</div>

<style>
	.picker {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
	}

	.search {
		position: sticky;
		top: calc(-1 * var(--space-4));
		z-index: 1;
		display: flex;
		margin-top: calc(-1 * var(--space-2));
		padding-block: var(--space-2);
		background: var(--surface);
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

	.icons {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(52px, 1fr));
		gap: var(--space-2);
	}

	.choice {
		display: grid;
		place-items: center;
		aspect-ratio: 1;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		color: var(--text);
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

	.none {
		font-size: 0.8125rem;
		color: var(--text-muted);
	}
</style>
