begin;
grant delete on public.daims_posts to authenticated;
drop policy if exists delete_own_post on public.daims_posts;
create policy delete_own_post on public.daims_posts for delete to authenticated using(author=auth.uid());
create index if not exists daims_posts_author_activity on public.daims_posts(author,created_at desc,id);

alter table public.daims_profiles add column if not exists registered_at timestamptz;
update public.daims_profiles p set registered_at=u.created_at from auth.users u where p.id=u.id and p.registered_at is distinct from u.created_at;
create or replace function public.daims_registration_date() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if tg_op='INSERT' then
 select created_at into new.registered_at from auth.users where id=new.id;
 else
 new.registered_at:=old.registered_at;
 end if;
 return new;
end $$;
revoke all on function public.daims_registration_date() from public,anon,authenticated;
drop trigger if exists daims_registration_date on public.daims_profiles;
create trigger daims_registration_date before insert or update on public.daims_profiles
for each row execute function public.daims_registration_date();
commit;
notify pgrst,'reload schema';

-- Insert new works without overwriting existing edits.
insert into public.daims_titles(id,metadata,published) values
(73,'{"title":"Generation","zh":"世代","englishTitle":"Generation","creator":"Riccardo Fusetti","year":2023,"award":"Grand Prix","type":"短片","collection":"Runway AI Film Festival","genre":"实验","description":"从宇宙诞生到人类出现，漫长的演化被压缩成一连串快速变换的画面。","en":"A rapid chain of images compresses cosmic history and the emergence of human life.","img":"art/73.webp","credit":"https://d3phaj0sisr2ct.cloudfront.net/site/assets/aif-archive-2023-film-01-generation.webp","source":"https://aif.runwayml.com/screening-room#aiff2023","watchUrl":"https://www.youtube.com/watch?v=mL1rs3NRgIg"}'::jsonb,true),
(74,'{"title":"Checkpoint","zh":"检查站","englishTitle":"Checkpoint","creator":"Áron Filkey and Joss Fong","year":2023,"award":"Gold","type":"短片","collection":"Runway AI Film Festival","genre":"实验","description":"双手翻动旧照片，静止的街景在镜头前重新有了动静。","en":"As hands leaf through old photographs, a street scene comes back to life.","img":"art/74.webp","credit":"https://d3phaj0sisr2ct.cloudfront.net/site/assets/aif-archive-2023-film-02-checkpoint.webp","source":"https://aif.runwayml.com/screening-room#aiff2023","watchUrl":"https://www.youtube.com/watch?v=tqRt-wFdlyc"}'::jsonb,true),
(75,'{"title":"Given Again","zh":"再次给予","englishTitle":"Given Again","creator":"Jake Oleson","year":2023,"award":"Silver","type":"短片","collection":"Runway AI Film Festival","genre":"剧情","description":"父亲突然离世后，杰克试着用三维影像留住与父亲有关的记忆。","en":"After the sudden loss of his father, Jake revisits his memories through three-dimensional images.","img":"art/75.webp","credit":"https://d3phaj0sisr2ct.cloudfront.net/site/assets/aif-archive-2023-film-03-given-again.webp","source":"https://aif.runwayml.com/screening-room#aiff2023","watchUrl":"https://vimeo.com/810517054"}'::jsonb,true),
(76,'{"title":"Original Voice","zh":"自己的声音","englishTitle":"Original Voice","creator":"Jordan Rosenbloom","year":2023,"award":"Honoree","type":"短片","collection":"Runway AI Film Festival","genre":"科幻","description":"接到拍一部短片的指令后，人工智能潜入自己的意识，寻找属于自己的声音。","en":"Asked to make a short film, an AI searches its own consciousness for a voice it can call its own.","img":"art/76.webp","credit":"https://d3phaj0sisr2ct.cloudfront.net/site/assets/aif-archive-2023-film-04-original-voice.webp","source":"https://aif.runwayml.com/screening-room#aiff2023","watchUrl":"https://vimeo.com/804413800"}'::jsonb,true),
(77,'{"title":"PLSTC","zh":"塑海","englishTitle":"PLSTC","creator":"Laen Sanches","year":2023,"award":"Honoree","type":"短片","collection":"Runway AI Film Festival","genre":"动画","description":"鱼鳍和塑料袋纠缠在一起，海洋生物逐渐长出了人类废弃物的形状。","en":"Fins and plastic bags intertwine as sea creatures take on the shapes of human waste.","img":"art/77.webp","credit":"https://d3phaj0sisr2ct.cloudfront.net/site/assets/aif-archive-2023-film-05-plstc.webp","source":"https://aif.runwayml.com/screening-room#aiff2023","watchUrl":"https://vimeo.com/723429393"}'::jsonb,true),
(78,'{"title":"Landscape","zh":"风景","englishTitle":"Landscape","creator":"Kyle Goodrich","year":2023,"award":"Merit","type":"短片","collection":"Runway AI Film Festival","genre":"实验","description":"街机、拱廊和棕榈树在移动的镜头中组成一片似曾相识的街区。","en":"Arcade cabinets, arches and palm trees make up an oddly familiar streetscape.","img":"art/78.webp","credit":"https://d3phaj0sisr2ct.cloudfront.net/site/assets/aif-archive-2023-film-06-landscape.webp","source":"https://aif.runwayml.com/screening-room#aiff2023","watchUrl":"https://www.youtube.com/watch?v=FzWtve-Z4O8"}'::jsonb,true),
(79,'{"title":"AI ARTIST","zh":"人工智能艺术家","englishTitle":"AI ARTIST","creator":"Jessey Nelson and Dani Barker","year":2023,"award":"Merit","type":"短片","collection":"Runway AI Film Festival","genre":"惊悚","description":"两张生成图片里令人不安的细节，成为这部惊悚短片的起点。","en":"Unsettling details in two generated images inspired this horror short.","img":"art/79.webp","credit":"https://d3phaj0sisr2ct.cloudfront.net/site/assets/aif-archive-2023-film-08-ai-artist.webp","source":"https://aif.runwayml.com/screening-room#aiff2023","watchUrl":"https://www.youtube.com/watch?v=o3LV0229t6s"}'::jsonb,true),
(80,'{"title":"Expanded Childhood","zh":"扩展童年","englishTitle":"Expanded Childhood","creator":"Sam Lawton","year":2023,"award":"Merit","type":"短片","collection":"Runway AI Film Festival","genre":"实验","description":"萨姆把童年照片的边界向外延伸，试探虚构的细节会怎样改变一家人的回忆。","en":"Sam expands the edges of childhood photographs to see how invented details affect family memories.","img":"art/80.webp","credit":"https://d3phaj0sisr2ct.cloudfront.net/site/assets/aif-archive-2023-film-10-expanded-childhood.webp","source":"https://aif.runwayml.com/screening-room#aiff2023","watchUrl":"https://www.youtube.com/watch?v=4Q5qstYoYu0"}'::jsonb,true),
(81,'{"title":"入彀","zh":"入彀","englishTitle":"Caught in the Net","creator":"休息的小狗崽","year":2026,"collection":"B站AI创作大赛","type":"短片","genre":"惊悚","description":"明代嘉靖年间，科举的规矩一路延伸到了阴间，连鬼也要争一个官位。","en":"During the Ming dynasty, the civil service exams reach the afterlife, where even ghosts compete for office.","runtime":"6:33","img":"art/81.jpg","credit":"https://i2.hdslb.com/bfs/archive/b76579ca4ad121c6d84c4da8dc3fd002ab67dbf2.jpg","source":"https://www.bilibili.com/video/BV1jCZVBCE5G/","watchUrl":"https://www.bilibili.com/video/BV1jCZVBCE5G/"}'::jsonb,true),
(82,'{"title":"画不出这人间荒唐","zh":"画不出这人间荒唐","englishTitle":"An Absurd World Beyond Paint","creator":"NiaoNiao的AI课堂","year":2026,"collection":"AI全民制作人","type":"短片","genre":"奇幻","description":"妖魔四处出没，有的拿钱财蛊惑人心，有的觊觎别人的皮囊。画师以骨为笔，记录眼前的乱世。","en":"In a land where demons tempt people with riches and covet their skin, a painter records the chaos with a brush of bone.","runtime":"4:45","img":"art/82.jpg","credit":"https://i0.hdslb.com/bfs/archive/0ba3463c7fffc692b67b9b0dfd03de635989ecbd.jpg","source":"https://www.bilibili.com/video/BV1GjMi62Eft/","watchUrl":"https://www.bilibili.com/video/BV1GjMi62Eft/"}'::jsonb,true)
on conflict (id) do nothing;
