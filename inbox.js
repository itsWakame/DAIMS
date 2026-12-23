let inbox=new Map()
const linkTimers=new Map()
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
 expand.innerHTML=icon('expand')+tx(' 展开',' Expand')
 expand.onclick=e=>{
 e.preventDefault()
 const wide=area.classList.toggle('tall')
 expand.innerHTML=wide?tx('收起','Collapse'):icon('expand')+tx(' 展开',' Expand')
 area.focus()
 }
 if(area.name==='body'){
 const frame=editor(area)
 const syntax=document.createElement('span');syntax.textContent='Markdown'
 bar.append(syntax,count,expand);frame.after(bar)
 }else{bar.append(count,expand);area.after(bar)}
 }
}
function confirmationRedirect(){
 return location.protocol==='https:'?location.origin+location.pathname.replace(/index\.html$/,''):'https://itswakame.github.io/DAIMS/'
}
function linkPanel(email,requested){
 const key=email.toLowerCase()
 if(requested)linkTimers.set(key,Date.now()+60000)
 dialog.innerHTML='<button id="close" aria-label="Close">' +icon('close')+ '</button><h2>'+tx('验证邮箱','Verify your email')+'</h2><strong></strong><p></p><button class="primary" id="resend"></button> <button id="back">'+tx('返回登录','Sign in')+'</button><small role="status"></small>'
 dialog.querySelector('strong').textContent=email
 dialog.querySelector('p').textContent=requested?tx('请打开注册邮件，点击「验证邮箱」返回 DAIMS。','Open the confirmation email and click Verify email to return to DAIMS.'):tx('邮箱尚未验证。请打开之前的确认邮件，或重新发送验证链接。','Open your previous confirmation email or request a new link.')
 const btn=$('#resend'), msg=dialog.querySelector('[role=status]')
 $('#close').onclick=()=>dialog.close()
 $('#back').onclick=()=>{panel('login');dialog.querySelector('[name=email]').value=email}
 function tick(){
   if(!btn.isConnected||!dialog.open)return
   const wait=Math.ceil(((linkTimers.get(key)||0)-Date.now())/1000)
   btn.disabled=wait>0
   btn.textContent=tx('重新发送链接','Resend link')+(wait>0?' · '+wait+'s':'')
   if(wait>0)setTimeout(tick,1000)
 }
 tick()
 btn.onclick=async()=>{
   btn.disabled=true
   msg.textContent=tx('发送中…','Sending…')
   try{
     const {error}=await api.auth.resend({type:'signup',email,options:{emailRedirectTo:confirmationRedirect()}})
     if(error)throw error
     linkTimers.set(key,Date.now()+60000)
     msg.textContent=tx('已请求重发，请检查收件箱和垃圾邮件。','Request received. Check your inbox and spam folder.')
   }catch(e){
     msg.textContent=e.status===429?tx('邮件发送已达限额，请稍后再试。','Email limit reached. Try again later.'):e.message
   }finally{tick()}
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
 return '<div class="line heading"><h2>'+ (manage?tx('管理投稿','Review submissions'):tx('我的投稿','My submissions'))+'</h2>'+ (manage?'<a href="#admin">'+icon('open')+' '+tx('管理作品','Catalog')+ '</a>':button('submit',icon('add')+tx(' 投稿',' Submit'),'','primary'))+'</div><div class="states">'+Object.entries(labels).map(([k,v])=>'<a class="'+(k===state?'current':'')+'" href="#'+page+'/'+k+'">'+v+' '+items.filter(i=>i.status===k).length+'</a>').join('')+'</div>'+
 (items.filter(x=>x.status===state).map(x=>{
 const v=x.entry
 return `<article class="submission"><small>${dateOf(x.created_at)}　·　${esc(v.year)}　·　${esc(tr(v.type))}　·　${esc(v.genre)} · ${esc(v.language||tx("语言待核实","Language unverified"))}</small>
 <div>${esc(v.runtime||(v.type==='剧集'&&Array.isArray(v.groups)&&v.groups.every(Array.isArray)?countText(v):''))}</div>${validCover(v.img)?'<img class="coverPreview" src="'+esc(v.img)+'">':''}<h3>${esc(v.title)}</h3><div>${esc(v.creator)}</div>
 <p>${esc(v.description)}</p><p>AI　${esc(v.ai)}</p>
 <p class="sourceText">${tx('投稿来源','Submitted source')}　${esc(v.url)}</p>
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
 const reviewForm=sheet(tx('编辑并收录','Edit & publish'),field('title',tx('原名','Original title'))+field('zh',tx('中文名','Chinese title'))+field('englishTitle',tx('英文名','English title'))+'<label>'+tx('作品类型','Format')+'<select name="type">'+['短片','电影','剧集'].map(t=>'<option value="'+t+'" '+(v.type===t?'selected':'')+'>'+tr(t)+'</option>').join('')+'</select></label>'+field('creator',tx('创作者','Creator'))+field('year',tx('年份','Year'),'type="number" min="1900" max="2100"')+titleInputs(v)+field('url',tx('原作者发布页（仅供核对）','Original source (reference only)'),'type="url" pattern="https://.+"')+'<label>'+tx('中文简介','Chinese synopsis')+'<textarea required name="description">'+esc(v.description)+'</textarea></label><label>'+tx('英文简介','English synopsis')+'<textarea required name="en"></textarea></label><label>'+tx('B 站 / YouTube 正片（剧集第一集，可留空）','Bilibili / YouTube video (episode 1, optional)')+'<input type="url" name="watchUrl" value="'+esc(videoPage(v.url))+'"></label>'+sourceCheck(),async x=>{
 const {url,...entry}=x
 await prepareTitle(entry,v)
 entry.source=url;originReview(entry)
 await result(rpc('decide',{sid:id,decision:'accepted',reason:'',revised:{...entry,year:Number(x.year)}}))
 await loadCatalog()
 location.hash='moderate/accepted'
 })
 bindTitleInputs(reviewForm,v)
}
