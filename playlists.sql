begin;
create table if not exists public.daims_lists (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null default auth.uid() references public.daims_profiles(id) on delete cascade,
 name text not null check(char_length(btrim(name)) between 1 and 80),
 description text not null default '' check(char_length(description)<=1000),
 is_public boolean not null default false,
 created_at timestamptz not null default now()
);
create table if not exists public.daims_list_items (
 list_id uuid references public.daims_lists(id) on delete cascade,
 title_id integer references public.daims_titles(id) on delete cascade,
 added_at timestamptz not null default now(),
 primary key(list_id,title_id)
);
create table if not exists public.daims_list_saves (
 list_id uuid references public.daims_lists(id) on delete cascade,
 user_id uuid default auth.uid() references public.daims_profiles(id) on delete cascade,
 primary key(list_id,user_id)
);
alter table public.daims_lists enable row level security;
alter table public.daims_list_items enable row level security;
alter table public.daims_list_saves enable row level security;
revoke all on public.daims_lists,public.daims_list_items,public.daims_list_saves from public,anon,authenticated;
grant select on public.daims_lists,public.daims_list_items to anon,authenticated;
grant insert(name,description,is_public),update(name,description,is_public),delete on public.daims_lists to authenticated;
grant insert(list_id,title_id),delete on public.daims_list_items to authenticated;
grant select,insert(list_id),delete on public.daims_list_saves to authenticated;
drop policy if exists list_read on public.daims_lists;
create policy list_read on public.daims_lists for select using(is_public or owner_id=auth.uid());
drop policy if exists list_owner on public.daims_lists;
create policy list_owner on public.daims_lists for all to authenticated using(owner_id=auth.uid()) with check(owner_id=auth.uid());
drop policy if exists item_read on public.daims_list_items;
create policy item_read on public.daims_list_items for select using(exists(select 1 from public.daims_lists l where l.id=list_id) and exists(select 1 from public.daims_titles t where t.id=title_id and t.published));
drop policy if exists item_add on public.daims_list_items;
create policy item_add on public.daims_list_items for insert to authenticated with check(exists(select 1 from public.daims_lists l where l.id=list_id and l.owner_id=auth.uid()) and exists(select 1 from public.daims_titles t where t.id=title_id and t.published));
drop policy if exists item_remove on public.daims_list_items;
create policy item_remove on public.daims_list_items for delete to authenticated using(exists(select 1 from public.daims_lists l where l.id=list_id and l.owner_id=auth.uid()));
drop policy if exists save_read on public.daims_list_saves;
create policy save_read on public.daims_list_saves for select to authenticated using(user_id=auth.uid() and exists(select 1 from public.daims_lists l where l.id=list_id));
drop policy if exists save_add on public.daims_list_saves;
create policy save_add on public.daims_list_saves for insert to authenticated with check(user_id=auth.uid() and exists(select 1 from public.daims_lists l where l.id=list_id and l.is_public and l.owner_id<>auth.uid()));
drop policy if exists save_remove on public.daims_list_saves;
create policy save_remove on public.daims_list_saves for delete to authenticated using(user_id=auth.uid());
create index if not exists daims_lists_public on public.daims_lists(created_at desc) where is_public;
create index if not exists daims_lists_owner on public.daims_lists(owner_id,created_at desc);
create index if not exists daims_list_saves_user on public.daims_list_saves(user_id);
commit;
notify pgrst,'reload schema';
