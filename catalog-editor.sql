begin;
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
commit;
notify pgrst,'reload schema';
