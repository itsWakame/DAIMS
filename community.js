const api=window.supabase?.createClient(project,publishableKey)
let user=null, votes={}, stats={}, online=false, busy=false, version=0
const tx=(cn,eng)=>en?eng:cn
function repaint(){
 const draft=main.querySelector('textarea')?.value
 render()
 if(draft!==undefined&&main.querySelector('textarea'))main.querySelector('textarea').value=draft
}
function summary(f){
 const x=stats[f.id]
 return x?'★ '+Number(x.average).toFixed(1)+' · '+x.votes+tx(' 人评分',' ratings'):online?tx('暂无评分','Unrated'):tx('评分暂不可用','Ratings unavailable')
}
function topChart(a){
 const type=filter.kind||'短片'
 const results=a.filter(f=>f.type===type&&stats[f.id]).sort((a,b)=>stats[b.id].average-stats[a.id].average||stats[b.id].votes-stats[a.id].votes||a.id-b.id).slice(0,50)
 return '<h3>'+tx('用户评分','Community')+' TOP 50</h3>'+tabs('kind',['短片','电影','剧集'])+
 '<small>'+tx('按平均分排序，同分时评分人数多的在前。仅列出已有评分的作品。','Ranked by mean score, then vote count. Only rated titles appear.')+'</small>'+
 (results.map((f,i)=>`<a class="row" href="#film/${f.id}"><b>${i+1}</b>${art(f)}<div>${f.title}<small>${f.creator}</small></div><span>${summary(f)}</span></a>`).join('')||'<p>'+(!online?tx('评分服务暂不可用','Ratings unavailable'):tx('这个分类还没有人打分。','No ratings in this category yet.'))+'</p>')
}
async function refresh(){
 if(!api)return
 const seq=++version
 const [all,mine]=await Promise.all([api.rpc('daims_stats'),user?api.from('daims_ratings').select('title_id,score').eq('user_id',user.id):{}])
 if(seq!==version)return
 online=!all.error
 stats=Object.fromEntries((all.data||[]).map(x=>[x.title_id,x]))
 if(!mine.error) votes=Object.fromEntries((mine.data||[]).map(x=>[x.title_id,x.score]))
 repaint()
}
async function rate(f,n){
 if(!user){afterLogin=false;return panel('login')}
 if(busy)return
 busy=true
 try{
 const query=api.from('daims_ratings')
 const {error}=votes[f.id]===n?await query.delete().eq('user_id',user.id).eq('title_id',f.id):await query.upsert({user_id:user.id,title_id:f.id,score:n},{onConflict:'user_id,title_id'})
 if(error?.code==='23503'&&votes[f.id]===n){alert(tx('请先删除自己的评论，再取消评分。','Delete your review before removing your rating.'));return}
 if(error)throw error
 await refresh()
 }catch{alert(tx('评分未保存，请检查网络及作品是否已入库。','Rating failed. Check connectivity and catalog availability.'))}
 finally{busy=false}
}
const dialog=document.createElement('dialog')
document.body.append(dialog)
function controls(){
 $('#join').textContent=user?tx('个人主页','Profile'):tx('登录','Sign in')
 $('#contribute').textContent=tx('＋ 投稿','＋ Submit')
}
let afterLogin=false
function panel(mode){
 if(mode==='submit'&&!user){afterLogin=true;mode='login'}
 const signup=mode==='signup',submit=mode==='submit'
 const field=(name,title,type='text',limit=150,extra='')=>`<label>${title}<input name="${name}" type="${type}" required maxlength="${limit}" ${extra}></label>`
 let html
 if(mode==='account')html='<h2>'+tx('我的账号','Account')+'</h2><p></p><button id="logout">'+tx('退出登录','Sign out')+'</button>'
 else if(submit)html=`<h2>${tx('投稿条目','Submit a title')}</h2><form>
 ${field('title',tx('作品名称','Title'))}
 <label>${tx('作品类型','Format')}<select name="type">${['短片','电影','剧集'].map(k=>'<option value="'+k+'">'+tr(k)+'</option>').join('')}</select></label>
 ${field('creator',tx('创作者或团队','Creator or studio'))}
 ${field('year',tx('年份','Year'),'number',4,'min="1900" max="2100"')}
 ${field('url',tx('官方播放地址','Official viewing link'),'url',700,'pattern="https://.+" placeholder="https://"')}
 ${field('ai',tx('AI 参与制作的环节','How was AI used?'),'text',350)}
 <label>${tx('简介','Synopsis')}<textarea name="description" required maxlength="1500"></textarea></label>
 <small>${tx('资料和账号邮箱将交给编辑人工审核，便于邮件回复。不会自动公开。','Your entry and email go to the editor for review and reply. Nothing is published automatically.')}</small>
 <button class="primary">${tx('提交审核','Submit for review')}</button></form>`
 else html=`<h2>${signup?tx('邮箱注册','Create account'):tx('邮箱登录','Sign in')}</h2>
 ${afterLogin?'<p>'+tx('请先登录后投稿','Sign in to submit a title')+'</p>':''}
 <form>${field('email',tx('邮箱','Email'),'email',254,'autocomplete="email"')}
 ${field('password',tx('密码','Password'),'password',128,signup?'minlength="8" autocomplete="new-password"':'autocomplete="current-password"')}
 <button class="primary">${signup?tx('注册','Sign up'):tx('登录','Sign in')}</button>
 <button type="button" id="switch">${signup?tx('已有账号','Sign in instead'):tx('注册账号','Create account')}</button></form>`
 dialog.innerHTML='<button id="close" aria-label="Close">×</button>'+html+'<small role="status"></small>'
 if(!dialog.open)dialog.showModal()
 dialog.querySelector('#close').onclick=()=>dialog.close()
 if(mode==='account'){
 dialog.querySelector('p').textContent=user.email
 $('#logout').onclick=async()=>{await api.auth.signOut({scope:'local'});dialog.close()}
 return
 }
 if(!submit)$('#switch').onclick=()=>panel(signup?'login':'signup')
 const form=dialog.querySelector('form'),msg=dialog.querySelector('[role=status]')
 form.onsubmit=async e=>{
 e.preventDefault()
 const item=Object.fromEntries(new FormData(form))
 form.querySelector('.primary').disabled=true
 msg.textContent=tx('正在处理…','Working…')
 try{
 if(!api)throw Error('Offline')
 if(submit){
 const {data,error}=await api.rpc('daims_submit',{item})
 if(error)throw error
 form.hidden=true
 msg.textContent=tx('已保存，待人工审核。','Saved for review. ')+(data.queued?tx('邮件已排队。','Email queued. '):tx('邮件未排队，编辑可在后台查阅。','Email unavailable. Entry saved in the review queue. '))+data.id
 }else{
 const {data,error}=signup?await api.auth.signUp({...item,options:{emailRedirectTo:location.protocol==='https:'?location.origin+location.pathname:undefined}}):await api.auth.signInWithPassword(item)
 if(error)throw error
 if(!data.session){form.reset();msg.textContent=tx('请检查邮箱并点击验证链接，再回来登录。','Check your email to confirm, then sign in.');return}
 user=data.user
 if(afterLogin){afterLogin=false;panel('submit')}else dialog.close()
 }
 }catch(err){msg.textContent=err.message==='Duplicate'?tx('此链接已提交，正在审核。','Already awaiting review.'):err.message==='Daily limit'?tx('每天最多投稿五次。','Five submissions per day.'):submit?tx('未成功提交，请确认邮箱已验证、后台已启用。','Submission failed. Verify email and service availability.'):err.message}
 finally{form.querySelector('.primary').disabled=false}
 }
}
$('#join').onclick=()=>{afterLogin=false;user?location.hash='profile':panel('login')}
$('#contribute').onclick=()=>panel('submit')
if(api)api.auth.onAuthStateChange((event,session)=>{
 if(event==='TOKEN_REFRESHED')return
 user=session?.user||null
 votes={}
 syncIdentity()
 repaint()
 setTimeout(refresh,0)
})

render()
loadCatalog()

