# Breezia

Separate pastel-blue native inventory app for iOS and Android. It authenticates through the existing Supabase Auth project, verifies the existing Fate & Found admin permission, and reads the live products inventory.

This foundation currently includes search and inventory viewing. Product creation, photo uploads, editing, publishing, and the existing Breezia-specific permissions issue still need implementation and validation.

Configure the two public Supabase environment variables from `.env.example`. Do not put secret keys in the app.

## Product management

The native Breezia workspace now supports creating products, editing existing products, selecting multiple product photos, uploading to the existing public `product-images` bucket, draft/publish state, featured status, stock status and quantity, shipping weight, condition, SEO fields, tags and search keywords. SKU is intentionally left to the existing database default; the app does not set acquisition cost or generate a barcode.

The existing bucket is public for storefront image delivery, limited to 10 MB per image and permits JPG, PNG, WebP and AVIF. Uploads are gated by the existing authenticated `is_fate_found_admin()` storage policy. No storage policy or database change is made by this app work.

Photo uploads use the native photo picker and base64-to-ArrayBuffer conversion required for React Native Storage uploads. Expo returns JPEG bytes for this base64 path, so the app stores them with a matching `.jpg` filename and `image/jpeg` content type, regardless of the source photo format.
