const dictionary={
发现:'Discover',作品库:'Library',榜单:'Charts',创作者:'Creators',我的片单:'My list',搜索作品:'Search titles',全球AI影像志:'Global AI Cinema','全球 AI 影像志':'Global AI Cinema','评分与短评仅保存在当前浏览器':'Ratings and reviews stay in this browser',关于与来源:'About & sources',精选作品:'Featured titles',精选:"Spotlight",电影节获奖作品:'Festival winners',长片与剧集:'Features & series',查看全部:'View all',查看详情:'View details',加入片单:'My list',已加入:'In my list',上一部:'Previous',下一部:'Next',切换片单:'Toggle watchlist',
全部题材:'All genres',全部年份:'All years',全部记录:'All activity',全部:'All',短片:'Short',电影:'Feature',剧集:'Series',动画:'Animation',剧情:'Drama',科幻:'Sci-fi',奇幻:'Fantasy',成长:'Coming of age',悬疑:'Mystery',爱情:'Romance',惊悚:'Thriller',实验:'Experimental',电影节:'Festival',想看:'Watchlist',在看:'Watching',看过:'Watched',已评分:'Rated',有短评:'Reviewed',我的评分:'My rating',未评分:'Not rated',我的短评:'My review',保存短评:'Save review',删除:'Delete',已保存:'Saved',已清空:'Cleared',资料来源:'Source',观看作品:'Watch',发行年份:'Released',中国神话:'Chinese Mythology',中央广播电视总台:'China Media Group','6 集':'6 episodes',补天:'Mending the Sky',逐日:'Chasing the Sun',奔月:'Flying to the Moon',填海:'Filling the Sea',治水:'Taming the Flood',尝百草:'Tasting the Herbs',
'关于 DAIMS':'About DAIMS','搜索作品、创作者':'Search titles or creators','部作品　·　电影节短片按入选年份标记':'titles · Festival shorts use selection year','按官方放映室顺序，同奖项不分先后':'Festival program order. Titles sharing an award are unranked.','再次点击当前分数可取消评分':'Tap the same score again to remove it.','记录一下你的观影感受…':'What did you think?','给作品打分后，这里会生成你的个人榜单。':'Rate a title to start your personal chart.','这里暂时没有作品。':'No titles here yet.','浏览全部作品':'Browse the library','从片单移除？评分和短评会保留。':'Remove from your list? Your rating and review will stay.','删除这条短评？':'Delete this review?','浏览器未允许存储，本次更改仅在当前页面有效。':'Storage unavailable. Changes will last only until reload.',
'DAIMS 收录全球使用生成式 AI 创作的电影、短片和剧集。首批资料以 Runway AI Festival 放映室为主，入选年份不一定是首映年份。题材和中文简介由本站整理，未确认的制作模型及地区暂不标注。':'DAIMS catalogs films, shorts and series made with generative AI worldwide. Our first collection draws mainly on the Runway AI Festival screening room. Selection years may differ from premiere dates. Genres and synopses are editorial. Unverified tools and regions are omitted.',
'短片配图来自':'Short film artwork courtesy of','，版权归原权利人所有。其他作品使用文字封面。各作品详情可查资料来源。':'. Rights belong to their respective owners. Other titles use typographic covers. See each title for sources.',
'个人片单、评分和短评仅保存在此浏览器，清除站点数据也会清除这些记录。':'Lists, ratings and reviews are stored in this browser only. Clearing site data removes these records.'
}
const summaries=`Parisians step aside as Marcel strides confidently through the city. An accordion melody brings two lonely hearts together.
A wolf leaves traces in a snowbound trailer park. A familiar fairy tale takes an unfamiliar turn.
In a tower at the edge of the kingdom, Rapunzel waits day after day for a knight.
In 1990s Corsica, a boy unwraps his very first camera.
An influencer’s carefully curated life unravels as viewers question whether he is real.
Who might you be today if you had taken a different path?
After spotting her former lover on a billboard, Kyoko meets Nagao again.
In a future where nobody writes letters, a little postman finds an old envelope. Delivering it becomes a journey to rediscover forgotten feelings.
The birth of a strange creature sets a chilling story in motion in a Joseon village.
Quiet glimpses of everyday life reveal thoughts that are hard to put into words.
Could every photograph of the past and future be hidden among all possible arrangements of pixels?
A change of perspective invites us to reconsider freedom and captivity.
After civilization on Earth collapses, a group of transhumans sets out to find a new home.
What does losing home mean? Ukrainian experiences of displacement trace the distance between self and homeland.
Childhood memories of Madagascar mingle with the present in a personal portrait of sound and color.
Familiar spaces turn strange in the gap between reality and perception.
A shattered swordsman, a grieving immortal and a cosmic being find their fates entwined.
A detail has vanished. Perhaps it only ever existed in memory.
Contrasting fashion imagery explores femininity from different angles.
After seventeen years underground, people return to the surface. What awaits them?
Six AI shorts revisit ancient Chinese myths, from Nüwa repairing the sky to Kuafu chasing the sun, through the lens of modern life.
On a distant planet, farming robots carry humanity’s hopes for survival. Tom Paton explores generative AI in feature animation.`.split('\n')
films.forEach(f=>{if(summaries[f.id])dictionary[f.description]=summaries[f.id]})
Object.assign(dictionary,{'武侠':'Martial arts','AI 全民制作人':'Bilibili AI Creators','电影节配图来自':'Festival artwork from','评分同步至云端，短评保存在本机':'Ratings sync online. Reviews stay on this device.','个人片单和短评保存在此浏览器，账号评分同步至云端。':'Lists and reviews stay in this browser. Account ratings sync online.'});for(const f of films)if(f.en)dictionary[f.description]=f.en
dictionary['B 站条目使用原视频封面。《中国神话》使用公开预告图，Where the Robots Grow 配图来自']='Bilibili artwork comes from the original videos. Chinese Mythology uses a preview still. Where the Robots Grow artwork via ';
dictionary['讨论区']='Discuss';dictionary['DAIMS 收录全球使用生成式 AI 创作的电影、短片和剧集。']='DAIMS catalogs AI films, shorts and series from around the world.';
const keys=Object.keys(dictionary).sort((a,b)=>b.length-a.length)
const pattern=new RegExp(keys.map(k=>k.replaceAll('.','\\.')).join('|'),'g')
const english=s=>s.replace(pattern,k=>dictionary[k]).replace('1 titles ·','1 title ·')
let en=false,light=false
try{en=localStorage.aimsLang==='en';light=localStorage.aimsTheme==='light'}catch{}
const tr=s=>en?english(s):s
const header=document.querySelector('header'),footer=document.querySelector('footer')
const footerCN=footer.innerHTML
function localize(){
 document.documentElement.lang=en?'en':'zh-CN'
 document.documentElement.classList.toggle('light',light)
 document.querySelector('.mine').lastChild.nodeValue=tr('我的片单')
 footer.innerHTML=tr(footerCN)
 input.placeholder=tr('搜索作品、创作者')
 input.setAttribute('aria-label',en?'Search':'搜索')
 const lang=document.querySelector('#lang'),theme=document.querySelector('#theme')
 lang.textContent=en?'中文':'EN'
 lang.title=en?'切换至中文':'Switch to English'
 theme.textContent=light?'☾':'☀'
 theme.title=en?(light?'Dark mode':'Light mode'):(light?'深色模式':'浅色模式')
 theme.setAttribute('aria-label',theme.title)
 document.querySelectorAll('[data-key],[data-status]').forEach(b=>b.dataset.value=b.textContent)
 if(!en)return
 document.title=english(document.title)
 for(const root of [main,document.querySelector('nav')]){
 const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
 while(walk.nextNode())if(walk.currentNode.parentNode.tagName!=='TEXTAREA')walk.currentNode.nodeValue=english(walk.currentNode.nodeValue)
 root.querySelectorAll('[aria-label]').forEach(x=>x.setAttribute('aria-label',english(x.getAttribute('aria-label'))))
 }
 if(document.querySelector('main textarea'))document.querySelector('main textarea').placeholder=english(document.querySelector('main textarea').placeholder)
}
header.addEventListener('click',e=>{
 const id=e.target.id
 if(!['lang','theme'].includes(id))return
 const draft=document.querySelector('main textarea')?.value
 if(id==='lang')en=!en;else light=!light
 try{localStorage.aimsLang=en?'en':'zh';localStorage.aimsTheme=light?'light':'dark'}catch{}
 render()
 if(draft!=null)document.querySelector('main textarea').value=draft
})
