-- Apply after social, moderation, catalog-editor, discussion-update and source-review.
begin;
create table if not exists public.daims_roles(
 person uuid primary key references auth.users on delete cascade,
 kind text not null check(kind in ('owner','admin'))
);
create unique index if not exists daims_one_owner on public.daims_roles(kind) where kind='owner';
alter table public.daims_roles enable row level security;
revoke all on public.daims_roles from public,anon,authenticated;
grant select on public.daims_roles to anon,authenticated;
drop policy if exists public_roles on public.daims_roles;
create policy public_roles on public.daims_roles for select using(true);
insert into public.daims_roles
select id,'owner' from auth.users where email_confirmed_at is not null
and encode(sha256(convert_to(lower(email),'UTF8')),'hex')='987513985e2efecc6b7e53c3a4aa3214372c5fd1974175a0edfcae5884477c90'
on conflict do nothing;
do $$begin
if not exists(select from public.daims_roles where kind='owner') then raise exception 'Verified owner account not found';end if;
end$$;
create or replace function public.daims_owner() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select from public.daims_roles where person=auth.uid() and kind='owner')
$$;
create or replace function public.daims_admin() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select from public.daims_roles where person=auth.uid())
$$;
create table if not exists public.daims_messages(
 id uuid primary key default gen_random_uuid(), recipient uuid not null references auth.users on delete cascade,
 kind text not null, detail text, destination text, seen boolean not null default false,
 created_at timestamptz not null default now()
);
create index if not exists daims_inbox_idx on public.daims_messages(recipient,created_at desc);
alter table public.daims_messages enable row level security;
revoke all on public.daims_messages from public,anon,authenticated;
grant select,update(seen) on public.daims_messages to authenticated;
drop policy if exists private_messages on public.daims_messages;
create policy private_messages on public.daims_messages to authenticated using(recipient=auth.uid()) with check(recipient=auth.uid());
create or replace function public.daims_set_admin(target uuid,enabled boolean) returns void
language plpgsql security definer set search_path='' as $$
begin
 if not public.daims_owner() or target=auth.uid() then raise exception 'Owner only';end if;
 if enabled then
 insert into public.daims_roles select id,'admin' from public.daims_profiles where id=target on conflict do nothing;
 if found then insert into public.daims_messages(recipient,kind,destination) values(target,'admin','moderate');end if;
 else delete from public.daims_roles where person=target and kind='admin';end if;
end $$;
revoke all on function public.daims_set_admin(uuid,boolean) from public,anon;
grant execute on function public.daims_set_admin(uuid,boolean) to authenticated;
drop policy if exists own on public.daims_reviews;
create policy own on public.daims_reviews to authenticated using(author=auth.uid())
 with check(author=auth.uid() and exists(select from public.daims_titles t where t.id=title_id and published));
drop policy if exists delete_own_post on public.daims_posts;
create policy delete_own_post on public.daims_posts for delete to authenticated using(author=auth.uid() or public.daims_owner());
alter table public.daims_posts add column if not exists reply_to uuid references public.daims_posts on delete set null;
grant insert(reply_to) on public.daims_posts to authenticated;
create or replace function public.daims_validate_reply() returns trigger language plpgsql set search_path='' as $$
begin
 if new.reply_to is not null and (new.parent is null or not exists(select from public.daims_posts p where p.id=new.reply_to and p.parent=new.parent)) then raise exception 'Invalid reply';end if;
 return new;
end $$;
drop trigger if exists check_reply on public.daims_posts;
create trigger check_reply before insert on public.daims_posts for each row execute function public.daims_validate_reply();
create table if not exists public.daims_post_votes(
 voter uuid default auth.uid() references auth.users on delete cascade,
 post_id uuid references public.daims_posts on delete cascade,
 value smallint not null check(value in (-1,1)),primary key(voter,post_id)
);
alter table public.daims_post_votes enable row level security;
revoke all on public.daims_post_votes from public,anon,authenticated;
grant select,insert,update,delete on public.daims_post_votes to authenticated;
drop policy if exists own on public.daims_post_votes;
create policy own on public.daims_post_votes to authenticated using(voter=auth.uid()) with check(voter=auth.uid() and exists(select from public.daims_posts p where p.id=post_id and p.author<>auth.uid()));
create or replace function public.daims_post_scores(ids uuid[]) returns table(post_id uuid,ups bigint,downs bigint,mine smallint)
language sql stable security definer set search_path='' as $$
 select v.post_id,count(*) filter(where value=1),count(*) filter(where value=-1),max(value) filter(where voter=auth.uid())
 from public.daims_post_votes v where v.post_id=any(ids) group by v.post_id
