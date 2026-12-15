begin;
insert into public.daims_titles(id,metadata,published)
select (f->>'id')::integer,f-'id',true
from jsonb_array_elements($films$
[
  {
    "title": "Get Me Out / 囚われて",
    "creator": "Daniel Antebi",
    "year": 2024,
    "type": "短片",
    "runtime": "6:34",
    "source": "https://aiff.runwayml.com/screening-room?year=2024",
    "watchUrl": "https://www.youtube.com/watch?v=2bLRFmZle64",
    "credit": "https://d3phaj0sisr2ct.cloudfront.net/site/assets/aif-archive-2024-film-01-get-me-out.webp",
    "id": 50,
    "genre": "惊悚",
    "description": "阿卡每次想逃出郊区的房子，都会被迫面对一段往事。",
    "en": "A suburban house forces Aka to confront his past each time he tries to escape.",
    "img": "art/50.webp",
    "collection": "Runway AI Film Festival"
  },
  {
    "title": "Pounamu",
    "creator": "Samuel Schrag",
    "year": 2024,
    "type": "短片",
    "runtime": "4:48",
    "source": "https://aiff.runwayml.com/screening-room?year=2024",
    "watchUrl": "https://www.youtube.com/watch?v=PbZ8L5EDq9U",
    "credit": "https://d3phaj0sisr2ct.cloudfront.net/site/assets/aif-archive-2024-film-02-pounamu.webp",
    "id": 51,
    "genre": "动画",
    "description": "一只几维鸟穿过荒野，寻找梦里的远方。",
    "en": "A kiwi bird follows a dream into the wilderness.",
    "img": "art/51.webp",
    "collection": "Runway AI Film Festival"
  },
  {
    "title": "e^(i*π) + 1 = 0",
    "creator": "Junie Lau",
    "year": 2024,
    "type": "短片",
    "runtime": "5:07",
    "source": "https://aiff.runwayml.com/screening-room?year=2024",
    "watchUrl": "https://www.youtube.com/watch?v=yli8f4ddgRU",
    "credit": "https://d3phaj0sisr2ct.cloudfront.net/site/assets/aif-archive-2024-film-03-e-i-pi-1-0.webp",
    "id": 52,
    "genre": "科幻",
    "description": "退休数学家开始画数字漫画，笔下的孩子却想弄懂自己所在的宇宙。",
    "en": "A retired mathematician’s comic characters begin questioning the universe he made for them.",
    "img": "art/52.webp",
    "collection": "Runway AI Film Festival"
  },
  {
    "title": "Where Do Grandmas Go When They Get Lost?",
    "creator": "Léo Cannone",
    "year": 2024,
    "type": "短片",
    "runtime": "2:27",
    "source": "https://aiff.runwayml.com/screening-room?year=2024",
    "watchUrl": "https://www.youtube.com/watch?v=iMgAMDp6mxc",
    "credit": "https://d3phaj0sisr2ct.cloudfront.net/site/assets/aif-archive-2024-film-04-where-do-grandmas-go-when-they-get-lost.webp",
    "id": 53,
    "genre": "奇幻",
    "description": "一个孩子试着想象，迷路的奶奶们究竟去了哪儿。",
    "en": "A child imagines the places lost grandmothers might visit.",
    "img": "art/53.webp",
    "collection": "Runway AI Film Festival"
  },
  {
    "title": "L'éveil à la création / The dawn of creation",
    "creator": "Carlo De Togni & Elena Sparacino",
    "year": 2024,
    "type": "短片",
    "runtime": "7:32",
    "source": "https://aiff.runwayml.com/screening-room?year=2024",
    "watchUrl": "https://www.youtube.com/watch?v=CDwjTBr8_e4",
    "credit": "https://d3phaj0sisr2ct.cloudfront.net/site/assets/aif-archive-2024-film-05-leveil-a-la-creation.webp",
    "id": 54,
    "genre": "奇幻",
    "description": "高更在塔希提岛遇见古老神祇，从此换了一种眼光看待绘画。",
    "en": "An encounter with an ancient deity in Tahiti changes how Gauguin sees his art.",
    "img": "art/54.webp",
    "collection": "Runway AI Film Festival"
  },
  {
    "title": "Animitas",
    "creator": "Emeric Leprince",
    "year": 2024,
    "type": "短片",
    "runtime": "4:00",
    "source": "https://aiff.runwayml.com/screening-room?year=2024",
    "watchUrl": "https://www.youtube.com/watch?v=KhcFbazamTg",
    "credit": "https://d3phaj0sisr2ct.cloudfront.net/site/assets/aif-archive-2024-film-06-animitas.webp",
    "id": 55,
    "genre": "剧情",
    "description": "一场车祸把一名阿根廷青年困在生死之间。",
    "en": "A young Argentine is caught between life and death after a crash.",
    "img": "art/55.webp",
    "collection": "Runway AI Film Festival"
  },
  {
    "title": "A Tree Once Grew Here",
    "creator": "John Semerad & Dara Semerad",
    "year": 2024,
    "type": "短片",
    "runtime": "7:00",
    "source": "https://aiff.runwayml.com/screening-room?year=2024",
    "watchUrl": "https://www.youtube.com/watch?v=lZW3CgMlHa0",
    "credit": "https://d3phaj0sisr2ct.cloudfront.net/site/assets/aif-archive-2024-film-07-a-tree-once-grew-here.webp",
    "id": 56,
    "genre": "动画",
    "description": "一棵消失的树，留下人与自然关系的无声寓言。",
    "en": "A vanished tree anchors a wordless fable about the natural world.",
    "img": "art/56.webp",
    "collection": "Runway AI Film Festival"
  },
  {
    "title": "Dear Mom",
    "creator": "Johans Saldana Guadalupe & Katie Luo",
    "year": 2024,
    "type": "短片",
    "runtime": "3:04",
    "source": "https://aiff.runwayml.com/screening-room?year=2024",
    "watchUrl": "https://www.youtube.com/watch?v=HuylFUCtyDw",
    "credit": "https://d3phaj0sisr2ct.cloudfront.net/site/assets/aif-archive-2024-film-08-dear-mom.webp",
    "id": 57,
    "genre": "剧情",
    "description": "女儿写信给母亲，想象两人同为二十岁时相遇的情景。",
    "en": "A daughter imagines meeting her mother when they are both twenty.",
    "img": "art/57.webp",
    "collection": "Runway AI Film Festival"
  },
  {
    "title": "LAPSE",
    "creator": "YZA Voku",
    "year": 2024,
    "type": "短片",
    "runtime": "1:47",
    "source": "https://aiff.runwayml.com/screening-room?year=2024",
    "watchUrl": "https://www.youtube.com/watch?v=XHmsvd1h_sA",
    "credit": "https://d3phaj0sisr2ct.cloudfront.net/site/assets/aif-archive-2024-film-09-lapse.webp",
    "id": 58,
    "genre": "实验",
    "description": "因为害怕孤独而做出的选择，日后又该如何看待？",
    "en": "Time changes the way we remember choices made out of loneliness.",
    "img": "art/58.webp",
    "collection": "Runway AI Film Festival"
  },
  {
    "title": "Separation",
    "creator": "Rufus Dye-Montefiore, Luke Dye-Montefiore & Alice Boyd",
    "year": 2024,
    "type": "短片",
    "runtime": "4:52",
    "source": "https://aiff.runwayml.com/screening-room?year=2024",
    "watchUrl": "https://www.youtube.com/watch?v=2srTFBtjqM8",
    "credit": "https://d3phaj0sisr2ct.cloudfront.net/site/assets/aif-archive-2024-film-10-separation.webp",
    "id": 59,
    "genre": "实验",
    "description": "形态怪异的混合生物在漫长的地质年代里分化、演变。",
    "en": "Hybrid creatures evolve across vast stretches of geological time.",
    "img": "art/59.webp",
    "collection": "Runway AI Film Festival"
  },
  {
    "creator": "天真漫剧",
    "source": "https://www.bilibili.com/video/BV12AYJ6mEpG/",
    "watchUrl": "https://www.bilibili.com/video/BV12AYJ6mEpG/",
    "credit": "https://i2.hdslb.com/bfs/archive/4fbdcf82ad78e9bf5112b6c5bcd6fe5307ed3d2c.jpg",
    "year": 2026,
    "title": "地底世界",
    "id": 60,
    "type": "剧集",
    "genre": "科幻",
    "description": "地表大面积塌陷，景辰和幸存者小队不得不深入地下，寻找病毒的源头。",
    "en": "A wave of sinkholes sends Jing Chen and a group of survivors underground as a virus spreads.",
    "img": "art/60.jpg",
    "collection": "B站"
  },
  {
    "creator": "Steve超人王",
    "source": "https://www.bilibili.com/video/BV13JPezGEDH/",
    "watchUrl": "https://www.bilibili.com/video/BV13JPezGEDH/",
    "credit": "https://i1.hdslb.com/bfs/archive/977f0161b9a3bba0b974ceae06bed7c0f2f0c0d0.jpg",
    "year": 2026,
    "title": "她将继续流浪",
    "id": 61,
    "type": "短片",
    "genre": "科幻",
    "description": "一名女孩劫走深潜器，曾采访过她的作家刘博文随即遭到警方拘留。",
    "en": "A girl hijacks a submersible. Police detain the writer who once interviewed her.",
    "img": "art/61.jpg",
    "collection": "B站"
  },
  {
    "creator": "天真漫剧",
    "source": "https://www.bilibili.com/video/BV1C9Yg6QEwX/",
    "watchUrl": "https://www.bilibili.com/video/BV1C9Yg6QEwX/",
    "credit": "https://i2.hdslb.com/bfs/archive/2269c56c5345020f354eb8d908396f5babc97a1e.jpg",
    "year": 2026,
    "title": "太初",
    "id": 62,
    "type": "电影",
    "genre": "奇幻",
    "description": "当两条巨龙在战场上交锋，一名书院少年第一次提剑迎向兽潮。",
    "en": "A young scholar takes up a sword as two dragons clash above the battlefield.",
    "img": "art/62.jpg",
    "collection": "B站"
  },
  {
    "creator": "天真漫剧",
    "source": "https://www.bilibili.com/video/BV1D2tP6vErv/",
    "watchUrl": "https://www.bilibili.com/video/BV1D2tP6vErv/",
    "credit": "https://i1.hdslb.com/bfs/archive/48f3dec554c544d478998dfe5aaa92f99672f244.jpg",
    "year": 2026,
    "title": "神性游戏",
    "id": 63,
    "type": "剧集",
    "genre": "奇幻",
    "description": "神明在人间设下游戏，参与者的每个选择都要付出代价。",
    "en": "Gods descend to Earth and draw people into games of moral choice.",
    "img": "art/63.jpg",
    "collection": "B站"
  },
  {
    "creator": "陈墨墨__",
    "source": "https://www.bilibili.com/video/BV1f57C6YEas/",
    "watchUrl": "https://www.bilibili.com/video/BV1f57C6YEas/",
    "credit": "https://i1.hdslb.com/bfs/archive/e10068796efe367fd29b8d4b0885aebc8160799f.jpg",
    "year": 2026,
    "title": "归墟",
    "id": 64,
    "type": "短片",
    "genre": "奇幻",
    "description": "陈墨墨把2018年写下的剧本搬上银幕，主角是一个小名叫“小脏孩”的孩子。",
    "en": "A child nicknamed Little Scruff takes center stage in a story first written in 2018.",
    "img": "art/64.jpg",
    "collection": "B站"
  },
  {
    "creator": "林杉导演AIGC",
    "source": "https://www.bilibili.com/video/BV1G8Gv6XEwX/",
    "watchUrl": "https://www.bilibili.com/video/BV1G8Gv6XEwX/",
    "credit": "https://i2.hdslb.com/bfs/archive/39989c18afd7e6576a935b9151e905c7402f3726.jpg",
    "year": 2026,
    "title": "我的世界",
    "id": 65,
    "type": "剧集",
    "genre": "奇幻",
    "description": "少年林野穿过一道传送门，闯入一个遵循陌生规则的隐秘世界。",
    "en": "Lin Ye steps through a portal into a hidden world governed by unfamiliar rules.",
    "img": "art/65.jpg",
    "collection": "B站",
    "aliases": "这是我的世界 异世界 林杉导演"
  },
  {
    "creator": "天真漫剧",
    "source": "https://www.bilibili.com/video/BV1i2tH6bEjK/",
    "watchUrl": "https://www.bilibili.com/video/BV1i2tH6bEjK/",
    "credit": "https://i2.hdslb.com/bfs/archive/b27d7519332b2f4d7738282feb752e817e2a844d.jpg",
    "year": 2026,
    "title": "黑核",
    "id": 66,
    "type": "剧集",
    "genre": "惊悚",
    "description": "丧尸爆发后，外卖员白大弟与邻居小美结伴逃生，却遭到神秘组织追踪。",
    "en": "A delivery rider and his neighbor face a mysterious organization during a zombie outbreak.",
    "img": "art/66.jpg",
    "collection": "B站"
  },
  {
    "creator": "泫九AI",
    "source": "https://www.bilibili.com/video/BV1mf9EBPEe9/",
    "watchUrl": "https://www.bilibili.com/video/BV1mf9EBPEe9/",
    "credit": "https://i1.hdslb.com/bfs/archive/18a82d7f9906c50fbd35e8183c99e208ea35779d.jpg",
    "year": 2026,
    "title": "归墟",
    "id": 67,
    "type": "剧集",
    "genre": "科幻",
    "description": "一桩失踪案牵出巨蚁出没的秘密。城市接连失守，幸存者踏上逃亡之路。",
    "en": "A disappearance leads to giant ants. As cities fall, survivors take to the road.",
    "img": "art/67.jpg",
    "collection": "B站"
  },
  {
    "creator": "阳宇YANG",
    "source": "https://www.bilibili.com/video/BV1pswizfEBT/",
    "watchUrl": "https://www.bilibili.com/video/BV1pswizfEBT/",
    "credit": "https://i0.hdslb.com/bfs/archive/b18247a0b21ae868f2027c0d83a56067336db946.jpg",
    "year": 2026,
    "title": "坠月",
    "id": 68,
    "type": "短片",
    "genre": "科幻",
    "description": "两名唐朝书生在嵩山迷路，月下遇见一个自称来自月亮的陌生人。",
    "en": "Two Tang scholars lose their way on Mount Song and meet a stranger claiming to be from the Moon.",
    "img": "art/68.jpg",
    "collection": "B站"
  },
  {
    "creator": "天真漫剧",
    "source": "https://www.bilibili.com/video/BV1w7Yy6LEYi/",
    "watchUrl": "https://www.bilibili.com/video/BV1w7Yy6LEYi/",
    "credit": "https://i1.hdslb.com/bfs/archive/b9d7c6c9483a9744768f42b8c5aef6b5f0f61103.jpg",
    "year": 2026,
    "title": "星墟启示",
    "id": 69,
    "type": "剧集",
    "genre": "科幻",
    "description": "秦始皇的远征从大地延伸到了星空。",
    "en": "The first emperor of China takes his campaign to the stars.",
    "img": "art/69.jpg",
    "collection": "B站"
  },
  {
    "creator": "天真漫剧",
    "source": "https://www.bilibili.com/video/BV1wz4Q6QEz8/",
    "watchUrl": "https://www.bilibili.com/video/BV1wz4Q6QEz8/",
    "credit": "https://i2.hdslb.com/bfs/archive/fa4d24628a984e1f3bcf5d969552dee63b5f9dfb.jpg",
    "year": 2026,
    "title": "反向之地",
    "id": 70,
    "type": "剧集",
    "genre": "悬疑",
    "description": "台风夜，明德大学的三名学生在宿舍打牌时误入异境。道路不断变化，回家的路藏在怪异的规则里。",
    "en": "Three students playing cards during a typhoon slip into a realm where the roads keep changing.",
    "img": "art/70.jpg",
    "collection": "B站"
  },
  {
    "source": "https://www.bilibili.com/video/BV1dELb62ELS/",
    "watchUrl": "https://www.bilibili.com/video/BV1dELb62ELS/",
    "credit": "https://i0.hdslb.com/bfs/archive/2ba9a5ecb4e9287f5944e55ff8cfdf0258054918.jpg",
    "creator": "大坏蛋大好蛋",
    "year": 2026,
    "id": 71,
    "title": "我是地狱",
    "type": "剧集",
    "genre": "悬疑",
    "description": "阿伟结束治疗回到家中，发现姐姐遭遇不测。他循着线索追查凶手，走上复仇之路。",
    "en": "A Wei returns from treatment to find his sister gone and sets out to avenge her.",
    "img": "art/71.jpg",
    "collection": "B站",
    "aliases": "我的地狱 我是地狱外传：东欧篇 番外 Chuck_Z",
    "specials": [
      {
        "title": "我是地狱外传：东欧篇",
        "creator": "Chuck_Z"
      }
    ]
  }
]
$films$::jsonb) as entries(f)
where not exists (select 1 from public.daims_titles where metadata->>'watchUrl'=f->>'watchUrl')
on conflict(id) do nothing;

