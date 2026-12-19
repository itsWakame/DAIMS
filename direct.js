// Contributions reflect accepted user submissions. Reviewer identities never leave the database.
async function contributionRows(filters){
 return many(()=>rpc('contributions',filters))
}
async function profileContributions(id){
 const rows=await contributionRows({person:id})
 const titles=[...new Set(rows.map(x=>x.title_id))].map(find).filter(Boolean)
 return {count:titles.length,html:'<h2>'+icon('shelf')+tx('贡献的条目','Contributed titles')+'<span>'+titles.length+'</span></h2>'+
  (titles.length?'<div class="contributionList">'+titles.map(f=>'<a href="#film/'+f.id+'">'+art(f,'row')+'<div><strong>'+f.title+'</strong><small>'+f.year+' · '+tr(f.type)+'</small></div></a>').join('')+'</div>':'<p class="feedEmpty">'+tx('还没有通过审核的投稿','No accepted submissions yet')+'</p>')}
}
async function titleContributors(f){
 const rows=await contributionRows({film:f.id})
 const accounts=await people(rows.map(r=>r.contributor))
 return accounts.size?'<div class="titleContributors"><strong>'+tx('条目贡献者','Entry contributors')+'</strong>'+[...accounts.values()].map(person).join('')+'</div>':''
}