$$;
grant execute on function public.daims_post_scores(uuid[]) to anon,authenticated;
create or replace function public.daims_notify() returns trigger language plpgsql security definer set search_path='' as $$
declare dest text; who uuid; msg text; category text;
begin
 if tg_table_name='daims_submissions' then
  if old.status=new.status or new.status='pending' or new.user_id is null then return new;end if;
  who:=new.user_id;category:=new.status;dest:=case when category='accepted' then 'film/'||new.published_id else 'submissions' end;
  msg:=left(new.entry->>'title',160)||case when coalesce(new.note,'')='' then '' else ' · '||left(new.note,260) end;
 else
  if new.value<>1 then return new;end if;
  if tg_op='UPDATE' and old.value=1 then return new;end if;
  if tg_table_name='daims_ballots' then
   select author,'film/'||title_id,left(body,90),'review' into who,dest,msg,category from public.daims_reviews where id=new.review_id;
  else
   select author,'thread/'||coalesce(parent,id),left(coalesce(subject,body),90),case when parent is null then 'topic' else 'reply' end into who,dest,msg,category from public.daims_posts where id=new.post_id;
  end if;
 end if;
 if who is not null then insert into public.daims_messages(recipient,kind,destination,detail) values(who,category,dest,msg);end if;
 return new;
end $$;
drop trigger if exists notify_review on public.daims_ballots;
create trigger notify_review after insert or update on public.daims_ballots for each row execute function public.daims_notify();
drop trigger if exists notify_post on public.daims_post_votes;
create trigger notify_post after insert or update on public.daims_post_votes for each row execute function public.daims_notify();
drop trigger if exists notify_submission on public.daims_submissions;
create trigger notify_submission after update on public.daims_submissions for each row execute function public.daims_notify();
create table if not exists public.daims_watch(
 user_id uuid default auth.uid() references auth.users on delete cascade,title_id integer references public.daims_titles on delete cascade,
 status text not null check(status in ('想看','在看','看过')),primary key(user_id,title_id)
);
alter table public.daims_watch enable row level security;
revoke all on public.daims_watch from public,anon,authenticated;
grant select,insert,update,delete on public.daims_watch to authenticated;
drop policy if exists own on public.daims_watch;
create policy own on public.daims_watch to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid() and exists(select from public.daims_titles where id=title_id and published));
create or replace function public.daims_check_rating() returns trigger language plpgsql set search_path='' as $$
begin
 if not exists(select from public.daims_watch where user_id=new.user_id and title_id=new.title_id and status in ('在看','看过')) then raise exception 'Watch first';end if;
 return new;
end $$;
drop trigger if exists watch_first on public.daims_ratings;
create trigger watch_first before insert or update on public.daims_ratings for each row execute function public.daims_check_rating();
create or replace function public.daims_manage(entry jsonb default null,remove_id integer default null) returns integer
language plpgsql security definer set search_path='' as $$
declare result integer;
begin
 if not public.daims_admin() then raise exception 'Admin only';end if;
 if remove_id is not null then
 if not public.daims_owner() then raise exception 'Owner only';end if;
 update public.daims_titles set published=false where id=remove_id returning id into result;
 else
 if coalesce(entry->>'type','') not in ('短片','电影','剧集') or coalesce(entry->>'source','') !~ '^https://[^[:space:]]+$'
 or coalesce(entry->>'year','') !~ '^[0-9]{4}$' or jsonb_typeof(entry->'year')<>'number'
 or exists(select from unnest(array['title','genre','description','creator']) k where coalesce(trim(entry->>k),'')='') then raise exception 'Invalid title';end if;
 insert into public.daims_titles(id,metadata,published) values(nextval('public.daims_catalog_seq'),entry,true) returning id into result;
 end if;
 return result;
end $$;

revoke all on function public.daims_manage(jsonb,integer) from public,anon,authenticated;
create or replace function public.daims_retire(target integer) returns integer language plpgsql security definer set search_path='' as $$
begin
 if not public.daims_owner() then raise exception 'Owner only';end if;
 return public.daims_manage(null,target);
end $$;
revoke all on function public.daims_retire(integer) from public,anon;
grant execute on function public.daims_retire(integer) to authenticated;

