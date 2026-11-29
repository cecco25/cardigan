<script lang="ts">
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import { dev } from '$app/env';
	import { onNavigate } from '$app/navigation';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	if (!dev && 'serviceWorker' in navigator) {
		// Without a service worker the app still works online, so a failure needs no handling.
		void navigator.serviceWorker.register('/sw.js');
	}

	// Lets a card tile grow into the checkout screen.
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

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{@render children()}
