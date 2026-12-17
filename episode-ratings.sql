begin;
create table if not exists public.daims_episode_ratings(
 user_id uuid not null default auth.uid() references auth.users on delete cascade,
 title_id integer references public.daims_titles on delete cascade,
 season_key text check(length(season_key) between 1 and 64),
 episode integer check(episode between 1 and 5000),
 score smallint not null check(score between 1 and 10),
 primary key(user_id,title_id,season_key,episode)
);
create index if not exists episode_by_title on public.daims_episode_ratings(title_id,season_key,episode);
alter table public.daims_episode_ratings enable row level security;
revoke all on public.daims_episode_ratings from public,anon,authenticated;
grant select,insert,update,delete on public.daims_episode_ratings to authenticated;
drop policy if exists own on public.daims_episode_ratings;
create policy own on public.daims_episode_ratings to authenticated using(user_id=auth.uid())
with check(user_id=auth.uid() and exists(
 select from public.daims_titles t,
 lateral jsonb_array_elements(coalesce(t.metadata->'groups',('{"20":[[null,null,6]],"25":[[null,null,null]],"32":[[null,null,16]],"33":[[null,null,1]],"34":[[null,null,17]],"35":[[null,null,4]],"37":[[null,null,4]],"39":[[null,null,2]],"42":[[null,null,3]],"43":[[null,null,null]],"45":[[null,null,18]],"47":[[null,null,26],[null,null,8],[null,null,1]],"49":[[null,null,2]],"60":[[null,null,null]],"63":[[null,null,null]],"65":[[null,null,12],[null,null,8],[null,null,1]],"66":[[null,null,null]],"67":[[null,null,15]],"69":[[null,null,null],[null,null,1]],"70":[[null,null,6]],"71":[[null,null,11],[null,null,15],[null,null,9],[null,null,2]]}'::jsonb)->(t.id::text),'[]')) with ordinality as g(item,pos)
 where t.id=title_id and t.published and t.metadata->>'type'='剧集'
 and coalesce(g.item->>6,'s'||(g.pos-1))=season_key and episode<=(g.item->>2)::integer));
drop trigger if exists watch_first on public.daims_episode_ratings;
create trigger watch_first before insert or update on public.daims_episode_ratings for each row execute function public.daims_check_rating();
create or replace function public.daims_episode_stats(film integer)
returns table(season_key text,episode integer,average numeric,votes bigint,mine smallint)
language sql stable security definer set search_path='' as $$
 select r.season_key,r.episode,avg(r.score),count(*),max(r.score) filter(where r.user_id=auth.uid())
 from public.daims_episode_ratings r join public.daims_titles t on t.id=r.title_id
 where r.title_id=film and t.published group by r.season_key,r.episode order by 1,2
$$;
grant execute on function public.daims_episode_stats(integer) to anon,authenticated;
commit;
notify pgrst,'reload schema';
