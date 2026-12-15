# Fate & Found Admin

Private native app foundation for iOS and Android. It uses Supabase Auth and calls the existing `is_fate_found_admin()` authorization RPC before showing the admin workspace. This starter currently provides a mobile operations overview; individual management workflows still need to be ported and tested.

Configure the two public Supabase environment variables from `.env.example`. Do not put secret keys in the app.
