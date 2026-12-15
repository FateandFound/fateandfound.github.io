# Fate & Found Shopping (iOS + Android)

Native Expo / React Native project for the customer shopping experience. It is isolated on the `mobile-apps-development` branch; it does not deploy to or modify the live website.

## Implemented
- Published, available, non-archived product catalogue from the existing Supabase project.
- Product search, two-column catalogue, product detail and persistent one-item-per-product bag.
- Supabase customer sign-up, sign-in, persisted sessions and email-confirmation callback handling.
- Guest checkout remains available.
- Checkout creates an order through the existing server-side `create-order` Edge Function and opens its hosted live Stripe Checkout URL. Stripe secret keys remain server-side.
- Delivery / pickup selection, address details, rural delivery flag and order notes.
- Customer order history and item details for orders associated with the signed-in customer, protected by existing RLS.
- Bag refreshes against live availability when the app returns to the foreground.

## Configure
1. Copy `.env.example` to `.env`.
2. Set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. The app includes the project's public publishable-key fallback; never add a service-role key.
3. Run `npm install`, then `npx expo start`.

## Supabase Auth redirect
Add `fateandfound://auth/callback` to Supabase Dashboard → Authentication → URL Configuration → Additional Redirect URLs before testing email confirmation on a device.

## Build and release
The `eas.json` profiles define internal preview and production builds. A linked Expo/EAS account, EAS project ID, Apple signing credentials, Google Play signing credentials, store metadata, privacy disclosures and real-device testing are still required before store release. Expo export passing is not an installable App Store / Play Store binary.

Never put service-role keys, Stripe secrets or other server credentials in this app.