create or replace function public.daims_save_title(target integer,entry jsonb) returns integer
language plpgsql security definer set search_path='' as $$
declare saved integer;
begin
 if not public.daims_admin() then raise exception 'Admin only';end if;
 if entry is null or coalesce(entry->>'type','') not in ('短片','电影','剧集')
 or coalesce(entry->>'source','') !~ '^https://[^[:space:]]+$'
 or (coalesce(entry->>'watchUrl','')<>'' and entry->>'watchUrl' !~ '^https://[^[:space:]]+$')
 or jsonb_typeof(entry->'year') is distinct from 'number' or entry->>'year' !~ '^[0-9]{4}$'
 or jsonb_typeof(entry->'groups') is distinct from 'array'
 or exists(select from unnest(array['zh','englishTitle','creator','genre','title','description']) k where coalesce(trim(entry->>k),'')='')
 then raise exception 'Invalid title';end if;
 entry:=entry||'{"edited":true}'::jsonb;
 if target is null then
 if not public.daims_owner() then raise exception 'Owner only';end if;
 saved:=public.daims_manage(entry,null);
 else
 update public.daims_titles set metadata=(metadata-'episodes'-'specials'-'unavailable')||entry
 where id=target and published returning id into saved;
 if saved is null then raise exception 'Title not found';end if;
 end if;
 return saved;
end $$;
revoke all on function public.daims_save_title(integer,jsonb) from public,anon;
grant execute on function public.daims_save_title(integer,jsonb) to authenticated;

