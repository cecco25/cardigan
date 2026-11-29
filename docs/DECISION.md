# Decisions

## No backend in v1

Everything lives on the device. One user does not need a server, and it keeps the app free to host and private by default.

## localStorage behind one module

All reads and writes go through `src/lib/cards.svelte.ts`. The data is small, and keeping storage in one place means we can move to IndexedDB later without touching the pages.

## JSON export and import

Safari can delete a site's storage after about a week without a visit, unless the app is on the home screen. A plain JSON file is the simplest backup and needs no dependency.

## Camera scanning with barcode-detector

Adding a card by camera is the main flow. The browser's `BarcodeDetector` is used where it exists, but iPhone Safari does not have it, so the `barcode-detector` ponyfill is loaded only on browsers that lack it. It has the same interface as the native API, so there is one scanning code path instead of two.

By default the ponyfill fetches its `.wasm` file from a CDN, which would break scanning offline. We serve that file from our own site and precache it with the PWA.
