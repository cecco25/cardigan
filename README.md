# Cardigan

Cardigan keeps your loyalty cards in one place and shows their barcode at the checkout. Cards are stored only on your device, and the app installs to the home screen and works offline.

## Running it

You need Node 22.14 or later and pnpm. Install the dependencies with `pnpm install`, then start the dev server with `pnpm run dev`. The camera only works on `localhost` or over HTTPS.

## Building it

`pnpm run build` writes a static site to `build/`, with `index.html` as the fallback page for every route. Any static host works if it serves `index.html` for paths it does not find. `pnpm run preview` serves the build locally.
