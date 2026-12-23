const project = 'https://jblggacjgnpjqihdtgbl.supabase.co'
const publishableKey = 'sb_publishable_vXjAX-L1a5s9ctpPOOn39w_wf2w_bml'

const bundledTitles = new Map(films.map(f => [f.id, {...f}]))
films.length=0
let catalogState='loading'
// A supporting source is never used as a playback URL.
function videoPage(input){
 if(typeof input!=='string'||!/^https:\/\//i.test(input)||/[\\\s]/.test(input))return ''
 let u
 try{u=new URL(input)}catch{return ''}
 if(u.username||u.password||u.port)return ''
 const host=u.hostname,path=u.pathname
 if(['www.bilibili.com','bilibili.com','m.bilibili.com'].includes(host)){
 const id=path.match(/^\/video\/(BV[0-9a-zA-Z]{10})\/?$/)?.[1]
 if(!id||blockedUploads.has(id))return ''
 return 'https://www.bilibili.com/video/'+id+'/'
 }
 let id
 if(host==='youtu.be')id=path.slice(1)
 if(['youtube.com','www.youtube.com','m.youtube.com'].includes(host)){
 id=path==='/watch'?u.searchParams.get('v'):path.match(/^\/shorts\/([\w-]{11})\/?$/)?.[1]
 }
 return /^[A-Za-z0-9_-]{11}$/.test(id||'')?'https://www.youtube.com/watch?v='+id:''
}
const blockedUploads=new Set(['BV1VeaP6EE6D','BV1877G6cERF','BV1D2tP6vErv','BV1i2tH6bEjK','BV1wz4Q6QEz8'])
const withdrawn=new Set([20,25,42,63,66,70,72])
const pendingOrigins=new Map()
const sourceCheck=()=>'<label class="full originCheck"><input required type="checkbox" name="origin" value="checked">'+tx('已核对原作者署名、发布账号和封面来源。播放页为原作者或获授权方发布，剧集从第一集开始。','I checked the credits, publisher and cover source. Any playback link is from the creator or an authorized publisher and starts at episode 1 for series.')+'</label>'
function originReview(m){
 if(m.origin!=='checked')throw Error(tx('请先核对作品来源','Verify the source first'))
 m.source=m.source.trim()
 if(!/^https:\/\/[^\s]+$/.test(m.source))throw Error(tx('请填写原作者发布页','Enter the original source'))
 if(m.watchUrl&&!videoPage(m.watchUrl))throw Error(tx('播放地址仅限 B 站或 YouTube 正片页，其他平台请留空','Use a Bilibili or YouTube video URL, or leave playback blank'))
 if([...blockedUploads].some(v=>m.source.includes(v)))throw Error(tx('该投稿已下架','This upload was withdrawn'))
 m.watchUrl=videoPage(m.watchUrl)
 m.originTitle=m.title
 m.originCreator=m.creator
 m.originSource=m.source
 m.originVideo=m.watchUrl
}
function approvedOrigin(id,m){
 if(withdrawn.has(id))return false
 if(m.origin==='checked'&&m.originCreator===m.creator&&m.originTitle===m.title&&m.originSource===m.source&&m.originVideo===m.watchUrl&&(!m.watchUrl||videoPage(m.watchUrl)))return true
 const ref=bundledTitles.get(id)
 if(!ref||ref.creator!==m.creator||ref.title!==m.title||ref.source!==m.source)return false
 return ref.watchUrl===m.watchUrl||(!ref.watchUrl&&!videoPage(m.watchUrl))
}

// Only public catalog fields enter the existing HTML templates.
function readTitle({id,metadata:m}) {
  if (!Number.isSafeInteger(id) || id<0 || !m || !m.title || !m.creator || !m.type || !m.genre || !m.description || !Number.isInteger(m.year)) throw Error('Invalid title')
  const f={id,year:m.year,collection:esc(m.collection),aliases:esc(m.aliases)}
  // Earlier Runway editions were imported with only a screening-room URL.
  if(/^https:\/\/aiff?\.runwayml\.com\/screening-room(?:[?#/]|$)/i.test(m.source||'')){
    if(!f.collection)f.collection='Runway AI Film Festival'
    const edition=m.source.match(/(?:[?&]year=|#aiff)(\d{4})/)
    if(edition)f.festivalYear=Number(edition[1])
  }
  if(Number.isInteger(m.festivalYear))f.festivalYear=m.festivalYear
  for(const k of ['title','creator','genre','type','description','runtime','award']){
    if(m[k]!=null) f[k]=esc(m[k])
  }
  for(const k of ['zh','englishTitle','en'])if(m[k])f[k]=esc(m[k])
  if(Array.isArray(m.groups))f.groups=m.groups.filter(g=>Array.isArray(g)&&g.length>=3&&(g[2]==null||Number.isInteger(g[2])&&g[2]>0&&g[2]<=5000))
  if(m.episodes) f.episodes=m.episodes.map(esc)
  f.source=esc(m.source)
  const watch=videoPage(m.watchUrl)
  if(watch)f.watchUrl=watch
  const local=bundledTitles.get(id)
  if(validCover(m.img))f.img=esc(m.img)
  else if(local?.source===m.source&&!m.edited&&local?.img)f.img=esc(local.img)
  if(!m.edited&&m.origin!=='checked'){
    if(id===31){f.zh='祝您长寿';f.englishTitle='Long Live the User'}
    if(id===40)f.creator='铃雨云AIGC × 云层 YunCeng'
    if(id===71)f.aliases='我的地狱'
  }
  return catalogInfo(f,m)
}
let catalogRequest=0
async function loadCatalog(){
  const run=++catalogRequest
  document.documentElement.dataset.catalog='loading'
  try {
    const response=await fetch(project+'/rest/v1/daims_titles?select=id,metadata&order=id.asc',{
      cache:'no-store',headers:{apikey:publishableKey},signal:AbortSignal.timeout(6000)
    })
    if(!response.ok) throw Error('Catalog HTTP '+response.status)
    const rows=await response.json()
    if(run!==catalogRequest)return
    const next=[]
    pendingOrigins.clear()
    for(const {id,metadata} of rows){
      if(withdrawn.has(id))continue
      try{
        const f=readTitle({id,metadata})
        if(approvedOrigin(id,metadata))next.push(f)
        else {present(f);pendingOrigins.set(id,f)}
      }catch{console.warn('Invalid catalog entry',id)}
    }
    catalogState='ready'
    heroes.splice(0,heroes.length,...[...new Set([12,65,7,...next.map(x=>x.id)])].filter(id=>next.some(x=>x.id===id&&x.img)).slice(0,3))
    if(slide>=heroes.length)slide=0
    const ids=new Set(next.map(f=>f.id))
    const sorted=[...new Set([...order.filter(id=>ids.has(id)),...ids])]
    const draft=$('main textarea')?.value
    films.splice(0,films.length,...next)
    order.splice(0,order.length,...sorted)

    document.documentElement.dataset.catalog='supabase'
    {
      render()
      if(draft!=null && $('main textarea'))$('main textarea').value=draft
    }
  }catch(error){
    if(run!==catalogRequest)return
    catalogState='error'
    document.documentElement.dataset.catalog='error'
    films.length=heroes.length=0
    pendingOrigins.clear()
    console.warn('DAIMS: catalog unavailable',error.message)
    render()
  }
}

// Shared by the browser and the static page builder. Keep original credits for provenance.
const genres='剧情 喜剧 动作 爱情 科幻 动画 悬疑 惊悚 恐怖 犯罪 纪录片 音乐 家庭 儿童 历史 战争 奇幻 冒险 武侠 古装 戏曲 实验 艺术'.split(' ')
function genreList(value){
 const values=String(value).split(/[,，、;；|/·]+/).map(t=>t.trim()).map(t=>({亲情:'家庭',神话:'奇幻',成长:'剧情',工艺:'艺术',非遗:'艺术',建筑:'艺术',民俗:'艺术'}[t]||t))
 return [...new Set(values.filter(t=>genres.includes(t)))].slice(0,3).join('、')||'其他'
}
function creditNames(value){
 const raw=String(value).trim()
 if(raw==='央视网（发布）')return []

 return [...new Set(raw.replaceAll("Dorian & Daniel","Dorian ＆ Daniel").split(/\s*(?:、|，|;|；|×|\n|\|)\s*|,\s+|\s+(?:&|and|\/)\s+/).map(v=>v.trim().replaceAll('Dorian ＆ Daniel','Dorian & Daniel').replace(/（(?:AI视频制作|策划)）$/,'')).filter(Boolean))]
}
function catalogInfo(f,m){
 const raw=f.id===40&&!m.edited&&m.creator==='铃雨云AIGC'?'铃雨云AIGC × 云层 YunCeng':m.creator
 const names=creditNames(raw).map(n=>({__proto__:null,'江苏总站':'中央广播电视总台江苏总站','中央广播电视台CGTN':'CGTN','Odair FALECO':'Odair Faléco','Dave CLARK':'Dave Clark'}[n]||n))
 f.units=creditNames(raw).filter(cmgUnit).map(esc)
 f.credits=names.map(n=>cmgUnit(n)?cmgName:esc(n))
 f.publisher=raw==='央视网（发布）'?cmgName:''

 f.creator=[...new Set(f.credits)].join('、')||esc(raw)
 f.genre=genreList(m.genre)
 if(f.genre==='其他'&&[1039,1040].includes(f.id))f.genre='艺术'
 f.aliases+=' '+esc(m.genre)+' '+esc(raw)
 if(f.units.length||f.publisher)f.aliases+=' 央视 总台 CGTN CCTV CGTV CMG China Media Group '+cmgName
 const known=languageEvidence[f.id]
 const match=known&&known[2]===m.title
 const spoken=normalLanguages(m.language)||(match?known[0]:'')
 f.language=esc(spoken)
 f.languageSource=match&&spoken===known[0]?known[1]:''

 if(f.id===1005&&m.img==='https://i.ytimg.com/vi/5NEz8M5t8zA/hqdefault.jpg')f.img='art/verified-1005.jpg'
 return f
}
function creatorIndex(items){
 const byName=new Map(),byId=new Map()
 for(const f of [...items].sort((a,b)=>a.id-b.id)){
 f.authors=[]
 f.credits.forEach((name,i)=>{
 const key=name.normalize('NFC').replace(/\s+/g,' ').toLowerCase()
 const id=String(f.id)+(i?'-'+i:'')
 if(!byName.has(key))byName.set(key,{name,id,works:[]})
 const person=byName.get(key)
 if(name===cmgName&&f.id===105)person.id=id
 byId.set(id,person)
 if(!person.works.includes(f)){person.works.push(f);f.authors.push(person)}
 })
 }
 const cmg=byName.get(cmgName)
 if(cmg)cmg.published=items.filter(x=>x.publisher===cmgName)
 return {byName,byId}
}

function normalLanguages(s){
 const aliases=new Map(Object.entries({english:'英语',chinese:'中文',mandarin:'中文',普通话:'中文',汉语普通话:'中文',汉语:'中文',国语:'中文',粤语:'粤语',广东话:'粤语',廣東話:'粤语',粵語:'粤语',portuguese:'葡萄牙语',japanese:'日语',korean:'韩语',french:'法语',german:'德语',spanish:'西班牙语',cantonese:'粤语',silent:'无对白'}))
 const regional=/^(?:四川|湖南|陕西|山西|东北|山东|河南|河北|北京|天津|重庆|上海|湖北|武汉|成都|南京|贵州|云南|长沙|西安|江浙|江苏|福建|温州|闽南|潮汕|客家|苏州|杭州|上海本地)(?:方言|话|腔)$/
 return [...new Set(splitTags(s).map(x=>aliases.get(x.toLowerCase())||(regional.test(x)||/^(?:沪语|吴语|闽南语|客家语|四川方言|Sichuanese|Mandarin Chinese)$/i.test(x)?'中文':x)))].join('、')
}

// Match explicit unit names only. A hosting platform or a festival is not an author.
const cmgName='中央广播电视总台'
const cmgUnits=new Set([cmgName,'中央广播电视台','中国中央电视台','中央电视台','央视','央视频','央视网','央视国际网络有限公司','中国国际电视台','中国环球电视网','中央广播电视总台视听新媒体中心','中央广播电视总台江苏总站','江苏总站','中央广播电视台CGTN','中央广播电视总台CGTN','CGTN新媒体部','CGTN','CGTV','CCTV','CMG','CHINA MEDIA GROUP','CHINA CENTRAL TELEVISION','CHINA GLOBAL TELEVISION NETWORK'])
function cmgUnit(name){
 return cmgUnits.has(name.normalize('NFKC').trim().toUpperCase().replace(/\s+/g,' '))
}

const languageEvidence={
 "1044":["中文、粤语","https://epaper.tianjinwe.com/tjrb/html/2026-12/22/content_143096_4133542.htm","持械入宋"],
 "0": [
  "英语",
  "https://filmfreeway.com/AFaceOnlyAMotherCouldLove",
  "A Face Only A Mother Could Love"
 ],
 "1": [
  "无对白",
  "https://vurchel.com/v/51953/the-well-dorian-daniel",
  "THE WELL"
 ],
 "2": [
  "无对白",
  "https://vurchel.com/v/51955/where-knights-fall-mathery",
  "Where Knights Fall"
 ],
 "5": [
  "英语",
  "https://vurchel.com/v/51944/little-mes-lucas-levitan-fabian-jimenez",
  "Little Mes"
 ],
 "8": [
  "无对白",
  "https://vurchel.com/v/51957/divine-retribution-minju-choi",
  "살(煞) - Divine Retribution"
 ],
 "21": [
  "英语",
  "https://www.youtube.com/watch?v=80R_aGJMR3A",
  "Where the Robots Grow"
 ],
 "50": [
  "英语",
  "https://vurchel.com/v/27613/get-me-out-daniel-antebi",
  "Get Me Out / 囚われて"
 ],
 "51": [
  "无对白",
  "https://vurchel.com/v/27596/pounamu-samuel-schrag",
  "Pounamu"
 ],
 "53": [
  "英语",
  "https://vurchel.com/v/27627/where-do-grandmas-go-when-they-get-lost-leo-cannone",
  "Where Do Grandmas Go When They Get Lost?"
 ],
 "55": [
  "西班牙语",
  "https://vurchel.com/v/27622/animitas-emeric-leprince",
  "Animitas"
 ],
 "56": [
  "无对白",
  "https://lbbonline.com/news/animate-starting-on-organic-elements-with-johnnie-semerad",
  "A Tree Once Grew Here"
 ],
 "57": [
  "英语",
  "https://vurchel.com/v/27625/dear-mom-johans-saldana-guadalupe-katie-luo",
  "Dear Mom"
 ],
 "59": [
  "无对白",
  "https://vurchel.com/v/27601/separation-rufus-dye-montefiore-luke-dye-montefiore-alice-boyd",
  "Separation"
 ],
 "73": [
  "英语",
  "https://filmfreeway.com/Generation227",
  "Generation"
 ],
 "77": [
  "无对白",
  "https://www.premiersplans.org/en/film/plstc",
  "PLSTC"
 ],
 "98": [
  "葡萄牙语",
  "https://filmfreeway.com/SinucadeBicoCornered",
  "Cornered"
 ],
 "99": [
  "英语",
  "https://letterboxd.com/film/a-dollar-story/",
  "A Dollar Story"
 ],
 "103": [
  "英语",
  "https://www.filmfestbremen.com/en/movies/the-eggregores-theory/",
  "The Eggregores' Theory"
 ],
 "105": [
  "中文",
  "https://www.cctv.com/2024/03/10/ARTI3yIlJQqtk0E4TZBcxpJm240310.shtml",
  "千秋诗颂"
 ],
 "129": [
  "无对白",
  "https://vurchel.com/v/26432/kiss-crash-adam-cole",
  "Kiss/Crash"
 ],
 "132": [
  "韩语",
  "https://koreafilmfest.com/en/film/one-more-pumpkin/",
  "One More Pumpkin"
 ],
 "1003": [
  "英语",
  "https://filmfreeway.com/ClothesofDeception",
  "Clothes of Deception"
 ]
}
