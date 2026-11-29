import adapter from '@sveltejs/adapter-static';
import { withPwa } from '@vite-pwa/sveltekit';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		withPwa(
			{
				compilerOptions: {
					// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
					runes: ({ filename }) =>
						filename.split(/[/\\]/).includes('node_modules') ? undefined : true
				},
				adapter: adapter({ fallback: 'index.html' }),
				// The fallback page is served for every URL, so its asset paths must not be relative.
				paths: { relative: false }
			},
			{
				registerType: 'autoUpdate',
				// The service worker is registered by hand in the root layout.
				injectRegister: false,
				kit: { spa: true, adapterFallback: 'index.html' },
				generateSW: {
					// The scanner's .wasm file must be precached or scanning fails offline.
					globPatterns: ['client/**/*.{js,css,svg,png,wasm,webmanifest}'],
					// The plugin always adds a glob for prerendered pages, and an SPA has none.
					globStrict: false
				},
				manifest: {
					name: 'Cardigan',
					short_name: 'Cardigan',
					description: 'Your loyalty cards, ready at the checkout.',
					start_url: '/',
					display: 'standalone',
					background_color: '#F6F1E9',
					theme_color: '#F6F1E9',
					icons: [
						{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
						{ src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
						{ src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
					]
				}
			}
		)
	]
});
