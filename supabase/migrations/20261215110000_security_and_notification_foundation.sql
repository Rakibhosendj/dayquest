-- Protect Family and Clan discovery from leaking invitation credentials.
drop function if exists public.dayquest_search_families(text);
drop function if exists public.dayquest_search_clans(text);
drop function if exists private.dayquest_search_families(text);
drop function if exists private.dayquest_search_clans(text);

create function private.dayquest_search_families(p_query text)
returns table(family_id uuid, family_name text)
language sql stable security definer
set search_path = ''
as $$
  select f.id, f.name
  from public.dayquest_families f
  where length(trim(coalesce(p_query,''))) >= 2
    and (f.normalized_name like '%' || lower(trim(p_query)) || '%'
      or upper(f.join_code) = upper(trim(p_query)))
  order by case when upper(f.join_code) = upper(trim(p_query)) then 0 else 1 end, f.name
  limit 25;
$$;

create function private.dayquest_search_clans(p_query text)
returns table(clan_id uuid, clan_name text)
language sql stable security definer
set search_path = ''
as $$
  select c.id, c.name
  from public.dayquest_clans c
  where length(trim(coalesce(p_query,''))) >= 2
    and (c.normalized_name like '%' || lower(trim(p_query)) || '%'
      or upper(c.join_code) = upper(trim(p_query)))
  order by case when upper(c.join_code) = upper(trim(p_query)) then 0 else 1 end, c.name
  limit 25;
$$;

create function public.dayquest_search_families(p_query text)
returns table(family_id uuid, family_name text)
language sql security definer
set search_path = ''
as $$ select * from private.dayquest_search_families(p_query); $$;

create function public.dayquest_search_clans(p_query text)
returns table(clan_id uuid, clan_name text)
language sql security definer
set search_path = ''
as $$ select * from private.dayquest_search_clans(p_query); $$;

revoke all on function private.dayquest_search_families(text) from public, anon;
revoke all on function private.dayquest_search_clans(text) from public, anon;
grant execute on function private.dayquest_search_families(text) to authenticated;
grant execute on function private.dayquest_search_clans(text) to authenticated;
revoke all on function public.dayquest_search_families(text) from public, anon;
revoke all on function public.dayquest_search_clans(text) from public, anon;
grant execute on function public.dayquest_search_families(text) to authenticated;

revoke all on function public.dayquest_search_clans(text) from public, anon;
grant execute on function public.dayquest_search_clans(text) to authenticated;

drop policy if exists direct_messages_sender_insert on public.dayquest_direct_messages;
create policy direct_messages_sender_insert
on public.dayquest_direct_messages
for insert to authenticated
with check (
  sender_id = (select auth.uid())
  and recipient_id <> (select auth.uid())
  and exists (
    select 1 from public.dayquest_profiles recipient
    where recipient.user_id = dayquest_direct_messages.recipient_id
  )
);

-- Private tables for the server-side Web Push functions.
create table if not exists public.dayquest_notification_subscriptions (
  endpoint text primary key check (length(endpoint) between 1 and 2048),
  user_id uuid not null references auth.users(id) on delete cascade,
  subscription jsonb not null check (jsonb_typeof(subscription) = 'object'),
  preferences jsonb not null default '{}'::jsonb check (jsonb_typeof(preferences) = 'object'),
  updated_at timestamptz not null default now()
);
create index if not exists dayquest_notification_subscriptions_user_id_idx
  on public.dayquest_notification_subscriptions(user_id);
alter table public.dayquest_notification_subscriptions enable row level security;
revoke all on public.dayquest_notification_subscriptions from anon, authenticated;

create table if not exists public.dayquest_loan_reminder_deliveries (
  id bigint generated always as identity primary key,
  endpoint text not null references public.dayquest_notification_subscriptions(endpoint) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  loan_id text not null check (length(loan_id) between 1 and 240),
  reminder_date date not null,
  created_at timestamptz not null default now(),
  constraint dayquest_loan_reminder_deliveries_once_per_day
    unique(endpoint, loan_id, reminder_date)
);
create index if not exists dayquest_loan_reminder_deliveries_user_date_idx
  on public.dayquest_loan_reminder_deliveries(user_id, reminder_date);
alter table public.dayquest_loan_reminder_deliveries enable row level security;
revoke all on public.dayquest_loan_reminder_deliveries from anon, authenticated;
