<p align="left">
  <img width="100px" height="100px" src="src/lib/assets/favicon.svg">
</p>

# Cardigan

Cardigan keeps your loyalty cards in one place and shows their barcode at the checkout. Cards stay on your device, and an optional account syncs them between devices. The app installs to the home screen and works offline.

## Running it

- Node 22.14 or later
- pnpm

Run `pnpm install`, then `pnpm run dev` to start the dev server. The camera only works on `localhost` or over HTTPS.

Accounts need a Supabase project. Without one the app builds and runs, and the account icon is hidden. To turn accounts on:

1. Create a project at supabase.com and run `supabase/migrations/20261202000000_cards.sql` in its SQL editor, or `supabase db push` with the Supabase CLI.
2. Copy `.env.example` to `.env` and fill in the project URL and publishable key from the project's API settings.
3. In Authentication > URL Configuration, set the Site URL to where the app is hosted and add `<site>/account/password` to the redirect URLs, so confirmation and password reset links come back to the app. Add `http://localhost:5173/**` for development.
4. In Authentication > Providers > Email, set the minimum password length to 8 to match the sign up form.

## Building it

`pnpm run build` writes a static site to `build/`. Every route falls back to `index.html`, so any static host works as long as it serves that file for paths it does not find. `pnpm run preview` serves the build locally.

## How it works

### Storage

Cards live in localStorage. Every read and write goes through `src/lib/cards/cards.svelte.ts`, so storage can move to IndexedDB later without touching the pages.

### Barcodes

A card's `format` is the name `BarcodeDetector` reports, such as `ean_13`. The scanner only looks for formats that JsBarcode or `qrcode` can draw again.

iPhone Safari has no `BarcodeDetector`, so the `barcode-detector` ponyfill loads on browsers that lack it. Its `.wasm` file is served from this site and precached, because the default CDN copy would break scanning offline. `zxing-wasm` is a direct dependency so Vite can bundle that file, and it is pinned to the version `barcode-detector` uses.

### Backups

Safari can delete a site's storage after about a week without a visit unless the app is on the home screen, so the settings page exports cards to a JSON file. Importing that file adds missing cards and replaces a card only when the imported copy has a newer `updatedAt`. An old backup never undoes newer edits. Export writes only the cards you can see, so the file format did not change when deleted cards started being kept.

### Accounts and sync

Accounts use Supabase for email and password sign-in and a Postgres `cards` table. Row level security limits each user to their own rows. The app is still a static site and talks to Supabase from the browser. All of that code is in `src/lib/account/`.

A sync reads every row for the user, merges them into the local cards by `updatedAt`, then upserts the local cards that the server is missing or has an older copy of. A wallet holds tens of cards, so reading all of them is cheaper than tracking what changed. A database trigger refuses any update whose `updated_at` is not newer than the stored one. A device that was offline therefore cannot overwrite a newer edit when it reconnects.

Deleting a card sets its `deletedAt`, and the pages hide cards that have one. The next sync sends that mark to the server, and other devices hide the card once they pull it. After the server has the mark, the device forgets it. Signed-out devices forget marks straight away, since there is no server to tell.

### Updates

The service worker is registered with a plain `navigator.serviceWorker.register` call. A new version activates in the background and takes over on the next launch, so the page never reloads mid-checkout.
