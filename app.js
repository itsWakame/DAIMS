const $=s=>document.querySelector(s),main=$('main'),input=$('input'),pages={home:'发现',library:'作品库',rank:'榜单',people:'创作者',lists:'片单广场',board:'讨论区'},heroes=[12,65,7],order=[111,118,104,122,109,105,110,106,134,108,90,99,103,89,83,85,88,84,81,74,77,82,67,65,51,57,50,55,70,71,60,61,62,63,66,68,69,64,52,53,54,56,58,59,10,2,6,8,4,3,16,1,5,11,14,18,15,9,13,17,19,20,21,7,12,0]
for(const f of films)if(!order.includes(f.id))order.push(f.id)
let slide=0,filter={},q='',db={}
try{db=JSON.parse(localStorage.aims1||'{}')}catch{}
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const get=f=>({...db[f.id],status:me()?watch[f.id]:db[f.id]?.status,score:votes[f.id]}),find=id=>films.find(x=>x.id==id),meta=f=>[f.type,f.genre,f.type==='剧集'?countText(f):f.runtime].filter(Boolean).join('　·　')
function save(f,obj){db[f.id]={...db[f.id],...obj};try{localStorage.aims1=JSON.stringify(db)}catch{alert(tr('浏览器未允许存储，本次更改仅在当前页面有效。'))}}
function coverImage(f,kind){
 const widths=window.coverSizes?.[f.img]
 const large=kind==='hero'||kind==='detail'
 const sizes=large?'(max-width:780px) 94vw, 56vw':'(max-width:780px) 45vw, (max-width:1080px) 30vw, 23vw'
 const candidates=widths?.filter(w=>large||w<=(kind==='row'?160:480))
 const sources=candidates?.map(w=>f.img.replace('art/','art/fast/')+'-'+w+'.webp '+w+'w').join(', ')
 return '<img '+(large?'fetchpriority="high"':'loading="lazy" decoding="async"')+
  (sources?' sizes="'+sizes+'" srcset="'+sources+'"':'')+
  ' src="'+f.img+'" alt="'+(kind==='hero'?f.title:'')+'">'
}
function art(f,kind='row'){return f.img?coverImage(f,kind):'<div class="cover c'+f.id+'">'+f.title+'</div>'}
const mark=filled=>'<svg width="15" height="18" viewBox="0 0 18 22" fill="'+(filled?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.7"><path d="M2 2H16V20L9 15L2 20Z"/></svg>'
function card(f){
 const saved=!!get(f).status,score=stats[f.id]
 return `<article><a href="#film/${f.id}">${art(f,'card')}<div class="caption"><strong>${f.title}</strong>${score?'<b>'+icon('star')+' '+Number(score.average).toFixed(1)+'</b>':''}</div><small>${f.year} · ${f.type} · ${f.original==='归墟'?f.creator:f.genre}${countText(f)?' · '+countText(f):''}</small></a><button class="plus ${saved?'saved':''}" data-add="${f.id}" aria-pressed="${saved}" aria-label="切换观影状态">${mark(saved)}</button></article>`
}
const grid=a=>a.length?'<div class="grid">'+a.map(card).join('')+'</div>':'<p class="empty">这里暂时没有作品。　<a href="#library" onclick="resetFilters()">' +icon('open')+' 浏览全部作品'+ '</a></p>'
function hero(f){
 const arrow='<svg width="22" height="18" viewBox="0 0 22 18" stroke="currentColor" stroke-width="1.5" fill="none"><path d="M1 9h19m-7-7 7 7-7 7"/></svg>'
 return `<div class="hero h${f.id}"><a class="still" href="#film/${f.id}">${coverImage(f,'hero')}</a><div class="copy"><div class="kicker">本期选片</div><h1>${f.title}</h1><div class="meta">${[f.year,f.type,f.genre,f.type==='剧集'?countText(f):f.runtime,f.creator].filter(Boolean).join('  ·  ')}</div><p>${f.description}</p><div class="actions"><a class="primary" href="#film/${f.id}">${icon('next')} 查看详情</a><button data-add="${f.id}">${mark(!!get(f).status)}${get(f).status?get(f).status:'标记想看'}</button></div><aside><button data-step="-1" aria-label="上一部" style="transform:rotate(180deg)">${arrow}</button>0${slide+1}<i style="--offset:${slide*33.333}%"></i>0${heroes.length}<button data-step="1" aria-label="下一部">${arrow}</button></aside></div></div>`
}
function section(name,href,content){return '<section><h2>'+name+'<a href="#'+href+'">' +icon('open')+' 查看全部'+ '</a></h2>'+content+'</section>'}
function rows(a,personal=false){return a.map((f,i)=>`<a class="row" href="#film/${f.id}"><b>${String(i+1).padStart(2,'0')}</b>${art(f)}<div>${f.title}<small>${f.creator}</small></div><span>${personal?icon('star')+' '+get(f).score:f.year+' · '+awardLabel(f)}</span></a>`).join('')||'<p>给作品打分后，这里会生成你的个人榜单。</p>'}
function tabs(key,arr){return '<div class="tabs">'+arr.map((v,i)=>'<button data-key="'+key+'" class="'+((filter[key]||arr[0])===v?'active':'')+'">'+v+'</button>').join('')+'</div>'}
function detail(f){let d=get(f);return `<section><a href="#library">${icon('back')} 作品库</a><div class="detail"><div>${art(f,'detail')}<p>${f.collection==='央视频'||f.collection==='CCTV-1'?(f.collection==='央视频'?tx('央视频','Yangshipin'):'CCTV-1')+' · '+f.year:f.collection==='BIFAN'?tx('富川国际奇幻电影节 · AI 竞赛','BIFAN · AI Competition')+' · '+(f.source.match(/sc_year=(\d{4})/)?.[1]||f.year)+(f.id===99?tx(' · WAIFF 最佳 AI 动作片',' · WAIFF Best AI Action Film'):''):f.collection==='Venice Critics’ Week'?tx('威尼斯国际影评人周 · 开幕短片','Venice Critics’ Week · Opening short')+' · '+f.year:f.collection==='Runway AI Film Festival'?tx('Runway AI 电影节 · ','Runway AI Film Festival · ')+f.year:f.award?f.collection+' · '+f.year+' · '+awardLabel(f):'发行年份 · '+f.year}</p>${f.watchUrl?'<a class="primary" target="_blank" rel="noopener" href="'+f.watchUrl+'">'+icon('play')+' '+(f.type==='剧集'?'从第一集看':'观看作品')+'</a>':''}</div><div><b>${meta(f)}</b><h1>${f.title}</h1><div class="credits">${f.authors.map(x=>'<a href="#creator/'+x.id+'">'+icon('open')+' '+x.name+'</a>').join('')||f.creator}</div>${f.units.length?'<small class="creditUnit">'+tx('原署名','As credited')+' · '+f.units.join('、')+'</small>':''}<small>${tx('语言','Language')} · ${f.language||tx('待核实','Unverified')}${f.languageSource?' <a target="_blank" rel="noopener" href="'+esc(f.languageSource)+'">'+tx('来源','Source')+'</a>':''}</small><p>${f.description}</p><div class="tabs">${['想看','在看','看过'].map(x=>'<button data-status class="'+(d.status==x?'active':'')+'">'+x+'</button>').join('')}</div><button data-act="listAdd" data-ref="${f.id}">${icon('shelf')} ${tx('加入片单','Add to list')}</button><h3>DAIMS　${summary(f)}</h3><h3>我的评分　<span>${d.score?d.score+' / 10':'未评分'}</span></h3><div class="scores">${Array.from({length:10},(_,i)=>'<button '+(!eligible(f)&&d.score!==i+1?'disabled ':'')+'data-score="'+(i+1)+'" class="'+(i<d.score?'lit':'')+'">'+(i+1)+'</button>').join('')}</div><small>${eligible(f)?'再次点击当前分数可取消评分':tx('先选「在看」或「看过」再评分','Choose Watching or Watched to rate')}</small></div></div></section>${episodeGuide(f)}<section id="social"></section>`}
function resetFilters(){filter={};q=input.value='';render()}
function routeHash(){
 return location.hash||(window.publicPaths?'#'+location.pathname.slice(1).replace(/\/$/,''):'#home')
}
function publicLinks(){
 if(!window.publicPaths)return
 for(const a of document.querySelectorAll('a[href^="#"]'))a.href='/'+a.getAttribute('href')
}
function libraryFilters(items){
 const row=(key,label,options)=>{
  const selected=filter[key]||''
  return '<div class="filterRow"><strong>'+label+'</strong><div class="tabs">'+['',...options].map(value=>{
   const active=value===selected
   return '<button type="button" data-choice="'+key+'" data-option="'+esc(value)+'" aria-pressed="'+active+'" class="'+(active?'active':'')+'">'+(value?esc(value):tx('全部','All'))+'</button>'
  }).join('')+'</div></div>'
 }
 const used=new Set(items.flatMap(x=>splitTags(x.genre)))
 return '<div class="libraryFilters">'+row('type',tx('形式','Format'),['短片','电影','剧集'])+
 row('genre',tx('类型','Genre'),[...genres,'其他'].filter(g=>used.has(g)))+
 row('language',tx('语言','Language'),[...new Set(items.flatMap(x=>splitTags(x.language||'待核实')))])+
 row('year',tx('年份','Year'),[...new Set(items.map(x=>String(x.year)))].sort().reverse())+'</div>'
}
function matchesLibrary(f){
 return (!filter.type||filter.type===f.type)&&(!filter.genre||splitTags(f.genre).includes(filter.genre))&&
 (!filter.language||splitTags(f.language||'待核实').includes(filter.language))&&(!filter.year||String(f.year)===filter.year)
}
function render(){
 if(window.publicPaths&&!location.hash&&catalogState!=='ready')return
films.forEach(present)
let [p,id]=routeHash().slice(1).split('/');p=p||'home'
if(p==='board'&&id){p='film';history.replaceState(null,'','#film/'+encodeURIComponent(id))}
$('nav').innerHTML=Object.entries(pages).map(([k,v])=>'<a href="#'+k+'" class="'+(p==k||p==='event'&&k==='board'?'on':'')+'">'+(en?({home:'Home',library:'Library',rank:'Charts',people:'Creators',lists:'Lists',board:'Forum'}[k]||v):({lists:'片单',board:'讨论',library:'片库'}[k]||v))+'</a>').join('')
let a=order.map(find).filter(Boolean),f=find(id),html=''
const directory=creatorIndex(films),profile=directory.byId.get(id)
if(p==='creator')f=profile?.works[0]
if(['lists','messages','chat','board','event','thread','profile','members','admin','moderate','submissions'].includes(p))html='<section id="social"></section>'
else if(catalogState!=='ready'&&p!=='about')html='<section>'+(catalogState==='loading'?tx('正在加载片库','Loading catalog'):tx('片库暂时无法加载','Catalog unavailable')+' <button data-retry="1">'+tx('重试','Retry')+'</button>')+'</section>'
else if(['film','creator'].includes(p)&&!f)html='<section>404</section>'
else if(p=='home')html=(heroes.length?hero(find(heroes[slide])):'')+section('精选作品','library',grid(a.slice(0,4)))+(a.some(x=>x.id===104)?section(tx('平台剧集','Streaming series'),'library/series',grid(a.filter(x=>x.type==='剧集'&&!a.slice(0,4).includes(x)).slice(0,4))):'')+section('AI 全民制作人','library/bili',grid(films.filter(x=>x.collection==='AI全民制作人').slice(0,4)))+section('电影节获奖作品','rank',rows(films.filter(x=>x.award).slice(0,3)))+section(tx('富川电影节选片','From BIFAN'),'library/bifan',grid(a.filter(x=>x.collection==='BIFAN'&&!a.slice(0,4).includes(x)).slice(0,4)))+section('长片与剧集','library/long',grid(films.filter(x=>x.type!=='短片'&&!a.slice(0,4).includes(x)).slice(0,8)))
else if(p=='film'&&f)html=detail(f)
else{
let title=pages[p]||({mine:'观影记录',about:'关于 DAIMS',creator:profile?.name})[p]||'DAIMS',body=''
if(p=='library'){
const category={short:[tx('短片','Shorts'),x=>x.type==='短片'],movies:[tx('电影','Movies'),x=>x.type==='电影'],series:[tx('平台剧集','Streaming series'),x=>x.type==='剧集'],bifan:[tx('富川电影节选片','From BIFAN'),x=>x.collection==='BIFAN'],bili:['AI 全民制作人',x=>x.collection==='AI全民制作人'],long:[tx('长片与剧集','Movies and series'),x=>x.type!=='短片']}[id]
if(['short','movies','series'].includes(id)){
 if(filter.type===undefined)filter.type={short:'短片',movies:'电影',series:'剧集'}[id]
}else if(Array.isArray(category)){title=category[0];a=a.filter(category[1])}
body=libraryFilters(a)
a=a.filter(x=>[...labels(x),x.original,x.creator,x.language,x.genre,x.collection,x.aliases,JSON.stringify(parts(x)),x.description,english([x.title,x.genre,x.creator,x.description].join(" "))].join(' ').toLowerCase().includes(q.toLowerCase())&&matchesLibrary(x))
body+='<p>'+a.length+tx(' 部作品',' titles')+'</p>'+grid(a)
}else if(p=='mine'){let k=filter.mine;body=tabs('mine',['全部记录','想看','在看','看过','已评分'])+grid(a.filter(x=>{let d=get(x);return k=='已评分'?d.score:!k||k=='全部记录'?d.score||d.status:d.status==k}))}
else if(p=='rank'){body=festivalChart(a)}
else if(p=='people')body='<div class="people">'+[...directory.byName.values()].map(x=>'<a href="#creator/'+x.id+'">'+icon('open')+' '+x.name+ '<small>'+x.works.length+tx(' 部作品',' titles')+'</small></a>').join('')+'</div>'
else if(p=='creator'&&f)body=grid(a.filter(x=>profile.works.includes(x)))+(profile.published?.length?'<h3>'+tx('央视网发布（未计入创作）','Published by CCTV.com · separate from production credits')+'</h3>'+grid(profile.published):'')
else body='<p>DAIMS 是一个全球 AI 影像文化社区。发现世界各地的 AI 电影、短片和剧集，记录观影、评分和评论，参与讨论，与创作者及影像爱好者交流。</p>'
html='<section><h2>'+title+'</h2>'+body+'</section>'
}
main.innerHTML=html
if(p==='home')document.title='DAIMS · '+tx('全球 AI 影像文化社区','A Global Community for AI Screen Culture')
else if(!window.publicPaths||location.hash)document.title=(p=='film'&&f?f.title:pages[p]||(p==='mine'?'观影记录':'全球 AI 影像文化社区'))+' · DAIMS'
localize();publicLinks();controls();mountSocial();loadEpisodes(f)
}
main.onclick=e=>{
let b=e.target.closest('button');if(!b||b.closest('#social')||b.dataset.act)return
let t=b.dataset,f=find(routeHash().split('/')[1]),draft=$('main textarea')?.value
if(t.choice){
 filter[t.choice]=filter[t.choice]===t.option?'':t.option
 if(t.choice==='type'&&/^#library\/(short|movies|series)$/.test(routeHash()))history.replaceState(null,'',location.protocol==='file:'?'#library':'/#library')
 render();return
}
if(t.retry){loadCatalog();return}
if(t.ep)return rateEpisode(f,t.ep)
if(t.group!==undefined){filter.group=Number(t.group);if($('#epBody'))$('#epBody').innerHTML=epContent(f);else $('.guide').outerHTML=episodeGuide(f);return}
if(t.festival){filter.rank='festivals';filter.festival=t.festival;delete filter.festivalYear}
else if(t.festivalYear)filter.festivalYear=t.festivalYear
else if(t.step)slide=(slide+Number(t.step)+heroes.length)%heroes.length
else if(t.add){let x=find(t.add);if(get(x).status&&!confirm(tr('清除观影状态？评分和短评会保留。')))return;return setStatus(x,get(x).status?'':'想看')}
else if(t.key)filter[t.key]=b.dataset.value
else if(t.score)return rate(f,+t.score)
else if('status'in t)return setStatus(f,get(f).status==b.dataset.value?'':b.dataset.value)
render();if(draft!=null&&$('main textarea'))$('main textarea').value=draft
}
input.oninput=()=>{q=input.value.trim();filter={};if(location.hash!='#library')location.hash='library';else render()}
window.onhashchange=()=>{hot=true;if(location.hash!='#library')q=input.value='';filter={};render();scrollTo(0,0)}
