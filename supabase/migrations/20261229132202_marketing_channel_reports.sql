create table public.marketing_channel_reports (
  source text not null check (source in ('ga4','gbp','instagram','facebook')),
  report_date date not null default ((now() at time zone 'Asia/Kolkata')::date),
  period_start date,
  period_end date,
  account_label text not null default 'Visriva',
  metrics jsonb not null check (jsonb_typeof(metrics) = 'object' and metrics <> '{}'::jsonb),
  collected_at timestamptz not null default now(),
  primary key (source, report_date),
  check ((period_start is null and period_end is null) or
    (period_start is not null and period_end is not null and period_start <= period_end and period_end <= report_date))
);
alter table public.marketing_channel_reports enable row level security;
revoke all on table public.marketing_channel_reports from public, anon, authenticated, service_role, visriva_seo;
grant select on table public.marketing_channel_reports to service_role;
grant select, insert on table public.marketing_channel_reports to visriva_seo;
create policy marketing_collector_read on public.marketing_channel_reports for select to visriva_seo using (true);
create policy marketing_collector_insert on public.marketing_channel_reports for insert to visriva_seo with check (true);
comment on table public.marketing_channel_reports is 'Aggregate marketing snapshots written by the existing n8n restricted collector. No individual visitor or customer data.';

