-- Public storefront layout is readable; write remains restricted by existing owner RLS.
grant select (responsive_appearance) on public.store_settings to anon;
