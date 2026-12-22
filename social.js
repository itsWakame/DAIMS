// Social routes use the same Supabase session as the catalog.
let admin=false, socialEpoch=0, hot=true, profileReady=Promise.resolve()
const tbl=k=>api.from('daims_'+k)
const rpc=(k,args)=>api.rpc('daims_'+k,args)
async function result(request){
 const {data,error}=await request
 if(error)throw error
 return data
}
function syncIdentity(){
 const id=user?.id
 admin=owner=false;unread=0;directUnread=0;directBell();watch={};postScores.clear();bell()
 syncRoles().catch(()=>{})
 if(!id){profileReady=Promise.resolve();return}
 profileReady=result(tbl('profiles').upsert({id,nickname:String(user.user_metadata?.nickname||'').trim().slice(0,40)||'DAIMS '+id.slice(0,6)},{onConflict:'id',ignoreDuplicates:true}))
 profileReady.catch(()=>{})
 checkInbox();checkDirect()
}
const dateOf=t=>new Date(t).toLocaleDateString(en?'en-US':'zh-CN')
const button=(key,label,val='',style='')=>`<button type="button" data-act="${key}" data-ref="${esc(val)}" class="${style}">${label}</button>`
const titleLink=id=>find(id)?'<a href="#film/'+Number(id)+'">'+find(id).title+'</a>':''
const me=()=>user?.id
const avatar=p=>p?.avatar?.startsWith('data:image/jpeg;base64,')?'<img class="avatar" src="'+esc(p.avatar)+'" alt="">':'<i class="avatar">'+esc(Array.from(p?.nickname||'D')[0])+'</i>'
const person=p=>p?`<a class="person" href="#profile/${p.id}">${avatar(p)}${esc(p.nickname)}${badge(p.id)}</a>`:'DAIMS'
const withBody=c=>c.spoiler?'<details><summary>'+tx('含剧透 · 展开评论','Spoiler · Show review')+'</summary>'+markdown(c.body)+'</details>':markdown(c.body)
async function people(ids){
 const map=new Map(),all=[...new Set(ids)].filter(Boolean)
 for(let i=0;i<all.length;i+=50){
 const rows=await result(tbl('profiles').select('*').in('id',all.slice(i,i+50)))
 rows.forEach(p=>map.set(p.id,p))
 }
 return map
}
async function many(build){
 let rows=[]
 for(let i=0;;i+=100){
 const page=await result(build().range(i,i+99))
 rows.push(...page)
 if(page.length<100)return rows
 }
}
let shownReviews=new Map()
function review(c,profile){
 shownReviews.set(c.id,c)
 const own=c.author===me()
 return `<div class="entry"><div class="line">${profile?titleLink(c.title_id):person(c.profile)} <b>${icon('star')} ${c.score}</b><small>${dateOf(c.created_at)}</small></div>${withBody(c)}
 <div class="line">${[1,-1].map(n=>button('vote',(icon(n===1?'up':'down')+' ')+(n===1?c.ups:c.downs),c.id+':'+n,c.mine===n?'marked':'')).join('')}
 ${own?button('edit',tx('编辑','Edit'),c.id):''}${own?button('remove',tx('删除','Delete'),c.id):''}</div></div>`
}
async function filmSocial(f){
 const data=await many(()=>rpc('comments',{film:f.id,newest:!hot}))
 const authors=await people(data.map(c=>c.author))
 const own=data.find(c=>c.author===me())
 const write=own?button('edit',tx('编辑评论','Edit review'),own.id):votes[f.id]?button('write',tx('写评论','Review'),f.id,'primary'):me()?tx('评分后可评论','Rate to review'):button('login',tx('登录评分','Sign in to rate'))
 return `<div class="reviewBlock"><div class="line heading"><h2>${tx('评论','Reviews')}<small>${data.length}</small></h2><div class="manageActions">${admin?button('modify',tx('编辑作品','Edit title'),f.id):''}${owner?button('retire',tx('下架作品','Remove title'),f.id):''}</div></div>
 <div class="line sortLine">${button('hot',tx('最热','Top'),'',hot?'marked':'')}${button('new',tx('最新','Latest'),'',hot?'':'marked')}<div class="push">${write}</div></div>
 ${data.map(c=>review({...c,profile:authors.get(c.author)})).join('')||'<div class="emptyBoard">'+icon('star')+'<p>'+tx('还没有评论','No reviews yet')+'</p></div>'}</div>`
}
async function participation(id){
 const mine=await many(()=>tbl('posts').select('id,parent,created_at').eq('author',id).order('created_at',{ascending:false}).order('id'))
 const latest=new Map()
 for(const post of mine){
 const key=post.parent||post.id
 if(!latest.has(key))latest.set(key,post.created_at)
 }
 const ids=Array.from(latest.keys()),threads=new Map()
 for(let i=0;i<ids.length;i+=50){
 const rows=await result(tbl('posts').select('id,subject,title_id,author').in('id',ids.slice(i,i+50)))
 rows.forEach(t=>threads.set(t.id,t))
 }
 const rows=ids.map(k=>threads.get(k)).filter(t=>t&&(t.title_id==null||find(t.title_id)))
 return '<h2>'+icon('bubble')+tx('参与的讨论','Discussions')+'<span>'+rows.length+'</span></h2><div class="participation">'+(rows.map(t=>'<div class="profileTopic"><a href="#thread/'+t.id+'">'+esc(t.subject)+'</a><div><span>'+(t.author===id?tx('发起','Started'):tx('回复','Replied'))+' · '+dateOf(latest.get(t.id))+'</span><span>'+(t.title_id==null?tx('全站','Global'):titleLink(t.title_id))+'</span></div></div>').join('')||'<p class="feedEmpty">'+tx('还没有参与讨论','No discussions yet.')+'</p>')+'</div>'
}
async function profilePage(id){
 if(!id&&!me())return button('login',tx('登录','Sign in'))
 id=id||me()
 const self=id===me()
 if(self)await profileReady
 const [p,history,comments,following,followers,discussionList,contributions,reviewCount]=await Promise.all([
 result(tbl('profiles').select('*').eq('id',id).single()),
 many(()=>rpc('history',{person:id})),many(()=>rpc('comments',{person:id,newest:true})),
 many(()=>tbl('follows').select('following').eq('follower',id).order('following')),
 many(()=>tbl('follows').select('follower').eq('following',id).order('follower')),participation(id),
 profileContributions(id).catch(()=>null),roles.has(id)?result(rpc("review_count",{person:id})).catch(()=>null):null])
 const followed=followers.some(x=>x.follower===me())
 const mean=history.length?(history.reduce((s,x)=>s+x.score,0)/history.length).toFixed(1):'—'
 const action=self?button('settings',tx('编辑资料','Edit profile'))+button('password',tx('修改密码','Password'))+button('logout',tx('退出','Sign out'))+importControl():button(followed?'unfollow':'follow',followed?tx('取消关注','Unfollow'):tx('关注','Follow'),id,'primary')+(me()?dmLink(id,tx('私信','Message')):'')
 const metrics=[[history.length,tx('评分','Ratings')],[mean,tx('平均分','Mean')],[comments.length,tx('评论','Reviews')],[comments.reduce((n,c)=>n+Number(c.ups),0),tx('获赞','Upvotes')]]
 if(contributions)metrics.push([contributions.count,tx('贡献条目','Contributions')])
 if(reviewCount!=null)metrics.push([reviewCount,tx('审核投稿','Reviewed')])
 return `<div class="memberProfile"><div class="profile"><div class="line">${avatar(p)}<div><h1>${esc(p.nickname)} ${badge(id)}</h1><small>${p.registered_at?tx('注册于 ','Joined ')+dateOf(p.registered_at):''}</small><p>${esc(p.bio)}</p></div></div>
 <div class="line profileCounts">${button('following',following.length+tx(' 关注',' following'),id)}${button('followers',followers.length+tx(' 粉丝',' followers'),id)}</div><div class="line profileActions">${action}${roleControl(id)}</div></div>
 <div class="metrics">${metrics.map(([v,k])=>'<div><strong>'+v+'</strong><small>'+k+'</small></div>').join('')}</div>
 <div class="profileTools">${self?'<a href="#submissions">'+icon('paper')+' '+tx('我的投稿','My submissions')+ '</a><a href="#lists/mine">'+icon('shelf')+' '+tx('我的片单','My lists')+'</a>'+dmLink('',tx('私信','Messages')):''}${self&&admin?'<a class="primary" href="#moderate">'+icon('checklist')+' '+tx('管理投稿','Review submissions')+ '</a> '+(owner?button('addTitle',icon('add')+tx(' 添加作品',' Add title'),'','primary'):'')+'<a href="#admin">'+icon('shelf')+' '+tx('管理作品','Manage catalog')+ '</a>':''}<a href="#members">${icon('members')} ${tx('找人','Find members')}</a></div>
 <div class="profileFeed"><div class="profileSide">${contributions?'<section>'+contributions.html+'</section>':''}<section>${discussionList}</section></div><section>
 <h2>${icon('star')}${tx('评价历史','Activity')}<span>${history.length}</span></h2>
 ${history.map(x=>{const c=comments.find(r=>r.title_id===x.title_id);return c?review(c,true):'<div class="entry line">'+titleLink(x.title_id)+' <b>'+icon('star')+' '+x.score+'</b><small>'+dateOf(x.rated_at)+'</small></div>'}).join('')||'<p class="feedEmpty">'+tx('还没有评分或评论','No ratings or reviews yet.')+'</p>'}</section></div></div>`
}
function mountSocial(){
 const root=$('#social'),epoch=++socialEpoch
 if(!root)return
 const [p,id]=routeHash().slice(1).split('/')
 shownReviews=new Map()
 root.textContent=tx('加载中','Loading')
 ;(async()=>{
 let html=''
 if(p==='film'){const blocks=await Promise.allSettled([titleContributors(find(id)).catch(()=>''),filmSocial(find(id)),board(id)]);html='<div class="filmSocial">'+blocks.map(x=>x.status==='fulfilled'?x.value:'<p>'+tx('暂时无法加载','Unavailable')+'</p>').join('')+'</div>'}
 if(p==='lists')html=await listsPage(id)
 if(p==='messages')html=await notices()
 if(p==='chat')html=await chatPage(id)
 if(p==='profile')html=await profilePage(id)
 if(p==='board')html=await board()
 if(p==='event')html=await board(null,id)
 if(p==='thread')html=await thread(id)
 if(p==='members'){
 const list=await many(()=>tbl('profiles').select('*').order('registered_at',{ascending:true,nullsFirst:false}).order('id'))
 const rank=person=>roles.get(person.id)==='owner'?0:roles.get(person.id)==='admin'?1:2
 list.sort((a,b)=>rank(a)-rank(b))
 html='<h2>'+tx('用户','Members')+'</h2><div class="people">'+list.map(person).join('')+'</div>'
 }
 if(p==='moderate'||p==='submissions')html=await submissions(p==='moderate',id)
 if(p==='admin'&&admin){
   const rows=await many(()=>tbl('titles').select('id,metadata').order('id'))
   if(epoch!==socialEpoch)return
   pendingOrigins.clear()
   for(const record of rows){
     if(withdrawn.has(record.id)||approvedOrigin(record.id,record.metadata))continue
     const f=readTitle(record)
     present(f)
     pendingOrigins.set(f.id,f)
   }
 }
 if(p==='admin')html=admin?'<a class="primary" href="#moderate">'+icon('open')+' '+tx('管理投稿','Review submissions')+ '</a> '+(owner?button('addTitle',tx('添加作品','Add title'),'','primary'):'')+(pendingOrigins.size?'<h3>'+tx('待核实来源','Source review')+' · '+pendingOrigins.size+'</h3>'+[...pendingOrigins.values()].map(f=>'<div class="entry line">'+f.title+' · '+f.creator+button('modify',tx('核对来源','Review'),f.id)+(owner?button('retire',tx('下架','Remove'),f.id):'')+'</div>').join('')+'<h3>'+tx('已收录','Published')+'</h3>':'')+films.map(f=>'<div class="entry line">'+titleLink(f.id)+button('modify',tx('编辑','Edit'),f.id)+(owner?button('retire',tx('下架','Remove'),f.id):'')+'</div>').join(''):'403'
 if(epoch===socialEpoch){root.innerHTML=html;publicLinks();if(p==='chat')mountDirect()}
 })().catch(err=>{if(epoch===socialEpoch){root.innerHTML='<p>'+tx('暂时无法加载','Unavailable')+'</p>'+(me()&&p==='profile'?button('password',tx('修改密码','Password'))+button('logout',tx('退出','Sign out')):'');console.warn(err.message)}})
}
function sheet(title,fields,save){
 dialog.innerHTML='<button id="close" aria-label="Close" type="button">' +icon('close')+ '</button><h2>'+title+'</h2><form>'+fields+(save?'<button class="primary">'+tx('确认','Confirm')+'</button>':'')+'</form><p role="status"></p>'
 dialog.querySelector('#close').onclick=()=>dialog.close()
 if(!dialog.open)dialog.showModal()
 const form=dialog.querySelector('form')
 form.onsubmit=async e=>{
 e.preventDefault()
 if(!save)return
 const b=form.querySelector('.primary')
 b.disabled=true
 try{
 const message=await save(Object.fromEntries(new FormData(form)))
 dialog.close()
 if(message)alert(message)
 mountSocial()
 }catch(err){dialog.querySelector('[role=status]').textContent=err.message}
 finally{b.disabled=false}
 }
 editTools(form,form.querySelector('[name=body]')?tx('提交','Submit'):tx('保存','Save'))
 return form
}
async function resizeAvatar(file){
 if(!file.type.startsWith('image/')||file.size>8e6)throw Error(tx('请选择 8 MB 以内的图片','Choose an image under 8 MB'))
 const img=await createImageBitmap(file),size=Math.min(img.width,img.height)
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=192
 canvas.getContext('2d').drawImage(img,(img.width-size)/2,(img.height-size)/2,size,size,0,0,192,192)
 img.close()
 return canvas.toDataURL('image/jpeg',.86)
}
const fieldSocial=(name,label,attrs='')=>'<label>'+label+'<input required name="'+name+'" '+attrs+'></label>'
const textBox=(val='')=>'<textarea name="body" required rows="8" placeholder="'+tx('写下你的想法…','Write your thoughts…')+'">'+esc(val)+'</textarea>'
async function act(k,ref){
 if(k.startsWith('list'))return listAction(k,ref)
 const [id,extra]=ref.split(':'),c=shownReviews.get(id)
 if(k==='jump'){const el=document.getElementById('post-'+id);if(el){el.scrollIntoView({block:'center',behavior:'smooth'});el.animate([{background:'var(--tint)'},{background:'transparent'}],{duration:1400})}return}
 if(k==='hot'||k==='new'){hot=k==='hot';mountSocial();return}
 if(k==='following'||k==='followers'){
 const out=k==='following',rows=await many(()=>tbl('follows').select('*').eq(out?'follower':'following',id).order(out?'following':'follower'))
 sheet(out?tx('关注','Following'):tx('粉丝','Followers'),[...(await people(rows.map(r=>out?r.following:r.follower))).values()].map(person).join('<br>')||'—')
 return
 }
 if(!me()){afterLogin=false;panel('login');return}
 if(k==='eventCreate'||k==='eventEnter')return eventEditor(k,id)
 if(k==='importList'){
 const rows=localEntries()
 if(!rows.length)return
 if(!confirm(tx('将这台设备未登录时的片单合并到你的账号？已有状态会保留。','Merge this device’s list into your account? Existing entries will be kept.')))return
 await result(tbl('watch').upsert(rows,{onConflict:'user_id,title_id',ignoreDuplicates:true}))
 await refresh();return
 }
 if(k==='markAll'){await result(tbl('messages').update({seen:true}).eq('recipient',me()).eq('seen',false));checkInbox();mountSocial();return}
 if(owner&&['promote','demote'].includes(k)){
 const enabled=k==='promote'
 if(confirm(enabled?tx('将这位用户设为管理员？','Grant this member admin access?'):tx('撤销这位用户的管理员权限？','Remove admin access?'))){
 await result(rpc('set_admin',{target:id,enabled}));await syncRoles()
 }
 return
 }
 if(k==='postvote'){
 const value=Number(extra)
 await result(postScores.get(id)?.mine===value?tbl('post_votes').delete().eq('voter',me()).eq('post_id',id):tbl('post_votes').upsert({voter:me(),post_id:id,value},{onConflict:'voter,post_id'}))
 await loadScores([{id}])
 const b=main.querySelector('[data-ref="'+id+':1"][data-act=postvote]')
 if(b)b.parentElement.outerHTML=postControls({id})
 return
 }
 if(k==='submit')return panel('submit')
 if(admin&&['accept','return'].includes(k))return decide(k,id)
 if(k==='logout'){await result(api.auth.signOut({scope:'local'}));location.hash='home';return}
 if(k==='password'){
 sheet(tx('修改密码','Change password'),fieldSocial('pass',tx('新密码','New password'),'type="password" minlength="8" autocomplete="new-password"')+fieldSocial('again',tx('确认新密码','Confirm password'),'type="password" minlength="8" autocomplete="new-password"'),async x=>{
 if(x.pass!==x.again)throw Error(tx('两次输入不一致','Passwords do not match'))
 await result(api.auth.updateUser({password:x.pass}))
 return tx('密码已更新','Password updated')
 });return
 }
 await profileReady
 if(k==='settings'){
 const p=await result(tbl('profiles').select('*').eq('id',me()).single())
 sheet(tx('编辑资料','Edit profile'),fieldSocial('nickname',tx('昵称','Nickname'),'maxlength="40" value="'+esc(p.nickname)+'"')+'<label>Bio<textarea name="bio" maxlength="1000">'+esc(p.bio)+'</textarea></label><label>'+tx('头像','Avatar')+'<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"></label>',async x=>{
 const changes={nickname:x.nickname.trim(),bio:x.bio.trim()}
 if(x.photo.size)changes.avatar=await resizeAvatar(x.photo)
 await result(tbl('profiles').update(changes).eq('id',me()))
 });return
 }
 if(k==='follow'||k==='unfollow')await result(k==='follow'?tbl('follows').insert({following:id}):tbl('follows').delete().eq('follower',me()).eq('following',id))
 if(k==='write'||k==='edit'){
 const form=sheet(tx('评论','Review'),'<label>'+tx('是否剧透？','Contains spoilers?')+'<select name="spoiler" required><option value="">'+tx('请选择','Choose')+'</option><option value="no">'+tx('无剧透','No spoilers')+'</option><option value="yes">'+tx('有剧透','Spoilers')+'</option></select></label><div id="draft" hidden>'+textBox(c?.body??db[id]?.review??'')+'</div>',async x=>{
 const data={body:x.body.trim(),spoiler:x.spoiler==='yes'}
 if(!data.body)throw Error(tx('请输入内容','Write a review'))
 await result(c?tbl('reviews').update(data).eq('id',id):tbl('reviews').insert({...data,title_id:Number(id)}))
 hot=true
 })
 const select=form.elements.spoiler,area=form.elements.body
 select.onchange=()=>{form.querySelector('#draft').hidden=!select.value;area.disabled=!select.value;form.querySelector('.primary').disabled=!select.value}
 select.onchange()
 return
 }
 if(k==='vote'){
 if(c.author===me()){alert(tx('不能给自己的评论投票','You cannot vote on your own review.'));return}
 await result(c.mine===Number(extra)?tbl('ballots').delete().eq('voter',me()).eq('review_id',id):tbl('ballots').upsert({voter:me(),review_id:id,value:Number(extra)},{onConflict:'voter,review_id'}))
 }
 if(k==='remove'&&confirm(tx('删除这条评论？','Delete this review?')))await result(tbl('reviews').delete().eq('id',id))
 if(k==='deleteTopic'||k==='deleteReply'){
 const topic=k==='deleteTopic'
 if(!confirm(topic?tx('删除这条讨论及其全部回复？此操作无法撤销。','Delete this topic and all its replies? This cannot be undone.'):tx('删除这条回复？','Delete this reply?')))return
 await result(tbl('posts').delete().eq('id',id).select('id').single())
 if(topic){location.hash=extra===''?'board':'film/'+extra;return}
 }
 if(k==='topic'||k==='reply'){
 const reply=k==='reply',post=reply?threadPosts.get(id):null,scope=reply?String(post.title_id??''):(routeHash().startsWith('#film/')?String(find(routeHash().split('/')[1]).id):'')
 sheet(reply?tx('回复','Reply'):tx('发起讨论','New topic'),(reply?'<blockquote>'+quoteText(post.subject||post.body)+'</blockquote>':fieldSocial('subject',tx('标题','Subject'),'maxlength="160"'))+textBox(),async x=>{
 const row=await result(tbl('posts').insert({...x,parent:reply?(post.parent||post.id):null,reply_to:post?.parent?post.id:null,title_id:scope===''?null:Number(scope)}).select('id').single())
 if(!reply)location.hash='thread/'+row.id
 });return
 }
 if(k==='retire'&&owner&&confirm(tx('从片库下架此作品？','Remove this title from the catalog?'))){
 await result(rpc('retire',{target:Number(id)}));await loadCatalog();location.hash='admin'
 }
 if((admin&&k==='modify')||(owner&&k==='addTitle'))return editCatalog(k==='modify'?(find(id)||pendingOrigins.get(Number(id))):null)
 mountSocial()
}
main.addEventListener('click',async e=>{
 const b=e.target.closest('[data-act]')
 if(!b)return
 b.disabled=true
 try{await act(b.dataset.act,b.dataset.ref)}
 catch(err){alert(err.message)}
 finally{b.disabled=false}
})

document.addEventListener('click',e=>{if(e.target.closest('dialog a'))dialog.close()})
window.addEventListener('hashchange',()=>{if(dialog.open)dialog.close()})
