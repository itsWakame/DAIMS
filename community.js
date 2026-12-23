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
 return x?icon('star')+' '+Number(x.average).toFixed(1)+' · '+x.votes+tx(' 人评分',' ratings'):online?tx('暂无评分','Unrated'):tx('评分暂不可用','Ratings unavailable')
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
 const [all,mine,list]=await Promise.all([api.rpc('daims_stats'),user?api.from('daims_ratings').select('title_id,score').eq('user_id',user.id):{},user?tbl('watch').select('title_id,status').eq('user_id',user.id):{}])
 if(seq!==version)return
 if(!list.error&&!busy)watch=Object.fromEntries((list.data||[]).map(x=>[x.title_id,x.status]))
 online=!all.error
 stats=Object.fromEntries((all.data||[]).map(x=>[x.title_id,x]))
 if(!mine.error) votes=Object.fromEntries((mine.data||[]).map(x=>[x.title_id,x.score]))
 repaint()
}
async function rate(f,n){
 if(!user){afterLogin=false;return panel('login')}
 if(busy||(!eligible(f)&&votes[f.id]!==n))return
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
 bell()
 $('#join').textContent=user?tx('个人主页','Profile'):tx('登录','Sign in')
 $('#contribute').innerHTML=icon('add')+tx(' 投稿',' Submit')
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
 ${titleInputs()}
 ${field('creator',tx('创作者或团队（多人用顿号分隔）','Creators (separate with semicolons)'))}
 ${field('year',tx('年份','Year'),'number',4,'min="1900" max="2100"')}
 ${field('url',tx('原作者发布页（剧集请填第一集）','Original creator’s post (episode 1 for series)'),'url',700,'pattern="https://.+" placeholder="https://"')}
 ${field('ai',tx('AI 参与制作的环节','How was AI used?'),'text',350)}
 <label>${tx('简介','Synopsis')}<textarea name="description" required maxlength="1500"></textarea></label>
 <small>${tx('编辑可查看你的邮箱。审核结果会显示在「我的投稿」。','Editors can see your email. Check My submissions for updates.')}</small>
 <button class="primary">${tx('提交审核','Submit for review')}</button></form>`
 else html=`<h2>${signup?tx('邮箱注册','Create account'):tx('邮箱登录','Sign in')}</h2>
 ${afterLogin?'<p>'+tx('请先登录后投稿','Sign in to submit a title')+'</p>':''}
 <form>${signup?field('nickname',tx('用户名','Username'),'text',40,'autocomplete="nickname"'):''}${field('email',tx('邮箱','Email'),'email',254,'autocomplete="email"')}
 ${field('password',tx('密码','Password'),'password',128,signup?'minlength="8" autocomplete="new-password"':'autocomplete="current-password"')}
 <button class="primary">${signup?tx('注册','Sign up'):tx('登录','Sign in')}</button>
 <button type="button" id="switch">${signup?tx('已有账号','Sign in instead'):tx('注册账号','Create account')}</button></form>`
 dialog.innerHTML='<button id="close" aria-label="Close">' +icon('close')+ '</button>'+html+'<small role="status"></small>'
 if(!dialog.open)dialog.showModal()
 dialog.querySelector('#close').onclick=()=>dialog.close()
 if(mode==='account'){
 dialog.querySelector('p').textContent=user.email
 $('#logout').onclick=async()=>{await api.auth.signOut({scope:'local'});dialog.close()}
 return
 }
 if(!submit)$('#switch').onclick=()=>panel(signup?'login':'signup')
 const form=dialog.querySelector('form'),msg=dialog.querySelector('[role=status]')
 if(submit)bindTitleInputs(form)
 editTools(form)
 form.onsubmit=async e=>{
 e.preventDefault()
 const item=Object.fromEntries(new FormData(form))
 form.querySelector('.primary').disabled=true
 msg.textContent=tx('正在处理…','Working…')
 try{
 if(!api)throw Error('Offline')
 if(submit){
 await prepareTitle(item)
 const {data,error}=await api.rpc('daims_submit',{item})
 if(error)throw error
 form.hidden=true
 msg.innerHTML='<a href="#submissions">'+icon('open')+' '+tx('已提交，查看我的投稿','Submitted. View my submissions')+ '</a>';mountSocial()
 }else{
 if(signup&&!item.nickname.trim())throw Error(tx('请输入用户名','Enter a username'))
 const {data,error}=signup?await api.auth.signUp({email:item.email,password:item.password,options:{data:{nickname:item.nickname.trim()},emailRedirectTo:confirmationRedirect()}}):await api.auth.signInWithPassword(item)
 if(error?.code==='email_not_confirmed'){linkPanel(item.email,false);return}
 if(error)throw error
 if(!data.session){linkPanel(item.email,true);return}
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
 if(user&&dialog.open&&dialog.querySelector("#resend"))dialog.close()
 votes={}
 syncIdentity()
 repaint()
 setTimeout(refresh,0)
})

async function start(){
 const token=location.hash.match(/^#verify\/([a-zA-Z0-9_-]+)$/)?.[1]
 if(token){
 history.replaceState(null,'',location.pathname)
 const {error}=await api.auth.verifyOtp({token_hash:token,type:'email'}).catch(()=>({error:true}))
 if(error){panel('login');dialog.querySelector('[role=status]').textContent=tx('验证链接已失效，请登录后重新发送。','Confirmation expired. Sign in to resend.')}
 else history.replaceState(null,'','#profile')
 }else if(location.hash.includes('access_token=')||location.hash.includes('error_description=')){
 const {data}=await api.auth.getSession()
 history.replaceState(null,'',location.pathname+(data.session?'#profile':'#home'))
 if(!data.session)panel('login')
 }
 render()
 loadCatalog()
}
start()

