<script lang="ts">
	import { syncIfStale } from '#lib/account/account.svelte.js';
	import favicon from '#lib/assets/favicon.svg';
	import '#lib/install/install.svelte.js';
	import { dev } from '$app/env';
	import { onNavigate } from '$app/navigation';
	import '../app.css';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	if (!dev && 'serviceWorker' in navigator) {
		void navigator.serviceWorker.register('/sw.js');
	}

	onNavigate((navigation) => {
		if (!document.startViewTransition) return;
		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
		});
	});
</script>

<svelte:window ononline={syncIfStale} />
<svelte:document
	onvisibilitychange={() => {
		if (document.visibilityState === 'visible') syncIfStale();
	}}
/>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{@render children()}
