# Fate & Found native apps

Three separate Expo / React Native projects are maintained on the `mobile-apps-development` branch and kept isolated from the production website.

- `shopping/` — public customer shopping app.
- `admin/` — private Main Admin operations app, gated by the existing `is_fate_found_admin()` Supabase RPC.
- `breezia/` — private product inventory app, gated by the same existing admin authorization check.

## Shared configuration
Each app needs `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in its build environment. Never place a Supabase secret/service-role key, Stripe secret or other server credential in a mobile bundle.

## Validation
Run these commands from each app directory:

```sh
npm install
npx expo install --check
npm run typecheck
npx expo export --platform all
```

GitHub Actions runs the checks for all three apps on changes to `mobile/**`. The latest confirmed run [49662384740](https://github.com/FateandFound/fateandfound.github.io/actions/runs/49662384740) passed all three matrix jobs, including dependency installation, Expo package compatibility checks, TypeScript checks and native exports.

## Release readiness
- App identifiers and EAS preview / production profiles are configured.
- Customer sign-up email redirect must be added in Supabase Auth: `fateandfound://auth/callback`.
- Expo/EAS account linking and project IDs are not yet configured.
- Apple and Google developer account authorisation, signing credentials and store submission access are required.
- Store icons, screenshots, final privacy disclosures, support / privacy URLs, listing metadata and real-device QA must be completed.
- Shopping is intended for public store distribution. Main Admin and Breezia should use private / restricted distribution because they expose business operations and inventory tools.

A successful Expo export is a validation artifact, not an installable IPA / AAB and not an app-store publication. Do not merge this branch into `main` or deploy to the live website without explicit approval.
