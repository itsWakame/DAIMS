begin;
create table if not exists public.daims_submissions(
 id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(),
 user_id uuid references auth.users on delete set null,email text not null,entry jsonb not null,
 status text not null default 'pending' check(status in ('pending','accepted','declined'))
);
alter table public.daims_submissions add column if not exists note text,
 add column if not exists reviewed_at timestamptz,add column if not exists published_id integer;
alter table public.daims_submissions enable row level security;
revoke all on public.daims_submissions from public,anon,authenticated;
grant select on public.daims_submissions to authenticated;
drop policy if exists submission_reader on public.daims_submissions;
create policy submission_reader on public.daims_submissions for select to authenticated
 using(user_id=auth.uid() or public.daims_admin());
create index if not exists daims_sub_by_user on public.daims_submissions(user_id,created_at);
create or replace function public.daims_submit(item jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare sender text; sid uuid;
begin
 select email into sender from auth.users where id=auth.uid() and email_confirmed_at is not null;
 if sender is null then raise exception 'Verify email first';end if;
 if item is null or octet_length(item::text)>20000 or coalesce(item->>'type','') not in ('电影','短片','剧集')
 or coalesce(item->>'url','') !~ '^https://[^[:space:]]+$'
 or coalesce(item->>'year','') !~ '^[0-9]{4}$'
 or exists(select from unnest(array['title','genre','creator','ai','description']) k
 where coalesce(trim(item->>k),'')='' or jsonb_typeof(item->k)<>'string')
 then raise exception 'Invalid entry';end if;
 perform pg_advisory_xact_lock(hashtext(auth.uid()::text));
 if exists(select from public.daims_submissions where user_id=auth.uid() and status='pending' and entry->>'url'=item->>'url') then raise exception 'Duplicate';end if;
 if (select count(*) from public.daims_submissions where user_id=auth.uid() and created_at>now()-interval '24 hours')>=5 then raise exception 'Daily limit';end if;
 insert into public.daims_submissions(user_id,email,entry) values(auth.uid(),sender,item) returning id into sid;
 return jsonb_build_object('id',sid);
end $$;
create or replace function public.daims_decide(sid uuid, decision text, revised jsonb, reason text) returns integer
language plpgsql security definer set search_path='' as $$
declare new_id integer;
begin
 if not public.daims_admin() then raise exception 'Admin only';end if;
 perform 1 from public.daims_submissions where id=sid and status='pending' for update;
 if not found then raise exception 'Already reviewed';end if;
 if decision='accepted' and revised is not null then
 perform pg_advisory_xact_lock(hashtext(revised->>'source'));
 if exists(select from public.daims_titles where published and metadata->>'source'=revised->>'source') then raise exception 'Duplicate';end if;
 new_id:=public.daims_manage(revised,null);
 elsif decision is distinct from 'declined' or coalesce(trim(reason),'')='' then raise exception 'Invalid decision';
 end if;
 update public.daims_submissions set status=decision,note=reason,reviewed_at=now(),published_id=new_id where id=sid;
 return new_id;
end $$;
revoke all on function public.daims_submit(jsonb),public.daims_decide(uuid,text,jsonb,text) from public,anon;
grant execute on function public.daims_submit(jsonb),public.daims_decide(uuid,text,jsonb,text) to authenticated;
commit;
notify pgrst,'reload schema';
