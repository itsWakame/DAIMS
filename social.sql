-- Run once after setup.sql. Safe to rerun.
begin;
create or replace function public.daims_admin() returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select from auth.users where id=auth.uid() and email_confirmed_at is not null
 and encode(sha256(convert_to(lower(email),'UTF8')),'hex')='987513985e2efecc6b7e53c3a4aa3214372c5fd1974175a0edfcae5884477c90')
$$;
create table if not exists public.daims_profiles(
 id uuid primary key default auth.uid() references auth.users on delete cascade,
 nickname text not null default 'DAIMS' check(length(trim(nickname)) between 1 and 40),
 bio text not null default '' check(length(bio)<=1000),
 avatar text not null default '' check(avatar='' or (length(avatar)<150000 and avatar ~ '^data:image/jpeg;base64,[a-zA-Z0-9+/=]+$'))
);
insert into public.daims_profiles(id,nickname) select id,'DAIMS '||left(id::text,6) from auth.users on conflict do nothing;
create table if not exists public.daims_follows(
 follower uuid default auth.uid() references public.daims_profiles on delete cascade,
 following uuid references public.daims_profiles on delete cascade,
 primary key(follower,following),check(follower<>following)
);
alter table public.daims_ratings add column if not exists rated_at timestamptz default now();
create or replace function public.daims_touch() returns trigger language plpgsql set search_path='' as $$
begin new.rated_at:=now();return new;end $$;
drop trigger if exists daims_touch on public.daims_ratings;
create trigger daims_touch before insert or update on public.daims_ratings for each row execute function public.daims_touch();
create table if not exists public.daims_reviews(
 id uuid primary key default gen_random_uuid(), author uuid not null default auth.uid() references public.daims_profiles on delete cascade,
 title_id integer not null, body text not null check(length(trim(body))>0), spoiler boolean not null,
 created_at timestamptz not null default now(), unique(author,title_id),
 foreign key(author,title_id) references public.daims_ratings(user_id,title_id) on delete no action deferrable initially deferred
);
create table if not exists public.daims_ballots(
 voter uuid default auth.uid() references auth.users on delete cascade,
 review_id uuid references public.daims_reviews on delete cascade,
 value smallint not null check(value in (-1,1)),primary key(voter,review_id)
);
create table if not exists public.daims_posts(
 id uuid primary key default gen_random_uuid(),author uuid not null default auth.uid() references public.daims_profiles on delete cascade,
 title_id integer references public.daims_titles on delete cascade,
 parent uuid references public.daims_posts on delete cascade, subject text,
 body text not null check(length(trim(body))>0),created_at timestamptz not null default now(),
 check((parent is null and subject is not null and length(trim(subject)) between 1 and 160) or (parent is not null and subject is null))
);
create index if not exists posts_scope on public.daims_posts(title_id,parent,created_at);
create index if not exists reviews_by_title on public.daims_reviews(title_id);
create index if not exists ballots_by_review on public.daims_ballots(review_id);
do $$
declare t text;
begin
 foreach t in array array['daims_profiles','daims_follows','daims_reviews','daims_ballots','daims_posts'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on public.%I from public,anon,authenticated',t);
 execute format('drop policy if exists visible on public.%I',t);
 execute format('drop policy if exists own on public.%I',t);
 end loop;
end $$;
grant select on public.daims_profiles,public.daims_reviews,public.daims_posts,public.daims_follows to anon,authenticated;
grant insert,update on public.daims_profiles to authenticated;
grant insert,delete on public.daims_follows to authenticated;
grant insert(title_id,body,spoiler),update(body,spoiler),delete on public.daims_reviews to authenticated;
grant select,insert,update,delete on public.daims_ballots to authenticated;
grant insert(title_id,parent,subject,body) on public.daims_posts to authenticated;
create policy visible on public.daims_profiles for select using(true);
create policy own on public.daims_profiles to authenticated using(id=auth.uid()) with check(id=auth.uid());
create policy visible on public.daims_follows for select using(true);
create policy own on public.daims_follows to authenticated using(follower=auth.uid()) with check(follower=auth.uid());
create policy visible on public.daims_reviews for select using(exists(select from public.daims_titles t where t.id=title_id and published));
create policy own on public.daims_reviews to authenticated using(author=auth.uid() or public.daims_admin())
 with check(author=auth.uid() and exists(select from public.daims_titles t where t.id=title_id and published));
create policy own on public.daims_ballots to authenticated using(voter=auth.uid())
 with check(voter=auth.uid() and exists(select from public.daims_reviews r where r.id=review_id and r.author<>auth.uid()));
create policy visible on public.daims_posts for select using(title_id is null or exists(select from public.daims_titles t where t.id=title_id and published));
create or replace function public.daims_thread_ok(thread_id uuid,film integer) returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select from public.daims_posts p where p.id=thread_id and p.parent is null and p.title_id is not distinct from film)
$$;
create policy own on public.daims_posts for insert to authenticated with check(author=auth.uid()
 and (title_id is null or exists(select from public.daims_titles t where t.id=title_id and published))
 and (parent is null or public.daims_thread_ok(parent,title_id)));
