create table if not exists public.sales_assistant_settings (
  id text primary key check (id = 'default'),
  settings jsonb not null,
  updated_at timestamptz not null default now()
);
create table if not exists public.sales_assistant_questions (
  id uuid primary key default gen_random_uuid(),
  channel text not null check (channel in ('whatsapp','instagram')),
  question text not null check (length(question) between 1 and 400),
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);
alter table public.sales_assistant_settings enable row level security;
alter table public.sales_assistant_questions enable row level security;
revoke all on public.sales_assistant_settings, public.sales_assistant_questions from anon, authenticated;
grant select, insert, update, delete on public.sales_assistant_settings, public.sales_assistant_questions to service_role;
create index if not exists sales_assistant_questions_open_idx on public.sales_assistant_questions (created_at desc) where resolved_at is null;
insert into public.sales_assistant_settings (id,settings)
values ('default','{"whatsapp":false,"instagram":"draft","quoteNote":"This is an indicative estimate, not a confirmed booking. Final pricing depends on event duration, guest count, location and requirements.","knowledge":[],"overrides":{}}')
on conflict (id) do nothing;
