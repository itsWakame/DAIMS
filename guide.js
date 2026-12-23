const translations=[
 "只有母亲才会爱的脸",
 "井",
 "骑士陨落之地",
 "绿海岸",
 "泰瑞尔并不存在",
 "小小的我",
 "前后之间",
 "邮差",
 "煞：天谴|Divine Retribution",
 "西米尤、谎言与幸福",
 "全像素空间",
 "囚鸟",
 "一",
 "两个我之间的距离",
 "泪水多过伤痛",
 "无处的碎片",
 "洛基：万亿条道路",
 "六千个谎言",
 "时尚特辑",
 "重见天日",
 "Chinese Mythology",
 "机器人生长的地方",
 "1949: A Glimpse of 2026",
 "Grey Erosion Crisis",
 "A Guide to Saving the Galaxy",
 "Beastfall",
 "Until Death Reunites Us",
 "A Modern Guide to the Afterlife",
 "The Eldest Disciple",
 "撞击之前|Before Impact",
 "Gagarin",
 "Welcome to Digital Utopia",
 "The Wild Buddha",
 "A Borrowed Face",
 "Beneath the Rainy Night",
 "The Scarlet Collar",
 "The Prompt",
 "Hidden Heroine",
 "51 Points",
 "The Eastern Exchange Student at Magic Academy",
 "The Burning Decree",
 "Life in the Sect",
 "Journey to the West: The Kingdom of Women",
 "Masked Rider: Journey West",
 "Zombie Crisis: A New Beginning",
 "Battle of the Trapped",
 "The Third Death",
 "Frozen Apocalypse",
 "Pages of a Journey",
 "Skybound High",
 "放我出去|Get Me Out",
 "绿玉",
 "欧拉恒等式|Euler’s Identity",
 "奶奶迷路后去了哪里？",
 "创作的黎明|The Dawn of Creation",
 "路旁祭坛",
 "这里曾有一棵树",
 "亲爱的妈妈",
 "流逝",
 "分离",
 "Beneath the Earth",
 "She Will Keep Wandering",
 "In the Beginning",
 "Games of the Gods",
 "Return to the Abyss",
 "My World",
 "Black Core",
 "The Abyss",
 "Falling Moon",
 "Revelation of the Stars",
 "The Inverted Realm",
 "I Am Hell"
]
// Each row is [Chinese label, English label, episode count, Chinese names, English names].
const seasons={
20:[['第一季','Season 1',6,'补天|逐日|填海|奔月|尝百草|治水','Mending the Sky|Chasing the Sun|Filling the Sea|Flying to the Moon|Tasting the Herbs|Taming the Flood']],
25:[['正片','Series',null]],32:[['第一季','Season 1',16,'拜佛|叩首|寄生|假身|逃亡|要挟|回山|密室|诡局|日记|离身|仪式|爸爸|入瓮|灭子|请神','Worship|The Bow|Parasite|A False Body|Escape|Blackmail|Return|The Chamber|A Trap|Diary|Departure|Ritual|Father|Into the Trap|The Son|Invocation']],
33:[['第一季','Season 1',1]],34:[['第一季','Season 1',17]],35:[['第一季','Season 1',4,'入村踏桥留印|残影贴身蛰伏|坍缩绝境出逃|红轿引渡归墟','The Bridge|The Shadow|Escape|The Red Sedan']],
37:[['第一季','Season 1',4]],39:[['第一季','Season 1',2]],42:[['女儿国','Kingdom of Women',3,'上|中|下','Part One|Part Two|Part Three']],
43:[['第一季','Season 1',null]],45:[['第一季','Season 1',18]],47:[['第一至二季','Seasons 1–2',26],['第三季','Season 3',8],['花絮','Extras',1,'杀青花絮','Behind the Scenes','extra']],
49:[['第一季','Season 1',2]],60:[['第一季','Season 1',null]],63:[['第一季','Season 1',null]],
65:[['第一季 · 异世界','Season 1 · Another World',12],['第二季 · 里世界','Season 2 · Inner World',8],['特别篇','Specials',1,'圣殿','The Temple','extra']],
66:[['第一季','Season 1',null]],67:[['第一季','Season 1',15,'失踪|暗潮|猎场|扩散|失序|馈赠|样本|代价|食物链|越界|破界|归巢|入世||神药','Missing|Undercurrent|Hunting Ground|Outbreak|Disorder|Gift|Sample|Price|Food Chain|Crossing Over|Breakthrough|Homecoming|Arrival||Miracle Drug']],
69:[['第一季','Season 1',null],['第二季','Season 2',1]],70:[['第一季','Season 1',6]],
71:[['第一季','Season 1',11],['第二季 · 东南亚篇','Season 2 · Southeast Asia',15],['第三季 · 韩国篇','Season 3 · Korea',9],['番外','Specials',2,'宝怡的梦|出发之前','Baoyi’s Dream|Before Departure','extra']]
}
function labels(f){
 const title=f.original??f.title,alt=translations[f.id]||''
 const [zh,eng]=alt.includes('|')?alt.split('|'):/[一-龥]/.test(title)?[title,alt]:[alt,title]
 return [f.zh||zh||title,f.englishTitle||eng||title]
}
function present(f){
 f.original??=f.title
 f.baseDescription??=f.description
 f.title=labels(f)[en?1:0]
 f.description=en?(f.en||summaries[f.id]||f.baseDescription):f.baseDescription
}
function parts(f){return f.groups??seasons[f.id]??[]}
function countText(f){
 const groups=parts(f).filter(x=>x[5]!=='extra')
 if(!groups.length&&f.type!=='剧集')return ''
 if(!groups.length||groups.some(x=>!x[2]))return tx('集数待定','Episodes TBA')
 const n=groups.reduce((n,x)=>n+x[2],0)
 if(({45:20,67:20,1046:14})[f.id]===n)return tx('已核实至第 '+n+' 集','Verified through episode '+n)
 if(f.type==='电影')return tx(n+' 部',n+' films')
 return tx(([20,32,42].includes(f.id)?'全 ':'已收录 ')+n+' 集',n+(n===1?' episode':' episodes'))
}
function episodeGuide(f){
 const groups=parts(f)
 if(!groups.length)return ''
 if(f.type==='剧集')return seriesGuide(f)
 const idx=Math.min(filter.group||0,groups.length-1),g=groups[idx],names=String(g[en?4:3]||'').split('|')
 const multi=f.type==='电影'
 return '<section class="guide"><h2>'+tx(multi?'系列作品':'分集目录',multi?'Film series':'Episode guide')+'<small>'+countText(f)+'</small></h2><div class="tabs">'+groups.map((r,i)=>'<button data-group="'+i+'" class="'+(idx===i?'active':'')+'">'+esc(r[en?1:0]||r[0])+'</button>').join('')+'</div><div class="episodeList">'+(g[2]?Array.from({length:g[2]},(_,i)=>'<div>'+(names[i]?'<b>'+String(i+1).padStart(2,'0')+'</b>':'')+esc(names[i]||tx('第 '+(i+1)+(multi?' 部':' 集'),(multi?'Film ':'Episode ')+(i+1)))+'</div>').join(''):'<small>'+tx('集数待定','Episodes TBA')+'</small>')+'</div></section>'
}
const paths={
 paper:'M5 3h10l4 4v14H5ZM14 3v6h5M9 13h6m-6 4h4',
 checklist:'M3 6l2 2 4-5m3 3h9M3 16l2 2 4-5m3 3h9',
 shelf:'M3 4h7v7H3zM14 4h7v7h-7zM3 15h7v6H3zM14 15h7v6h-7z',
 mail:'M3 5h18v14H3zM3 6l9 7 9-7',send:'M21 3 10 14M21 3l-7 18-4-7-7-4 18-7',
 bell:'M5 10a7 7 0 0 1 14 0c0 5 2 5 2 7H3c0-2 2-2 2-7M10 21h4',
 bubble:'M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z',
 list:'M3 6h1m4 0h13M3 12h1m4 0h13M3 18h1m4 0h13',
 quote:'M10 5C5 6 3 10 3 14v4h7v-7H6M21 5c-5 1-7 5-7 9v4h7v-7h-4',
 code:'M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
 link:'M10 14l4-4m-5 0 5-5a4 4 0 1 1 6 6l-3 3M7 10l-3 3a4 4 0 0 0 6 6l5-5',
 members:'M14 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 21v-2a6 6 0 0 1 6-6h2m10 3a4 4 0 1 1-8 0 4 4 0 1 1 8 0m-1 3 3 3',next:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',open:'M5 19 19 5M6 5h13v13',star:'M12 2l3 6.4 7 .9-5 5 1.2 7-6.2-3.4-6.2 3.4 1.2-7-5-5 7-.9z',up:'M5 15l7-7 7 7',down:'M5 9l7 7 7-7',add:'M4 12h16M12 4v16',close:'M5 5l14 14M19 5 5 19',play:'M6 3l14 9-14 9z',moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',expand:'M14 4h6v6M10 20H4v-6M20 4l-6 6M4 20l6-6'}
