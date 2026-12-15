const project = 'https://jblggacjgnpjqihdtgbl.supabase.co'
const publishableKey = 'sb_publishable_vXjAX-L1a5s9ctpPOOn39w_wf2w_bml'

// Only public catalog fields enter the existing HTML templates.
function readTitle({id,metadata:m}) {
  if (!Number.isSafeInteger(id) || id<0 || !m || !m.title || !m.creator || !m.type || !m.genre || !m.description || !Number.isInteger(m.year)) throw Error('Invalid title')
  const f={id,year:m.year,collection:esc(m.collection)}
  for(const k of ['title','creator','genre','type','description','runtime','award']){
    if(m[k]!=null) f[k]=esc(m[k])
  }
  if(m.episodes) f.episodes=m.episodes.map(esc)
  for(const k of ['source','watchUrl']){
    if(m[k] && new URL(m[k]).protocol==='https:') f[k]=esc(new URL(m[k]).href)
  }
  if(!f.source) throw Error('Missing source')
  if(/^art\/[\w.-]+\.(jpg|png|webp|jpeg)$/i.test(m.img)) f.img=m.img
  const local=films.find(x=>x.id===id && x.source===f.source)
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
    const next=(await response.json()).map(readTitle)
    for(const f of films)if(f.collection&&!next.some(x=>x.id===f.id))next.push(f)
    if(!heroes.every(id=>next.some(f=>f.id===id && f.img))) throw Error('Incomplete catalog')
    const ids=new Set(next.map(f=>f.id))
    const sorted=[...new Set([...order.filter(id=>ids.has(id)),...ids])]
    const draft=$('main textarea')?.value
    films.splice(0,films.length,...next)
    order.splice(0,order.length,...sorted)
    for(const f of films) if(summaries[f.id])dictionary[f.description]=summaries[f.id]
    document.documentElement.dataset.catalog='supabase'
    if(document.activeElement?.tagName!=='TEXTAREA'){
      render()
      if(draft!=null && $('main textarea'))$('main textarea').value=draft
    }
  }catch(error){console.warn('DAIMS: using bundled catalog',error.message)}
}
