# Branding and UI

This is the look, feel and voice of Cardigan. It is meant to be read before building any screen, and changed when we learn something from using the app.

## What the name gives us

A cardigan is the thing you grab on the way out without thinking: soft, a little worn in, always there. That is the feeling we want at the checkout. The app should be quiet, warm and quick, and it should get out of the way the moment the barcode is on screen. The pun on "card" is a bonus; we never spell it out in the UI.

We take warmth from the name (wool tones, a rust accent, soft corners) and leave the rest. No knit textures, no stitch patterns, no yarn illustrations. One small nod is enough, and it lives in the logo.

## Personality

Cardigan is calm, plain and dependable. It is not playful, not techy and not a fintech product. When in doubt, picture a well-made paper wallet rather than a banking app. The cards the user adds bring their own colors and give the screen its life, so the app's own chrome stays neutral around them.

## The one screen that matters

Everything else in the app exists to reach the checkout screen fast. Opening the app and showing a card should take one tap from the home screen, and the barcode must scan the first time.

On that screen the barcode always sits on a pure white panel with black bars, in light and dark mode alike, because scanners need that contrast and dark-mode barcodes fail at real tills. The panel fills the width of the screen with a quiet zone of at least 16px on each side. Below it the code is printed in large tabular figures, grouped in fours, so a cashier can type it in when the scanner refuses. The card name and color sit above the panel as a header, and a single "Done" button sits at the bottom within thumb reach.

The screen asks the browser to keep the display awake with the Screen Wake Lock API while it is open, and releases it on close. We cannot raise screen brightness from the web, so the first time a card is shown we add one line under the code: "Turn your brightness up if the scanner struggles." After that it is gone.

## Color

The app's own palette is built from warm neutrals with one accent. Pages use semantic tokens, never raw hex values.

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

All text pairs above meet WCAG AA. Body text on the background is about 15:1, muted text about 5.3:1 in light mode and 6.9:1 in dark, and text on the accent is 6:1 in both modes. The border is decorative and not used to carry meaning, so its low contrast is fine; inputs also get a label.

Scrollbars are thin, with a thumb in `--border` on a transparent track, so they recede like the rest of the chrome.

Dark mode follows the system setting through `prefers-color-scheme`. There is no in-app theme toggle.

### Card colors

Users pick a card color from a set of fourteen presets, or open the custom picker for any other color. The presets keep the wallet looking good with one tap; the picker covers a store's own color. Either way the `color` field holds a plain hex value.

| Name    | Hex       | Text on it | Contrast |
| ------- | --------- | ---------- | -------- |
| Coral   | `#E26D5C` | ink        | 5.4:1    |
| Rust    | `#B4532A` | white      | 5.0:1    |
| Orange  | `#D9822B` | ink        | 5.9:1    |
| Oat     | `#E8DCC8` | ink        | 12.6:1   |
| Mustard | `#C9A227` | ink        | 7.1:1    |
| Forest  | `#3B6E3A` | white      | 6.0:1    |
| Pine    | `#2F4A3A` | white      | 9.7:1    |
| Teal    | `#2E7D7A` | white      | 4.8:1    |
| Sky     | `#4475A2` | white      | 4.9:1    |
| Navy    | `#1F3A5F` | white      | 11.5:1   |
| Plum    | `#5B4B8A` | white      | 7.5:1    |
| Rose    | `#D97A8A` | ink        | 5.8:1    |
| Wine    | `#8C2F39` | white      | 8.1:1    |
| Slate   | `#3A3A3A` | white      | 11.4:1   |

The text color is not stored. It is worked out from the card color's luminance with a few lines of code, choosing white or `--text` from light mode, whichever has more contrast. Every preset reaches at least 4.8:1 with its chosen text. Custom and imported colors go through the same rule, so their text is always the better of the two, though a mid-tone custom color can still land below 4.5:1.

## Typography

We use the system font stack: `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`. It renders instantly, works offline with nothing to cache, and looks native on every phone. No web fonts.

The scale is small because the app has little text. Page titles are 1.5rem semibold, section titles 1.125rem semibold, body 1rem regular, helper text 0.875rem. Card names on tiles are 1.0625rem semibold. Line height is 1.4 for body and 1.2 for titles. Card codes use `font-variant-numeric: tabular-nums` with a little letter spacing so digits line up and read clearly. Text sizes follow the user's browser setting, so all sizes are in rem.

## Shape, space and depth

