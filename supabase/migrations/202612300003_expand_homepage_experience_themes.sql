-- Keep the experience theme selector aligned with every theme offered in the admin UI.
alter table public.site_experience_settings
  drop constraint if exists site_experience_settings_theme_check;

alter table public.site_experience_settings
  add constraint site_experience_settings_theme_check
  check (theme in (
    'auto',
    'rose',
    'ivory',
    'midnight',
    'new-year',
    'waitangi',
    'easter',
    'anzac',
    'kings-birthday',
    'matariki',
    'labour-day',
    'christmas',
    'peach-apricot'
  ));
