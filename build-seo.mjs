// Run with Node 22+ from the repository root. Only dist/ is published.
import fs from 'node:fs'
import vm from 'node:vm'
import {createHash} from 'node:crypto'
const site='https://heydaims.com/'
const read=p=>fs.readFileSync(p,'utf8')
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
// Run the same public visibility checks and localized titles as the browser.
const {project,publishableKey,creatorIndex,parse}=vm.runInNewContext(
 ['data.js','guide.js','catalog.js'].map(read).join('\n')+
 '\n;({project,publishableKey,creatorIndex,parse(row){const f=readTitle(row);if(approvedOrigin(row.id,row.metadata))return {...f,title:labels(f)[0]}}})',
 {URL,esc})
const films=[]
let cursor=-1,total
do {
 const res=await fetch(project+'/rest/v1/daims_titles?select=id,metadata&order=id.asc&limit=200&id=gt.'+cursor,
 {headers:{apikey:publishableKey,Prefer:'count=exact'},signal:AbortSignal.timeout(30000)})
 if(!res.ok)throw Error('Catalog HTTP '+res.status)
 const rows=await res.json()
 total=Number(res.headers.get('content-range')?.split('/')[1])
 if(!Number.isInteger(total)||(!rows.length&&total))throw Error('Incomplete catalog')
 for(const row of rows){
  if(row.id<=cursor)throw Error('Unexpected ordering')
  cursor=row.id
  const f=parse(row)
  if(f)films.push(f)
 }
 total-=rows.length
}while(total>0)
if(!films.length)throw Error('Empty catalog, retaining previous deployment')
const directory=creatorIndex(films),creators=directory.byName
const categories=[
 ['short','短片',f=>f.type==='短片'],['movies','电影',f=>f.type==='电影'],
 ['series','剧集',f=>f.type==='剧集'],['long','长片与剧集',f=>f.type!=='短片'],
 ['bili','AI 全民制作人',f=>f.collection==='AI全民制作人'],['bifan','富川电影节选片',f=>f.collection==='BIFAN']
]
const urls=[]
const write=(path,text)=>{
 fs.mkdirSync('dist/'+path.split('/').slice(0,-1).join('/'),{recursive:true})
 fs.writeFileSync('dist/'+path,text)
}
fs.rmSync('dist',{recursive:true,force:true})
fs.mkdirSync('dist')
for(const name of fs.readdirSync('.').filter(n=>/^[\w.-]+\.(js|css|svg|woff2)$/.test(n)||['CNAME','art','BingSiteAuth.xml','markdown-it-LICENSE.txt','supabase-LICENSE.txt','Inter-LICENSE.txt'].includes(n)))
 fs.cpSync(name,'dist/'+name,{recursive:true})
const template=read('index.html').replace(/<meta name="description" content="[^"]*">/,'').replace('<main>', '<script src="public-paths.js"></script><main>')
const link=(path,label)=>'<a href="/'+path+'/">'+label+'</a>'
const cards=items=>'<ul>'+items.map(f=>'<li>'+link('film/'+f.id,f.title)+' · '+f.year+' · '+f.creator+'</li>').join('')+'</ul>'
const nav=categories.map(([k,t])=>link('library/'+k,t)).join(' · ')
function page(path,title,body,description=title+' · DAIMS 全球 AI 影像文化社区。'){
 const dir=path?path+'/':'',url=site+dir
 urls.push(url)
 const pageTitle=path?title+' · DAIMS':'DAIMS · '+title
 const head='<base href="/"><title>'+pageTitle+'</title><link rel="canonical" href="'+url+'"><meta name="description" content="'+description+'">'
 const html=template.replace(/<title>.*?<\/title>/,()=>head)
 .replace('<main></main>',()=>'<main><section><h1>'+title+'</h1>'+body+'</section></main>')

 write(dir+'index.html',html)
}
page('','全球 AI 影像文化社区',nav+cards(films.slice(-16).reverse()),'DAIMS 是一个全球 AI 影像文化社区，汇聚全球 AI 电影、短片和剧集，提供作品发现、评分、评论、讨论与创作者交流。')
page('library','作品库',nav+cards(films))
for(const [k,t,test] of categories)page('library/'+k,t,cards(films.filter(test)))
page('rank','影视榜单','<p>按观众评分查看短片、电影和剧集榜单。</p>'+nav)
page('about','关于 DAIMS','<p>DAIMS 是一个全球 AI 影像文化社区。发现世界各地的 AI 电影、短片和剧集，记录观影、评分和评论，参与讨论，与创作者及影像爱好者交流。</p>','DAIMS 是一个全球 AI 影像文化社区，汇聚全球 AI 电影、短片和剧集，提供作品发现、评分、评论、讨论与创作者交流。')
page('people','创作者','<ul>'+[...creators.values()].map(({name,id})=>'<li>'+link('creator/'+id,name)+'</li>').join('')+'</ul>')
for(const {name,id,works:list} of creators.values())page('creator/'+id,name,cards(list),name+' 的影视作品，包括 '+list.slice(0,4).map(f=>f.title).join('、')+'。')
for(const [alias,person] of directory.byId){
 if(alias===person.id)continue
 const dest='/creator/'+person.id+'/'
 write('creator/'+alias+'/index.html','<!doctype html><meta charset="utf-8"><link rel="canonical" href="'+site+dest.slice(1)+'"><meta http-equiv="refresh" content="0;url='+dest+'"><a href="'+dest+'">'+person.name+'</a>')
}
for(const f of films)page('film/'+f.id,f.title+' ('+f.year+')',
 '<p>'+f.type+' · '+f.genre+(f.language?' · '+f.language:'')+' · '+(f.authors.map(x=>link('creator/'+x.id,x.name)).join('、')||f.creator)+'</p><p>'+f.description+'</p>',f.description)
write('public-paths.js','window.publicPaths=new Set('+JSON.stringify(urls.map(url=>url.slice(site.length).replace(/\/$/,'')))+');')
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(url=>'  <url><loc>'+url+'</loc></url>').join('\n')+'\n</urlset>\n')
write('robots.txt','User-agent: *\nAllow: /\n'+['admin','login','register','profile','mine','members','messages','chat','moderate','submissions','verify','board','thread'].map(p=>'Disallow: /'+p+'/').join('\n')+'\n\nSitemap: '+site+'sitemap.xml\n')
write('build-id.txt',createHash('sha256').update(JSON.stringify([process.env.GITHUB_SHA,films])).digest('hex'))
console.log({films:films.length,creators:creators.size,urls:urls.length})
