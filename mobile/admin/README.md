# Fate & Found Main Admin (iOS + Android)

Private native operations app. It authenticates with Supabase and checks the existing `is_fate_found_admin()` RPC before displaying protected data.

## Implemented
- Secure admin sign-in / sign-out and session restoration.
- Live overview counts for active products, orders, pending payments and paid orders.
- Recent orders and an order workspace with search and payment / fulfilment filters.
- Order details including customer contact details, line items, totals, delivery address and notes.
- Paid-order fulfilment controls for shipping and pickup, with payment state kept read-only and controlled by Stripe.
- Carrier, tracking number and HTTPS tracking URL editing; dispatch timestamp recorded when an order is dispatched.

## Data and security
The app uses the existing Supabase project and public publishable key. Admin access is enforced through the existing RPC and database row-level security. No service-role key, Stripe secret or other server credential belongs in the app.

## Configure and run
Set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, then run `npm install`, `npm run typecheck` and `npx expo start`.

## Release state
TypeScript validation and Expo native export pass in GitHub Actions. This is not yet a signed installable release. EAS project linking, Apple / Google signing, privacy and distribution setup, and testing on real devices remain. Keep this app on private / restricted distribution; it is an operations tool, not a public customer app.
