-- Run after community-v2.sql and moderation.sql. Safe to rerun.
begin;

alter table public.daims_submissions
 add column if not exists reviewer uuid references auth.users(id) on delete set null;

-- Capture the actual moderator on the existing, locked submission decision.
-- Older decisions have no reliable reviewer attribution.
create or replace function public.daims_record_reviewer() returns trigger
language plpgsql set search_path='' as $$
begin
 if old.status='pending' and new.status in ('accepted','declined') then
   new.reviewer:=auth.uid();
 end if;
 return new;
end $$;
drop trigger if exists daims_record_reviewer on public.daims_submissions;
create trigger daims_record_reviewer before update on public.daims_submissions
 for each row execute function public.daims_record_reviewer();

-- Expose only public title and contributor IDs. Never expose submission emails or notes.
create or replace function public.daims_contributions(film integer default null, person uuid default null)
returns table(title_id integer, contributor uuid)
language sql stable security definer set search_path='' as $$
 select distinct s.published_id,s.user_id
 from public.daims_submissions s
 join public.daims_titles t on t.id=s.published_id and t.published
 join public.daims_profiles p on p.id=s.user_id
 where s.status='accepted' and (film is null or s.published_id=film)
 and (person is null or s.user_id=person)
 order by s.published_id,s.user_id
$$;
create or replace function public.daims_review_count(person uuid) returns bigint
language sql stable security definer set search_path='' as $$
 select count(*) from public.daims_submissions s
 where s.reviewer=person and s.status in ('accepted','declined')
$$;
revoke all on function public.daims_contributions(integer,uuid),public.daims_review_count(uuid) from public;
grant execute on function public.daims_contributions(integer,uuid),public.daims_review_count(uuid) to anon,authenticated;
create index if not exists daims_contribution_person on public.daims_submissions(user_id,published_id) where status='accepted';
create index if not exists daims_contribution_title on public.daims_submissions(published_id) where status='accepted';
create index if not exists daims_reviewed_by on public.daims_submissions(reviewer) where status in ('accepted','declined');

create table if not exists public.daims_direct_messages(
 id uuid primary key default gen_random_uuid(),
 sender uuid not null references public.daims_profiles(id) on delete cascade,
 recipient uuid not null references public.daims_profiles(id) on delete cascade,
 body text not null check (char_length(btrim(body)) between 1 and 4000),
 created_at timestamptz not null default now(),
 read_at timestamptz,
 check(sender<>recipient)
);
create index if not exists daims_dm_sender on public.daims_direct_messages(sender,recipient,created_at,id);
create index if not exists daims_dm_recipient on public.daims_direct_messages(recipient,sender,created_at,id);
create index if not exists daims_dm_unread on public.daims_direct_messages(recipient) where read_at is null;
alter table public.daims_direct_messages enable row level security;
revoke all on public.daims_direct_messages from public,anon,authenticated;
grant select on public.daims_direct_messages to authenticated;
drop policy if exists daims_dm_participants on public.daims_direct_messages;
create policy daims_dm_participants on public.daims_direct_messages for select to authenticated
 using(auth.uid() in (sender,recipient));

create or replace function public.daims_can_message(target uuid) returns boolean
language sql stable security invoker set search_path='' as $$
 select auth.uid() is not null and target<>auth.uid()
 and exists(select 1 from public.daims_profiles where id=target)
 and (
   (exists(select 1 from public.daims_follows where follower=auth.uid() and following=target)
    and exists(select 1 from public.daims_follows where follower=target and following=auth.uid()))
   or exists(select 1 from public.daims_direct_messages where sender=target and recipient=auth.uid())
   or not exists(select 1 from public.daims_direct_messages where sender=auth.uid() and recipient=target)
 )
$$;

-- Serialize both directions of each pair, including simultaneous initial requests.
create or replace function public.daims_send_message(target uuid,content text) returns uuid
language plpgsql security definer set search_path='' as $$
declare sender_id uuid:=auth.uid(); message_id uuid;
begin
 if sender_id is null or target is null or sender_id=target then raise exception 'Invalid recipient'; end if;
 if char_length(btrim(coalesce(content,''))) not between 1 and 4000 then raise exception 'Invalid message'; end if;
 if not exists(select 1 from public.daims_profiles where id=sender_id)
 or not exists(select 1 from public.daims_profiles where id=target) then raise exception 'Invalid recipient'; end if;
 perform pg_advisory_xact_lock(hashtextextended('daims-dm:'||least(sender_id,target)::text||':'||greatest(sender_id,target)::text,0));
 if not public.daims_can_message(target) then raise exception 'DM_WAIT_FOR_REPLY'; end if;
 insert into public.daims_direct_messages(sender,recipient,body)
 values(sender_id,target,btrim(content)) returning id into message_id;
 return message_id;
end $$;

create or replace function public.daims_read_messages(target uuid, message_ids uuid[]) returns void
language sql security definer set search_path='' as $$
 update public.daims_direct_messages set read_at=now()
 where recipient=auth.uid() and sender=target and id=any(message_ids) and read_at is null
$$;

create or replace function public.daims_conversations()
returns table(peer uuid,body text,created_at timestamptz,unread bigint)
language sql stable security invoker set search_path='' as $$
 with msgs as (
   select m.*, case when sender=auth.uid() then recipient else sender end as other
   from public.daims_direct_messages m where auth.uid() in (sender,recipient)
 ), latest as (
   select distinct on (other) other, msgs.body, msgs.created_at
   from msgs order by other,msgs.created_at desc,msgs.id desc
 ), counts as (
   select other,count(*) filter(where recipient=auth.uid() and read_at is null) as count
   from msgs group by other
 )
 select l.other,l.body,l.created_at,c.count
 from latest l join counts c using(other)
 order by l.created_at desc,l.other
$$;
revoke all on function public.daims_can_message(uuid),public.daims_send_message(uuid,text),
 public.daims_read_messages(uuid,uuid[]),public.daims_conversations() from public,anon;
grant execute on function public.daims_can_message(uuid),public.daims_send_message(uuid,text),
 public.daims_read_messages(uuid,uuid[]),public.daims_conversations() to authenticated;
commit;
notify pgrst,'reload schema';
