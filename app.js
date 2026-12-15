const $=s=>document.querySelector(s),main=$('main'),input=$('input'),pages={home:'发现',library:'作品库',rank:'榜单',people:'创作者'},heroes=[7,12,0],order=[10,2,6,8,4,3,16,1,5,11,14,18,15,9,13,17,19,20,21,7,12,0]
for(const f of films)if(!order.includes(f.id))order.push(f.id)
let slide=0,filter={},q='',db={}
try{db=JSON.parse(localStorage.aims1||'{}')}catch{}
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const get=f=>({...db[f.id],score:votes[f.id]}),find=id=>films.find(x=>x.id==id),meta=f=>[f.type,f.genre,f.runtime].filter(Boolean).join('　·　')
function save(f,obj){db[f.id]={...db[f.id],...obj};try{localStorage.aims1=JSON.stringify(db)}catch{alert(tr('浏览器未允许存储，本次更改仅在当前页面有效。'))}}
function art(f){return f.img?'<img loading="lazy" src="'+f.img+'" alt="">':'<div class="cover c'+f.id+'">'+f.title+'</div>'}
function card(f){return `<article><a href="#film/${f.id}">${art(f)}<strong>${f.title}</strong><small>${f.year} · ${f.type} · ${f.genre} 　${summary(f)}</small></a><button class="plus" data-add="${f.id}" aria-label="切换片单">${get(f).status?'✓':'＋'}</button></article>`}
const grid=a=>a.length?'<div class="grid">'+a.map(card).join('')+'</div>':'<p class="empty">这里暂时没有作品。　<a href="#library" onclick="resetFilters()">浏览全部作品 ↗</a></p>'
function hero(f){return `<div class="hero h${f.id}" style="--pic:url('${f.img}')"><div class="copy"><b>✦　DAIMS 精选</b><h1>${f.title}</h1><div class="meta">${f.year}　 /　 ${meta(f)}　 /　 ${f.creator}</div><p>${f.description}</p><div class="actions"><a class="primary" href="#film/${f.id}">查看详情　↗</a><button data-add="${f.id}">${get(f).status?'✓ 已加入':'＋ 加入片单'}</button></div></div><aside><em>0${slide+1}</em> / 03　<button data-step="-1" aria-label="上一部">←</button><button data-step="1" aria-label="下一部">→</button></aside></div>`}
function section(name,href,content){return '<section><h2>'+name+'<a href="#'+href+'">查看全部　↗</a></h2>'+content+'</section>'}
function rows(a,personal=false){return a.map((f,i)=>`<a class="row" href="#film/${f.id}"><b>${String(i+1).padStart(2,'0')}</b>${art(f)}<div>${f.title}<small>${f.creator}</small></div><span>${personal?'★ '+get(f).score:f.year+' · '+f.award}</span></a>`).join('')||'<p>给作品打分后，这里会生成你的个人榜单。</p>'}
function tabs(key,arr){return '<div class="tabs">'+arr.map((v,i)=>'<button data-key="'+key+'" class="'+((filter[key]||arr[0])===v?'active':'')+'">'+v+'</button>').join('')+'</div>'}
function detail(f){let d=get(f);return `<section><a href="#library">← 作品库</a><div class="detail"><div>${art(f)}<p>${f.award?'Runway AI Festival · '+f.year+' · '+f.award:'发行年份 · '+f.year}</p><a href="${f.source}" target="_blank" rel="noopener">资料来源 ↗</a>　${f.watchUrl?'<a class="primary" target="_blank" rel="noopener" href="'+f.watchUrl+'">▶　观看作品 ↗</a>':''}</div><div><b>${meta(f)}</b><h1>${f.title}</h1><a href="#creator/${f.id}">${f.creator} ↗</a><p>${f.description}</p>${f.episodes?.map((x,i)=>'<small>0'+(i+1)+'　'+x+'</small>').join('')||''}<div class="tabs">${['想看','在看','看过'].map(x=>'<button data-status class="'+(d.status==x?'active':'')+'">'+x+'</button>').join('')}</div><h3>DAIMS　${summary(f)}</h3><h3>我的评分　<span>${d.score?d.score+' / 10':'未评分'}</span></h3><div class="scores">${Array.from({length:10},(_,i)=>'<button data-score="'+(i+1)+'" class="'+(i<d.score?'lit':'')+'">'+(i+1)+'</button>').join('')}</div><small>再次点击当前分数可取消评分</small><h3>我的短评</h3><textarea maxlength="500" placeholder="记录一下你的观影感受…">${esc(d.review)}</textarea><button class="primary" id="save">保存短评</button> <button id="clear">删除</button> <small id="msg" role="status"></small></div></div></section>`}
function resetFilters(){filter={};q=input.value='';render()}
function render(){
let [p,id]=location.hash.slice(1).split('/');p=p||'home'
$('nav').innerHTML=Object.entries(pages).map(([k,v])=>'<a href="#'+k+'" class="'+(p==k?'on':'')+'">'+v+'</a>').join('')
let a=order.map(find),f=find(id),html=''
if(p=='home')html=hero(find(heroes[slide]))+section('精选作品','library',grid(a.slice(0,8)))+section('AI 全民制作人','library',grid(films.filter(x=>x.collection).slice(0,4)))+section('电影节获奖作品','rank',rows(films.slice(0,3)))+section('长片与剧集','library',grid(films.filter(x=>!x.award)))
else if(p=='film'&&f)html=detail(f)
else{
let title=pages[p]||({mine:'我的片单',about:'关于 DAIMS',creator:f?.creator})[p]||'DAIMS',body=''
if(p=='library'){
body=tabs('type',['全部','短片','电影','剧集'])+tabs('genre',['全部题材',...new Set(films.map(x=>x.genre))])+tabs('year',['全部年份','2026','2025','2024'])
a=a.filter(x=>[x.title,x.creator,x.genre,x.collection,x.description,english([x.title,x.genre,x.creator,x.description].join(" "))].join(' ').toLowerCase().includes(q.toLowerCase())&&['type','genre','year'].every(k=>!filter[k]||filter[k].startsWith('全部')||filter[k]==x[k]))
body+='<p>'+a.length+' 部作品　·　电影节短片按入选年份标记</p>'+grid(a)
}else if(p=='mine'){let k=filter.mine;body=tabs('mine',['全部记录','想看','在看','看过','已评分','有短评'])+grid(a.filter(x=>{let d=get(x);return k=='已评分'?d.score:k=='有短评'?d.review:!k||k=='全部记录'?d.score||d.review||d.status:d.status==k}))}
else if(p=='rank'){let r=filter.rank;body=tabs('rank',['TOP 50','2026 电影节','2025 电影节','我的评分'])+(!r||r==='TOP 50'?topChart(a):r=='我的评分'?rows(a.filter(x=>get(x).score).sort((x,y)=>get(y).score-get(x).score),true):'<p>Runway AI Festival · 按官方放映室顺序，同奖项不分先后</p>'+rows(films.filter(x=>x.award&&x.year==(r||'2026').slice(0,4))))}
else if(p=='people')body='<div class="people">'+films.map(x=>'<a href="#creator/'+x.id+'">'+x.creator+' ↗<small>'+x.title+'</small></a>').join('')+'</div>'
else if(p=='creator'&&f)body=grid(a.filter(x=>x.creator==f.creator))
else body='<p>DAIMS 收录全球使用生成式 AI 创作的电影、短片和剧集。首批资料以 Runway AI Festival 放映室为主，入选年份不一定是首映年份。题材和中文简介由本站整理，未确认的制作模型及地区暂不标注。</p><p>B 站条目使用原视频封面。《中国神话》使用公开预告图，Where the Robots Grow 配图来自 <a href="https://scifi.radio/2024/10/22/where-the-robots-grow/">SCIFI.radio ↗</a>。电影节配图来自 <a href="https://aiff.runwayml.com/screening-room">Runway AI Festival ↗</a>，版权归原权利人所有。其他作品使用文字封面。各作品详情可查资料来源。</p><p>个人片单和短评保存在此浏览器，账号评分同步至云端。</p>'
html='<section><h2>'+title+'</h2>'+body+'</section>'
}
main.innerHTML=html
document.title=(p=='film'&&f?f.title:pages[p]||'全球 AI 影像志')+' · DAIMS'
localize();controls()
}
main.onclick=e=>{
let b=e.target.closest('button');if(!b)return
let t=b.dataset,f=find(location.hash.split('/')[1]),draft=$('main textarea')?.value
if(t.step)slide=(slide+Number(t.step)+heroes.length)%heroes.length
else if(t.add){let x=find(t.add);if(get(x).status&&!confirm(tr('从片单移除？评分和短评会保留。')))return;save(x,{status:get(x).status?'':'想看'})}
else if(t.key)filter[t.key]=b.dataset.value
else if(t.score)return rate(f,+t.score)
else if('status'in t)save(f,{status:get(f).status==b.dataset.value?'':b.dataset.value})
else if(b.id=='save'||b.id=='clear'){if(b.id=='clear'&&!confirm(tr('删除这条短评？')))return;let review=b.id=='clear'?'':draft.trim();save(f,{review});$('main textarea').value=review;$('#msg').textContent=tr(review?'已保存':'已清空');return}
render();if(draft!=null&&$('main textarea'))$('main textarea').value=draft
}
input.oninput=()=>{q=input.value.trim();filter={};if(location.hash!='#library')location.hash='library';else render()}
window.onhashchange=()=>{if(location.hash!='#library')q=input.value='';filter={};render();scrollTo(0,0)}
