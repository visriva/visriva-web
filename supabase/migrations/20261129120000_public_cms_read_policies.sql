-- Allow anon/publishable reads on published CMS rows (service role still used for admin writes).

grant select on table public.website_pages to anon, authenticated;

drop policy if exists "public read published website pages" on public.website_pages;
create policy "public read published website pages"
  on public.website_pages
  for select
  to anon, authenticated
  using (status = 'published');

grant select on table public.google_review_settings to anon, authenticated;

drop policy if exists "public read google review settings" on public.google_review_settings;
create policy "public read google review settings"
  on public.google_review_settings
  for select
  to anon, authenticated
  using (true);