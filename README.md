<p align="left">
  <img width="100px" height="100px" src="src/lib/assets/favicon.svg">
</p>

# Cardigan

Cardigan keeps your loyalty cards in one place and shows their barcode at the checkout. Cards stay on your device. The app installs to the home screen and works offline.

## Running it

- Node 22.14 or later
- pnpm

Run `pnpm install`, then `pnpm run dev` to start the dev server. The camera only works on `localhost` or over HTTPS.

## Building it

`pnpm run build` writes a static site to `build/`. Every route falls back to `index.html`, so any static host works as long as it serves that file for paths it does not find. `pnpm run preview` serves the build locally.

## How it works

There is no server. Cards live in localStorage, and every read and write goes through `src/lib/cards.svelte.ts`, so storage can move to IndexedDB later without touching the pages. A card's `format` is the name `BarcodeDetector` reports, such as `ean_13`, and the scanner only looks for formats that JsBarcode or `qrcode` can draw again.

Safari can delete a site's storage after about a week without a visit unless the app is on the home screen, which is why the settings page exports cards to a JSON file. Importing that file adds missing cards and replaces a card only when the imported copy has a newer `updatedAt`, so an old backup never undoes newer edits.

iPhone Safari has no `BarcodeDetector`, so the `barcode-detector` ponyfill loads on browsers that lack it. Its `.wasm` file is served from this site and precached, since the default CDN copy would break scanning offline. `zxing-wasm` is a direct dependency so Vite can bundle that file, and it is pinned to the version `barcode-detector` uses.

The service worker is registered with a plain `navigator.serviceWorker.register` call. A new version activates in the background and takes over on the next launch, so the page never reloads mid-checkout.
