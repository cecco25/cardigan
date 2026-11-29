<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { ResolvedPathname } from '$app/types';
	import Icon from './Icon.svelte';

	let {
		title,
		backHref,
		actions
	}: { title: string; backHref?: ResolvedPathname; actions?: Snippet } = $props();
</script>

<header>
	{#if backHref}
		<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- the type already requires a resolved path -->
		<a class="icon-button back" href={backHref} aria-label="Back"><Icon name="back" /></a>
	{/if}
	<h1>{title}</h1>
	{@render actions?.()}
</header>

<style>
	header {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		min-height: 48px;
	}

	h1 {
		flex: 1;
	}

	.back {
		margin-left: calc(-1 * var(--space-3));
	}
</style>