update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/0.jpg') where id=0 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aiff.runwayml.com/screening-room?year=2026';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/1.jpg') where id=1 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aiff.runwayml.com/screening-room?year=2026';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/2.jpg') where id=2 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aiff.runwayml.com/screening-room?year=2026';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/3.jpg') where id=3 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aiff.runwayml.com/screening-room?year=2026';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/4.jpg') where id=4 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aiff.runwayml.com/screening-room?year=2026';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/5.jpg') where id=5 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aiff.runwayml.com/screening-room?year=2026';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/6.jpg') where id=6 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aiff.runwayml.com/screening-room?year=2026';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/7.jpg') where id=7 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aiff.runwayml.com/screening-room?year=2026';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/8.jpg') where id=8 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aiff.runwayml.com/screening-room?year=2026';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/9.jpg') where id=9 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aiff.runwayml.com/screening-room?year=2026';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/10.webp') where id=10 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aiff.runwayml.com/screening-room?year=2025';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/11.webp') where id=11 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aiff.runwayml.com/screening-room?year=2025';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/12.webp') where id=12 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aiff.runwayml.com/screening-room?year=2025';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/13.webp') where id=13 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aiff.runwayml.com/screening-room?year=2025';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/14.webp') where id=14 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aiff.runwayml.com/screening-room?year=2025';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/15.webp') where id=15 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aiff.runwayml.com/screening-room?year=2025';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/16.webp') where id=16 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aiff.runwayml.com/screening-room?year=2025';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/17.webp') where id=17 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aiff.runwayml.com/screening-room?year=2025';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/18.webp') where id=18 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aiff.runwayml.com/screening-room?year=2025';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/19.webp') where id=19 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aiff.runwayml.com/screening-room?year=2025';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/23.jpg') where id=23 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://www.bilibili.com/video/BV18GW76hEdg/';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/24.jpg') where id=24 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://www.bilibili.com/video/BV1xv496AEBE/';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/28.jpg') where id=28 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://www.bilibili.com/video/BV1pF4k6tEQb/';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/30.jpg') where id=30 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://www.bilibili.com/video/BV1praT6gEWp/';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/31.jpg') where id=31 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://www.bilibili.com/video/BV1QG816dEwc/';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/32.jpg') where id=32 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://www.bilibili.com/video/BV1TQtB6FErA/';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/34.jpg') where id=34 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://www.bilibili.com/video/BV1XYgw69Epc/';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/39.jpg') where id=39 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://www.bilibili.com/video/BV1xhtA6oEvs/';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/40.jpg') where id=40 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://www.bilibili.com/video/BV11cKz6qEPF/';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/45.jpg') where id=45 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://www.bilibili.com/video/BV1yG8j6PERJ/';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/46.jpg') where id=46 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://www.bilibili.com/video/BV1SBet6SEGf/';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/49.jpg') where id=49 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://www.bilibili.com/video/BV1yFev6fEhb/';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/50.webp') where id=50 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aiff.runwayml.com/screening-room?year=2024';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/51.webp') where id=51 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aiff.runwayml.com/screening-room?year=2024';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/52.webp') where id=52 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aiff.runwayml.com/screening-room?year=2024';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/53.webp') where id=53 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aiff.runwayml.com/screening-room?year=2024';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/54.webp') where id=54 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aiff.runwayml.com/screening-room?year=2024';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/55.webp') where id=55 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aiff.runwayml.com/screening-room?year=2024';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/56.webp') where id=56 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aiff.runwayml.com/screening-room?year=2024';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/57.webp') where id=57 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aiff.runwayml.com/screening-room?year=2024';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/58.webp') where id=58 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aiff.runwayml.com/screening-room?year=2024';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/59.webp') where id=59 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aiff.runwayml.com/screening-room?year=2024';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/61.jpg') where id=61 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://www.bilibili.com/video/BV13JPezGEDH/';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/64.jpg') where id=64 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://www.bilibili.com/video/BV1f57C6YEas/';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/65.jpg') where id=65 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://www.bilibili.com/video/BV1G8Gv6XEwX/';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/67.jpg') where id=67 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://www.bilibili.com/video/BV1mf9EBPEe9/';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/68.jpg') where id=68 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://www.bilibili.com/video/BV1pswizfEBT/';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/71.jpg') where id=71 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://www.bilibili.com/video/BV1dELb62ELS/';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/73.webp') where id=73 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aif.runwayml.com/screening-room#aiff2023';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/74.webp') where id=74 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aif.runwayml.com/screening-room#aiff2023';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/75.webp') where id=75 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aif.runwayml.com/screening-room#aiff2023';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/76.webp') where id=76 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aif.runwayml.com/screening-room#aiff2023';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/77.webp') where id=77 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aif.runwayml.com/screening-room#aiff2023';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/78.webp') where id=78 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aif.runwayml.com/screening-room#aiff2023';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/79.webp') where id=79 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aif.runwayml.com/screening-room#aiff2023';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/80.webp') where id=80 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://aif.runwayml.com/screening-room#aiff2023';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/81.jpg') where id=81 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://www.bilibili.com/video/BV1jCZVBCE5G/';
update public.daims_titles set metadata=metadata||jsonb_build_object('img','art/82.jpg') where id=82 and coalesce(metadata->>'img','')='' and metadata->>'source'='https://www.bilibili.com/video/BV1GjMi62Eft/';
insert into public.daims_titles(id,metadata,published) select 83,'{"title":"鱼形","englishTitle":"The Shape of Fish","zh":"鱼形","creator":"一碗小酒儿","genre":"动画","type":"短片","description":"一个硅基生命第一次看见徽州鱼灯。人们寄托在灯里的平安愿望，成为未来世界的能源。","en":"A silicon-based life form encounters the fish lanterns of Huizhou, where wishes for peace power a future world.","source":"https://www.bilibili.com/video/BV1QL3ez8EXe/","watchUrl":"https://www.bilibili.com/video/BV1QL3ez8EXe/","img":"art/83.jpg","credit":"https://i1.hdslb.com/bfs/archive/48b81842b3f8193b9ed22d2d663538a53c330ae6.jpg","year":2025,"runtime":"4:47","collection":"B站","origin":"checked","originCreator":"一碗小酒儿","originTitle":"鱼形","originSource":"https://www.bilibili.com/video/BV1QL3ez8EXe/","originVideo":"https://www.bilibili.com/video/BV1QL3ez8EXe/"}'::jsonb,true where not exists(select from public.daims_titles where metadata->>'source'='https://www.bilibili.com/video/BV1QL3ez8EXe/') on conflict(id) do nothing;
insert into public.daims_titles(id,metadata,published) select 84,'{"title":"风流梦","englishTitle":"Dreams of Desire","zh":"风流梦","creator":"导演澈与炻","genre":"奇幻","type":"短片","description":"上世纪九十年代的香港，歌舞厅里的慧颜被自己的执念带进一场都市怪谈。","en":"In a 1990s Hong Kong dance hall, an obsession draws Huiyan into an urban legend.","source":"https://www.bilibili.com/video/BV14sZfBWEJm/","watchUrl":"https://www.bilibili.com/video/BV14sZfBWEJm/","img":"art/84.jpg","credit":"https://i0.hdslb.com/bfs/archive/cf881dbebf6e06c950c7effc07fd1ddb72e162ff.jpg","year":2026,"runtime":"3:12","collection":"B站","origin":"checked","originCreator":"导演澈与炻","originTitle":"风流梦","originSource":"https://www.bilibili.com/video/BV14sZfBWEJm/","originVideo":"https://www.bilibili.com/video/BV14sZfBWEJm/"}'::jsonb,true where not exists(select from public.daims_titles where metadata->>'source'='https://www.bilibili.com/video/BV14sZfBWEJm/') on conflict(id) do nothing;
insert into public.daims_titles(id,metadata,published) select 85,'{"title":"针叶林","englishTitle":"Coniferous Forest","zh":"针叶林","creator":"咕噜咕噜大王","genre":"惊悚","type":"短片","description":"雪林中的紧张气氛由环境声和音效铺开，全片没有配乐。","en":"A snowbound forest becomes a place of mounting dread, with ambient sounds taking the place of a musical score.","source":"https://www.bilibili.com/video/BV1FkcszREkb/","watchUrl":"https://www.bilibili.com/video/BV1FkcszREkb/","img":"art/85.jpg","credit":"https://i2.hdslb.com/bfs/archive/f61bdd10fd164c6a695deb4f32553b458a95edc8.jpg","year":2026,"runtime":"3:49","collection":"B站","origin":"checked","originCreator":"咕噜咕噜大王","originTitle":"针叶林","originSource":"https://www.bilibili.com/video/BV1FkcszREkb/","originVideo":"https://www.bilibili.com/video/BV1FkcszREkb/"}'::jsonb,true where not exists(select from public.daims_titles where metadata->>'source'='https://www.bilibili.com/video/BV1FkcszREkb/') on conflict(id) do nothing;
insert into public.daims_titles(id,metadata,published) select 86,'{"title":"灵犀","englishTitle":"Resonance","zh":"灵犀","creator":"爱睡觉的小熊猫YXY_ × 李曌梵","genre":"剧情","type":"短片","description":"由一支训练营概念预告发展而来的短片，两位创作者从近四百张分镜中选出最终镜头。","en":"Two collaborators developed a workshop teaser into a short film, selecting the final shots from nearly four hundred storyboard images.","source":"https://www.bilibili.com/video/BV18sfZBtExj/","watchUrl":"https://www.bilibili.com/video/BV18sfZBtExj/","img":"art/86.jpg","credit":"https://i2.hdslb.com/bfs/archive/ea431f88aae0ae0a8d203cd5cb7d9e804e617cb6.jpg","year":2026,"runtime":"1:48","collection":"B站","origin":"checked","originCreator":"爱睡觉的小熊猫YXY_ × 李曌梵","originTitle":"灵犀","originSource":"https://www.bilibili.com/video/BV18sfZBtExj/","originVideo":"https://www.bilibili.com/video/BV18sfZBtExj/"}'::jsonb,true where not exists(select from public.daims_titles where metadata->>'source'='https://www.bilibili.com/video/BV18sfZBtExj/') on conflict(id) do nothing;
insert into public.daims_titles(id,metadata,published) select 87,'{"title":"归零","englishTitle":"Reset to Zero","zh":"归零","creator":"苏黎辉Spike","genre":"科幻","type":"短片","description":"僵尸传说进入赛博都市，一个关于自由意志和选择的故事逐渐展开。","en":"Jiangshi folklore meets a cyberpunk city in a story of choice and free will.","source":"https://www.bilibili.com/video/BV1sBc6zkE6J/","watchUrl":"https://www.bilibili.com/video/BV1sBc6zkE6J/","img":"art/87.jpg","credit":"https://i0.hdslb.com/bfs/archive/8a948a493d4fde3c0d2daaf7f81290cac8504078.jpg","year":2026,"runtime":"16:23","collection":"B站","origin":"checked","originCreator":"苏黎辉Spike","originTitle":"归零","originSource":"https://www.bilibili.com/video/BV1sBc6zkE6J/","originVideo":"https://www.bilibili.com/video/BV1sBc6zkE6J/"}'::jsonb,true where not exists(select from public.daims_titles where metadata->>'source'='https://www.bilibili.com/video/BV1sBc6zkE6J/') on conflict(id) do nothing;
insert into public.daims_titles(id,metadata,published) select 88,'{"title":"与己为敌","englishTitle":"Lucid Dreams","zh":"与己为敌","creator":"六颗顽石","genre":"悬疑","type":"短片","description":"长时间工作后，一个只有自己能看到的朋友出现了。多年后，主人公开始想念他。","en":"After months of exhausting work, a man sees a friend no one else can see. Years later he misses him.","source":"https://www.bilibili.com/video/BV1roAVzaE3Y/","watchUrl":"https://www.bilibili.com/video/BV1roAVzaE3Y/","img":"art/88.jpg","credit":"https://i1.hdslb.com/bfs/archive/0cc0bdd1fe8eadf9172ee4505d5bf21334165ce7.jpg","year":2026,"runtime":"17:07","collection":"B站","origin":"checked","originCreator":"六颗顽石","originTitle":"与己为敌","originSource":"https://www.bilibili.com/video/BV1roAVzaE3Y/","originVideo":"https://www.bilibili.com/video/BV1roAVzaE3Y/"}'::jsonb,true where not exists(select from public.daims_titles where metadata->>'source'='https://www.bilibili.com/video/BV1roAVzaE3Y/') on conflict(id) do nothing;
commit;
notify pgrst,'reload schema';