// Direct messages use a separate private table; system notifications remain unchanged.
let directUnread=0
const dmIcon=()=>icon('mail')
const dmLink=(id,label)=>'<a class="dmLink" href="#chat'+(id?'/'+id:'')+'">'+dmIcon()+label+'</a>'
function directBell(){
 const a=$('#directMessages')
 if(!a)return
 a.hidden=!me()
 a.title=tx('私信','Messages');a.setAttribute('aria-label',a.title)
 a.innerHTML=dmIcon()+(directUnread?'<b>'+Math.min(directUnread,99)+'</b>':'')
}
async function checkDirect(){
 const uid=me()
 if(!uid||document.hidden)return
 const {count,error}=await tbl('direct_messages').select('id',{head:true,count:'exact'}).eq('recipient',uid).is('read_at',null)
 if(uid===me()&&!error){directUnread=count||0;directBell()}
}
const chatId=id=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id||'')
async function conversationList(id){
 const rows=await many(()=>rpc('conversations'))
 const accounts=await people(rows.map(x=>x.peer))
 return rows.map(r=>{
  const p=accounts.get(r.peer)
  if(!p)return ''
  return '<a class="conversation '+(r.peer===id?'selected':'')+'" href="#chat/'+r.peer+'"'+(r.peer===id?' aria-current="page"':'')+'>'+avatar(p)+
   '<div><strong>'+esc(p.nickname)+'</strong><small>'+esc(r.body)+'</small></div>'+
   '<div class="dmMeta"><time datetime="'+esc(r.created_at)+'">'+esc(dmTime(r.created_at,true))+'</time>'+ (Number(r.unread)?'<b class="dmCount">'+Math.min(Number(r.unread),99)+'</b>':'')+'</div></a>'
 }).join('')||'<p class="dmEmpty">'+tx('暂无会话。可从其他用户主页发起私信。','No conversations yet. Start one from a member profile.')+'</p>'
}
async function threadSnapshot(id){
 const uid=me()
 const [rows,allowed]=await Promise.all([
  many(()=>tbl('direct_messages').select('*').or('and(sender.eq.'+uid+',recipient.eq.'+id+'),and(sender.eq.'+id+',recipient.eq.'+uid+')').order('created_at').order('id')),
  result(rpc('can_message',{target:id}))
 ])
 return {rows,allowed}
}
function dmTime(value,shortDate=false){
 const date=new Date(value),today=new Date()
 if(shortDate&&date.toDateString()!==today.toDateString())return date.toLocaleDateString(en?'en-GB':'zh-CN',{month:'short',day:'numeric'})
 return date.toLocaleTimeString(en?'en-GB':'zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false})
}
function messageMarkup(rows,peerName){
 let previousDay=''
 return rows.map(m=>{
  const date=new Date(m.created_at),day=date.toDateString()
  const section=day!==previousDay?'<div class="dmDay">'+esc(date.toLocaleDateString(en?'en-GB':'zh-CN',{year:'numeric',month:'long',day:'numeric'}))+'</div>':''
  previousDay=day
  const own=m.sender===me()
  return section+'<article class="dmMessage '+(own?'sent':'received')+'"><div class="dmMessageByline"><strong>'+esc(own?tx('我','You'):peerName)+'</strong><time datetime="'+esc(m.created_at)+'">'+esc(dmTime(m.created_at))+'</time></div><p>'+esc(m.body)+'</p></article>'
 }).join('')||'<p class="dmEmpty">'+tx('开始聊天','Start a conversation')+'</p>'
}
const waitHint=()=>tx('互相关注或收到对方回复后，即可继续发送消息。','You can send more messages after a reply or mutual follow.')
function composer(allowed){
 return '<form class="dmComposer"><p class="dmHint">'+(allowed?'':waitHint())+'</p><textarea name="dmBody" maxlength="4000" rows="3" required placeholder="'+tx('输入消息…','Write a message…')+'" '+(allowed?'':'disabled')+'></textarea><div><span role="status"></span><button class="primary" '+(allowed?'':'disabled')+'>'+tx('发送','Send')+' '+icon('send')+'</button></div></form>'
}
async function chatPage(id){
 if(!me())return button('login',tx('登录后发送私信','Sign in to message'))
 if(id&&(!chatId(id)||id===me()))id=''
 await profileReady
 const list=await conversationList(id)
 let panel=''
 if(id){
  const [accounts,snapshot]=await Promise.all([people([id]),threadSnapshot(id)])
  const peer=accounts.get(id)
  if(peer)panel='<div class="dmThread" data-peer="'+id+'" data-peer-name="'+esc(peer.nickname)+'"><div class="dmThreadHeader"><a class="dmLink" href="#chat">'+icon('back')+tx('会话','Conversations')+'</a>'+person(peer)+'</div><div class="dmHistory">'+messageMarkup(snapshot.rows,peer.nickname)+'</div>'+composer(snapshot.allowed)+'</div>'
 }
 return '<div class="dmPage"><div class="dmHeading"><h2>'+tx('私信','Messages')+'</h2><a href="#members">'+icon('members')+' '+tx('找人','Find members')+'</a><a href="#messages">'+icon('bell')+' '+tx('系统消息','Notifications')+'</a></div><div class="dmLayout '+(panel?'hasThread':'')+'"><aside class="dmConversations">'+list+'</aside>'+panel+'</div></div>'
}
let dmUpdating=false
async function refreshDirect(){
 if(dmUpdating||document.hidden||!me()||routeHash().split('/')[0]!=='#chat')return
 const container=$('.dmPage'),peer=container?.querySelector('.dmThread')?.dataset.peer
 if(!container)return
 dmUpdating=true
 const uid=me()
 try{
  const list=await conversationList(peer)
  if(!container.isConnected||uid!==me())return
  container.querySelector('.dmConversations').innerHTML=list
  if(!peer)return
  const {rows,allowed}=await threadSnapshot(peer)
  if(!container.isConnected||uid!==me())return
  const history=container.querySelector('.dmHistory'),form=container.querySelector('.dmComposer')
  const atBottom=history.scrollHeight-history.scrollTop-history.clientHeight<70
  const markup=messageMarkup(rows,container.querySelector('.dmThread').dataset.peerName)
  if(history.innerHTML!==markup){history.innerHTML=markup;if(atBottom)history.scrollTop=history.scrollHeight}
  if(!form.dataset.sending){
   form.querySelector('textarea').disabled=!allowed
   form.querySelector('button').disabled=!allowed
   form.querySelector('.dmHint').textContent=allowed?'':waitHint()
  }
  const unreadIds=rows.filter(m=>m.recipient===uid&&!m.read_at).map(m=>m.id)
  if(unreadIds.length){
   for(let i=0;i<unreadIds.length;i+=100)await result(rpc('read_messages',{target:peer,message_ids:unreadIds.slice(i,i+100)}))
   if(container.isConnected){container.querySelector('.dmConversations').innerHTML=await conversationList(peer);checkDirect()}
  }
 }catch(err){console.warn('Direct messages:',err.message)}
 finally{dmUpdating=false}
}
function mountDirect(){
 const history=$('.dmHistory')
 if(history)history.scrollTop=history.scrollHeight
 refreshDirect()
}
main.addEventListener('submit',async e=>{
 const form=e.target.closest('.dmComposer')
 if(!form)return
 e.preventDefault()
 if(form.dataset.sending)return
 const peer=form.closest('.dmThread').dataset.peer,area=form.querySelector('textarea'),send=form.querySelector('button'),status=form.querySelector('[role=status]')
 const body=area.value.trim()
 if(!body)return
 form.dataset.sending='1';send.disabled=true;area.disabled=true;status.textContent=''
 try{
  await result(rpc('send_message',{target:peer,content:body}))
  area.value=''
 }catch(err){status.textContent=err.message==='DM_WAIT_FOR_REPLY'?waitHint():tx('发送失败，请重试。','Could not send. Try again.')}
 finally{
  delete form.dataset.sending
  if(form.isConnected){send.disabled=false;area.disabled=false;await refreshDirect();if(!area.disabled)area.focus()}
 }
})
setInterval(()=>{if(me()&&!document.hidden)checkDirect()},30000)
setInterval(refreshDirect,6000)