function icon(key){return '<svg aria-hidden="true" class="glyph" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" fill="'+(['star','play'].includes(key)?'currentColor':'none')+'"><path d="'+paths[key]+'"/></svg>'}
async function editCatalog(f){
 const empty=!f
 const record=empty?{}:await result(tbl('titles').select('metadata').eq('id',f.id).single())
 const raw={...record.metadata}
 const unescapeText=v=>{const t=document.createElement('textarea');t.innerHTML=v||'';return t.value}
 if(f&&!raw.edited){
 if(f.id===40)raw.creator=unescapeText(f.creator)
 for(const k of ['img','source','watchUrl','description','aliases'])raw[k]=unescapeText(k==='description'?f.baseDescription:f[k])
 }
 if(f){raw.genre=f.genre;raw.language=f.language;raw.aliases=[...new Set([record.metadata.aliases,record.metadata.genre!==f.genre?record.metadata.genre:null].filter(Boolean))].join(" ")}
 const names=f?labels(f).map(unescapeText):['','']
 const field=(key,name,attrs='',value=raw[key]??'')=>'<label>'+name+'<input name="'+key+'" value="'+esc(value)+'" '+attrs+'></label>'
 const desc=(key,name,v)=>'<label class="full">'+name+'<textarea required name="'+key+'">'+esc(v)+'</textarea></label>'
 const fields=field('zh',tx('中文名','Chinese title'),'required',names[0])+field('englishTitle',tx('英文名','English title'),'required',names[1])+
 field('title',tx('原名','Original title'))+field('aliases',tx('别名','Aliases'))+
 '<label>'+tx('作品类型','Format')+'<select name="type">'+['短片','电影','剧集'].map(k=>'<option value="'+k+'" '+(k===raw.type?'selected':'')+'>'+tr(k)+'</option>').join('')+'</select></label>'+
 field('year',tx('年份','Year'),'type="number" min="1800" max="2199" required')+
 field('creator',tx('创作者（多人用顿号分隔）','Creators (separate with semicolons)'),'required')+field('language',tx('原声语言','Original language'),' ',raw.language||f?.language||'')+field('genre',tx('题材（顿号分隔）','Genres (comma separated)'),'required')+
 field('runtime',tx('片长','Runtime'))+field('collection',tx('所属合集','Collection'))+field('award',tx('奖项','Award'))+field('credit',tx('封面来源','Cover credit'))+
 field('source',tx('原作者或官方署名页（仅供核对）','Creator or official credits URL (reference only)'),'type="url" required pattern="https://.+"')+field('watchUrl',tx('B 站 / YouTube 正片（剧集第一集，可留空）','Bilibili / YouTube video (episode 1, optional)'),'type="url" pattern="https://.+"')+
 field('img',tx('封面网址或站内路径','Cover URL or local path'),'',raw.img?.startsWith('data:')?'':raw.img)+
 '<label>'+tx('上传横版封面','Upload landscape cover')+'<input type="file" name="upload" accept="image/jpeg,image/webp,image/png"></label>'+
 '<div class="full preview">'+(f?art(f,'card'):'')+'</div><button type="button" id="clearCover">'+tx('清除封面','Clear cover')+'</button>'+
 desc('description',tx('中文简介','Chinese synopsis'),raw.description)+desc('en',tx('英文简介','English synopsis'),raw.en||summaries[f?.id]||'')+
 '<div class="full"><h3>'+tx('分季、系列与番外','Seasons, films & specials')+'</h3><div id="seriesRows"></div><button type="button" id="moreGroup">'+icon('add')+tx('添加分组','Add group')+'</button></div>'
 const form=sheet(empty?tx('添加作品','Add title'):tx('编辑作品','Edit title'),fields+sourceCheck(),async x=>{
 const groups=Array.from(form.querySelectorAll('fieldset'),el=>{
 const values=Array.from(el.querySelectorAll('input,select'),i=>i.value.trim())
 const [cn,eng,total,cnList,enList,kind]=values
 const rowKey=el.dataset.key
 const a=cnList?cnList.split('|').length:0,b=enList?enList.split('|').length:0
 if(total&&Math.max(a,b)>Number(total))throw Error(tx('标题数超过集数','Too many episode titles'))
 return [cn,eng,Number(total)||Math.max(a,b)||null,cnList,enList,kind,rowKey]
 })
 const {upload,...m}=x
 m.genre=checkedGenres(m.genre);m.language=normalLanguages(m.language);m.year=Number(m.year);m.title=m.title.trim()||m.zh;m.groups=groups;m.edited=true
 originReview(m)
 if(upload.size)m.img=await coverData(upload)
 else if(!m.img&&raw.img?.startsWith('data:'))m.img=raw.img
 if(m.img&&!validCover(m.img))throw Error(tx('请使用 HTTPS 图片地址','Use an HTTPS image URL'))
 const id=await result(rpc('save_title',{target:f?.id??null,entry:m}))
 await loadCatalog()
 if(document.documentElement.dataset.catalog!=='supabase')return tx('已保存，请刷新片库','Saved. Reload the catalog.')
 location.hash='film/'+id
 })
 form.classList.add('catalogEdit')
 const append=([cn='',eng='',total='',cnList='',enList='',kind='main',savedKey]=[],idx)=>{
 const row=document.createElement('fieldset')
 row.dataset.key=savedKey||(idx==null?crypto.randomUUID():'s'+idx)
 row.innerHTML=field('',tx('分组名','Chinese label'),'required',cn)+field('',tx('英文分组名','English label'),'required',eng)+
 field('',tx('集数或部数','Count'),'type="number" min="1" max="5000"',total??'')+
 field('',tx('中文分集名，用 | 分隔','Chinese titles, separated by |'),'',cnList)+field('',tx('英文分集名，用 | 分隔','English titles, separated by |'),'',enList)+
 '<select><option value="main">'+tx('正片','Main')+'</option><option value="extra">'+tx('番外','Extras')+'</option></select><button type="button">'+tx('移除','Remove')+'</button>'
 row.querySelector('select').value=kind||'main'
 row.querySelector('button').onclick=()=>row.remove()
 form.querySelector('#seriesRows').append(row)
 }
 if(f)parts(f).forEach(append)
 form.querySelector('#moreGroup').onclick=()=>append()
 const preview=src=>{const box=form.querySelector('.preview');box.replaceChildren();if(validCover(src)){const img=new Image();img.src=src;box.append(img)}}
 form.querySelector('#clearCover').onclick=()=>{raw.img='';form.elements.img.value='';form.elements.upload.value='';preview('')}
 form.elements.img.onchange=e=>preview(e.target.value)
 form.elements.upload.onchange=async e=>{try{if(e.target.files.length)preview(await coverData(e.target.files[0]))}catch(err){dialog.querySelector('[role=status]').textContent=err.message}}
}
function validCover(url){
 return /^(art\/[\w.-]+\.(jpg|jpeg|webp|png)|https:\/\/[\w.-]+\/[a-zA-Z0-9_./?%&=+@~-]+|data:image\/jpeg;base64,[a-zA-Z0-9+/=]+)$/.test(url)
}
async function coverData(file){
 if(file.size>12000000)throw Error(tx('图片不能超过 12 MB','Maximum size 12 MB'))
 const img=await createImageBitmap(file),c=document.createElement('canvas')
 const ratio=Math.min(1,1280/img.width,1280/img.height);c.width=Math.max(1,Math.round(img.width*ratio));c.height=Math.max(1,Math.round(img.height*ratio))
 c.getContext('2d').drawImage(img,0,0,c.width,c.height)
 img.close()
 for(let q of [.85,.7,.5,.35]){const data=c.toDataURL('image/jpeg',q);if(data.length<580000)return data}throw Error('Image too large')
}


