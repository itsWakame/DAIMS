let roles=new Map(), owner=false, unread=0, watch={}, postScores=new Map(), threadPosts=new Map()
const md=window.markdownit({html:false,breaks:true,linkify:false})
const renderImage=md.renderer.rules.image
md.renderer.rules.image=(tokens,i,...args)=>{
 tokens[i].attrSet('loading','lazy')
 tokens[i].attrSet('referrerpolicy','no-referrer')
 return renderImage(tokens,i,...args)
}
md.validateLink=url=>/^https?:\/\//i.test(url)
md.renderer.rules.link_open=(tokens,i,opts,env,self)=>{
 tokens[i].attrSet('rel','nofollow ugc noreferrer noopener')
 tokens[i].attrSet('target','_blank')
 return self.renderToken(tokens,i,opts)
}
const markdown=value=>'<div class="prose">'+md.render(value||'')+'</div>'
function localEntries(){
 return films.filter(f=>!watch[f.id]&&['想看','在看','看过'].includes(db[f.id]?.status)).map(f=>({user_id:me(),title_id:f.id,status:db[f.id].status}))
}
function importControl(){
 return localEntries().length?button('importList',tx('导入本机片单','Import local list')):''
}
function quoteText(value){
 const el=document.createElement('div')
 el.innerHTML=md.render(value.slice(0,500))
 return esc(el.textContent.replace(/\s+/g,' ').trim().slice(0,130))
}
function editor(area){
 const frame=document.createElement('div')
 frame.className='editor'
 area.replaceWith(frame)
 const tools=document.createElement('div'),out=document.createElement('div')
 tools.className='formatting'
 out.className='previewBody'
 out.hidden=true
 frame.append(tools,area,out)
 const tool=(label,hint,fn)=>{
 const b=document.createElement('button')
 b.type='button';b.innerHTML=label;b.title=hint;b.setAttribute('aria-label',hint)
 b.onclick=e=>{e.preventDefault();fn()}
 tools.append(b)
 return b
 }
 function wrap(a,b=''){
 const i=area.selectionStart,j=area.selectionEnd
 const selected=area.value.slice(i,j)||tx('文字','Text')
 area.setRangeText(a+selected+b,i,j)
 area.focus();area.setSelectionRange(i+a.length,i+a.length+selected.length)
 area.dispatchEvent(new Event('input'))
 }
 const selected=()=>area.value.slice(area.selectionStart,area.selectionEnd)
 function insert(text,start=0,length=text.length,block=false){
 const i=area.selectionStart,j=area.selectionEnd
 const before=block&&i?'\n\n'.slice((area.value.slice(0,i).match(/\n*$/)[0]).length):''
 const after=block&&j<area.value.length?'\n\n'.slice(area.value.slice(j).match(/^\n*/)[0].length):''
 area.setRangeText(before+text+after,i,j)
 area.focus()
 const pos=i+before.length+start
 area.setSelectionRange(pos,pos+length)
 area.dispatchEvent(new Event('input'))
 }
 function lines(prefix){
 const text=(selected()||tx('文字','Text')).split('\n').map((line,i)=>prefix(i)+line).join('\n')
 const n=prefix(0).length
 insert(text,n,text.length-n,true)
 }
 function link(image){
 const value=selected(),isUrl=/^https?:\/\/\S+$/i.test(value)
 const url=isUrl?value:'https://'
 const label=isUrl||!value?(image?tx('图片说明','Alt text'):tx('链接文字','Link text')):value
 const left=(image?'![':'[')+label+']('
 insert(left+url+')',isUrl?+image+1:left.length,isUrl?label.length:url.length)
 }
 const svg=path=>'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="'+path+'"/></svg>'
 tool('<strong>B</strong>',tx('加粗','Bold'),()=>wrap('**','**'))
 tool('<em>I</em>',tx('斜体','Italic'),()=>wrap('*','*'))
 tool('<s>S</s>',tx('删除线','Strikethrough'),()=>wrap('~~','~~'))
 const heading=document.createElement('select')
 heading.title=tx('标题级别','Heading level')
 heading.setAttribute('aria-label',heading.title)
 heading.add(new Option(tx('标题','Heading'),''))
 for(let i=1;i<=6;i++)heading.add(new Option('H'+i,i))
 heading.onchange=()=>{
 if(!heading.value)return
 const prefix='#'.repeat(+heading.value)+' '
 heading.value=''
 lines(()=>prefix)
 }
 tools.append(heading)
 tool(icon('link'),tx('链接','Link'),()=>link(false))
 tool(svg('M2 3h20v18H2z M2 17l6-6 4 4 4-5 6 7 M8 7a1 1 0 1 0 .01 0'),tx('插图','Image'),()=>link(true))
 tool(icon('quote'),tx('引用','Quote'),()=>lines(()=>'> '))
 tool(icon('list'),tx('无序列表','Bulleted list'),()=>lines(()=>'- '))
 tool(svg('M9 6h13M9 12h13M9 18h13M2 4l2-1v6M2 15c0-3 5-3 3 0l-3 4h4'),tx('有序列表','Numbered list'),()=>lines(i=>(i+1)+'. '))
 tool(icon('code'),tx('行内代码','Inline code'),()=>wrap('\x60','\x60'))
 tool(svg('M2 3h20v18H2z M9 8l-4 4 4 4m6-8 4 4-4 4'),tx('代码块','Code block'),()=>{
 const code=selected()||tx('代码','Code')
 const fence='\x60'.repeat(Math.max(3,...(code.match(/\x60+/g)||[]).map(x=>x.length+1)))
 insert(fence+'\n'+code+'\n'+fence,fence.length+1,code.length,true)
 })
 tool(svg('M2 3h20v18H2z M2 9h20M2 15h20M12 9v12'),tx('表格','Table'),()=>{
 const name=tx('表头','Header'),cell=tx('内容','Cell')
 insert('| '+name+' | '+name+' |\n| --- | --- |\n| '+cell+' | '+cell+' |',2,name.length,true)
 })
 const toggle=tool(tx('预览','Preview'),tx('预览','Preview'),()=>{
 out.hidden=!out.hidden;area.hidden=!out.hidden
 out.innerHTML=out.hidden?'':markdown(area.value)
 toggle.title=toggle.textContent=out.hidden?tx('预览','Preview'):tx('编辑','Write')
 toggle.setAttribute("aria-label",toggle.title)
 for(const b of tools.children)if(b!==toggle)b.disabled=!out.hidden
 if(out.hidden)area.focus()
 })
 area.addEventListener('invalid',()=>{if(area.hidden)toggle.click()})
 area.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&['b','i'].includes(e.key.toLowerCase())){
 e.preventDefault();tools.children[e.key.toLowerCase()==='b'?0:1].click()
 }
 })
 return frame
}
function badge(id){
 const role=roles.get(id)
 return role?'<span class="roleTag">'+(role==='owner'?tx('站主','Owner'):tx('管理员','Admin'))+'</span>':''
}
function roleControl(id){
 if(!owner||id===me())return ''
 const enabled=roles.get(id)==='admin'
 return button(enabled?'demote':'promote',enabled?tx('撤销管理员','Remove admin'):tx('设为管理员','Make admin'),id)
}
async function syncRoles(){
 const uid=me()
 const rows=await result(tbl('roles').select('person,kind'))
 if(uid!==me())return
 roles=new Map(rows.map(r=>[r.person,r.kind]))
 owner=roles.get(me())==='owner';admin=roles.has(me());mountSocial()
}
function stamp(time){
 const d=new Date(time)
 return '<time datetime="'+d.toISOString()+'">'+d.toLocaleString(en?'en-GB':'zh-CN',{year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false})+'</time>'
}
function bell(){
 const el=$('#notices')
 el.hidden=!me();el.title=tx('系统消息','Notifications');el.setAttribute('aria-label',el.title)
 directBell()
 el.innerHTML=icon('bell')+(unread?'<b>'+Math.min(99,unread)+'</b>':'')
}
async function checkInbox(){
 const uid=me()
 if(!uid||document.hidden)return
 const {count,error}=await tbl('messages').select('id',{count:'exact',head:true}).eq('recipient',uid).eq('seen',false)
 if(uid===me()&&!error){if(count>unread&&!admin)syncRoles().catch(()=>{});unread=count||0;bell()}
}
async function notices(){
 if(!me())return button('login',tx('登录','Sign in'))
 const rows=await many(()=>tbl('messages').select('*').eq('recipient',me()).order('created_at',{ascending:false}).order('id'))
 const labels={topic:tx('你的讨论获赞了','Your topic got an upvote'),reply:tx('你的回复获赞了','Your reply got an upvote'),review:tx('你的评论获赞了','Your review got an upvote'),accepted:tx('投稿已收录','Submission accepted'),declined:tx('投稿已退回','Submission returned'),admin:tx('你已成为管理员','You are now an administrator')}
 return '<div class="line heading"><h2>'+tx('系统消息','Notifications')+'</h2>'+dmLink('',tx('私信','Messages'))+(rows.some(r=>!r.seen)?button('markAll',tx('全部已读','Mark all read')):'')+'</div>'+rows.map(r=>'<a class="notice '+(r.seen?'':'fresh')+'" href="#'+esc(r.destination)+'" data-message="'+r.id+'"><strong>'+labels[r.kind]+'</strong>'+stamp(r.created_at)+'<span>'+esc(r.detail)+'</span></a>').join('')+(!rows.length?'<p>'+tx('暂无消息','No notifications yet')+'</p>':'')
}
main.addEventListener('click',async e=>{
 const id=e.target.closest('[data-message]')?.dataset.message
 if(id){await tbl('messages').update({seen:true}).eq('id',id);checkInbox()}
})
setInterval(()=>{if(me()&&!document.hidden){checkInbox();if(location.hash==='#messages')mountSocial()}},45000)
async function loadScores(items){
 const ids=items.map(x=>x.id)
 if(!ids.length)return
 const rows=await result(rpc('post_scores',{ids})).catch(()=>[])
 for(const id of ids)postScores.delete(id)
 rows.forEach(r=>postScores.set(r.post_id,r))
}
function postControls(t){
 const score=postScores.get(t.id)||{}
 return '<div class="postVotes">'+[1,-1].map(n=>'<button type="button" data-act="postvote" data-ref="'+t.id+':'+n+'" aria-pressed="'+(score.mine===n)+'" aria-label="'+(n===1?tx('赞','Upvote'):tx('踩','Downvote'))+'" '+(me()===t.author?'disabled':'')+'>'+icon(n===1?'up':'down')+' '+(n===1?score.ups||0:score.downs||0)+'</button>').join('')+'</div>'
}
async function board(id,eventId){
 const f=id&&find(id)
 if(id&&!f)return '404'
 const events=f?null:await many(()=>tbl('events').select('id,name,prize,starts_at,ends_at'+(eventId?',body':'')).order('ends_at',{ascending:false}).order('id')).catch(()=>null)
 if(eventId&&!events?.some(e=>e.id===eventId))return '404'
 const hub=f?'':events?await eventSection(events,eventId):'<p>'+tx('活动暂不可用','Events unavailable')+'</p>'
 const items=await many(()=>{const req=tbl('posts').select('id,subject,parent,author,created_at,title_id'+(events?',event_id':'')).order('created_at',{ascending:false}).order('id');return f?req.eq('title_id',f.id):req})
 const roots=items.filter(t=>(!eventId||t.event_id===eventId)&&!t.parent&&(t.title_id==null||find(t.title_id)))
 const [accounts]=await Promise.all([people(roots.map(t=>t.author)),loadScores(roots)])
 const counts=new Map()
 items.forEach(x=>counts.set(x.parent,(counts.get(x.parent)||0)+1))
 return hub+'<div class="forum"><div class="line heading"><h2>'+ (eventId?tx('参与文章','Entries'):f?tx('作品讨论','Title discussion'):tx('全部讨论','All discussions'))+'<small>'+roots.length+'</small></h2>'+(eventId?'':button('topic',icon('add')+' '+(f?tx('发起作品讨论','New title topic'):tx('发起全站讨论','New global topic')),id||'','primary'))+'</div>'+
 (roots.map(t=>'<div class="topicRow"><div class="byline">'+person(accounts.get(t.author))+stamp(t.created_at)+'</div><a class="subject" href="#thread/'+t.id+'">'+esc(t.subject)+'</a><div class="scope">'+(t.event_id?'<a href="#event/'+t.event_id+'">'+esc(events.find(e=>e.id===t.event_id)?.name||tx('活动','Event'))+'</a>':t.title_id==null?tx('全站','Global'):titleLink(t.title_id))+'</div><div class="activity">'+postControls(t)+'<a class="count" href="#thread/'+t.id+'">'+icon('bubble')+' '+(counts.get(t.id)||0)+'</a></div></div>').join('')||'<div class="emptyBoard">'+icon('bubble')+'<p>'+tx('还没有讨论','No topics yet')+'</p></div>')+'</div>'
}
async function thread(id){
 const root=await result(tbl('posts').select('*').eq('id',id).is('parent',null).single())
 if(root.title_id!=null&&!find(root.title_id))return '404'
 const replies=await many(()=>tbl('posts').select('*').eq('parent',id).order('created_at').order('id'))
 const posts=[root,...replies]
 const [accounts]=await Promise.all([people(posts.map(t=>t.author)),loadScores(posts)])
 const lookup=new Map(posts.map(t=>[t.id,t]))
 threadPosts=lookup
 const show=t=>{
 const quote=lookup.get(t.reply_to)
 return '<div id="post-'+t.id+'" class="postItem '+(t.parent?'':'leadPost')+'"><div class="byline">'+person(accounts.get(t.author))+stamp(t.created_at)+'</div>'+
 (quote?'<button class="quoted" data-act="jump" data-ref="'+quote.id+'">'+icon('back')+' <strong>'+esc(accounts.get(quote.author)?.nickname)+'</strong> '+quoteText(quote.body)+'</button>':'')+
 markdown(t.body)+'<div class="postFoot">'+postControls(t)+button('reply',icon('bubble')+' '+tx('回复','Reply'),t.id)+
 (owner||t.author===me()?button(t.parent?'deleteReply':'deleteTopic',tx('删除','Delete'),t.id+':'+(t.title_id??''),'push'):'')+'</div></div>'
 }
 return '<div class="thread"><a href="#'+(root.event_id?'event/'+root.event_id:root.title_id==null?'board':'film/'+root.title_id)+'">'+icon('back')+' '+(root.event_id?tx('返回活动','Back to event'):root.title_id==null?tx('全部讨论','All discussions'):find(root.title_id).title)+'</a><h1>'+esc(root.subject)+'</h1>'+show(root)+'<h3>'+tx('回复','Replies')+' · '+replies.length+'</h3>'+replies.map(show).join('')+'</div>'
}
function eligible(f){return ['在看','看过'].includes(get(f).status)}
async function setStatus(f,status){
 if(!me()){save(f,{status});render();return}
 if(busy)return
 busy=true
 try{
 const who=me()
 await result(status?tbl('watch').upsert({user_id:who,title_id:f.id,status},{onConflict:'user_id,title_id'}):tbl('watch').delete().eq('user_id',who).eq('title_id',f.id))
 if(me()===who){watch[f.id]=status;render()}
 }catch(e){alert(tx('片单未保存','Could not update your list'))}
 finally{busy=false}
}
document.addEventListener('error',e=>{
 const img=e.target
 if(img.tagName!=='IMG'||!img.closest('main')||img.classList.contains('avatar'))return
 if(img.hasAttribute('srcset')){img.removeAttribute('srcset');return}
 const f=films.find(f=>img.getAttribute('src')===f.img)
 const local=bundledTitles.get(f?.id)
 const alt=local?.source===f?.source?local?.img:null
 if(alt&&alt!==img.getAttribute('src')&&!img.dataset.fallback){img.dataset.fallback='1';img.src=alt;return}
 const box=document.createElement('div');box.className='cover missing';box.textContent=img.alt||f?.title||'DAIMS';img.replaceWith(box)
},true)
