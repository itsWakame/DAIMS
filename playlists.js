async function listItems(ids){
 const items=[]
 for(let i=0;i<ids.length;i+=50)items.push(...await many(()=>tbl('list_items').select('*').in('list_id',ids.slice(i,i+50)).order('added_at').order('title_id')))
 return items.filter(x=>find(x.title_id))
}
const listNav=()=>'<div class="listNav">'+[['#lists',tx('发现','Explore')],['#lists/mine',tx('我的片单','My lists')],['#lists/saved',tx('收藏的片单','Saved')]].map(([href,name])=>'<a href="'+href+'"'+(routeHash()===href?' aria-current="page"':'')+'>'+name+'</a>').join('')+'</div>'
async function listsPage(id){
 const privatePage=['mine','saved'].includes(id)
 if(privatePage&&!me())return listNav()+button('login',tx('登录后查看','Sign in'))
 if(id&&!privatePage)return listDetail(id)
 const saved=id==='saved'?await many(()=>tbl('list_saves').select('list_id').order('list_id')):[]
 const lists=await many(()=>{
 let q=tbl('lists').select('*').order('created_at',{ascending:false}).order('id')
 return id==='mine'?q.eq('owner_id',me()):q.eq('is_public',true)
 })
 const visible=id==='saved'?lists.filter(l=>saved.some(s=>s.list_id===l.id)):lists
 const [items,authors]=await Promise.all([listItems(visible.map(l=>l.id)),people(visible.map(l=>l.owner_id))])
 return '<div class="listPage"><div class="line heading"><h2>'+tx('片单广场','Film lists')+'</h2>'+button('listCreate',icon('add')+' '+tx('创建片单','Create list'),'','primary')+'</div>'+listNav()+
 '<div class="listGrid">'+(visible.map(l=>{
 const titles=items.filter(i=>i.list_id===l.id).map(i=>find(i.title_id))
 const author=authors.get(l.owner_id)
 const count=titles.length+' '+tx('部作品',titles.length===1?'title':'titles')
 return '<article class="listTile"><a href="#lists/'+l.id+'"><div class="listCover">'+(titles.length?titles.slice(0,3).map(f=>art(f,'card')).join(''):icon('shelf'))+'</div></a><div class="listBy"><a href="#profile/'+l.owner_id+'">'+esc(author?.nickname||tx('用户','Member'))+'</a><span>'+count+(l.is_public?'':' · '+tx('私人','Private'))+'</span></div><a href="#lists/'+l.id+'"><strong>'+esc(l.name)+'</strong></a><p>'+esc(l.description)+'</p></article>'
 }).join('')||'<p class="listBlank">'+(id==='saved'?tx('还没有收藏片单','No saved lists yet.'):tx('暂无片单','No lists yet.'))+'</p>')+'</div></div>'
}
async function listDetail(id){
 if(!/^[0-9a-f-]{36}$/i.test(id))return '<p>404</p>'
 const l=await result(tbl('lists').select('*').eq('id',id).maybeSingle())
 if(!l)return '<p>'+tx('片单不可访问','List unavailable')+'</p>'
 const [items,accounts,saves]=await Promise.all([listItems([id]),people([l.owner_id]),me()?result(tbl('list_saves').select('list_id').eq('list_id',id)):[]])
 const own=l.owner_id===me()
 return listNav()+'<div class="listDetail"><h1>'+esc(l.name)+'</h1><div class="line">'+person(accounts.get(l.owner_id))+'<small>'+items.length+' '+tx('部作品','titles')+' · '+(l.is_public?tx('公开','Public'):tx('私人','Private'))+'</small></div><p>'+esc(l.description)+'</p><div class="line">'+
 (own?button('listEdit',tx('编辑','Edit'),id)+button('listDelete',tx('删除片单','Delete list'),id)+button('listChoose',icon('add')+' '+tx('添加作品','Add titles'),id,'primary'):button(saves.length?'listUnsave':'listSave',saves.length?tx('取消收藏','Unsave'):tx('收藏片单','Save list'),id,'primary'))+'</div>'+
 (items.map(i=>{const f=find(i.title_id);return '<div class="listEntry"><a class="row" href="#film/'+f.id+'">'+art(f)+'<div>'+f.title+'<small>'+f.year+' · '+f.creator+'</small></div></a>'+(own?button('listRemove',tx('移除','Remove'),id+':'+f.id):'')+'</div>'}).join('')||'<p>'+tx('暂无作品','No titles yet')+'</p>')+'</div>'
}
function listEditor(l={},titleId){
 return sheet(tx(l.id?'编辑片单':'创建片单',l.id?'Edit list':'Create list'),'<label>'+tx('片单名称','Name')+'<input name="name" maxlength="80" required value="'+esc(l.name||'')+'"></label><label>'+tx('简介','Description')+'<textarea name="description" maxlength="1000">'+esc(l.description||'')+'</textarea></label><label>'+tx('可见性','Visibility')+'<select name="visibility"><option value="public" '+(l.is_public?'selected':'')+'>'+tx('公开','Public')+'</option><option value="private" '+(!l.is_public?'selected':'')+'>'+tx('私人','Private')+'</option></select></label>',async v=>{
 const entry={name:v.name.trim(),description:v.description,is_public:v.visibility==='public'}
 if(l.id)await result(tbl('lists').update(entry).eq('id',l.id))
 else{
 const created=await result(tbl('lists').insert(entry).select('id').single())
 if(titleId!=null)await result(tbl('list_items').insert({list_id:created.id,title_id:titleId}))
 location.hash='lists/'+created.id
 }
 })
}
async function listAction(k,ref){
 if(!me()){panel('login');return}
 await profileReady
 const [id,extra]=ref.split(':')
 if(k==='listCreate')return listEditor()
 if(k==='listEdit')return listEditor(await result(tbl('lists').select('*').eq('id',id).single()))
 if(k==='listDelete'){
 if(confirm(tx('删除这个片单？','Delete this list?'))){await result(tbl('lists').delete().eq('id',id));location.hash='lists/mine'}return
 }
 if(k==='listAdd'){
 const own=await many(()=>tbl('lists').select('*').eq('owner_id',me()).order('created_at',{ascending:false}).order('id'))
 const items=await listItems(own.map(l=>l.id))
 const titleId=Number(id)
 if(!own.length)return listEditor({},titleId)
 const form=sheet(tx('添加到片单','Add to list'),'<label>'+tx('选择片单','Choose list')+'<select name="list">'+own.map(l=>'<option value="'+l.id+'" '+(items.some(i=>i.list_id===l.id&&i.title_id===titleId)?'disabled':'')+'>'+esc(l.name)+(items.some(i=>i.list_id===l.id&&i.title_id===titleId)?' ✓':'')+'</option>').join('')+'</select></label><button type="button" id="newList">'+tx('新建片单','New list')+'</button>',async v=>{if(v.list)await result(tbl('list_items').insert({list_id:v.list,title_id:titleId}))})
 form.querySelector('#newList').onclick=()=>listEditor({},titleId)
 return
 }
 if(k==='listChoose'){
 const existing=await listItems([id])
 return sheet(tx('添加作品','Add titles'),'<label>'+tx('选择作品','Choose title')+'<select name="title">'+films.filter(f=>!existing.some(i=>i.title_id===f.id)).map(f=>'<option value="'+f.id+'">'+f.title+'</option>').join('')+'</select></label>',async v=>{if(v.title)await result(tbl('list_items').insert({list_id:id,title_id:Number(v.title)}))})
 }
 if(k==='listRemove')await result(tbl('list_items').delete().eq('list_id',id).eq('title_id',Number(extra)))
 if(k==='listSave')await result(tbl('list_saves').insert({list_id:id}))
 if(k==='listUnsave')await result(tbl('list_saves').delete().eq('list_id',id).eq('user_id',me()))
 mountSocial()
}
const festivalMatch=(f,key)=>f.collection===key||(key==='WAIFF'&&[3,99].includes(f.id))
const festivalGroups=[
 ['Runway AI Film Festival','Runway AI 电影节','Runway AI Film Festival'],
 ['BIFAN','富川国际奇幻电影节','BIFAN'],
 ['Venice Critics’ Week','威尼斯电影节影评人周','Venice Critics’ Week'],
 ['AI for Good Film Festival','AI for Good 电影节','AI for Good Film Festival'],
 ['WAIFF','世界 AI 电影节','World AI Film Festival']
]
function festivalChart(a){
 a=[...a].sort((x,y)=>x.id-y.id)
 const choices=festivalGroups.filter(([key])=>a.some(f=>festivalMatch(f,key)))
 let selected=choices.find(([key])=>filter.festival===key)||choices[0]
 if(!selected)selected=['','','']
 const titles=a.filter(f=>festivalMatch(f,selected[0]))
 const edition=f=>selected[0]==='BIFAN'?Number(f.source.match(/sc_year=(\d{4})/)?.[1]||f.year):f.festivalYear||f.year
 const years=[...new Set(titles.map(edition))].sort((x,y)=>y-x)
 const year=years.includes(Number(filter.festivalYear))?Number(filter.festivalYear):years[0]
 const nav='<div class="festivalTabs"><button data-key="rank" class="'+(!filter.rank||filter.rank==='TOP 50'?'active':'')+'">TOP 50</button>'+choices.map(([key,cn,en])=>'<button data-festival="'+esc(key)+'" class="'+(filter.rank==='festivals'&&key===selected[0]?'active':'')+'">'+tx(cn,en)+'</button>').join('')+'<button data-key="rank" class="'+(filter.rank==='我的评分'?'active':'')+'">我的评分</button></div>'
 if(filter.rank!=='festivals')return nav+(!filter.rank||filter.rank==='TOP 50'?topChart(a):rows(a.filter(x=>get(x).score).sort((x,y)=>get(y).score-get(x).score),true))
 return nav+'<div class="festivalYears">'+years.map(y=>'<button data-festival-year="'+y+'" class="'+(y===year?'active':'')+'">'+y+' · '+titles.filter(f=>edition(f)===y).length+'</button>').join('')+'</div>'+titles.filter(f=>edition(f)===year).map(f=>{const award=selected[0]==='WAIFF'&&f.id===3?tx('最佳影片、最佳奇幻影片','Best Film, Best Fantasy Film'):selected[0]==='WAIFF'&&f.id===99?tx('最佳动作影片','Best Action Film'):f.award?awardLabel(f):tx('入选','Official selection');return '<a class="row" href="#film/'+f.id+'">'+art(f)+'<div>'+f.title+'<small>'+f.creator+'</small></div><span>'+esc(award)+'</span></a>'}).join('')
}
