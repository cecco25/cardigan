# Plan

Cardigan keeps loyalty cards in one place and shows their barcode at the checkout.

## What it does

You add a card by scanning its barcode with the phone camera, or by typing the number if scanning is not possible. You give it a name, a color and an optional icon. At the checkout you tap the card and its barcode or QR code fills the screen, ready to be scanned.

Cards can be edited and deleted. All cards can be exported to a JSON file and imported back, so they survive a new phone or Safari clearing its storage.

An account is optional. Without one, the app works as before and cards stay on the device. You can create an account with an email and a password, and every device you sign in on keeps the same cards. Cards already on a device join the account when you sign in there, and the newer copy of a card wins. Cards sync when the app opens and shortly after each change. Coming back to the app or back online syncs again if there are changes to send or the last sync was over a minute ago. They still open offline at the checkout. Signing out stops syncing and leaves the cards on the device. A forgotten password is reset by email.

The app installs to the home screen and works offline.

## Out of scope

Passkeys, magic links and sign-in with Google or Apple. Live sync while two devices are open side by side. Sharing cards with other people, store logos, and anything else Klarna does. The hosting provider is a separate small decision.
