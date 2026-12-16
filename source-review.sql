-- Run after social.sql. Existing publication flags and user content stay intact.
begin;
update public.daims_titles set metadata=metadata-'watchUrl'
 where id in (75,76,77) and metadata->>'watchUrl' like 'https://vimeo.com/%';

drop policy if exists daims_source_review on public.daims_titles;
create policy daims_source_review on public.daims_titles as restrictive
for select to anon,authenticated using (
 (select public.daims_admin()) or (
 id not in (20,25,42,63,66,70,72)
 and (
   (metadata->>'origin'='checked'
    and metadata->>'originTitle'=metadata->>'title'
    and metadata->>'originCreator'=metadata->>'creator'
    and metadata->>'originSource'=metadata->>'source'
    and metadata->>'originVideo'=coalesce(metadata->>'watchUrl','')
    and (coalesce(metadata->>'watchUrl','')='' or
      metadata->>'watchUrl' ~ '^https://www[.](bilibili[.]com/video/BV[A-Za-z0-9]{10}/|youtube[.]com/watch[?]v=[A-Za-z0-9_-]{11})$'))
   or (id, metadata->>'title',metadata->>'creator',metadata->>'source',coalesce(metadata->>'watchUrl','')) in (values
    (0,'A Face Only A Mother Could Love','Robert Gaudette','https://aiff.runwayml.com/screening-room?year=2026','https://www.youtube.com/watch?v=ZkEi1KU6DtQ'),
    (1,'THE WELL','Dorian & Daniel','https://aiff.runwayml.com/screening-room?year=2026','https://www.youtube.com/watch?v=yBs_pMUDrrk'),
    (2,'Where Knights Fall','Mathery','https://aiff.runwayml.com/screening-room?year=2026','https://www.youtube.com/watch?v=dcXw2VyYEPU'),
    (3,'Costa Verde','Léo Cannone & New Forest Film','https://aiff.runwayml.com/screening-room?year=2026','https://www.youtube.com/watch?v=CGwVeRd9Uuc'),
    (4,'TAIRELL ISN''T REAL','Dave Clark','https://aiff.runwayml.com/screening-room?year=2026','https://www.youtube.com/watch?v=-hcn82vwCr8'),
    (5,'Little Mes','Lucas Levitan & Fabián Jiménez','https://aiff.runwayml.com/screening-room?year=2026','https://www.youtube.com/watch?v=L6ma6WSJ-t4'),
    (6,'Between Before and After','Sifang Chen & Yang Wang','https://aiff.runwayml.com/screening-room?year=2026','https://www.youtube.com/watch?v=Ax3F-J2cJ0w'),
    (7,'POSTMAN','YUUUKI','https://aiff.runwayml.com/screening-room?year=2026','https://www.youtube.com/watch?v=0eiwtCpNo2c'),
    (8,'살(煞) - Divine Retribution','Minju Choi','https://aiff.runwayml.com/screening-room?year=2026','https://www.youtube.com/watch?v=1I_7GuRTq0I'),
    (9,'Simiyu, Lies and Happiness','John Kirk Kelly','https://aiff.runwayml.com/screening-room?year=2026','https://www.youtube.com/watch?v=gtfeGwwnxFI'),
    (10,'Total Pixel Space','Jacob Adler','https://aiff.runwayml.com/screening-room?year=2025','https://www.youtube.com/watch?v=JANjV6Sg5TM'),
    (11,'JAILBIRD','Andrew Salter','https://aiff.runwayml.com/screening-room?year=2025','https://www.youtube.com/watch?v=xNo-OvoHgCg'),
    (12,'ONE','Ricardo Villavicencio & Edward Saatchi','https://aiff.runwayml.com/screening-room?year=2025','https://www.youtube.com/watch?v=RA1euZknV28'),
    (13,'Distance Between Two Points Of Me','Illya Dutsyk, Bogdan Nesvit, Anatolii Kasianov','https://aiff.runwayml.com/screening-room?year=2025','https://www.youtube.com/watch?v=F4BJM0B-LJw'),
    (14,'More Tears Than Harm','Herinarivo Rakotomanana','https://aiff.runwayml.com/screening-room?year=2025','https://www.youtube.com/watch?v=kkOEUh-grWo'),
    (15,'Fragments Of Nowhere','Vallée Duhamel','https://aiff.runwayml.com/screening-room?year=2025','https://www.youtube.com/watch?v=K4fOLpsP_1c'),
    (16,'RŌHKI - A Million Trillion Pathways','Hachi and IO','https://aiff.runwayml.com/screening-room?year=2025','https://www.youtube.com/watch?v=mz9X-0QLDJ8'),
    (17,'6000 Lies','Simon Rieth','https://aiff.runwayml.com/screening-room?year=2025','https://www.youtube.com/watch?v=m6I2tQ8eon8'),
    (18,'Editorial','Riccardo Fusetti','https://aiff.runwayml.com/screening-room?year=2025','https://www.youtube.com/watch?v=js9V_DXyay0'),
    (19,'Emergence','Maddie Hong','https://aiff.runwayml.com/screening-room?year=2025','https://www.youtube.com/watch?v=4lb-kywTuWg'),
    (23,'灰蚀危机','陶冶AI','https://www.bilibili.com/video/BV18GW76hEdg/','https://www.bilibili.com/video/BV18GW76hEdg/'),
    (24,'银河系挽救指南','开火吧少年','https://www.bilibili.com/video/BV1xv496AEBE/','https://www.bilibili.com/video/BV1xv496AEBE/'),
    (28,'大师兄','柯克明','https://www.bilibili.com/video/BV1pF4k6tEQb/','https://www.bilibili.com/video/BV1pF4k6tEQb/'),
    (30,'加加林','AIGC控制局','https://www.bilibili.com/video/BV1praT6gEWp/','https://www.bilibili.com/video/BV1praT6gEWp/'),
    (31,'欢迎来到数字“乌托邦”','OffHumanStudio','https://www.bilibili.com/video/BV1QG816dEwc/','https://www.bilibili.com/video/BV1QG816dEwc/'),
    (32,'野佛','foooga','https://www.bilibili.com/video/BV1TQtB6FErA/','https://www.bilibili.com/video/BV1TQtB6FErA/'),
    (34,'雨夜之下','方块超会剪','https://www.bilibili.com/video/BV1XYgw69Epc/','https://www.bilibili.com/video/BV1XYgw69Epc/'),
    (39,'魔法学院的东方交换生','芝士围巾','https://www.bilibili.com/video/BV1xhtA6oEvs/','https://www.bilibili.com/video/BV1xhtA6oEvs/'),
    (40,'焚令','铃雨云AIGC','https://www.bilibili.com/video/BV11cKz6qEPF/','https://www.bilibili.com/video/BV11cKz6qEPF/'),
    (45,'困兽之战','艺一111','https://www.bilibili.com/video/BV1yG8j6PERJ/','https://www.bilibili.com/video/BV1yG8j6PERJ/'),
    (46,'第三次死亡','橙树O','https://www.bilibili.com/video/BV1SBet6SEGf/','https://www.bilibili.com/video/BV1SBet6SEGf/'),
    (49,'千丈高校','方块超会剪','https://www.bilibili.com/video/BV1yFev6fEhb/','https://www.bilibili.com/video/BV1yFev6fEhb/'),
    (50,'Get Me Out / 囚われて','Daniel Antebi','https://aiff.runwayml.com/screening-room?year=2024','https://www.youtube.com/watch?v=2bLRFmZle64'),
    (51,'Pounamu','Samuel Schrag','https://aiff.runwayml.com/screening-room?year=2024','https://www.youtube.com/watch?v=PbZ8L5EDq9U'),
    (52,'e^(i*π) + 1 = 0','Junie Lau','https://aiff.runwayml.com/screening-room?year=2024','https://www.youtube.com/watch?v=yli8f4ddgRU'),
    (53,'Where Do Grandmas Go When They Get Lost?','Léo Cannone','https://aiff.runwayml.com/screening-room?year=2024','https://www.youtube.com/watch?v=iMgAMDp6mxc'),
    (54,'L''éveil à la création / The dawn of creation','Carlo De Togni & Elena Sparacino','https://aiff.runwayml.com/screening-room?year=2024','https://www.youtube.com/watch?v=CDwjTBr8_e4'),
    (55,'Animitas','Emeric Leprince','https://aiff.runwayml.com/screening-room?year=2024','https://www.youtube.com/watch?v=KhcFbazamTg'),
    (56,'A Tree Once Grew Here','John Semerad & Dara Semerad','https://aiff.runwayml.com/screening-room?year=2024','https://www.youtube.com/watch?v=lZW3CgMlHa0'),
    (57,'Dear Mom','Johans Saldana Guadalupe & Katie Luo','https://aiff.runwayml.com/screening-room?year=2024','https://www.youtube.com/watch?v=HuylFUCtyDw'),
    (58,'LAPSE','YZA Voku','https://aiff.runwayml.com/screening-room?year=2024','https://www.youtube.com/watch?v=XHmsvd1h_sA'),
    (59,'Separation','Rufus Dye-Montefiore, Luke Dye-Montefiore & Alice Boyd','https://aiff.runwayml.com/screening-room?year=2024','https://www.youtube.com/watch?v=2srTFBtjqM8'),
    (61,'她将继续流浪','Steve超人王','https://www.bilibili.com/video/BV13JPezGEDH/','https://www.bilibili.com/video/BV13JPezGEDH/'),
    (64,'归墟','陈墨墨__','https://www.bilibili.com/video/BV1f57C6YEas/','https://www.bilibili.com/video/BV1f57C6YEas/'),
    (65,'我的世界','林杉导演AIGC','https://www.bilibili.com/video/BV1G8Gv6XEwX/','https://www.bilibili.com/video/BV1G8Gv6XEwX/'),
    (67,'归墟','泫九AI','https://www.bilibili.com/video/BV1mf9EBPEe9/','https://www.bilibili.com/video/BV1mf9EBPEe9/'),
    (68,'坠月','阳宇YANG','https://www.bilibili.com/video/BV1pswizfEBT/','https://www.bilibili.com/video/BV1pswizfEBT/'),
    (71,'我是地狱','大坏蛋大好蛋','https://www.bilibili.com/video/BV1dELb62ELS/','https://www.bilibili.com/video/BV1dELb62ELS/'),
    (73,'Generation','Riccardo Fusetti','https://aif.runwayml.com/screening-room#aiff2023','https://www.youtube.com/watch?v=mL1rs3NRgIg'),
    (74,'Checkpoint','Áron Filkey and Joss Fong','https://aif.runwayml.com/screening-room#aiff2023','https://www.youtube.com/watch?v=tqRt-wFdlyc'),
    (75,'Given Again','Jake Oleson','https://aif.runwayml.com/screening-room#aiff2023',''),
    (76,'Original Voice','Jordan Rosenbloom','https://aif.runwayml.com/screening-room#aiff2023',''),
    (77,'PLSTC','Laen Sanches','https://aif.runwayml.com/screening-room#aiff2023',''),
    (78,'Landscape','Kyle Goodrich','https://aif.runwayml.com/screening-room#aiff2023','https://www.youtube.com/watch?v=FzWtve-Z4O8'),
    (79,'AI ARTIST','Jessey Nelson and Dani Barker','https://aif.runwayml.com/screening-room#aiff2023','https://www.youtube.com/watch?v=o3LV0229t6s'),
    (80,'Expanded Childhood','Sam Lawton','https://aif.runwayml.com/screening-room#aiff2023','https://www.youtube.com/watch?v=4Q5qstYoYu0'),
    (81,'入彀','休息的小狗崽','https://www.bilibili.com/video/BV1jCZVBCE5G/','https://www.bilibili.com/video/BV1jCZVBCE5G/'),
    (82,'画不出这人间荒唐','NiaoNiao的AI课堂','https://www.bilibili.com/video/BV1GjMi62Eft/','https://www.bilibili.com/video/BV1GjMi62Eft/')
   )
 )
 )
);
commit;
notify pgrst,'reload schema';
