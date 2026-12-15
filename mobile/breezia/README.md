# Breezia (iOS + Android)

Separate pastel-blue native inventory app for iOS and Android. It uses the existing Supabase Auth project and checks the existing `is_fate_found_admin()` permission before showing inventory.

## Implemented
- Admin sign-in and sign-out.
- Live product inventory, search, available / sold counts and sold-product filter.
- Create and edit product records.
- Multi-photo selection and upload to the existing `product-images` bucket.
- Draft / publish, featured status, stock status and quantity.
- Condition, size, brand, category, description, price and shipping weight.
- SEO title / description suggestions, tags and search keywords.
- Existing database SKU generation is preserved; the app does not write acquisition cost or invent barcodes.
- Failed product saves attempt to clean up newly uploaded image files.

## Photo handling
The existing bucket is public for storefront image delivery, limited to 10 MB per image and permits JPG, PNG, WebP and AVIF. Uploads require the existing authenticated admin storage policy. Expo's base64 picker path returns JPEG bytes, so the app stores those bytes with a matching `.jpg` filename and `image/jpeg` content type.

## Configure
Set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from the project configuration. The app uses only the public publishable key; never place service-role credentials in the client.

## Build and release
Internal preview and production EAS profiles are present. A linked Expo/EAS account, EAS project ID, Apple / Google signing credentials, store metadata and device testing remain necessary for installable release builds. Expo export passing alone does not create an App Store or Google Play binary.
