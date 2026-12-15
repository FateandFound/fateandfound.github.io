# Fate & Found native apps

Three separate Expo / React Native projects are maintained on the `mobile-apps-development` branch and isolated from the production website.

- `shopping/` — public customer shopping app.
- `admin/` — restricted Main Admin operations app, gated by the existing `is_fate_found_admin()` Supabase RPC.
- `breezia/` — restricted product inventory app, gated by the same admin authorization check.

## Expo / EAS projects

All three projects are linked to the Expo organisation `fateandfound`:

| App | EAS project ID | iOS bundle ID | Android package |
|---|---|---|---|
| Shopping | `cc7e5cbc-90a2-4fdc-b9fa-25413aaca764` | `nz.co.fateandfound.shopping` | `nz.co.fateandfound.shopping` |
| Main Admin | `5993e0d7-6cdb-4a06-bef7-cc29587f48c4` | `nz.co.fateandfound.admin` | `nz.co.fateandfound.admin` |
| Breezia | `93bb95c7-88af-4bdd-b546-90f5b52928ce` | `nz.co.fateandfound.breezia` | `nz.co.fateandfound.breezia` |

The GitHub Actions secret `EXPO_TOKEN` is configured. Do not commit or expose its value.

## Shared configuration and security

Each app can read `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from its build environment. The source currently has public project URL and publishable-key fallbacks. Never place a Supabase secret/service-role key, Stripe secret or other server credential in a mobile bundle.

Shopping uses the existing `create-order` Edge Function and hosted Stripe Checkout. The Stripe secret remains server-side. Customer sign-up uses the deep link `fateandfound://auth/callback`; add this exact URL to Supabase Auth's allowed redirect URLs before testing email confirmation on a device.

Admin and Breezia require a signed-in account for which `is_fate_found_admin()` returns true. Product image uploads use the existing `product-images` bucket and its admin-only storage policies.

## Validation and preview builds

Run these commands from each app directory:

```sh
npm install
npx expo install --check
npm run typecheck
npx expo export --platform all
```

GitHub Actions validates all three apps when `mobile/**` changes. Native preview builds are configured in `.github/workflows/native-preview-builds.yml` and run on pushes to this development branch.

Latest successful preview build run: [49675146673](https://github.com/FateandFound/fateandfound.github.io/actions/runs/49675146673). Shopping, Main Admin and Breezia all completed successfully. The preview profile creates Android APKs and iOS simulator builds; it does not create a physical-device iOS IPA or a store release.

## Release readiness

- [x] Expo project IDs and owner configured for all three apps.
- [x] GitHub Actions Expo token configured.
- [x] Preview build workflow completed successfully for all three apps.
- [ ] Add `fateandfound://auth/callback` to Supabase Auth allowed redirect URLs.
- [ ] Complete real-device QA for sign-in, shopping, checkout, order history, admin order updates, Breezia product edits and photo uploads.
- [ ] Confirm app icons, splash assets, screenshots and final store metadata.
- [ ] Complete Apple Developer and Google Play Console account setup, signing and store access.
- [ ] Complete privacy, data safety, age-rating and reviewer-access disclosures.
- [ ] Produce signed production builds and submit the Shopping app for public store review.
- [ ] Set up restricted/internal distribution for Main Admin and Breezia.

A successful Expo export or preview build is not proof of full device QA, production readiness or app-store publication.

## Production isolation

Do not merge this branch into `main`, change the live website, or modify the production database as part of mobile app work without explicit approval.
