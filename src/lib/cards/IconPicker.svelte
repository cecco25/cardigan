<script lang="ts">
	import { CARD_ICONS, type CardIcon } from './icons';

	let { value = $bindable() }: { value?: CardIcon } = $props();

	const choices = [
		{ key: undefined, label: 'No icon', component: undefined },
		...Object.entries(CARD_ICONS).map(([key, icon]) => ({ key: key as CardIcon, ...icon }))
	];
</script>

<div class="icons" role="radiogroup" aria-label="Icon">
	{#each choices as choice (choice.key ?? '')}
		<label class="choice" class:picked={value === choice.key}>
			<input
				class="visually-hidden"
				type="radio"
				name="icon"
				checked={value === choice.key}
				onchange={() => (value = choice.key)}
			/>
			{#if choice.component}
				<choice.component width="28" height="28" aria-hidden="true" />
			{:else}
				<span class="none" aria-hidden="true">None</span>
			{/if}
			<span class="visually-hidden">{choice.label}</span>
		</label>
	{/each}
</div>

<style>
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
