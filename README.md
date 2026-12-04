# Que carro?

Mobile app (iOS and Android) that helps people in Portugal choose a car by what matters to them, then book a specialist to go and see the car with them. Built with Expo (SDK 58) and Expo Router.

## Run it on your phone

1. Install Node.js 20+ on your computer and the **Expo Go** app on your phone.
2. In this folder run:

   ```bash
   npm install
   npx expo start
   ```

3. Scan the QR code with the camera (iPhone) or with Expo Go (Android).

## Where things live

- `src/data/cars.ts` — every car, score, price, warning ("Bom saber"), "why it's a good buy" line and guide tip. Edit this file to change the content.
- `src/app/(tabs)/` — the four tabs: Escolher, Usados, Guia, Ver carro.
- `src/app/carro/[id].tsx` — car detail sheet. `src/app/distrito.tsx` — district picker.
- `src/state/prefs.tsx` — priorities and filters, saved on the phone.

## Not done yet

- Booking requests are not sent anywhere. "Partilhar pedido" opens the phone's share sheet (WhatsApp, email…).
- Car data is an approximate reference and needs checking against real sources.
- App icon and splash image are still the Expo defaults.
- Publishing to the App Store / Google Play needs Apple and Google developer accounts and an EAS build (`npx eas-cli build`).
