import adapter from '@sveltejs/adapter-static';
import { withPwa } from '@vite-pwa/sveltekit';
import Icons from 'unplugin-icons/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		withPwa(
			{
				compilerOptions: {
					runes: ({ filename }) =>
						filename.split(/[/\\]/).includes('node_modules') ? undefined : true
				},
				adapter: adapter({ fallback: 'index.html' }),
				paths: { relative: false }
			},
			{
				registerType: 'prompt',
				injectRegister: false,
				kit: { spa: true, adapterFallback: 'index.html' },
				generateSW: {
					globPatterns: ['client/**/*.{js,css,svg,png,wasm,webmanifest}'],
					globIgnores: ['client/og.png'],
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
		),
		Icons({ compiler: 'svelte' })
	]
});
