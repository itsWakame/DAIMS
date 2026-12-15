let inbox=new Map(),nextCodeAt=0
function editTools(form,action){
 const primary=form.querySelector('.primary')
 if(primary&&action)primary.textContent=action
 for(const area of form.querySelectorAll('textarea')){
 const bar=document.createElement('div')
 bar.className='writebar'
 const count=document.createElement('output')
 const update=()=>{count.textContent=Array.from(area.value).length+(area.maxLength>0?' / '+area.maxLength:'')+tx(' 字',' chars')}
 area.addEventListener('input',update);update()
 const expand=document.createElement('button')
 expand.type='button'
 expand.textContent=tx('⤢ 展开','⤢ Expand')
 expand.onclick=e=>{
 e.preventDefault()
 const wide=area.classList.toggle('tall')
 expand.textContent=wide?tx('收起','Collapse'):tx('⤢ 展开','⤢ Expand')
 area.focus()
 }
 bar.append(count,expand);area.after(bar)
 }
}
function codePanel(email){
 dialog.innerHTML=`<button id="close">×</button><h2>${tx('验证邮箱','Verify email')}</h2><p>${esc(email)}</p><form>
 <label>${tx('邮箱验证码','Email code')}<input class="otp" autocomplete="one-time-code" inputmode="numeric" pattern="[0-9]{6,10}" maxlength="10" name="token" required></label>
 <button class="primary">${tx('验证并登录','Verify and sign in')}</button>
 <button type="button" id="resend"></button></form><small role="status"></small>`
 const form=dialog.querySelector('form'),msg=dialog.querySelector('[role=status]'),btn=$('#resend')
 $('#close').onclick=()=>dialog.close()
 const tick=()=>{
 if(!btn.isConnected||!dialog.open)return
 const wait=Math.ceil((nextCodeAt-Date.now())/1000)
 btn.disabled=wait>0
 btn.textContent=tx('重新发送','Resend')+(wait>0?' '+wait+'s':'')
 if(wait>0)setTimeout(tick,1000)
 }
 tick();form.elements.token.focus()
 btn.onclick=async()=>{
 btn.disabled=true
 const {error}=await api.auth.resend({type:'signup',email})
 msg.textContent=error?error.message:tx('验证码已发送','Code sent')
 nextCodeAt=Date.now()+60000;tick()
 }
 form.onsubmit=async e=>{
 e.preventDefault()
 const send=form.querySelector('.primary')
 send.disabled=true
 const {data,error}=await api.auth.verifyOtp({email,token:form.elements.token.value.trim(),type:'email'})
 send.disabled=false
 if(error||!data.session){msg.textContent=tx('验证码错误或已过期','Invalid or expired code');return}
 user=data.user
 if(afterLogin){afterLogin=false;panel('submit')}else dialog.close()
 }
}
async function submissions(manage,state){
 if(!me())return button('login',tx('登录','Sign in'))
 if(manage&&!admin)return ''
 const labels={pending:tx('待审核','Pending'),accepted:tx('已收录','Published'),declined:tx('已退回','Returned')}
 if(!Object.hasOwn(labels,state))state='pending'
 const page=manage?'moderate':'submissions'
 const items=await many(()=>{
 let q=tbl('submissions').select('*').order('created_at',{ascending:false})
 return manage?q:q.eq('user_id',me())
 })
 inbox=new Map(items.map(x=>[x.id,x]))
 return '<div class="line heading"><h2>'+ (manage?tx('管理投稿','Review submissions'):tx('我的投稿','My submissions'))+'</h2>'+ (manage?'<a href="#admin">'+tx('管理作品','Catalog')+' ↗</a>':button('submit',tx('＋ 投稿','＋ Submit'),'','primary'))+'</div><div class="states">'+Object.entries(labels).map(([k,v])=>'<a class="'+(k===state?'current':'')+'" href="#'+page+'/'+k+'">'+v+' '+items.filter(i=>i.status===k).length+'</a>').join('')+'</div>'+
 (items.filter(x=>x.status===state).map(x=>{
 const v=x.entry
 return `<article class="submission"><small>${dateOf(x.created_at)}　·　${esc(v.year)}　·　${esc(tr(v.type))}　·　${esc(v.genre)}</small>
 <h3>${esc(v.title)}</h3><div>${esc(v.creator)}</div>
 <p>${esc(v.description)}</p><p>AI　${esc(v.ai)}</p>
 ${/^https:\/\//.test(v.url)?'<a target="_blank" rel="noopener noreferrer" href="'+esc(v.url)+'">'+tx('查看原片','Watch')+' ↗</a>':''}
 ${manage?'<small>'+esc(x.email)+'</small>':''}
 ${x.note?'<blockquote>'+esc(x.note)+'</blockquote>':''}
 ${x.published_id?titleLink(x.published_id):''}
 ${manage&&x.status==='pending'?'<div class="line">'+button('accept',tx('编辑并收录','Edit & publish'),x.id,'primary')+button('return',tx('退回','Return'),x.id)+'</div>':''}</article>`
 }).join('')||'<p>'+tx('这里还没有投稿。','No submissions here yet.')+'</p>')
}
function decide(k,id){
 const v=inbox.get(id).entry
 if(k==='return')return sheet(tx('退回投稿','Return submission'),'<label>'+tx('退回原因','Reason')+textBox()+'</label>',async x=>{
 await result(rpc('decide',{sid:id,decision:'declined',revised:null,reason:x.body.trim()}))
 })
 const field=(key,label,attrs='')=>fieldSocial(key,label,'value="'+esc(v[key])+'" '+attrs)
 sheet(tx('编辑并收录','Edit & publish'),field('title',tx('片名','Title'))+'<label>'+tx('作品类型','Format')+'<select name="type">'+['短片','电影','剧集'].map(t=>'<option value="'+t+'" '+(v.type===t?'selected':'')+'>'+tr(t)+'</option>').join('')+'</select></label>'+field('creator',tx('创作者','Creator'))+field('year',tx('年份','Year'),'type="number" min="1900" max="2100"')+field('genre',tx('题材','Genre'))+field('url',tx('播放地址（剧集请填第一集）','Watch URL (episode 1 for series)'),'type="url" pattern="https://.+"')+'<label>'+tx('简介','Synopsis')+'<textarea required name="description">'+esc(v.description)+'</textarea></label>',async x=>{
 const {url,...entry}=x
 await result(rpc('decide',{sid:id,decision:'accepted',reason:'',revised:{...entry,source:url,watchUrl:url,year:Number(x.year)}}))
 await loadCatalog()
 location.hash='moderate/accepted'
 })
}

