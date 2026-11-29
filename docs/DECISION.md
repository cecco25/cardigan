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

## Static SPA with index.html as the fallback

Every page reads from localStorage, so nothing can be rendered at build time. adapter-static writes a single `index.html` that is served for every route, and the service worker serves the same file offline. Asset paths are absolute so that file works from any URL.

## Barcode formats use BarcodeDetector names

A card's `format` is stored as the name `BarcodeDetector` reports, such as `ean_13`, so a scan is saved as is. The scanner only looks for formats that JsBarcode or `qrcode` can draw again at the checkout.

## Backup import merges by id

Importing a backup adds cards that are missing and replaces a card only when the imported copy has a newer `updatedAt`. Importing an old file never undoes newer edits, and the rule carries over to sync later.

## Service worker registered by hand

The PWA plugin's register helper needs type declarations that pnpm keeps out of reach, and a single `navigator.serviceWorker.register` call does the same job. A new version activates in the background and is used on the next launch, so the page never reloads mid-checkout.

## zxing-wasm and magicast as direct dependencies

`zxing-wasm` is listed so Vite can import the scanner's `.wasm` file and bundle it. It is pinned to the version `barcode-detector` uses. `magicast` is a build-time dependency the PWA plugin needs to generate the service worker.
