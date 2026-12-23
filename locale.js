const dictionary={
发现:'Discover',作品库:'Library',榜单:'Charts',创作者:'Creators',观影记录:'Viewing history',搜索作品:'Search titles','全球 AI 影像文化社区':'A Global Community for AI Screen Culture',精选作品:'Featured titles',精选:"Spotlight",电影节获奖作品:'Festival winners',长片与剧集:'Features & series',查看全部:'View all',查看详情:'View details',标记想看:'Want to watch',加入片单:'Add to list',上一部:'Previous',下一部:'Next',切换观影状态:'Toggle viewing status',
全部题材:'All genres',全部年份:'All years',全部记录:'All activity',全部:'All',短片:'Short',电影:'Feature',剧集:'Series',动画:'Animation',剧情:'Drama',科幻:'Sci-fi',奇幻:'Fantasy',成长:'Coming of age',悬疑:'Mystery',爱情:'Romance',惊悚:'Thriller',实验:'Experimental',电影节:'Festival',想看:'Watchlist',在看:'Watching',看过:'Watched',已评分:'Rated',有短评:'Reviewed',我的评分:'My rating',未评分:'Not rated',我的短评:'My review',保存短评:'Save review',删除:'Delete',已保存:'Saved',已清空:'Cleared',资料来源:'Source',观看作品:'Watch',发行年份:'Released',中国神话:'Chinese Mythology',中央广播电视总台:'China Media Group','6 集':'6 episodes',补天:'Mending the Sky',逐日:'Chasing the Sun',奔月:'Flying to the Moon',填海:'Filling the Sea',治水:'Taming the Flood',尝百草:'Tasting the Herbs',
'关于 DAIMS':'About DAIMS','搜索作品、创作者':'Search titles or creators','部作品　·　电影节短片按入选年份标记':'titles · Festival shorts use selection year','按官方放映室顺序，同奖项不分先后':'Festival program order. Titles sharing an award are unranked.','再次点击当前分数可取消评分':'Tap the same score again to remove it.','记录一下你的观影感受…':'What did you think?','给作品打分后，这里会生成你的个人榜单。':'Rate a title to start your personal chart.','这里暂时没有作品。':'No titles here yet.','浏览全部作品':'Browse the library','清除观影状态？评分和短评会保留。':'Clear viewing status? Your rating and review will stay.','删除这条短评？':'Delete this review?','浏览器未允许存储，本次更改仅在当前页面有效。':'Storage unavailable. Changes will last only until reload.',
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
Object.assign(dictionary,{'武侠':'Martial arts','AI 全民制作人':'Bilibili AI Creators'});for(const f of films)if(f.en)dictionary[f.description]=f.en
dictionary['从第一集看']='Start at episode 1';dictionary['番外']='Special';dictionary['本期选片']='In focus';dictionary['动作']='Action';Object.assign(dictionary,{'一等奖':'First Prize','Grand Prix':'Grand Prix','评论':'Reviews','评分':'Rating'});dictionary['讨论区']='Discuss';dictionary['DAIMS 是一个全球 AI 影像文化社区。发现世界各地的 AI 电影、短片和剧集，记录观影、评分和评论，参与讨论，与创作者及影像爱好者交流。']='DAIMS is a global community for AI screen culture. Discover AI films, shorts and series from around the world, log your viewing, rate and review titles, join discussions, and connect with creators and fellow film enthusiasts.'
Object.assign(dictionary,{'历史':'History','央视网（发布）':'CCTV.com (publisher)','苔米、乌米、糯米、丽米':'Taimi, Wumi, Nuomi & Limi','片单广场':'Discover lists','电影节':'Festivals'})
Object.assign(dictionary,{音乐:'Music',童话:'Fairy tale',人文:'Culture',时尚:'Fashion',末日:'Apocalyptic',机器人:'Robots',未来:'Future',生死:'Mortality',儿童:'Children',校园:'School',心理:'Psychological',记忆:'Memory',犯罪:'Crime',人工智能:'Artificial intelligence',时间循环:'Time loop',太空:'Space',寓言:'Fable',情感:'Emotional',工艺:'Craft',城市:'City',都市:'Urban',权谋:'Political intrigue',穿越:'Time travel',真人:'Live action',喜剧:'Comedy',动作:'Action',冒险:'Adventure'})
Object.assign(dictionary,{全部语言:'All languages',中文:'Chinese',英语:'English',葡萄牙语:'Portuguese',家庭:'Family',纪录片:'Documentary',恐怖:'Horror',战争:'War',其他:'Other'})
Object.assign(dictionary,{待核实:'Unverified',艺术:'Art',汉语普通话:'Mandarin',日语:'Japanese',韩语:'Korean',法语:'French',西班牙语:'Spanish',德语:'German',粤语:'Cantonese',无对白:'No dialogue'})
Object.assign(dictionary,{无对白:'No dialogue',原署名:'As credited',中央广播电视总台江苏总站:'CMG Jiangsu Bureau',中央广播电视总台视听新媒体中心:'CMG Audiovisual New Media Center',CGTN新媒体部:'CGTN New Media'})
Object.assign(dictionary,{四川话:'Sichuanese',来源:'Source'})
const keys=Object.keys(dictionary).sort((a,b)=>b.length-a.length)
Object.assign(dictionary,{非遗:'Heritage',民俗:'Folklore',戏曲:'Opera',古装:'Period',建筑:'Architecture',亲情:'Family',自然:'Nature',人文:'Culture',历史:'History'})
const pattern=new RegExp(keys.map(k=>k.replaceAll('.','\\.')).join('|'),'g')
const english=s=>s.replace(pattern,k=>dictionary[k]).replace('1 titles ·','1 title ·')
let en=false,light=true
try{en=localStorage.aimsLang==='en';light=localStorage.aimsTheme!=='dark'}catch{}
const tr=s=>en?english(s):s
const header=document.querySelector('header'),footer=document.querySelector('footer')
const footerCN=footer.innerHTML
function localize(){
 document.documentElement.lang=en?'en':'zh-CN'
 document.documentElement.classList.toggle('light',light)
 const historyLink=document.querySelector('.mine')
 historyLink.lastChild.nodeValue=historyLink.title=tr('观影记录')
 historyLink.setAttribute('aria-label',historyLink.title)
 footer.innerHTML=tr(footerCN);footer.querySelector('a').insertAdjacentHTML('afterbegin',icon('open')+' ')
 input.title=tr('搜索作品、创作者')
 input.placeholder=en?'Search':'搜索'
 input.setAttribute('aria-label',en?'Search':'搜索')
 const lang=document.querySelector('#lang'),theme=document.querySelector('#theme')
 lang.textContent=en?'中文':'EN'
 lang.title=en?'切换至中文':'Switch to English'
 theme.innerHTML=icon(light?'moon':'sun')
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
 const id=e.target.closest('button')?.id
 if(!['lang','theme'].includes(id))return
 const draft=document.querySelector('main textarea')?.value
 if(id==='lang')en=!en;else light=!light
 try{localStorage.aimsLang=en?'en':'zh';localStorage.aimsTheme=light?'light':'dark'}catch{}
 render()
 if(draft!=null)document.querySelector('main textarea').value=draft
})
