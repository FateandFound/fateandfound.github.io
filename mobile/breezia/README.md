# Breezia

Separate pastel-blue native inventory app for iOS and Android. It authenticates through the existing Supabase Auth project, verifies the existing Fate & Found admin permission, and reads the live products inventory.

This foundation currently includes search and inventory viewing. Product creation, photo uploads, editing, publishing, and the existing Breezia-specific permissions issue still need implementation and validation.

Configure the two public Supabase environment variables from `.env.example`. Do not put secret keys in the app.
