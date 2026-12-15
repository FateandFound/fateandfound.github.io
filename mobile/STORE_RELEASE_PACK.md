# Fate & Found — Mobile App Store Release Pack

Status: development branch only. No signed IPA/AAB or store submission has been created.

## App identities

| App | iOS bundle ID | Android application ID | Intended distribution |
|---|---|---|---|
| Fate & Found | `nz.co.fateandfound.shopping` | `nz.co.fateandfound.shopping` | Public App Store / Google Play |
| Fate & Found Admin | `nz.co.fateandfound.admin` | `nz.co.fateandfound.admin` | Private / restricted team distribution |
| Breezia | `nz.co.fateandfound.breezia` | `nz.co.fateandfound.breezia` | Private / restricted team distribution |

## Listing draft — Fate & Found

**Name:** Fate & Found  
**Subtitle:** Pre-loved fashion, found again  
**Short description:** Discover pre-loved clothing, browse unique pieces and shop more consciously with Fate & Found.

**Full description:**
Find your next favourite piece with Fate & Found. Browse a curated collection of pre-loved clothing, search available pieces, view product details and keep items in your shopping bag.

Choose guest checkout or create an account. Checkout is handled through our secure hosted payment experience. Signed-in customers can return to view their order history and purchased items.

Every listing is a unique find. Availability is checked against the live store, so an item that has sold will no longer be available to purchase.

**Suggested category:** Shopping / Lifestyle (confirm in each store's current category list).

## Private app descriptions

**Fate & Found Admin:** Restricted operations app for authorised Fate & Found team members. View store activity, inspect orders, manage fulfilment status and update delivery tracking information.

**Breezia:** Restricted product workspace for authorised Fate & Found team members. Create and edit product listings, upload product photos, manage stock and publish inventory.

Do not submit either operations app as a public customer-facing app. Use the appropriate private distribution method for the organisation and platform.

## Required before submission

### Account and build configuration
- [ ] Owner links an Expo account and creates / authorises three EAS projects.
- [ ] Add the resulting EAS project IDs to each app configuration.
- [ ] Configure Apple Developer signing and App Store Connect access.
- [ ] Configure Google Play Console access and Android signing.
- [ ] Confirm the legal entity / account holder and developer agreements.
- [ ] Produce signed production builds for iOS and Android.

### Product and policy readiness
- [ ] Add final app icons, splash assets and store screenshots for each app.
- [ ] Publish a public privacy policy URL and support contact URL.
- [ ] Complete Apple App Privacy and Google Play Data safety disclosures from a verified data inventory.
- [ ] Confirm age rating, content declarations, export compliance and account deletion requirements.
- [ ] Add `fateandfound://auth/callback` to Supabase Auth Additional Redirect URLs.
- [ ] Test customer sign-up, email confirmation, sign-in, guest checkout, hosted Stripe payment, bag availability refresh and customer order history on real iOS and Android devices.
- [ ] Test admin sign-in, authorisation denial for non-admin users, order access, status changes and tracking updates on real devices.
- [ ] Test Breezia sign-in, photo permissions, upload, edit, publish, sold filtering and storage cleanup on real devices.
- [ ] Verify RLS and storage policies using real customer and admin accounts.
- [ ] Capture store screenshots from final production-like builds.
- [ ] Complete platform review and resolve any reviewer feedback.

### Final release
- [ ] Upload production builds to App Store Connect and Google Play Console.
- [ ] Submit the customer app for public review.
- [ ] Release the two admin tools through private / restricted distribution.
- [ ] Confirm approved, published store URLs and installability.

## Privacy disclosure working notes — verify before publication

The customer app processes account credentials through Supabase Auth; customer name, email, phone, fulfilment address and order notes as part of checkout; order and item information for order history; and payment through a hosted Stripe checkout flow. Product photos are displayed from the existing product image storage. The app code does not embed a Stripe secret or Supabase service-role key.

The two operations apps expose customer/order information or product inventory only after the existing admin authorisation check. Breezia uploads product photos to the existing product image bucket.

These notes are not a final legal privacy policy or a completed platform disclosure. The business owner must verify the backend services, retention, deletion, analytics, email providers, payment processing and applicable legal wording before submitting.

## Current verification

Latest confirmed GitHub Actions run: [Native mobile app checks](https://github.com/FateandFound/fateandfound.github.io/actions/runs/49662384740) — Shopping, Admin and Breezia all passed dependency installation, Expo package compatibility checks, TypeScript validation and Expo native export. Validated commit: `ff7b42dac28950f2d7d735f072b27ffdf8d07ac9`.

A successful Expo export does not create an installable signed IPA/AAB and does not publish an app. Store publication remains blocked on account authorisation, signing, required assets/disclosures, device QA and platform review.
