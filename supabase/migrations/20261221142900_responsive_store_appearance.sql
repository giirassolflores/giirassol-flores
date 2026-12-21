alter table public.store_settings
  add column if not exists responsive_appearance jsonb not null default '{}'::jsonb;
comment on column public.store_settings.responsive_appearance is
  'Optional public storefront layout profiles and reusable color palettes. Empty object inherits existing media and responsive defaults.';