update public.daims_titles t set metadata=t.metadata || (x-'id')
from jsonb_array_elements($first$
[{"id":20,"source":"https://m.yangshipin.cn/video?type=0&vid=r000009k7qs&cid=evkycs12pdaqtk8","watchUrl":"https://m.yangshipin.cn/video?type=0&vid=r000009k7qs&cid=evkycs12pdaqtk8","episodes":["补天","逐日","填海","奔月","尝百草","治水"],"credit":"https://img.ithome.com/newsuploadfiles/2024/3/f03fc8b6-ff3e-4f46-9779-48bc7643924d.jpg"},{"id":34,"source":"https://www.bilibili.com/video/BV1XYgw69Epc/","watchUrl":"https://www.bilibili.com/video/BV1XYgw69Epc/","credit":"https://i2.hdslb.com/bfs/archive/b791e90f2f91676204e21ab2e4affd8a333d5964.jpg"},{"id":35,"source":"https://www.bilibili.com/video/BV1x8Tj6GE38/","watchUrl":"https://www.bilibili.com/video/BV1x8Tj6GE38/","credit":"https://i2.hdslb.com/bfs/archive/9ab2b16a1dc65933bd5624ff9f5da0c18447f887.jpg"},{"id":47,"source":"https://www.bilibili.com/video/BV1MpVY6CEPE/","watchUrl":"https://www.bilibili.com/video/BV1MpVY6CEPE/","credit":"https://i2.hdslb.com/bfs/archive/ec52704342c1abd365c72c4196fa8ab677b1a154.jpg"},{"id":49,"source":"https://www.bilibili.com/video/BV1yFev6fEhb/","watchUrl":"https://www.bilibili.com/video/BV1yFev6fEhb/","credit":"https://i2.hdslb.com/bfs/archive/3748260b48eb2dc4a7705831c1ad03489758e928.jpg"},{"id":71,"source":"https://www.bilibili.com/video/BV1dELb62ELS/","watchUrl":"https://www.bilibili.com/video/BV1dELb62ELS/","specials":[{"title":"我是地狱外传：东欧篇","creator":"Chuck_Z"}],"aliases":"我的地狱 我是地狱外传：东欧篇 番外 Chuck_Z","credit":"https://i0.hdslb.com/bfs/archive/2ba9a5ecb4e9287f5944e55ff8cfdf0258054918.jpg"}]
$first$::jsonb) x where t.id=(x->>'id')::integer and t.metadata->>'title'=case t.id when 20 then '中国神话' when 34 then '雨夜之下' when 35 then '红衿锢' when 47 then '极寒末日' when 49 then '千丈高校' when 71 then '我是地狱' end;
update public.daims_titles set metadata=(metadata-'watchUrl')||'{"unavailable":true}'::jsonb where id=43 and metadata->>'source' like '%BV1Pq866NES8%';
do $merge$
begin
if exists(select from public.daims_titles where id=72 and published and metadata->>'title'='我是地狱外传：东欧篇') and exists(select from public.daims_titles where id=71 and metadata->>'title'='我是地狱') then
 insert into public.daims_ratings(user_id,title_id,score) select user_id,71,score from public.daims_ratings where title_id=72 on conflict do nothing;
 if to_regclass('public.daims_reviews') is not null then
 update public.daims_reviews a set title_id=71 where title_id=72 and not exists(select from public.daims_reviews b where b.author=a.author and b.title_id=71);
 update public.daims_posts set title_id=71 where title_id=72;
 end if;
 update public.daims_titles set published=false where id=72;
end if;
end $merge$;
commit;
select count(*) as published_titles from public.daims_titles where published;
