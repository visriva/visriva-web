create table if not exists public.sales_assistant_conversations (
  channel text not null check (channel in ('whatsapp','instagram')),
  contact_id text not null check (contact_id ~ '^[a-f0-9]{64}$'),
  label text not null check (
    (channel='whatsapp' and label ~ '^WhatsApp • [0-9]{4}$') or
    (channel='instagram' and label ~ '^Instagram • [a-f0-9]{8}$')
  ),
  mode text not null default 'ai' check (mode in ('human','ai')),
  mode_at timestamptz,
  last_seen timestamptz not null default now(),
  primary key(channel,contact_id)
);
alter table public.sales_assistant_conversations enable row level security;
revoke all on public.sales_assistant_conversations from public, anon, authenticated;
grant select,insert,update,delete on public.sales_assistant_conversations to service_role;
create index if not exists sales_assistant_conversations_seen_idx on public.sales_assistant_conversations(last_seen desc);
create or replace function public.observe_sales_conversation(p_channel text,p_contact_id text,p_label text,p_hold_at timestamptz)
returns table(mode text,mode_at timestamptz)
language sql security invoker set search_path = ''
as $$
  insert into public.sales_assistant_conversations as c(channel,contact_id,label,mode,mode_at)
  values(p_channel,p_contact_id,p_label,case when p_hold_at is null then 'ai' else 'human' end,p_hold_at)
  on conflict (channel,contact_id) do update
   set last_seen=now(),
       mode=case when p_hold_at is not null and (c.mode_at is null or p_hold_at>c.mode_at) then 'human' else c.mode end,
       mode_at=case when p_hold_at is not null and (c.mode_at is null or p_hold_at>c.mode_at) then p_hold_at else c.mode_at end
  returning c.mode,c.mode_at;
$$;
revoke execute on function public.observe_sales_conversation(text,text,text,timestamptz) from public,anon,authenticated;
grant execute on function public.observe_sales_conversation(text,text,text,timestamptz) to service_role;