function awardLabel(f){return en?f.award:({'Grand Prix':'大奖',Gold:'金奖',Silver:'银奖',Merit:'优异奖',Honoree:'荣誉奖'}[f.award]||f.award)}

let epRows=[],epEpoch=0
const epKey=(g,i)=>g[6]||'s'+i
function epLabel(g,n){
 const name=String(g[en?4:3]||'').split('|')[n-1]
 return tx('第 '+n+' 集','Episode '+n)+(name?' · '+name:'')
}
function epScore(row){
 return row?icon('star')+' '+Number(row.average).toFixed(1)+' <small>'+row.votes+tx(' 人',' votes')+'</small>':''
}
function epContent(f){
 const groups=parts(f),idx=Math.min(filter.group||0,groups.length-1),g=groups[idx]
 const ranked=epRows.map(r=>({...r,idx:groups.findIndex((v,i)=>epKey(v,i)===r.season_key&&r.episode<=v[2])})).filter(r=>r.idx>=0)
 ranked.sort((a,b)=>b.average-a.average||b.votes-a.votes||a.idx-b.idx||a.episode-b.episode)
 const top=ranked[0],byNumber=new Map(ranked.filter(r=>r.idx===idx).map(r=>[r.episode,r]))
 const best=top?'<button class="epBest" data-ep="'+top.idx+':'+top.episode+'"><span><small>'+tx('全系列最高分','Highest rated')+'</small>'+esc(groups[top.idx][en?1:0])+' · '+esc(epLabel(groups[top.idx],top.episode))+'</span><b>'+epScore(top)+'</b></button>':''
 const tabs='<div class="tabs">'+groups.map((r,i)=>'<button data-group="'+i+'" class="'+(idx===i?'active':'')+'">'+esc(r[en?1:0])+'</button>').join('')+'</div>'
 const list=Array.from({length:g[2]},(_,i)=>{
 const n=i+1,r=byNumber.get(n)
 return '<button class="epRow" data-ep="'+idx+':'+n+'"><span>'+esc(epLabel(g,n))+(r?.mine?'<small>'+tx('我评 ','Mine ')+r.mine+'</small>':'')+'</span><b>'+(epScore(r)||icon('star')+tx(' 评分',' Rate'))+'</b></button>'
 }).join('')
 return best+tabs+'<div class="epGrid">'+(list||tx('集数待定','Episodes TBA'))+'</div>'
}
function seriesGuide(f){
 return '<section class="guide"><h2>'+tx('分集评分','Episode ratings')+'<small>'+countText(f)+'</small></h2><div id="epBody">'+epContent(f)+'</div></section>'
}
async function loadEpisodes(f){
 const box=$('#epBody'),epoch=++epEpoch
 epRows=[]
 if(!box||!f)return
 box.innerHTML=epContent(f)
 try{
 const rows=await many(()=>rpc('episode_stats',{film:f.id}))
 if(epoch!==epEpoch||!box.isConnected)return
 epRows=rows;box.innerHTML=epContent(f)
 }catch{if(epoch===epEpoch)box.insertAdjacentHTML('afterbegin','<small>'+tx('单集评分暂不可用','Episode ratings unavailable')+'</small>')}
}
function rateEpisode(f,ref){
 if(!me()){afterLogin=false;return panel('login')}
 const [i,n]=ref.split(':').map(Number),g=parts(f)[i],key=epKey(g,i)
 const mine=epRows.find(r=>r.season_key===key&&r.episode===n)?.mine
 if(!eligible(f)&&!mine)return alert(tx('请先将作品标为「在看」或「看过」','Choose Watching or Watched first'))
 const title=esc(g[en?1:0])+' · '+esc(epLabel(g,n))
 const form=sheet(title,'<div class="scores">'+Array.from({length:10},(_,i)=>'<button type="button" data-n="'+(i+1)+'" class="'+(i<mine?'lit':'')+'" '+(!eligible(f)?'disabled':'')+'>'+(i+1)+'</button>').join('')+'</div>'+(mine?'<button type="button" data-n="0">'+tx('取消评分','Remove rating')+'</button>':''))
 form.onclick=async e=>{
 if(!e.target.dataset.n)return
 const score=Number(e.target.dataset.n)
 const row={user_id:me(),title_id:f.id,season_key:key,episode:n}
 form.querySelectorAll('button').forEach(b=>b.disabled=true)
 try{
 await result(score?tbl('episode_ratings').upsert({...row,score},{onConflict:'user_id,title_id,season_key,episode'}):tbl('episode_ratings').delete().match(row))
 if(form.isConnected){dialog.close();await loadEpisodes(f)}
 }catch{dialog.querySelector('[role=status]').textContent=tx('评分未保存，请检查观看状态或稍后重试。','Rating failed. Check your watch status or try later.');form.querySelectorAll('button').forEach(b=>b.disabled=!eligible(f)&&b.dataset.n!=='0')}
 }
}

