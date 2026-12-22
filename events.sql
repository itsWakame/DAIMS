begin;
create table if not exists public.daims_events(
 id uuid primary key default gen_random_uuid(),
 name text not null check(length(trim(name)) between 1 and 120),
 prize text not null check(length(trim(prize)) between 1 and 240),
 body text not null check(length(trim(body))>0),
 starts_at timestamptz not null, ends_at timestamptz not null,
 check(ends_at>starts_at)
);
alter table public.daims_events enable row level security;
revoke all on public.daims_events from public,anon,authenticated;
grant select on public.daims_events to anon,authenticated;
grant insert(name,prize,body,starts_at,ends_at) on public.daims_events to authenticated;
drop policy if exists readable on public.daims_events;
create policy readable on public.daims_events for select using(true);
drop policy if exists create_event on public.daims_events;
create policy create_event on public.daims_events for insert to authenticated with check(public.daims_owner() and ends_at>now());

alter table public.daims_posts add column if not exists event_id uuid references public.daims_events;
grant insert(event_id) on public.daims_posts to authenticated;
create index if not exists posts_event on public.daims_posts(event_id) where event_id is not null;

-- Keep the submission slot consumed even after a post is removed.
create table if not exists public.daims_event_entries(
 event_id uuid references public.daims_events,
 author uuid references public.daims_profiles on delete cascade,
 primary key(event_id,author)
);
alter table public.daims_event_entries enable row level security;
revoke all on public.daims_event_entries from public,anon,authenticated;
grant select on public.daims_event_entries to authenticated;
drop policy if exists own on public.daims_event_entries;
create policy own on public.daims_event_entries for select to authenticated using(author=auth.uid());
create or replace function public.daims_enter_event() returns trigger
language plpgsql security definer set search_path='' as $$
declare submitted timestamptz:=clock_timestamp();
begin
 if new.event_id is null then return new; end if;
 if new.parent is not null or new.title_id is not null or new.author is distinct from auth.uid()
 or not exists(select from public.daims_events where id=new.event_id and starts_at<=submitted and submitted<ends_at)
 then raise exception 'event_closed'; end if;
 insert into public.daims_event_entries(event_id,author) values(new.event_id,new.author);
 new.created_at:=submitted;
 return new;
exception when unique_violation then raise exception 'already_entered';
end $$;
drop trigger if exists enter_event on public.daims_posts;
create trigger enter_event before insert on public.daims_posts for each row execute function public.daims_enter_event();
commit;
