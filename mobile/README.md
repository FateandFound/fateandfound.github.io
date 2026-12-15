# Fate & Found native apps

Three separately configured Expo / React Native apps are kept isolated from the production website.

- `shopping/` — public customer shopping app.
- `admin/` — private Main Admin app, gated by the existing `is_fate_found_admin()` Supabase RPC.
- `breezia/` — separate product inventory app, gated by the same existing admin authorization check.

All three currently share the existing Supabase project. Each app needs `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` set in its build environment. Never use a Supabase secret/service-role key in a mobile app.

Run checks from each app directory:

```sh
npm install
npx expo install --check
npm run typecheck
npx expo export --platform all
```

The GitHub Actions workflow runs these checks for all three apps. No app-store build or release has been created yet. Configure an Expo EAS project and the Apple / Google developer accounts before producing store submissions.