const splitTags=s=>[...new Set(String(s||'').split(/[,，、;；|/·]+/).map(t=>t.trim()).filter(Boolean))]
function titleInputs(v={}){
 return '<label>'+tx('原声语言（用顿号分隔）','Original languages (comma separated)')+'<input name="language" maxlength="100" value="'+esc(v.language||'')+'"></label><label>'+tx('类型（最多三项）','Genres (up to 3)')+'<input name="genre" required maxlength="180" value="'+esc(v.genre||'')+'" placeholder="'+tx('用逗号分隔，可多选','Separate with commas')+'"></label><div class="tagChoices"></div>'+
 '<label>'+tx('片长（分:秒）','Runtime (min:sec)')+'<input name="runtime" placeholder="03:25" pattern="[0-9]{1,4}:[0-5][0-9]" value="'+esc(v.runtime||'')+'"></label>'+
 '<label>'+tx('正片集数','Episodes')+'<input name="episodeCount" type="number" min="1" max="5000" value="'+esc(v.episodeCount||'')+'"></label>'+
 '<label>'+tx('上传封面（剧集请用首集）','Cover image (episode 1 for series)')+'<input name="coverFile" type="file" accept="image/png,image/jpeg,image/webp"></label><img class="coverPreview" hidden alt="">'
}
function bindTitleInputs(form,v={}){
 const el=form.elements,genre=el.genre,box=form.querySelector('.tagChoices')
 if(!box)return
 const sync=()=>{
 const series=el.type.value==='剧集'
 for(const f of [el.runtime,el.episodeCount]){
 f.disabled=f.closest('label').hidden=(f===el.runtime)===series;f.required=!f.disabled
 }
 }
 el.type.onchange=sync;sync()
 const preview=form.querySelector('.coverPreview')
 const show=url=>{preview.hidden=!url;if(url)preview.src=url}
 show(validCover(v.img)?v.img:'')
 el.coverFile.onchange=async()=>{const file=el.coverFile.files[0];if(file)try{show(await coverData(file))}catch(e){alert(e.message);el.coverFile.value='';show('')}else show(validCover(v.img)?v.img:'')}
 for(const t of genres){
 const b=document.createElement('button');b.type='button';b.textContent=tr(t)
 b.onclick=()=>{let a=splitTags(genre.value);if(a.length>=3&&!a.includes(t)){alert(tx('最多选择三项','Select up to three genres'));return}genre.value=(a.includes(t)?a.filter(x=>x!==t):a.concat(t)).join('、');genre.oninput()}
 b.dataset.tag=t;box.append(b)
 }
 genre.oninput=()=>{for(const b of box.children)b.setAttribute('aria-pressed',splitTags(genre.value).includes(b.dataset.tag))}
 genre.oninput()
}
async function prepareTitle(x,v={}){
 const file=x.coverFile;delete x.coverFile
 x.genre=checkedGenres(x.genre);x.language=normalLanguages(x.language)
 if(/^0+:00$/.test(x.runtime))throw Error(tx('片长不能为零','Runtime must be positive'))
 if(x.genre==='其他')throw Error(tx('请选择题材','Choose a genre'))
 if(file?.size)x.img=await coverData(file)
 else if(validCover(v.img))x.img=v.img
 if(x.type==='剧集'){x.groups=[['第一季','Season 1',Number(x.episodeCount)]];delete x.runtime}
 else delete x.episodeCount
}

function checkedGenres(s){
 const tags=splitTags(s).map(t=>genres.find(g=>g===t||tr(g).toLowerCase()===t.toLowerCase()))
 if(tags.length>3||!tags.length||tags.some(t=>!t))throw Error(tx('请从类型中选择一至三项','Select one to three listed genres'))
 return [...new Set(tags)].join('、')
}
