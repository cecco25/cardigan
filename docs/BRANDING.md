# Branding and UI

Read this before building a screen, and update it when using the app teaches us something.

## Feel

Cardigan should feel like the cardigan you grab on the way out: warm, quiet and quick. It is calm and plain, never playful, techy or fintech. We borrow wool tones, a rust accent and soft corners from the name, and nothing else: no knit textures or yarn drawings. The cards bring their own colors, so the app's chrome stays neutral.

## The checkout screen

Everything else exists to reach this screen in one tap from home, and the barcode must scan the first time.

The barcode is black on a pure white panel in both light and dark mode, because scanners need the contrast. The panel fills the screen width with a quiet zone of at least 16px. Below it the code is printed in large tabular figures, grouped in fours, so a cashier can type it in. The card name and color sit above as a header, with one "Done" button at the bottom.

The screen holds a Screen Wake Lock while open. The web cannot raise brightness, so the first time a card is shown we add: "Turn your brightness up if the scanner struggles."

## Color

Warm neutrals and one accent. Pages use these tokens, never raw hex.

| Token          | Light     | Dark      | Use                                          |
| -------------- | --------- | --------- | -------------------------------------------- |
| `--bg`         | `#F6F1E9` | `#1A1714` | Page background, the "oatmeal" wool          |
| `--surface`    | `#FFFDF9` | `#24201C` | Sheets, inputs, dialogs                      |
| `--text`       | `#1F1B16` | `#F3EDE4` | Body text and headings                       |
| `--text-muted` | `#6B6259` | `#A99F93` | Helper text, timestamps, placeholders        |
| `--border`     | `#D8CFC2` | `#3A332C` | Hairlines, input outlines                    |
| `--accent`     | `#A8432A` | `#E07A5F` | Primary buttons, links, focus ring           |
| `--on-accent`  | `#FFFFFF` | `#1A1714` | Text on accent buttons                       |
| `--danger`     | `#B3261E` | `#F2A89C` | Delete actions and errors, always with words |

Every text pair meets WCAG AA. The border is decorative, so its low contrast is fine. Scrollbars are thin, with a `--border` thumb on a transparent track. Dark mode follows the system; there is no toggle.

## Type, space and shape

System fonts only: `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`. Sizes are in rem: page titles 1.5 semibold, section titles 1.125 semibold, body 1, helper text 0.875, card names on tiles 1.0625 semibold. Line height is 1.4 for body and 1.2 for titles. Card codes use `tabular-nums` with a little letter spacing.

Spacing uses 4, 8, 12, 16, 24, 32 and 48px, with 16px screen padding. Card tiles use the real card ratio (85.6 by 54mm) and a 12px radius; buttons, inputs and the barcode panel use 8px. Only small icon buttons are round. The one shadow in the app is on card tiles: `0 1px 2px rgb(0 0 0 / 0.12)`.

## Layout and states

Home is the wallet: card tiles sorted by name, one column below 360px and two above, in a centered column of at most 640px. A search field appears past eight cards. "Add card" is a full-width accent button pinned to the bottom. Settings (backup and about) opens from an icon button in the top bar.

Adding a card opens the camera, with "Type the number instead" below it. After a scan, a short form asks for name, color and icon; the detected format sits under "Advanced".

Empty and error states say what to do:

- No cards: "No cards yet. Scan the barcode on the back of a loyalty card to add it."
- Camera denied: say so and switch to typing the number.
- Barcode can't be drawn: show the number large with "This barcode could not be drawn. Show the number to the cashier."
- Bad import: "This file is not a Cardigan backup."

Storage is local and synchronous, so there are no spinners.

## Motion

Opening a card grows the tile into the checkout screen over about 200ms. Sheets slide up from the bottom. Nothing bounces or celebrates. With `prefers-reduced-motion`, transitions become a cut or a fade.

## Voice

Short, plain, second person. Buttons are verbs: "Add card", "Save", "Export cards". Sentences end with a full stop; no exclamation marks, emojis or jokes. Say "card" and "barcode", never "pass" or "item". Destructive actions name the thing and the cost: "Delete Corner Bakery? This cannot be undone." Settings says once: "Your cards are stored only on this device. Export them now and then so you do not lose them."

## Logo and icons

The mark is a card shape with a V cut into its top edge like a cardigan's neckline and two button dots below it, flat in `--accent`. The app icon puts it on the oatmeal background with enough margin for Android's round masks. In the app it is drawn in `currentColor`: beside the "Cardigan" wordmark in Settings, and alone on the empty home screen. The wordmark appears only in Settings and the install prompt. Settings also credits the author, cecco25, and links to the source on GitHub.

Icons are Phosphor light, compiled to inline SVG by unplugin-icons, 24px in `currentColor`. Cards can carry one icon from a curated set of generic objects, never store logos.

## Accessibility

Tap targets are at least 44px. Focus shows a 2px `--accent` outline offset by 2px. Tiles are named by the card name, the barcode is labelled "Barcode for Corner Bakery", and the printed number is real text. Color never tells cards apart on its own. Layouts work at 320px wide and at 200% text size.

## Avoid

Gradients, glassmorphism, purple, hero sections, onboarding carousels, store logos, web fonts, component libraries, icons outside Phosphor light, and extra shadows.
