const project = 'https://jblggacjgnpjqihdtgbl.supabase.co'
const publishableKey = 'sb_publishable_vXjAX-L1a5s9ctpPOOn39w_wf2w_bml'

const bundledTitles = new Map(films.map(f => [f.id, {...f}]))
// Only public catalog fields enter the existing HTML templates.
function readTitle({id,metadata:m}) {
  if (!Number.isSafeInteger(id) || id<0 || !m || !m.title || !m.creator || !m.type || !m.genre || !m.description || !Number.isInteger(m.year)) throw Error('Invalid title')
  const f={id,year:m.year,collection:esc(m.collection),aliases:esc(m.aliases)}
  for(const k of ['title','creator','genre','type','description','runtime','award']){
    if(m[k]!=null) f[k]=esc(m[k])
  }
  for(const k of ['zh','englishTitle','en'])if(m[k])f[k]=esc(m[k])
  if(Array.isArray(m.groups))f.groups=m.groups.filter(g=>Array.isArray(g)&&g.length>=3&&(g[2]==null||Number.isInteger(g[2])&&g[2]>0&&g[2]<=5000))
  if(m.episodes) f.episodes=m.episodes.map(esc)
  for(const k of ['source','watchUrl']){
    if(m[k] && new URL(m[k]).protocol==='https:') f[k]=esc(new URL(m[k]).href)
  }
  if(!f.source) throw Error('Missing source')
  if(validCover(m.img))f.img=esc(m.img)
  if(m.edited)return f
  const local=bundledTitles.get(id)
  if(local?.title===f.title && local.type==='剧集'){
    if(local.specials){f.specials=local.specials;f.aliases=local.aliases}
    if(local.unavailable&&local.source===f.source){delete f.watchUrl;f.unavailable=true}
    if(local.episodes)f.episodes=local.episodes
  }
  if(local?.priorSource===f.source){f.source=local.source;f.watchUrl=local.watchUrl}
  if(local?.source!==f.source)return f
  if(local.priorDescription===m.description)f.description=local.description
  if(!f.img && local?.img) f.img=local.img
  return f
}
async function loadCatalog(){
  document.documentElement.dataset.catalog='local'
  try {
    const response=await fetch(project+'/rest/v1/daims_titles?select=id,metadata&order=id.asc',{
      headers:{apikey:publishableKey},signal:AbortSignal.timeout(6000)
    })
    if(!response.ok) throw Error('Catalog HTTP '+response.status)
    const next=(await response.json()).filter(t=>t.id!==72||t.metadata.title!=='我是地狱外传：东欧篇').map(readTitle)
    heroes.splice(0,heroes.length,...[...new Set([12,65,7,...next.map(x=>x.id)])].filter(id=>next.some(x=>x.id===id&&x.img)).slice(0,3))
    if(slide>=heroes.length)slide=0
    const ids=new Set(next.map(f=>f.id))
    const sorted=[...new Set([...order.filter(id=>ids.has(id)),...ids])]
    const draft=$('main textarea')?.value
    films.splice(0,films.length,...next)
    order.splice(0,order.length,...sorted)

    document.documentElement.dataset.catalog='supabase'
    if(document.activeElement?.tagName!=='TEXTAREA'){
      render()
      if(draft!=null && $('main textarea'))$('main textarea').value=draft
    }
  }catch(error){console.warn('DAIMS: using bundled catalog',error.message)}
}
