# Fate & Found Shopping (iOS + Android)

Separate Expo / React Native native-app project. It lives under `mobile/shopping` on the `mobile-apps-development` branch so the production website branch is not changed.

## Current foundation
- Native iOS and Android Expo app scaffold.
- Connects to the existing Supabase project using a publishable key only.
- Reads published, non-archived products from `public.products`; the existing public SELECT RLS policy is used.
- Shop grid, search, product detail, local bag state and account placeholder.
- No production database changes and no Stripe secrets in the app.

## Configure locally
1. Copy `.env.example` to `.env`.
2. Set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
3. Run `npm install`.
4. Run `npx expo start` and open the project in Expo Go or a simulator.

## Next implementation steps
1. Add customer sign-up/sign-in and persistent account state.
2. Connect bag checkout to the existing Supabase `create-order` Edge Function and hosted Stripe Checkout; preserve guest checkout.
3. Add order confirmation and customer order history with existing RLS.
4. Configure EAS build profiles, app icons, screenshots, store metadata and release signing.

Do not place service-role keys, Stripe secret keys or other server secrets in this app. Do not make checkout calls directly to Stripe from the client.

## Required Supabase Auth redirect

Before testing account registration on a device, add `fateandfound://auth/callback` to Supabase Dashboard → Authentication → URL Configuration → Additional Redirect URLs. The app handles the PKCE callback and restores the verified session. The app's custom URL scheme is configured in `app.json`.

The app currently starts the existing hosted Stripe Checkout Session from the `create-order` Edge Function. The checkout function remains server-side and retains the existing live Stripe secret.