create or replace function public.daims_history(person uuid)
returns table(title_id integer,score smallint,rated_at timestamptz)
language sql stable security definer set search_path='' as $$
 select r.title_id,r.score,r.rated_at from public.daims_ratings r join public.daims_titles t on r.title_id=t.id where r.user_id=person and t.published order by r.rated_at desc
$$;
create or replace function public.daims_comments(film integer default null,person uuid default null,newest boolean default false)
returns table(id uuid,author uuid,title_id integer,body text,spoiler boolean,created_at timestamptz,score smallint,ups bigint,downs bigint,mine smallint)
language sql stable security definer set search_path='' as $$
 select c.id,c.author,c.title_id,c.body,c.spoiler,c.created_at,r.score,
 count(*) filter(where b.value=1),count(*) filter(where b.value=-1),max(b.value) filter(where b.voter=auth.uid())
 from public.daims_reviews c join public.daims_titles t on t.id=c.title_id
 join public.daims_ratings r on r.title_id=c.title_id and r.user_id=c.author
 left join public.daims_ballots b on b.review_id=c.id
 where t.published and (film is null or c.title_id=film) and (person is null or c.author=person)
 group by c.id,r.score order by case when newest then 0 else count(b.value) end desc,c.created_at desc,c.id
$$;
create sequence if not exists public.daims_catalog_seq start 1000;
select setval('public.daims_catalog_seq',greatest((select last_value from public.daims_catalog_seq),(select max(id) from public.daims_titles)));
create or replace function public.daims_manage(entry jsonb default null,remove_id integer default null) returns integer
language plpgsql security definer set search_path='' as $$
declare result integer;
begin
 if not public.daims_admin() then raise exception 'Admin only';end if;
 if remove_id is not null then
 update public.daims_titles set published=false where id=remove_id returning id into result;
 else
 if coalesce(entry->>'type','') not in ('短片','电影','剧集') or coalesce(entry->>'source','') !~ '^https://[^[:space:]]+$'
 or coalesce(entry->>'year','') !~ '^[0-9]{4}$' or jsonb_typeof(entry->'year')<>'number'
 or exists(select from unnest(array['title','genre','description','creator']) k where coalesce(trim(entry->>k),'')='') then raise exception 'Invalid title';end if;
 insert into public.daims_titles(id,metadata,published) values(nextval('public.daims_catalog_seq'),entry,true) returning id into result;
 end if;
 return result;
end $$;
revoke all on function public.daims_manage(jsonb,integer) from public,anon;
grant execute on function public.daims_manage(jsonb,integer) to authenticated;
grant execute on function public.daims_admin(),public.daims_history(uuid),public.daims_comments(integer,uuid,boolean) to anon,authenticated;
commit;
notify pgrst,'reload schema';
