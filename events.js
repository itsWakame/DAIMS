const eventDate=t=>new Date(t).toLocaleString(en?'en-US':'zh-CN',{dateStyle:'medium',timeStyle:'short'})
function eventStatus(e){
 return Date.now()<Date.parse(e.starts_at)?tx('即将开始','Upcoming'):Date.now()>=Date.parse(e.ends_at)?tx('已结束','Ended'):tx('进行中','Open')
}
const eventTimes=e=>'<small>'+eventDate(e.starts_at)+' – '+eventDate(e.ends_at)+' · '+esc(Intl.DateTimeFormat().resolvedOptions().timeZone)+'</small>'
async function eventSection(events,id){
 if(!id){
 const link=e=>'<a class="eventRow" href="#event/'+e.id+'"><b>'+eventStatus(e)+'</b><div><strong>'+esc(e.name)+'</strong>'+eventTimes(e)+'</div><span>'+esc(e.prize)+'</span></a>'
 const past=events.filter(e=>Date.parse(e.ends_at)<=Date.now())
 const live=events.filter(e=>Date.parse(e.ends_at)>Date.now()).reverse()
 return '<section class="eventHub"><div class="line heading"><h2>'+tx('限时活动','Prize events')+'</h2>'+(owner?button('eventCreate',icon('add')+tx(' 创建活动',' Create event'),'','primary'):'')+'</div>'+
 (live.map(link).join('')||'<p>'+tx('暂无进行中或即将开始的活动','No open or upcoming events')+'</p>')+
 (past.length?'<details><summary>'+tx('往期活动','Past events')+' · '+past.length+'</summary>'+past.map(link).join('')+'</details>':'')+'</section>'
 }
 const e=events.find(x=>x.id===id)
 if(!e)return '404'
 const entered=me()&&await result(tbl('event_entries').select('event_id').eq('event_id',id).eq('author',me()).maybeSingle())
 const open=Date.now()>=Date.parse(e.starts_at)&&Date.now()<Date.parse(e.ends_at)
 return '<section class="eventHub"><a href="#board">'+icon('back')+' '+tx('讨论区','Discussions')+'</a><h1>'+esc(e.name)+'</h1><b>'+eventStatus(e)+'</b>'+eventTimes(e)+'<p class="eventPrize">'+tx('奖品','Prize')+' · '+esc(e.prize)+'</p>'+markdown(e.body)+
 '<p>'+tx('每人限投一篇，删除后不可重投。回复不限。','One entry per account, even if deleted. Unlimited replies.')+'</p>'+
 (entered?'<strong>'+tx('已参与本次活动','Entry submitted')+'</strong>':open?button('eventEnter',icon('paper')+' '+tx('写文章参与','Write an entry'),id,'primary'):'')+'</section>'
}
function eventEditor(k,id){
 const create=k==='eventCreate'
 if(create&&!owner)return
 const now=new Date()
 const local=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,16)
 const fields=create?fieldSocial('name',tx('活动名称','Event name'),'maxlength="120"')+fieldSocial('prize',tx('奖品','Prize'),'maxlength="240"')+
 '<small>'+esc(Intl.DateTimeFormat().resolvedOptions().timeZone)+'</small>'+fieldSocial('starts_at',tx('开始时间','Starts'),'type="datetime-local" value="'+local+'"')+fieldSocial('ends_at',tx('截止时间','Ends'),'type="datetime-local"')+'<p>'+tx('活动规则、评选方式和领奖说明','Rules, judging and prize instructions')+'</p>':
 '<p>'+tx('每人限投一篇，删除后不可重投。','One entry only, even if deleted.')+'</p>'+fieldSocial('subject',tx('文章标题','Title'),'maxlength="160"')
 sheet(create?tx('创建活动','Create event'):tx('参与活动','Enter event'),fields+textBox(),async x=>{
 if(create){
 const start=new Date(x.starts_at),end=new Date(x.ends_at)
 if(!(end>start&&end>Date.now()))throw Error(tx('截止时间须晚于开始时间和当前时间','End must be after the start and in the future'))
 const row=await result(tbl('events').insert({...x,starts_at:start.toISOString(),ends_at:end.toISOString()}).select('id').single())
 location.hash='event/'+row.id
 }else{
 try{
 const row=await result(tbl('posts').insert({event_id:id,subject:x.subject,body:x.body}).select('id').single())
 location.hash='thread/'+row.id
 }catch(err){
 if(err.message==='already_entered')throw Error(tx('你已参与本次活动','Already entered'))
 if(err.message==='event_closed')throw Error(tx('当前不在投稿时间内','Submissions are closed'))
 throw err
 }
 }
 })
}
