# Branding and UI

Rules that hold for every screen. Colors, sizes and copy live in the code; `src/app.css` has the tokens.

## Feel

Cardigan should feel like the cardigan you grab on the way out: warm, quiet and quick. It is calm and plain, never playful, techy or fintech. We borrow wool tones, a rust accent and soft corners from the name, and nothing else: no knit textures or yarn drawings. The cards bring their own colors, so the app's chrome stays neutral. Pages use the CSS tokens, never raw hex.

## The checkout screen

Everything else exists to reach this screen in one tap from home, and the barcode must scan the first time.

The barcode is black on a pure white panel in both light and dark mode, because scanners need the contrast. The panel fills the screen width with a quiet zone of at least 16px. Below it the code is printed in large tabular figures, grouped in fours, so a cashier can type it in. The screen holds a Screen Wake Lock while open.

## Voice

Short, plain, second person. Buttons are verbs: "Add card", "Save", "Export cards". Sentences end with a full stop; no exclamation marks, emojis or jokes. Say "card" and "barcode", never "pass" or "item". Destructive actions name the thing and the cost: "Delete Corner Bakery? This cannot be undone." Empty and error states say what to do next.

Opening a card never waits, and sync never blocks a screen. There are no spinners; a button that waits on the network changes its label and disables itself.

## Accessibility

Tap targets are at least 44px. Focus shows a 2px `--accent` outline. Color never tells cards apart on its own. Layouts work at 320px wide and at 200% text size. With `prefers-reduced-motion`, transitions become a cut or a fade.

## Avoid

Gradients, glassmorphism, purple, hero sections, onboarding carousels, store logos, web fonts, component libraries, icons outside Phosphor light, extra shadows, and anything that bounces or celebrates.