Spacing comes from a 4px scale: 4, 8, 12, 16, 24, 32, 48. Screen edges have 16px padding on phones. Nothing else is allowed.

Card tiles use the real card ratio of 85.6 by 54mm (about 1.586:1) and a 12px corner radius, which matches the rounding of a physical card at phone size. Buttons, inputs and the barcode panel use 8px. Nothing is fully rounded except small round icon buttons.

There are no drop shadows on the app's chrome. Surfaces are separated by the background tone and a 1px border. Card tiles get one soft shadow, `0 1px 2px rgb(0 0 0 / 0.12)`, so they feel like objects lying on the table, and that is the only shadow in the app.

## Layout

The home screen is the wallet: a list of card tiles, one column on narrow phones and two columns from 360px up, sorted by name. On wide screens the content stays in a centered column of at most 640px, because this is a phone app that happens to work on a laptop. A search field appears above the list once there are more than eight cards; below that it is clutter.

The primary action, "Add card", is a full-width accent button pinned to the bottom of the home screen, inside the safe area, where the thumb already is. The settings screen (export, import, about) is reached through a small icon button in the top bar.

Adding a card opens the camera straight away, with "Type the number instead" as a text button beneath the viewfinder. After a scan, a short form asks for the name and color, with the detected format shown as read-only text and changeable under "Advanced".

## States

The empty home screen says what to do and offers the button: "No cards yet. Scan the barcode on the back of a loyalty card to add it." If camera permission is denied, the add screen says so plainly and switches to typing the number, rather than showing a black box. If a code cannot be rendered in the chosen format, the card view shows the number in large type with "This barcode could not be drawn. Show the number to the cashier." Import errors name the problem: "This file is not a Cardigan backup."

Storage is synchronous and local, so there are no loading spinners. If a screen ever needs to wait, it gets a skeleton in the shape of the content.

## Motion

Motion is short and functional. Opening a card grows the tile into the checkout screen over about 200ms, so the user sees where the barcode came from. Sheets slide up from the bottom. Nothing bounces, loops or celebrates. With `prefers-reduced-motion`, all transitions become an instant cut or a plain fade.

## Voice

Copy is short, plain and in the second person. Buttons are verbs that say what happens: "Add card", "Save", "Export cards", "Delete card". Sentences end with a full stop, and there are no exclamation marks, emojis or jokes. We say "card" and "barcode", never "pass", "item" or "asset".

Destructive actions name the thing and the consequence: "Delete Corner Bakery? This cannot be undone." Since there is no account and no cloud, the settings screen says so once, plainly: "Your cards are stored only on this device. Export them now and then so you do not lose them."

## Logo and icon

The mark is a card shape, a rounded rectangle at the 1.586 ratio, with a small V cut into its top edge like the neckline of a cardigan and two dots below the V as buttons. It is drawn as a single flat shape in `--accent` on `--bg`, with no gradient or outline. The app icon is the same mark centered on the oatmeal background with generous margin so it survives the circular masks on Android. The wordmark is "Cardigan" in the system font, semibold, in `--text`; it appears only on the settings screen and in the install prompt, never as a header on every page.

Inside the app the mark is drawn in `currentColor` set to `--accent`, so it follows light and dark mode. It sits beside the wordmark in the About section of settings, and alone above the message on the empty home screen. The About section also credits the author, cecco25, and links to the source code on GitHub.

## Icons

Icons come from Phosphor in its light weight, compiled into inline SVG at build time by unplugin-icons, so only the icons we import ship and they work offline. They are drawn in `currentColor` at 24px in the interface. Each card can carry one icon from a curated set of categories (groceries, coffee, fuel, pharmacy and so on), shown on its tile and at the top of the card screen. The set holds generic objects only, never store logos.

## Accessibility

Every tap target is at least 44 by 44px. Focus is shown with a 2px `--accent` outline offset by 2px and is never removed. Card tiles are buttons whose accessible name is the card name. The barcode image has the label "Barcode for Corner Bakery" and the printed number is real text, so a screen reader can read it aloud. Color is never the only way to tell cards apart, since each tile carries its name. Layouts must work at 320px wide and at 200% text size without horizontal scrolling.

## What we avoid

No gradients, glassmorphism or purple. No hero sections, onboarding carousels or marketing copy inside the app. No store logos, which also keeps us clear of other companies' trademarks. No custom fonts, no component libraries, no icons outside Phosphor light, and no shadows beyond the one on card tiles.
