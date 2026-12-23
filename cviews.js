// Family Calendar and Scheduling: hooks and views for the 20 modules.
// Events from Health, Governance, Spiritual and Food appear here automatically with minimal detail.
// Nothing here cancels, moves or assigns anything without a person's action.
import {hooks,esc,tiles,card,bars,meter,empty,fd,rel,addDays,groupBy,sum,open,diff,num,monthKey,specOf,d,FM,money,byDate,btn,sameN,note,V,privacyNote} from './finlib.js'
import {steps,occurrences} from './workbench.js'
import './nviews.js'

const prevStatus=hooks.status,prevMeta=hooks.meta,prevActions=hooks.actions,prevApply=hooks.apply
const GOOD=['Confirmed','Done','Acknowledged','Resolved','Accepted','Approved','Paid','Given','Home','Present','Created','Connected','On']
const BAD=['Cancelled','Declined','Skipped','Overdue','Escalated','Missed']
const FINAL={Cancelled:1,Done:1,Skipped:1,Paid:1,Given:1,Resolved:1,Declined:1,Approved:1,Home:1,Acknowledged:1,'Handed over':1,Dismissed:1,Created:1}
const stageField=spec=>spec.fields.find(f=>f.o&&['stage','state'].includes(f.k))
const isEvent=spec=>spec?.xkind==='event'
const LV={Ordinary:0,Important:1,Urgent:2,Critical:3}

hooks.status=(spec,r,t)=>{
 if(r.category!==8)return prevStatus(spec,r,t)
 if(/^c_rm|^c_sc_rem|^c_md_prep|^c_mt_pr|^c_tr_home/.test(spec.form)){
  const v=d(r,'stage')||'Pending',lv=LV[d(r,'level')]||0
  if(v==='Pending'&&r.date&&r.date<t)return lv>=2?['Escalated · ask '+(d(r,'who')||'them'),'bad']:['Overdue','warn']
  return [v,GOOD.includes(v)?'ok':BAD.includes(v)?'bad':'warn']
 }
 const sk=spec.act==='stage'?stageField(spec):null
 if(sk){const v=d(r,sk.k)||sk.o[0];return [v,GOOD.includes(v)?'ok':BAD.includes(v)?'bad':'warn']}
 if(d(r,'protect')==='Yes')return ['Protected','ok']
 return prevStatus(spec,r,t)
}
hooks.meta=(spec,r,t)=>{
 if(r.category!==8)return prevMeta(spec,r,t)
 const skip=new Set(['notes','notes2','steps','minutes','suggestion','plan','desc','options','votes','blocks','highlights','text','story','materials','have','items','agenda','learned','stage','visible','show']),out=[]
 const w=d(r,'who')||d(r,'child');if(w)out.push(w)
 if(d(r,'time'))out.push(d(r,'time')+(d(r,'end')?'–'+d(r,'end'):''))
 for(const f of spec.fields){
  if(out.length>=4)break
  const v=d(r,f.k);if(!v||skip.has(f.k)||f.t==='textarea'||['who','child','time','end','repeat'].includes(f.k))continue
  if(f.t==='checklist'){const s=steps(v);if(s.length)out.push(s.filter(x=>x.done).length+' of '+s.length+' steps');continue}
  if(f.t==='money')out.push(f.l+' '+money(v));else if(f.t==='number')out.push(f.l+' '+v);else if(f.t==='date')out.push(f.l+' '+fd(v));else out.push(v)
 }
 const rp=d(r,'repeat');if(rp&&rp!=='Once')out.push(rp.toLowerCase())
 if(r.date&&spec.dated&&open(r))out.push(rel(r.date,t));else if(r.date&&!spec.dated)out.push(fd(r.date))
 return out.filter(Boolean).join(' · ')+(r.access==='Together'?' · Shared':' · Private')
}
hooks.actions=(spec,r,t,c)=>{
 if(r.category!==8)return prevActions(spec,r,t,c)
 const a=prevActions(spec,r,t,c).filter(x=>!['ratify','approve','closedec'].includes(x.a))
 if(isEvent(spec)&&r.date&&open(r)&&d(r,'stage')!=='Cancelled')a.push({a:'reschedule',label:'Reschedule',ask:{label:'New date',type:'date',value:r.date}})
 if(/^c_(rm|sc_rem|md_prep|mt_pr|tr_home)/.test(spec.form)&&open(r)){a.push({a:'ack',label:'Acknowledge',tone:'go',any:1},{a:'snooze',label:'Snooze',ask:{label:'Remind me again on',type:'date',value:addDays(t,1)}})}
 const mine=c?.viewer&&(sameN(r.owner,c.viewer)||!r.owner)
 if(mine&&r.access!=='Together')a.push({a:'share',label:'Share with the family',tone:'go'})
 if(mine&&r.access==='Together'&&d(r,'show')==='Details'&&isEvent(spec))a.push({a:'busy',label:'Show as busy only'})
 return a
}
hooks.apply=(spec,r,act,arg,t,c)=>{
 if(r.category!==8)return prevApply(spec,r,act,arg,t,c)
 if(act==='share')return {access:'Together',data:{_sharedOn:t}}
 if(act==='busy')return {data:{show:'Busy only'}}
 if(act==='reschedule'){if(!arg)return {error:'Choose a new date.',data:{}};return {date:arg,data:{stage:'Rescheduled',_movedFrom:r.date,_movedOn:t}}}
 if(act==='ack')return {status:'Complete',data:{stage:'Acknowledged',ack:'Yes',_ackOn:t,ackby:c?.viewer||''}}
 if(act==='snooze'){if(!arg)return {error:'Choose a date.',data:{}};return {date:arg,status:'Active',data:{stage:'Snoozed',_snoozedFrom:r.date}}}
 const out=prevApply(spec,r,act,arg,t,c)
 if(out&&!out.error&&/^set:stage:/.test(act)){const v=act.split(':').slice(2).join(':');if(FINAL[v]||(v==='Accepted'&&!/^c_rs/.test(spec.form)))out.status='Complete';else out.status='Active'}
 return out
}

// ---------- helpers ----------
const A=c=>c.everything.filter(r=>r.category===8)
const fm=r=>FM(r).replace(/^c_/,'')
const X=(all,...forms)=>all.filter(r=>forms.includes(fm(r)))
const ol=(items,fn,n=8)=>items.length?`<div class="wagenda">${items.slice(0,n).map(fn).join('')}</div>`:''
const cnt=(rs,f)=>[...groupBy(rs,f)].map(([k,a])=>[k||'Unspecified',a.length]).sort((a,b)=>b[1]-a[1])
const recent=rs=>[...rs].sort((a,b)=>(b.date||'').localeCompare(a.date||''))
const sub=(r,...ks)=>ks.map(k=>d(r,k)).filter(Boolean).join(' · ')
const link=(label,id,m)=>`<button data-act="go" data-id="${id}"${m!==undefined?` data-m="${m}"`:''}>${esc(label)}</button>`
const linksCard=(title,items)=>card(title,`<div class="wreports">${items.join('')}</div>`)
const clip=(s,n=100)=>{s=String(s||'');return s.length>n?s.slice(0,n-1)+'…':s}
const rb=(r,sub,cls)=>btn(r,`<time>${r.date?fd(r.date):'—'}</time>${esc(r.title)}<em>${esc(sub||'')}</em>${r.access==='Together'?'':'<i class="wlock">Private</i>'}`,cls)
const mn=t=>{const m=/^(\d\d):(\d\d)/.exec(t||'');return m?+m[1]*60+ +m[2]:null}
const hm=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
const ORCHARD='https://orchard-iota-blue.vercel.app'
const adults=c=>c.people.filter(p=>/parent|head|elder/i.test(p.role)).map(p=>p.name)
const parents=c=>c.people.filter(p=>/parent|head/i.test(p.role)).map(p=>p.name)
const kids=c=>c.people.filter(p=>/child|teen/i.test(p.role)).map(p=>p.name)
const names=c=>c.people.map(p=>p.name)
const isParent=c=>parents(c).some(n=>sameN(n,c.viewer))
const SAFE='Suggestions and conflict checks help you plan. Nothing is cancelled, moved or assigned unless someone chooses it.'

// calendar items: events from this module plus events surfaced from other modules, with repeats expanded
const peopleOf=(r,c)=>{const raw=[d(r,'who'),d(r,'with'),d(r,'child'),d(r,'driver'),d(r,'transport')].join(',');if(/everyone|whole family|family/i.test(d(r,'with')||''))return names(c);return names(c).filter(n=>new RegExp('\\b'+n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b','i').test(raw))}
const surfaced=c=>c.everything.filter(r=>r.date&&r.status!=='Complete'&&!(r.category===19&&c.pregPause)&&((r.category===6&&/^h_(ap|pg_appt|el_appt)/.test(FM(r)))||(r.category===0&&FM(r)==='meeting')||(r.category===5&&isEvent(specOf(r)))||(r.category===7&&/^n_dn(_(b|l|d|wk|occ|res))?$/.test(FM(r)))||((r.category===9||r.category===10||r.category===11||r.category===12||r.category===13||r.category===14||r.category===15||r.category===4||r.category===16||r.category===17||r.category===18||r.category===19)&&isEvent(specOf(r)))))
const canSee=(r,c,ps)=>{const v=d(r,'visible');if(v==='Parents only')return isParent(c)||sameN(r.owner,c.viewer);if(v==='Selected people')return ps.some(n=>sameN(n,c.viewer))||sameN(r.owner,c.viewer)||isParent(c);return true}
export const allItems=(c,from,to)=>{
 const all=A(c),susp=X(all,'rc_susp').filter(r=>d(r,'stage')!=='Resumed'),exc=X(all,'rc_occ'),out=[]
 const hold=(title,x)=>susp.some(s=>(d(s,'series')||'').toLowerCase()===title.toLowerCase()&&d(s,'from')<=x&&(!d(s,'to')||x<=d(s,'to')))
 const add=(r,own)=>{
  if(!r.date||['Cancelled','Done','Suspended'].includes(d(r,'stage')))return
  if(d(r,'stage')==='Skipped')return
  const ps=peopleOf(r,c);if(own&&!canSee(r,c,ps))return
  const med=r.category===6
  let xs=occurrences({...r,data:{...r.data,repeat:d(r,'repeat')}},from,to)
  if(d(r,'until'))xs=xs.filter(x=>x<=d(r,'until'))
  xs.forEach(x=>{
   if(own&&hold(r.title,x))return
   const e=exc.find(z=>(d(z,'series')||'').toLowerCase()===r.title.toLowerCase()&&d(z,'occurrence')===x)
   if(e&&d(e,'change')==='Skip')return
   const date=e&&d(e,'change')==='Move'&&d(e,'newdate')?d(e,'newdate'):x
   if(date<from||date>to)return
   out.push({r,x:date,s:mn(d(r,'time')),e:mn(d(r,'end'))??(num(d(r,'mins'))&&mn(d(r,'time'))!==null?mn(d(r,'time'))+num(d(r,'mins')):null),title:med?'Medical appointment':r.category===9&&specOf(r).o.conf==='1'?'Staff interview':r.title,who:d(r,'who')||d(r,'child')||d(r,'staff')||'',people:ps.length?ps:(d(r,'who')?[d(r,'who')]:[]),kind:med?'Medical':r.category===9?'Staff':d(r,'etype')||(r.category===5?'Spiritual':r.category===0?'Meeting':r.category===7?'Family':'Family'),prio:d(r,'prio')||(med?'Important':'Ordinary'),fixed:med?'Fixed':d(r,'fixed')||(/^c_rc/.test(FM(r))?'Flexible':'Fixed'),show:med?'Busy only':d(r,'show')||'Details',surf:!own,moved:!!e,bg:(own&&/^c_(sc_cal|wk|wk_shift|sp|sp_ind|rc_study)$/.test(FM(r)))||(r.category===9&&/^r_(at_shift|du_sched)$/.test(FM(r)))})
  })
 }
 all.filter(r=>isEvent(specOf(r))&&!/^(tb|pe_rtn|md_med|sc_tt)/.test(fm(r))).forEach(r=>add(r,true))
 surfaced(c).forEach(r=>add(r,false))
 return out.sort((a,b)=>a.x.localeCompare(b.x)||(a.s??-1)-(b.s??-1))
}
export const items=(c,f,t)=>allItems(c,f,t).filter(i=>!i.bg)
const label=(it,c)=>it.show==='Busy only'&&!it.people.some(n=>sameN(n,c.viewer))&&!sameN(it.r.owner,c.viewer)&&!isParent(c)?'Busy':it.title
const row=(it,c,cls)=>btn(it.r,`<time>${fd(it.x)}</time>${esc(label(it,c))}<em>${esc([it.s!==null?hm(it.s)+(it.e!==null?'–'+hm(it.e):''):'All day',it.who,it.kind,it.surf?'from '+['','','','','Property and Assets','Spiritual','Health','Food','','Household staff','Family Records','Safety and Security','Legal and Compliance','Family Projects','Extended Family','Hospitality','Travel and Mobility','Family Culture','Personal Care','Conception and Pregnancy'][it.r.category]||'':'',it.prio!=='Ordinary'?it.prio:''].filter(Boolean).join(' · '))}</em>`,cls||(LV[it.prio]>=2?'warn':''))
const evList=(its,c,n=8)=>its.length?`<div class="wagenda">${its.slice(0,n).map(i=>row(i,c)).join('')}</div>`:''
const MEMBERCOL=['#95083d','#7fb800','#3f8f12','#c0407f','#2a7fc0','#d98a00','#7a4cc0','#00897b']
const colourOf=(c,n)=>MEMBERCOL[Math.max(0,names(c).findIndex(x=>sameN(x,n)))%MEMBERCOL.length]
const dot=(c,n)=>`<i style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${colourOf(c,n)};margin-right:5px"></i>`
const weekBoard=(its,c,t,days=7)=>`<div class="wboard">${Array.from({length:days},(_,i)=>addDays(t,i)).map(day=>`<div class="wcol"><h6>${fd(day)} <b>${its.filter(i=>i.x===day).length}</b></h6>${its.filter(i=>i.x===day).map(i=>btn(i.r,`${i.who?dot(c,i.who):''}${esc((i.s!==null?hm(i.s)+' ':'')+label(i,c))}`)).join('')||'<span class="wnote">Free</span>'}</div>`).join('')}</div>`
const monthGrid=(its,c,t)=>{
 const y=+t.slice(0,4),m=+t.slice(5,7)-1,first=new Date(y,m,1),pad=(first.getDay()+6)%7,days=new Date(y,m+1,0).getDate(),key=n=>`${y}-${String(m+1).padStart(2,'0')}-${String(n).padStart(2,'0')}`
 const cells=[...Array(pad).fill(''),...Array.from({length:days},(_,i)=>i+1)]
 return `<div class="wmon">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(x=>`<b>${x}</b>`).join('')}${cells.map(n=>{if(!n)return '<span></span>';const ev=its.filter(i=>i.x===key(n));return `<div class="${key(n)===t?'today':''}"><u>${n}</u>${ev.slice(0,2).map(i=>`<em>${esc(clip(label(i,c),14))}</em>`).join('')}${ev.length>2?`<small>+${ev.length-2}</small>`:''}</div>`}).join('')}</div>`
}
// conflicts
const overlap=(a,b)=>a.s!==null&&b.s!==null&&a.s<(b.e??b.s+60)&&b.s<(a.e??a.s+60)
export const findConflicts=(its,c)=>{
 const out=[]
 names(c).forEach(n=>{
  const mine=its.filter(i=>i.people.some(p=>sameN(p,n))&&i.s!==null)
  for(let i=0;i<mine.length;i++)for(let j=i+1;j<mine.length;j++){
   const a=mine[i],b=mine[j];if(a.x!==b.x||a.r.id===b.r.id)continue
   if(overlap(a,b)){const genuine=a.fixed==='Fixed'&&b.fixed==='Fixed'&&a.kind!=='Celebration'&&b.kind!=='Celebration';out.push({n,a,b,kind:genuine?'Double-booked':'Overlap',genuine,level:Math.max(LV[a.prio],LV[b.prio])})}
   else if(a.fixed==='Fixed'&&b.fixed==='Fixed'&&a.surf===false&&b.surf===false&&a.place!==b.place){const gap=(b.s)-(a.e??a.s+60);if(gap>=0&&gap<30&&d(a.r,'place')&&d(b.r,'place')&&d(a.r,'place')!==d(b.r,'place'))out.push({n,a,b,kind:'Not enough travel time',genuine:true,level:Math.max(LV[a.prio],LV[b.prio]),gap})}
  }
 })
 const seen=new Set();return out.filter(x=>{const k=x.n+'|'+x.a.r.id+'|'+x.b.r.id;if(seen.has(k))return false;seen.add(k);return true}).sort((x,y)=>y.level-x.level||x.a.x.localeCompare(y.a.x))
}
const freeSlots=(its,c,day,who,len=60,from=8*60,to=20*60)=>{
 const busy=its.filter(i=>i.x===day&&i.s!==null&&i.fixed!=='Optional'&&who.some(w=>i.people.some(p=>sameN(p,w)))).map(i=>[i.s,i.e??i.s+60]).sort((a,b)=>a[0]-b[0]),out=[];let cur=from
 for(const [s,e] of busy){if(s-cur>=len)out.push([cur,s]);cur=Math.max(cur,e)}
 if(to-cur>=len)out.push([cur,to]);return out
}
const hrs=r=>{const s=mn(d(r,'time')),e=mn(d(r,'end'));return s!==null&&e!==null&&e>s?(e-s)/60:0}

// ---------- 1 shared calendar ----------
const ics=(its,c)=>{const z=s=>s.replace(/-/g,'');const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Family//Calendar//EN',...its.filter(i=>i.show!=='Busy only'||i.people.some(p=>sameN(p,c.viewer))).flatMap(i=>['BEGIN:VEVENT','UID:'+i.r.id+'-'+i.x+'@family','SUMMARY:'+label(i,c).replace(/[,;\n]/g,' '),i.s!==null?'DTSTART:'+z(i.x)+'T'+hm(i.s).replace(':','')+'00':'DTSTART;VALUE=DATE:'+z(i.x),'END:VEVENT']),'END:VCALENDAR'];return lines.join('\r\n')}
V['c-shared']=(spec,rs,c)=>{
 const all=A(c),t=c.today,its=items(c,t,addDays(t,365)),wk=its.filter(i=>i.x<=addDays(t,6)),mo=its.filter(i=>i.x.slice(0,7)===t.slice(0,7)),ann=X(all,'c_ann').filter(r=>!d(r,'until')||d(r,'until')>=t)
 const yr=Array.from({length:12},(_,i)=>{const m=String((+t.slice(5,7)-1+i)%12+1).padStart(2,'0'),y=+t.slice(0,4)+Math.floor((+t.slice(5,7)-1+i)/12);return [new Date(y+'-'+m+'-15T12:00:00').toLocaleDateString('en',{month:'short',year:'numeric'}),its.filter(x=>x.x.slice(0,7)===y+'-'+m).length]})
 const href='data:text/calendar;charset=utf-8,'+encodeURIComponent(ics(its.filter(i=>i.x<=addDays(t,90)),c))
 return tiles([[String(its.filter(i=>i.x===t).length),'Today'],[String(wk.length),'This week'],[String(mo.length),'This month'],[String(findConflicts(allItems(c,t,addDays(t,14)),c).filter(x=>x.genuine).length),'Conflicts to look at'],[String(ann.length),'Announcements']])
 +(ann.length?card('Announcements and important dates',ol(ann,r=>rb(r,sub(r,'level')+' · '+clip(d(r,'text'),80),LV[d(r,'level')]>=2?'warn':''),4)):'')
 +card('Week',weekBoard(its,c,t))
 +card('Agenda',evList(its,c,10)||empty('Nothing scheduled.'))
 +card('Month',monthGrid(items(c,t.slice(0,8)+'01',addDays(t,40)),c,t))
 +card('Year ahead',bars(yr,x=>x+' events'))
 +card('Colour key',`<p class="wnote">Each family member has a colour. Events are marked with their colour in the week view.</p><p>${names(c).map(n=>dot(c,n)+esc(n)).join(' &nbsp; ')}</p>`)
 +card('By kind this month',mo.length?bars(cnt(mo,i=>i.kind),x=>String(x)):'')
 +card('Print and download',`<p class="wnote">Download the next 90 days to import into a phone or computer calendar. Busy-only events appear as Busy.</p><p><a class="wlink" href="${href}" download="family-calendar.ics">Download calendar (.ics)</a> &nbsp; <button data-print="1">Print this page</button></p>`)
 +card('Devices and updates',ol(X(all,'c_sync','c_rt'),r=>rb(r,sub(r,'who','device','status','updates')),5)||empty('Add devices to keep calendars in step.'))
 +card('Saved views and searches',ol(X(all,'c_view','c_view2','c_search','c_colour','c_print'),r=>rb(r,sub(r,'name','view','query','by','target','kind','format')),6))
 +card('Recent changes',ol(recent(X(all,'ev_edit')),r=>rb(r,sub(r,'event','change','reason')),5))
 +privacyNote('Events marked Busy only show others just that a person is busy. Parents-only and selected-people events are hidden from everyone else.')
 +note(SAFE)
}

// ---------- 2 individual ----------
V['c-personal']=(spec,rs,c)=>{
 const all=A(c),t=c.today,me=c.viewer,its=items(c,t,addDays(t,30)),mine=its.filter(i=>i.people.some(p=>sameN(p,me)))
 const ofMe=r=>sameN(d(r,'who'),me)
 return tiles([[String(mine.filter(i=>i.x===t).length),'Today'],[String(mine.filter(i=>i.x<=addDays(t,6)).length),'This week'],[String(X(all,'pe_goal').filter(ofMe).filter(open).length),'Personal goals'],[String(X(all,'pe_rem').filter(ofMe).filter(open).length),'Reminders'],[String(kids(c).length),'Children’s calendars']])
 +card(esc(me)+'’s calendar',evList(mine,c,10)||empty('Nothing scheduled for you.'))
 +card('Week',weekBoard(mine,c,t))
 +card('Goals and milestones',ol(X(all,'pe_goal').filter(ofMe),r=>rb(r,sub(r,'goal','milestone')+' · '+num(d(r,'progress'))+'%'),4))
 +card('Routines',ol(X(all,'pe_rtn').filter(ofMe),r=>rb(r,sub(r,'routine','time','repeat')),4))
 +card('Availability',ol(X(all,'pe_av').filter(ofMe),r=>rb(r,sub(r,'status','time','end','days')),4))
 +card('Reminders',ol(X(all,'pe_rem').filter(ofMe),r=>rb(r,sub(r,'what','level','lead')),4))
 +card('Sharing',ol([...X(all,'c_share'),...X(all,'c_busy'),...X(all,'c_pref')].filter(ofMe),r=>rb(r,sub(r,'event','shared','level','rule','colour','view')),5))
 +(isParent(c)?card('Children’s calendars (you manage these)',kids(c).map(k=>`<p><b>${dot(c,k)}${esc(k)}</b></p>`+(evList(its.filter(i=>i.people.some(p=>sameN(p,k))),c,3)||'<p class="wnote">Nothing coming up.</p>')).join('')):'')
 +privacyNote('Your private entries are visible to you, and parents can see their children’s entries. Share an entry as Busy only to show you are unavailable without showing what for.')
}

// ---------- 3 special days ----------
const SPF=['bd','an','bd_ext','ms','gr','cm','sm','mem','ce']
const nextOcc=(r,t)=>{const o=occurrences({...r,data:{...r.data,repeat:'Yearly'}},t,addDays(t,370))[0];return o}
const ageAt=(born,on)=>{if(!born)return null;const b=new Date(born+'T12:00:00'),o=new Date(on+'T12:00:00');let a=o.getFullYear()-b.getFullYear();if(o<new Date(o.getFullYear(),b.getMonth(),b.getDate()))a--;return a}
V['c-special']=(spec,rs,c)=>{
 const all=A(c),t=c.today,sp=X(all,...SPF).map(r=>({r,x:nextOcc(r,t)})).filter(o=>o.x).sort((a,b)=>a.x.localeCompare(b.x))
 const line=o=>{const n=diff(o.x,t),b=d(o.r,'born'),a=b?ageAt(b,o.x):null;return btn(o.r,`<time>${fd(o.x)}</time>${esc(o.r.title)}<em>${n===0?'Today':n+' days'}${a!==null?' · turns '+a:''}${d(o.r,'who')?' · '+esc(d(o.r,'who')):''}</em>`)}
 const gifts=X(all,'gf'),bud=X(all,'cb')
 return tiles([[String(sp.filter(o=>diff(o.x,t)<=30).length),'In the next 30 days'],[sp[0]?String(diff(sp[0].x,t)):'—','Days to the next'],[String(gifts.filter(r=>d(r,'stage')!=='Given').length),'Gifts to sort'],[money(sum(bud,r=>num(d(r,'budget')))),'Celebration budgets'],[String(X(all,'hs').length),'Past celebrations']])
 +card('Coming up',sp.length?`<div class="wagenda">${sp.slice(0,8).map(line).join('')}</div>`:empty('Add birthdays and anniversaries.'))
 +card('Countdowns',ol(X(all,'cd').sort(byDate),r=>rb(r,sub(r,'who','event')+' · '+diff(d(r,'target')||r.date,t)+' days'),5))
 +card('Ages and years',ol(X(all,'ag'),r=>rb(r,sub(r,'who','event')+(d(r,'from')?' · '+ageAt(d(r,'from'),t)+' years':'')),5))
 +card('Celebrations being planned',ol(X(all,'cp').filter(open).sort(byDate),r=>rb(r,sub(r,'occasion','host')+' · '+steps(d(r,'steps')).filter(x=>x.done).length+'/'+steps(d(r,'steps')).length),4))
 +card('Gifts',ol(gifts.filter(r=>d(r,'stage')!=='Given').sort(byDate),r=>rb(r,sub(r,'for','gift','stage')+' · '+money(d(r,'cost'))),6))
 +card('Budgets',bud.length?`<div class="wbvr">${bud.map(r=>`<div><span>${esc(d(r,'occasion'))}</span>${meter(num(d(r,'budget'))?Math.min(100,Math.round(100*num(d(r,'spent'))/num(d(r,'budget')))):0)}<b>${money(d(r,'spent'))} of ${money(d(r,'budget'))}</b></div>`).join('')}</div>`:empty('Allocate a celebration budget.'))
 +card('Guests',ol(X(all,'gl'),r=>rb(r,sub(r,'occasion','guest','rsvp')),6))
 +card('Preparation reminders',ol(X(all,'pr').filter(open).sort(byDate),r=>rb(r,sub(r,'occasion','who','task')),5))
 +card('History of celebrations',ol(recent(X(all,'hs')),r=>rb(r,sub(r,'occasion')+' · '+d(r,'guests')+' guests · '+clip(d(r,'highlights'),50)),4))
 +linksCard('Connected modules',[link('Hospitality',15),link('Food and Nutrition',7,17)])
}

// ---------- 4 school ----------
const SCF=['sc_cal','sc_term','sc_exam','sc_ptc','sc_trip','sc_perf','sc_act','sc_hol','sc_grad','sc_tut']
V['c-school']=(spec,rs,c)=>{
 const all=A(c),t=c.today,its=items(c,t,addDays(t,120)).filter(i=>i.kind==='School'||SCF.includes(fm(i.r))),hw=X(all,'sc_hw').filter(open).sort(byDate),fees=X(all,'sc_fee').filter(r=>d(r,'stage')!=='Paid')
 return tiles([[String(its.filter(i=>i.x<=addDays(t,14)).length),'School events in 14 days'],[String(hw.length),'Assignments open'],[String(X(all,'sc_exam').filter(r=>r.date>=t).length),'Exams ahead'],[String(fees.length),'Fees to pay'],[String(X(all,'sc_adm').filter(open).length),'Admissions open']])
 +card('ORCHARD',`<p class="wnote">Each child’s timetable, exams and homework are managed in ORCHARD and appear here automatically. Entries marked ORCHARD come from there.</p><p><a class="wlink" href="${ORCHARD}" target="_blank" rel="noopener">Open ORCHARD ↗</a></p>`)
 +card('Coming up',evList(its,c,8)||empty('No school events ahead.'))
 +card('By child',its.length?bars(cnt(its,i=>i.who||d(i.r,'child')),x=>String(x)):'')
 +card('Exams',ol(X(all,'sc_exam').filter(r=>r.date>=t).sort(byDate),r=>rb(r,sub(r,'child','subject','school')),5))
 +card('Assignments and projects',ol(hw,r=>rb(r,sub(r,'child','subject','kind')+' · '+num(d(r,'progress'))+'%'),6))
 +card('Terms and holidays',ol([...X(all,'sc_term'),...X(all,'sc_hol')].filter(r=>r.date>=t).sort(byDate),r=>rb(r,sub(r,'school','term')),5))
 +card('Class timetable',ol(X(all,'sc_tt'),r=>rb(r,sub(r,'child','day','subject','time','room')),7))
 +card('Parent-teacher, trips and performances',ol(X(all,'sc_ptc','sc_trip','sc_perf','sc_grad').filter(r=>r.date>=t).sort(byDate),r=>rb(r,sub(r,'child','teacher','role','consent')),6))
 +card('Activities and tutoring',ol(X(all,'sc_act','sc_tut'),r=>rb(r,sub(r,'child','activity','subject','tutor','transport')),5))
 +card('Pickup and drop-off',ol(X(all,'sc_pick'),r=>rb(r,sub(r,'child','leg','driver','time')),5))
 +card('Fees and admissions',ol([...fees,...X(all,'sc_adm').filter(open)].sort(byDate),r=>rb(r,sub(r,'child','school','stage')+(d(r,'amount')?' · '+money(d(r,'amount')):''),d(r,'stage')==='Overdue'?'bad':''),5)+'<p class="wnote">Fees marked Paid count in Family Finance as Education.</p>')
 +linksCard('Connected modules',[link('Family Finance',2),link('Records',10)])
}

// ---------- 5 work ----------
V['c-work']=(spec,rs,c)=>{
 const all=A(c),t=c.today,its=items(c,t,addDays(t,60)).filter(i=>i.kind==='Work'),dl=X(all,'wk_dl').filter(open).sort(byDate)
 const my=its.filter(i=>i.people.some(p=>sameN(p,c.viewer)))
 return tiles([[String(its.filter(i=>i.x<=addDays(t,6)).length),'Work items this week'],[String(X(all,'wk_trip').filter(r=>r.date>=t).length),'Business trips'],[String(X(all,'wk_leave','wk_ret').filter(r=>r.date>=t).length),'Leave and returns'],[String(dl.length),'Deadlines'],[String(X(all,'wk_co').filter(open).length),'Household plans']])
 +card('Your work week',weekBoard(my,c,t)||'')
 +card('Everyone’s availability',`<p class="wnote">Work entries show as Busy to others unless the owner chooses to share details.</p>${evList(its,c,8)||empty('No work commitments ahead.')}`)
 +card('Shifts and office days',ol(X(all,'wk','wk_shift','wk_rem','wk_off'),r=>rb(r,sub(r,'who','shift','hours')+(d(r,'repeat')&&d(r,'repeat')!=='Once'?' · '+d(r,'repeat').toLowerCase():'')),6))
 +card('Trips, conferences and exams',ol(X(all,'wk_trip','wk_conf','wk_exam','wk_pd').filter(r=>r.date>=t).sort(byDate),r=>rb(r,sub(r,'who','dest','city','tz')),5))
 +card('Leave and return',ol(X(all,'wk_leave','wk_ret').sort(byDate),r=>rb(r,sub(r,'who','from','back','cover')),5))
 +card('Deadlines',ol(dl,r=>rb(r,sub(r,'who','what')),5))
 +card('Professional availability',ol(X(all,'wk_av','wk_emp'),r=>rb(r,sub(r,'who','status','time','end','share','commitment')),5))
 +card('Work and household',ol(X(all,'wk_co').filter(open).sort(byDate),r=>rb(r,sub(r,'who','clash','helper')),5))
 +privacyNote('Share only when you are available. Meeting titles, clients and employers stay private unless you choose to show them.')
}

// ---------- 6 medical ----------
V['c-medical']=(spec,rs,c)=>{
 const all=A(c),t=c.today,its=items(c,t,addDays(t,90)).filter(i=>i.kind==='Medical'),own=its.filter(i=>!i.surf),sf=its.filter(i=>i.surf)
 const noDriver=its.filter(i=>!d(i.r,'driver')&&i.x<=addDays(t,14)&&i.prio!=='Ordinary'?false:false)
 const un=its.filter(i=>i.x<=addDays(t,14)&&!X(all,'md_tp').some(r=>(d(r,'visit')||'').toLowerCase().includes(i.who.toLowerCase())&&r.date===i.x))
 return tiles([[String(its.filter(i=>i.x<=addDays(t,7)).length),'This week'],[String(its.filter(i=>i.x<=addDays(t,30)).length),'Next 30 days'],[String(sf.length),'From Health and Wellness'],[String(X(all,'md_tp').filter(open).length),'Transport arranged'],[String(X(all,'md_prep').filter(open).length),'Preparation reminders']])
 +card('Upcoming',`<p class="wnote">Appointments from Health and Wellness appear here as “Medical appointment” with only the date, time and person. Details stay in Health.</p>${evList(its,c,10)||empty('No appointments ahead.')}`)
 +card('By type',own.length||sf.length?bars(cnt(its,i=>d(i.r,'link')==='Linked'||i.surf?'Linked to Health':'Calendar only'),x=>String(x)):'')
 +card('Might need a lift',ol(un.slice(0,5).map(i=>i.r),r=>rb(r,'Arrange transport if needed'),5)||empty('Transport looks covered.'))
 +card('Transport',ol(X(all,'md_tp').filter(open).sort(byDate),r=>rb(r,sub(r,'who','driver','visit','time')),5))
 +card('Medication times',ol(X(all,'md_med'),r=>rb(r,sub(r,'who','label','time','repeat')),6))
 +card('Preparation',ol(X(all,'md_prep').filter(open).sort(byDate),r=>rb(r,sub(r,'who','visit','level','lead')),5))
 +card('Treatment and therapy',ol(X(all,'md_ther','md_tx','md_fu'),r=>rb(r,sub(r,'who','repeat','place')),5))
 +linksCard('Connected modules',[link('Health and Wellness',6),link('Transportation',8,13)])
 +privacyNote('Only dates, times and the person are shown here. Diagnoses, providers and results stay in Health and Wellness.')
}

// ---------- 7 meetings ----------
V['c-meetings']=(spec,rs,c)=>{
 const all=A(c),t=c.today,its=items(c,t,addDays(t,120)).filter(i=>i.kind==='Meeting'),att=X(all,'mt_at')
 const pct=att.length?Math.round(100*att.filter(r=>d(r,'status')==='Present').length/att.length):0
 return tiles([[String(its.filter(i=>i.x<=addDays(t,30)).length),'Meetings in 30 days'],[String(X(all,'mt_ac').filter(open).length),'Action items open'],[String(X(all,'mt_dc').length),'Decisions recorded'],[String(X(all,'mt_min').length),'Minutes on file'],[att.length?pct+'%':'—','Attendance']])
 +card('Upcoming meetings',evList(its,c,8)||empty('No meetings scheduled.'))
 +card('By kind',its.length?bars(cnt(its,i=>i.r.feature),x=>String(x)):'')
 +card('Agendas',ol(X(all,'mt_ag').filter(open).sort(byDate),r=>rb(r,sub(r,'meeting','presenter')+' · '+steps(d(r,'items')).filter(x=>x.done).length+'/'+steps(d(r,'items')).length),4))
 +card('Participants',ol(X(all,'mt_pt'),r=>rb(r,sub(r,'meeting','member','role')),6))
 +card('Preparation reminders',ol(X(all,'mt_pr').filter(open).sort(byDate),r=>rb(r,sub(r,'meeting','who','lead')),4))
 +card('Decisions',ol(recent(X(all,'mt_dc')),r=>rb(r,sub(r,'meeting','decision','owner','link')),5))
 +card('Action items',ol(X(all,'mt_ac').filter(open).sort(byDate),r=>rb(r,sub(r,'meeting','owner','action')),6))
 +card('Minutes',ol(recent(X(all,'mt_min')),r=>rb(r,sub(r,'meeting','secretary','status')),4))
 +card('Follow-up meetings',ol(X(all,'mt_fu').filter(r=>r.date>=t).sort(byDate),r=>rb(r,sub(r,'meeting')),4))
 +card('Attendance',att.length?bars(cnt(att,r=>d(r,'status')),x=>String(x)):empty('Record who attended.'))
 +card('Governance',`<p class="wnote">Meetings, minutes, decisions and resolutions are managed in Family Governance. Items marked Recorded in Governance live there.</p>`)
 +linksCard('Connected modules',[link('Family Governance',0,8),link('Family Finance',2)])
}

// ---------- 8 spiritual ----------
V['c-spiritual']=(spec,rs,c)=>{
 const all=A(c),t=c.today,its=items(c,t,addDays(t,60)).filter(i=>i.kind==='Spiritual'),own=its.filter(i=>!i.surf),fromSpi=its.filter(i=>i.surf)
 return tiles([[String(its.filter(i=>i.x===t).length),'Today'],[String(its.filter(i=>i.x<=addDays(t,6)).length),'This week'],[String(fromSpi.length),'From Family Spiritual'],[String(X(all,'sp_fast').filter(r=>r.date>=t).length),'Fasts ahead'],[String(X(all,'sp_ret','sp_conf').filter(r=>r.date>=t).length),'Retreats and conferences']])
 +card('Week',weekBoard(its,c,t))
 +card('Upcoming',evList(its,c,10)||empty('No spiritual events ahead.'))
 +card('Devotion',ol(X(all,'sp','sp_ind','sp_pm','sp_bs'),r=>rb(r,sub(r,'who','time','repeat','place')),6))
 +card('Church and fellowship',ol(X(all,'sp_ch','sp_mid','sp_min','sp_men','sp_ev'),r=>rb(r,sub(r,'who','time','ministry','mentor','transport')),6))
 +card('Fasting and prayer seasons',ol(X(all,'sp_fast','sp_sea','sp_int').sort(byDate),r=>rb(r,sub(r,'who','fast','season','repeat')),5))
 +card('Retreats, conferences and celebrations',ol(X(all,'sp_ret','sp_conf','sp_cel','sp_thx').filter(r=>r.date>=t).sort(byDate),r=>rb(r,sub(r,'city','who')),5))
 +card('Milestones',ol(X(all,'sp_ms'),r=>rb(r,sub(r,'who','milestone','place')),4))
 +card('Family Spiritual Administration',`<p class="wnote">Programmes and commitments entered in Family Spiritual Administration appear here automatically. ${fromSpi.length} are showing now.</p>`)
 +linksCard('Connected modules',[link('Family Spiritual',5),link('Family Finance',2)])
 +privacyNote('Personal devotion and private prayer entries stay private to the person.')
}

// ---------- 9 travel ----------
const TRF=['tr_fam','tr_ind','tr_ret','tr_wk','tr_ext','tr']
V['c-travel']=(spec,rs,c)=>{
 const all=A(c),t=c.today,trips=X(all,...TRF).filter(r=>r.date>=t).sort(byDate),pay=X(all,'tr_pay').filter(r=>d(r,'stage')!=='Paid').sort(byDate),hol=items(c,t,addDays(t,365)).filter(i=>['hl','hl_rel','hl_sch'].includes(fm(i.r)))
 const nxt=trips[0]
 return tiles([[nxt?String(diff(nxt.date,t)):'—','Days to the next trip'],[String(trips.length),'Trips planned'],[String(pay.length),'Payments due',pay.some(r=>r.date<t)?'warn':'good'],[String(X(all,'tr_pack').filter(open).length),'Packing lists'],[String(hol.filter(i=>i.x<=addDays(t,60)).length),'Holidays in 60 days']])
 +card('Trips',ol(trips,r=>rb(r,sub(r,'who','trip','dest','kind','from','to','tz')+' · '+diff(r.date,t)+' days'),6)||empty('No trips planned.'))
 +card('Departures and arrivals',ol(X(all,'tr_dep').sort(byDate),r=>rb(r,sub(r,'trip','leg','place','time')+(d(r,'tz')?' ('+d(r,'tz')+')':'')+(d(r,'home')?' · home time '+d(r,'home'):'')),6))
 +card('Flights and transport',ol(X(all,'tr_fl').sort(byDate),r=>rb(r,sub(r,'trip','carrier','number','from','to','seat')),5))
 +card('Accommodation',ol(X(all,'tr_acc').sort(byDate),r=>rb(r,sub(r,'trip','hotel','city')+' · '+(d(r,'checkin')?fd(d(r,'checkin')):'')+' to '+(d(r,'checkout')?fd(d(r,'checkout')):'')),4))
 +card('Itineraries',ol(X(all,'tr_it').sort(byDate),r=>rb(r,sub(r,'trip','day')+' · '+clip(d(r,'plan'),60)),4))
 +card('Passports and visas',ol(X(all,'tr_doc').filter(r=>r.date>=t).sort(byDate),r=>rb(r,sub(r,'who','doc','office')),4))
 +card('Preparation and packing',ol(X(all,'tr_prep','tr_pack').filter(open).sort(byDate),r=>rb(r,sub(r,'trip','who')+' · '+steps(d(r,'steps')).filter(x=>x.done).length+'/'+steps(d(r,'steps')).length),5))
 +card('Payments',ol(pay,r=>rb(r,sub(r,'trip','item','stage')+' · '+money(d(r,'amount')),r.date<t?'bad':''),5)+'<p class="wnote">Payments marked Paid count in Family Finance as Transport.</p>')
 +card('While we are away',ol(X(all,'tr_hh').filter(open).sort(byDate),r=>rb(r,sub(r,'trip','task','who','backup')),5))
 +card('Emergency contacts',ol(X(all,'tr_emg'),r=>rb(r,sub(r,'trip','contact','role','phone')),4))
 +card('Holidays',ol(hol.slice(0,6).map(i=>i.r),r=>rb(r,sub(r,'country','faith','school')),6))
 +card('Countdowns and return',ol([...X(all,'tr_cd'),...X(all,'tr_home')].sort(byDate),r=>rb(r,sub(r,'trip','target')+' · '+diff(r.date,t)+' days'),4))
 +linksCard('Connected modules',[link('Family Finance',2),link('Records',10),link('Travel',16),link('Household Operations',3)])
}

// ---------- 10 reminders ----------
const RMF=['rm','rm_multi','rm_adv','rm_same','rm_dep','rm_prep','rm_pay','rm_doc','rm_fu','rm_loc','rm_ass','rm_ack','rm_snz','rm_esc','sc_rem','md_prep','mt_pr','tr_home']
V['c-reminders']=(spec,rs,c)=>{
 const all=A(c),t=c.today,rm=X(all,...RMF),pend=rm.filter(r=>open(r)),over=pend.filter(r=>r.date<t),esc2=over.filter(r=>LV[d(r,'level')]>=2),today=pend.filter(r=>r.date===t)
 return tiles([[String(today.length),'Due today'],[String(over.length),'Overdue',over.length?'warn':'good'],[String(esc2.length),'Needs someone’s attention',esc2.length?'bad':'good'],[String(rm.filter(r=>d(r,'stage')==='Snoozed').length),'Snoozed'],[String(rm.filter(r=>d(r,'stage')==='Acknowledged').length),'Acknowledged']])
 +card('Needs attention',esc2.length?`<p class="wnote">These urgent or critical reminders passed their date without being acknowledged. Someone should check in.</p>`+ol(esc2,r=>rb(r,sub(r,'who','level','what'),'bad'),5):empty('Nothing important is unacknowledged.'))
 +card('Today',ol(today,r=>rb(r,sub(r,'who','level','channel')),6)||empty('No reminders today.'))
 +card('Coming up',ol(pend.filter(r=>r.date>t).sort(byDate),r=>rb(r,sub(r,'who','level','lead','what')),8))
 +card('By importance',pend.length?bars(['Critical','Urgent','Important','Ordinary'].map(l=>[l,pend.filter(r=>(d(r,'level')||'Ordinary')===l).length]),x=>String(x)):'')
 +card('By person',pend.length?bars(cnt(pend,r=>d(r,'who')),x=>String(x)):'')
 +card('Payments and documents',ol(pend.filter(r=>['rm_pay','rm_doc'].includes(fm(r))),r=>rb(r,sub(r,'who','amount','doc')),4))
 +card('Departure and preparation',ol(pend.filter(r=>['rm_dep','rm_prep','md_prep','mt_pr'].includes(fm(r))),r=>rb(r,sub(r,'who','leave','task','visit','meeting')),4))
 +card('Location and follow-up',ol(pend.filter(r=>['rm_loc','rm_fu'].includes(fm(r))),r=>rb(r,sub(r,'who','place','about','enabled')),4))
 +card('Channels and preferences',ol(X(all,'rm_ch','rm_pref'),r=>rb(r,sub(r,'who','inapp','email','push','quiet','summary')),6))
 +card('Summaries',ol(X(all,'rm_sum'),r=>rb(r,sub(r,'who','kind','time','day')),4))
 +card('Today’s summary',`<p>${today.length} reminders today, ${over.length} overdue and ${pend.filter(r=>r.date>t&&r.date<=addDays(t,7)).length} in the next week.</p>`)
 +`<p class="wnote">Reminders appear in the portal. Email and push settings are saved as preferences. Sending them needs a connected service.</p>`
}

// ---------- 11 recurring ----------
const RCF=['rc','rc_w','rc_m','rc_q','rc_y','rc_c','rc_clean','rc_dev','rc_meal','rc_ex','rc_study','rc_mtg','rc_maint','rc_hc','rc_bond','rc_term','rc_sea','rc_fin']
V['c-recurring']=(spec,rs,c)=>{
 const all=A(c),t=c.today,ser=X(all,...RCF),its=items(c,t,addDays(t,7)).filter(i=>RCF.includes(fm(i.r))),susp=X(all,'rc_susp').filter(r=>d(r,'stage')!=='Resumed'),ending=ser.filter(r=>d(r,'until')&&diff(d(r,'until'),t)<=60&&diff(d(r,'until'),t)>=0)
 return tiles([[String(ser.length),'Series'],[String(its.filter(i=>i.x===t).length),'Happening today'],[String(its.length),'In the next 7 days'],[String(susp.length),'Paused'],[String(X(all,'rc_occ').length),'Single changes']])
 +card('This week',weekBoard(its,c,t))
 +card('By pattern',ser.length?bars(cnt(ser,r=>d(r,'repeat')||'Once'),x=>String(x)):'')
 +card('All series',ol(ser,r=>rb(r,sub(r,'who','routine','time','repeat','until')),9))
 +card('Next occurrences',ol(its,r=>row(r,c),0)||'')
 +card('Paused',ol(susp,r=>rb(r,sub(r,'series','from','to','reason')),4)||empty('Nothing is paused.'))
 +card('Single occurrences changed',ol(X(all,'rc_occ'),r=>rb(r,sub(r,'series','change','newdate','reason')+' · '+(d(r,'occurrence')?fd(d(r,'occurrence')):'')),5)||empty('Every occurrence follows its series.'))
 +card('Ending soon',ol(ending,r=>rb(r,sub(r,'routine','until')+' · ends '+fd(d(r,'until'))),4)||empty('No series are about to end.'))
 +card('Financial obligations',ol(X(all,'rc_fin'),r=>rb(r,sub(r,'who','obligation','repeat')+' · '+money(d(r,'amount'))),4))
 +card('Series end rules',ol(X(all,'rc_end'),r=>rb(r,sub(r,'series','ends','after')),4))
 +note('Pause a series or change one occurrence without touching the rest. Use Repeats until to end a series automatically.')
}

// ---------- 12 conflicts ----------
V['c-conflicts']=(spec,rs,c)=>{
 const all=A(c),t=c.today,its=allItems(c,t,addDays(t,21)),cf=findConflicts(its,c),real=cf.filter(x=>x.genuine),mild=cf.filter(x=>!x.genuine)
 const byDay=[...groupBy(its.filter(i=>i.s!==null&&i.fixed==='Fixed'),i=>i.x)].filter(([k,a])=>a.length>=7)
 const transport=real.filter(x=>[x.a,x.b].some(i=>/^(tp|sc_pick|md_tp)/.test(fm(i.r))||i.kind==='Transport'))
 const wh=real.filter(x=>[x.a,x.b].some(i=>i.kind==='Work')&&[x.a,x.b].some(i=>['Family','Routine','Personal'].includes(i.kind)))
 const pc=real.filter(x=>names(c).some(n=>kids(c).some(k=>sameN(k,n)))&&x.a.people.some(p=>kids(c).some(k=>sameN(k,p)))&&x.b.people.some(p=>adults(c).some(a=>sameN(a,p))))
 const tracked=X(all,'cf','cf_ov','cf_db','cf_tp','cf_pc','cf_wh','cf_tt','cf_pr','cf_cg','cf_track')
 const one=x=>{const slots=freeSlots(its,c,x.b.x,[x.n],60);const alt=slots.length?hm(slots[0][0])+'–'+hm(slots[0][1]):'';const sub2=adults(c).filter(a=>!sameN(a,x.n)&&!its.some(i=>i.x===x.a.x&&overlap(i,x.a)&&i.people.some(p=>sameN(p,a))));return `<div class="wrow"><b>${dot(c,x.n)}${esc(x.n)} · ${esc(x.kind)}</b><span>${fd(x.a.x)} · ${esc(label(x.a,c))} (${esc(x.a.prio)}) and ${esc(label(x.b,c))} (${esc(x.b.prio)})${alt?' · free that day: '+alt:''}${sub2.length?' · could cover: '+esc(sub2.join(', ')):''}</span></div>`}
 return tiles([[String(real.length),'Conflicts to look at',real.length?'bad':'good'],[String(mild.length),'Overlaps that are fine'],[String(byDay.length),'Congested days'],[String(tracked.filter(open).length),'Being resolved'],[String(cf.filter(x=>x.level>=2).length),'Urgent or critical']])
 +card('Needs a decision',real.length?`<p class="wnote">Nothing is changed automatically. Choose what to move or cover.</p>${real.slice(0,8).map(one).join('')}`:empty('No real conflicts in the next three weeks.'))
 +card('Overlaps that need nothing',mild.length?`<p class="wnote">One of these is flexible, optional or a celebration, so they can happen together.</p>`+mild.slice(0,5).map(x=>`<div class="wrow"><b>${esc(x.n)}</b><span>${fd(x.a.x)} · ${esc(label(x.a,c))} and ${esc(label(x.b,c))}</span></div>`).join(''):empty('None.'))
 +card('Transport conflicts',transport.length?transport.slice(0,4).map(one).join(''):empty('None.'))
 +card('Work and household',wh.length?wh.slice(0,4).map(one).join(''):empty('None.'))
 +card('Parent and child',pc.length?pc.slice(0,4).map(one).join(''):empty('None.'))
 +card('Crowded days',byDay.length?ol(byDay.map(([k,a])=>({k,n:a.length})),o=>`<span class="wlink">${fd(o.k)} · ${o.n} timed events</span>`,5):empty('No overloaded days.'))
 +card('Being resolved',ol(tracked.filter(open).sort(byDate),r=>rb(r,sub(r,'conflict','people','decision','stage')),5))
 +card('Alternatives and substitutes',ol([...X(all,'cf_alt'),...X(all,'cf_sub'),...X(all,'cf_rec')],r=>rb(r,sub(r,'conflict','option','substitute','proposal','stage')),6))
 +card('Rules and notifications',ol([...X(all,'cf_rule'),...X(all,'cf_note')],r=>rb(r,sub(r,'rule','level','minutes','change','told')),5))
 +note('A genuine conflict is the same person fixed in two places at once or without time to travel. Flexible or optional events overlapping is fine. '+SAFE)
}

// ---------- 13 availability ----------
const AVF=['av','av_house','av_stat','av_work','av_study','av_rest','av_prot','av_dnd','av_tmp','av_vac']
V['c-availability']=(spec,rs,c)=>{
 const all=A(c),t=c.today,its=allItems(c,t,addDays(t,14)),now=names(c)
 const statusOf=n=>{const b=its.find(i=>i.x===t&&i.people.some(p=>sameN(p,n))&&i.s!==null&&i.fixed==='Fixed');const av=X(all,...AVF).find(r=>sameN(d(r,'who'),n)&&['Unavailable','Busy'].includes(d(r,'status'))&&(!d(r,'until')||d(r,'until')>=t)&&['av_tmp','av_vac'].includes(fm(r)));return av?'Unavailable':b?'Busy':'Available'}
 const days=Array.from({length:7},(_,i)=>addDays(t,i)),pickWho=adults(c)
 const winAll=days.flatMap(day=>freeSlots(its,c,day,names(c).filter(n=>!/Ife|Tobi/.test(n)),90,9*60,21*60).map(s=>({day,s})))
 const winParents=days.flatMap(day=>freeSlots(its,c,day,pickWho,60,18*60,22*60).map(s=>({day,s})))
 const prot=X(all,'av_prot').concat(items(c,t,addDays(t,14)).filter(i=>d(i.r,'protect')==='Yes').map(i=>i.r))
 const polls=X(all,'av_poll').filter(open)
 return tiles([[String(now.filter(n=>statusOf(n)==='Available').length)+'/'+now.length,'Free right now'],[String(winAll.length),'Shared free windows (7 days)'],[String(prot.length),'Protected times'],[String(polls.length),'Polls open'],[String(X(all,'av_tmp','av_vac').filter(r=>!d(r,'until')||d(r,'until')>=t).length),'Away or unavailable']])
 +card('Right now',`<div class="wbvr">${now.map(n=>{const s=statusOf(n);return `<div><span>${dot(c,n)}${esc(n)}</span><b>${s}</b></div>`}).join('')}</div>`)
 +card('Times that suit almost everyone',winAll.length?ol(winAll.map(w=>({day:w.day,txt:hm(w.s[0])+'–'+hm(w.s[1])})),w=>`<span class="wlink">${fd(w.day)} · ${w.txt}</span>`,8):empty('No shared window this week.'))
 +card('Evenings when parents are free',winParents.length?ol(winParents.map(w=>({day:w.day,txt:hm(w.s[0])+'–'+hm(w.s[1])})),w=>`<span class="wlink">${fd(w.day)} · ${w.txt}</span>`,5):empty('None this week.'))
 +card('Week by person',`<div class="wbvr">${now.map(n=>`<div><span>${dot(c,n)}${esc(n)}</span>${meter(Math.min(100,its.filter(i=>i.x<=addDays(t,6)&&i.people.some(p=>sameN(p,n))).length*10))}<b>${its.filter(i=>i.x<=addDays(t,6)&&i.people.some(p=>sameN(p,n))).length} events</b></div>`).join('')}</div>`)
 +card('Working, study and rest hours',ol(X(all,'av_work','av_study','av_rest'),r=>rb(r,sub(r,'who','status','time','end','days')),6))
 +card('Protected family time',ol(prot,r=>rb(r,sub(r,'who','time','end','repeat')||'Protected'),5))
 +card('Do not disturb and away',ol(X(all,'av_dnd','av_tmp','av_vac'),r=>rb(r,sub(r,'who','time','end','until','reason')),5))
 +card('Meeting time requests',ol(X(all,'av_meet'),r=>rb(r,sub(r,'purpose','who','length','found')),4))
 +card('Polls',polls.length?ol(polls,r=>rb(r,sub(r,'question')+' · '+clip((d(r,'options')||'').replace(/\n/g,' / '),50)),4):empty('No open polls.'))
 +card('Time zones and sharing',ol([...X(all,'av_tz'),...X(all,'av_priv'),...X(all,'av_win'),...X(all,'av_asg')],r=>rb(r,sub(r,'who','zone','share','day','task','slot')),6))
 +privacyNote('Others see whether you are free or busy. They never see what an entry is unless you choose to share it.')
}

// ---------- 14 transport ----------
const TPF=['sc_pick','tp','tp_work','tp_med','tp_ch','tp_act','tp_drv','tp_car','tp_air','md_tp']
V['c-transport']=(spec,rs,c)=>{
 const all=A(c),t=c.today,runs=items(c,t,addDays(t,7)).filter(i=>TPF.includes(fm(i.r))),unconf=runs.filter(i=>d(i.r,'confirmed')!=='Yes'||!d(i.r,'driver'))
 const load=cnt(runs,i=>d(i.r,'driver')),sp=X(all,'tp_exp').filter(r=>monthKey(r.date)===monthKey(t))
 const leave=X(all,'tp_dep').filter(r=>r.date>=t).sort(byDate)
 return tiles([[String(runs.filter(i=>i.x===t).length),'Runs today'],[String(runs.length),'Runs this week'],[String(unconf.length),'Need a confirmed driver',unconf.length?'warn':'good'],[String(X(all,'tp_veh').filter(open).length),'Vehicle requests'],[money(sum(sp,r=>num(d(r,'amount')))),'Transport this month']])
 +card('This week',weekBoard(runs,c,t))
 +card('Who is driving',load.length?bars(load,x=>x+' runs'):empty('Assign drivers.'))
 +card('Needs confirming',ol(unconf.map(i=>i.r),r=>rb(r,sub(r,'who','driver','backup','from','to')+(d(r,'driver')?'':' · no driver yet'),'warn'),5)||empty('All runs have a confirmed driver.'))
 +card('Leave by',leave.length?ol(leave,r=>{const a=mn(d(r,'arrive')),m=num(d(r,'mins'))+num(d(r,'buffer'));return rb(r,`${d(r,'event')} · arrive ${d(r,'arrive')||'—'} · ${num(d(r,'mins'))} min journey + ${num(d(r,'buffer'))} min buffer${a!==null?' → leave by '+hm(Math.max(0,a-m)):''}`)},5):empty('Add journey times to see when to leave.'))
 +card('Vehicles',ol([...X(all,'tp_avail'),...X(all,'tp_veh')].sort(byDate),r=>rb(r,sub(r,'vehicle','state','who','purpose','stage')),5))
 +card('Carpools and public transport',ol(X(all,'tp_car','tp_pub'),r=>rb(r,sub(r,'who','carpool','route','time','fare')),5))
 +card('Airport and bookings',ol([...X(all,'tp_air'),...X(all,'tp_book')].sort(byDate),r=>rb(r,sub(r,'who','airport','flight','service','provider','stage')),5))
 +card('Places and journeys',ol([...X(all,'tp_loc'),...X(all,'tp_dur'),...X(all,'tp_buf')],r=>rb(r,sub(r,'place','kind','route','mins','rule','minutes')),6))
 +card('Backups and changes',ol([...X(all,'tp_back'),...X(all,'tp_chg'),...X(all,'tp_conf')],r=>rb(r,sub(r,'trip','backup','plan','change','told','driver')),5))
 +card('Spending',ol(recent(sp),r=>rb(r,sub(r,'who','what')+' · '+money(d(r,'amount'))),4)+'<p class="wnote">Transport costs count in Family Finance as Transport unless marked Calendar only.</p>')
 +linksCard('Connected modules',[link('Household Operations',3),link('Family Finance',2)])
}

// ---------- 15 family time ----------
const FTF=['ft','ft_game','ft_mov','ft_out','ft_rec','ft_hol','ft_pc','ft_one','ft_sib','ft_cou','ft_date','ft_ext','ft_trad','ft_learn','ft_vol','ft_ret','ft_tech','ft_rest','ft_int']
V['c-familytime']=(spec,rs,c)=>{
 const all=A(c),t=c.today,its=items(c,t,addDays(t,30)).filter(i=>FTF.includes(fm(i.r))),wk=its.filter(i=>i.x<=addDays(t,6)),prot=its.filter(i=>d(i.r,'protect')==='Yes')
 const hours=Math.round(sum(wk,i=>hrs(i.r))*10)/10
 const clash=prot.flatMap(p=>items(c,p.x,p.x).filter(i=>i.r.id!==p.r.id&&i.s!==null&&!FTF.includes(fm(i.r))&&overlap(i,p)&&i.people.some(q=>p.people.some(z=>sameN(z,q)))).map(i=>({p,i})))
 const one=kids(c).map(k=>{const last=recent(X(all,'ft_one','ft_pc').filter(r=>sameN(d(r,'child'),k)&&r.date<=t))[0],nx=its.find(i=>['ft_one','ft_pc'].includes(fm(i.r))&&sameN(d(i.r,'child'),k));return [k,last,nx]})
 return tiles([[String(wk.length),'Family times this week'],[hours?hours+' h':'—','Together this week'],[String(prot.length),'Protected'],[String(clash.length),'Clashes with protected time',clash.length?'warn':'good'],[String(X(all,'ft_ovr').filter(r=>d(r,'stage')==='Pending').length),'Override requests']])
 +card('Coming up',evList(its,c,8)||empty('Plan some family time.'))
 +card('Protected family time',prot.length?evList(prot,c,5)+'<p class="wnote">Ordinary commitments can’t take this time without approval from the parents.</p>':empty('Mark a family time as protected.'))
 +(clash.length?card('Needs approval',clash.slice(0,4).map(({p,i})=>`<div class="wrow"><b>${esc(i.title)} overlaps ${esc(p.title)}</b><span>${fd(p.x)} · protected time. Ask for approval or move it.</span></div>`).join('')):'')
 +card('Override approvals',ol(X(all,'ft_ovr'),r=>rb(r,sub(r,'protected','request','by','approver','stage'),d(r,'stage')==='Pending'?'warn':''),5))
 +card('One-on-one time',`<div class="wbvr">${one.map(([k,last,nx])=>`<div><span>${dot(c,k)}${esc(k)}</span><b>${last?'last '+fd(last.date):'none yet'}${nx?' · next '+fd(nx.x):''}</b></div>`).join('')}</div>`)
 +card('Marriage and date nights',ol(X(all,'ft_cou','ft_date').sort(byDate),r=>rb(r,sub(r,'who','place','repeat')),4))
 +card('Traditions and extended family',ol(X(all,'ft_trad','ft_ext','ft_int').sort(byDate),r=>rb(r,sub(r,'with','tradition','place')),5))
 +card('Rest and tech-free',ol(X(all,'ft_rest','ft_tech'),r=>rb(r,sub(r,'with','repeat','place')),4))
 +card('Check-ins',ol(recent(X(all,'ft_chk')),r=>rb(r,sub(r,'who','with','topic','next')),4))
 +card('This month by kind',its.length?bars(cnt(its,i=>i.r.feature),x=>String(x)):'')
 +linksCard('Connected modules',[link('Marriage',1),link('Food and Nutrition',7,12),link('Hospitality',15)])
}

// ---------- 16 event planning ----------
const EPF=['ep']
V['c-events']=(spec,rs,c)=>{
 const all=A(c),t=c.today,ev=X(all,'ep'),st=['Idea','Planning','Booked','Happening','Done'],soon=ev.filter(r=>open(r)&&r.date>=t).sort(byDate)
 const tasks=X(all,'ep_res','ep_dl','ep_fu','ep_chk').filter(open)
 return tiles([[String(soon.length),'Events ahead'],[String(tasks.length),'Tasks open'],[String(X(all,'ep_inv').filter(r=>d(r,'rsvp')==='Pending').length),'Awaiting RSVP'],[money(sum(X(all,'ep_bud'),r=>num(d(r,'spent')))),'Spent so far'],[String(X(all,'ep_fb').length),'Feedback given']])
 +card('Pipeline',`<div class="wboard">${st.map(s=>`<div class="wcol"><h6>${s} <b>${ev.filter(r=>(d(r,'stage')||'Idea')===s).length}</b></h6>${ev.filter(r=>(d(r,'stage')||'Idea')===s).map(r=>btn(r,esc(r.title))).join('')}</div>`).join('')}</div>`)
 +card('Coming up',ol(soon,r=>rb(r,sub(r,'kind','organiser','stage')+' · '+rel(r.date,t)),6))
 +card('Preparation checklists',ol(X(all,'ep_chk').filter(open).sort(byDate),r=>rb(r,sub(r,'event')+' · '+steps(d(r,'steps')).filter(x=>x.done).length+'/'+steps(d(r,'steps')).length+' steps'),5))
 +card('Tasks and responsibilities',ol(X(all,'ep_res','ep_dl','ep_fu').filter(open).sort(byDate),r=>rb(r,sub(r,'event','task','who','stage')),7))
 +card('Guests and RSVPs',ol([...X(all,'ep_inv'),...X(all,'ep_gu')],r=>rb(r,sub(r,'event','guest','rsvp','plus','diet')),6))
 +card('Budgets',(()=>{const b=X(all,'ep_bud');return b.length?`<div class="wbvr">${b.map(r=>`<div><span>${esc(d(r,'event'))}</span>${meter(num(d(r,'budget'))?Math.min(100,Math.round(100*num(d(r,'spent'))/num(d(r,'budget')))):0)}<b>${money(d(r,'spent'))} of ${money(d(r,'budget'))}</b></div>`).join('')}</div>`:empty('Set event budgets.')})())
 +card('Vendors, venue and transport',ol([...X(all,'ep_ven'),...X(all,'ep_loc'),...X(all,'ep_tr')],r=>rb(r,sub(r,'event','vendor','service','place','booked','driver','quote')),6))
 +card('Materials and dress code',ol([...X(all,'ep_mat'),...X(all,'ep_dress')],r=>rb(r,sub(r,'event','code','materials')),4))
 +card('Documents',ol(X(all,'ep_att'),r=>rb(r,sub(r,'event','doc','where')),4))
 +card('Feedback and reflections',ol(recent(X(all,'ep_fb')),r=>rb(r,sub(r,'event')+' · '+'★'.repeat(num(d(r,'rating')))+' '+clip(d(r,'learned'),50)),4))
 +linksCard('Connected modules',[link('Hospitality',15),link('Food and Nutrition',7,17),link('Projects',13),link('Household Operations',3)])
}

// ---------- 17 routines ----------
const TBF=['tb','tb_am','tb_pm','tb_bed','tb_sch','tb_wk','tb_cl','tb_meal','tb_study','tb_dev','tb_ex','tb_sp','tb_rest','tb_adm','tb_wkd','tb_sea','tb_fam']
V['c-routines']=(spec,rs,c)=>{
 const all=A(c),t=c.today,tb=X(all,...TBF),done=X(all,'tb_done'),pct=done.length?Math.round(100*done.filter(r=>d(r,'done')==='Yes').length/done.length):0
 const day=names(c).map(n=>[n,tb.filter(r=>sameN(d(r,'who'),n)).sort((a,b)=>(d(a,'time')||'').localeCompare(d(b,'time')||''))]).filter(([n,a])=>a.length)
 return tiles([[String(tb.length),'Time blocks'],[String(day.length),'People with routines'],[String(X(all,'tb_tpl').length),'Templates'],[done.length?pct+'%':'—','Completed'],[String(X(all,'tb_adj').filter(r=>!d(r,'to')||d(r,'to')>=t).length),'Temporary changes']])
 +day.map(([n,a])=>card(esc(n)+'’s day',`<div class="wagenda">${a.slice(0,8).map(r=>rb(r,sub(r,'block','time','end','days')+' · '+steps(d(r,'steps')).filter(x=>x.done).length+'/'+steps(d(r,'steps')).length)).join('')}</div>`)).join('')
 +card('Family-wide blocks',ol(X(all,'tb_fam'),r=>rb(r,sub(r,'block','time','end','days')),5))
 +card('Templates',ol(X(all,'tb_tpl'),r=>rb(r,sub(r,'name','days')+' · '+clip((d(r,'blocks')||'').replace(/\n/g,' · '),60)),4))
 +card('Completion',done.length?bars(cnt(done,r=>d(r,'done')),x=>String(x)):empty('Record whether routines were completed.'))
 +card('Temporary changes',ol(X(all,'tb_adj'),r=>rb(r,sub(r,'who','block','from','to','change')),4))
 +card('By kind',tb.length?bars(cnt(tb,r=>r.feature),x=>String(x)):'')
 +linksCard('Connected modules',[link('Household Operations',3,4),link('Food and Nutrition',7,9),link('Health and Wellness',6,16)])
}

// ---------- 18 responsibilities ----------
const RSF=['rs','rs_pri','rs_sh','rs_rot','rs_acc','rs_dl','rs_bk','rs_age','rs_hh','rs_out','rs_done']
V['c-duties']=(spec,rs,c)=>{
 const all=A(c),t=c.today,mine=X(all,...RSF),op=mine.filter(open),chores=c.everything.filter(r=>r.category===3&&open(r)&&r.date&&r.date<=addDays(t,7)&&/^o_(chore|resp|rot)/.test(FM(r)))
 const load=names(c).map(n=>[n,op.filter(r=>sameN(d(r,'who'),n)).length+chores.filter(r=>sameN(d(r,'assignee'),n)).length]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1])
 const over=op.filter(r=>r.date&&r.date<t),wait=op.filter(r=>d(r,'stage')==='Offered')
 return tiles([[String(op.length),'Open responsibilities'],[String(wait.length),'Awaiting acceptance'],[String(over.length),'Overdue',over.length?'warn':'good'],[String(chores.length),'Household tasks this week'],[String(X(all,'rs_rot').length),'Rotations']])
 +card('Workload',load.length?bars(load,x=>x+' tasks'):empty('No tasks assigned.'))
 +card('Outstanding',ol(over.sort(byDate),r=>rb(r,sub(r,'who','task','backup','event'),'bad'),5)||empty('Nothing is overdue.'))
 +card('Waiting to be accepted',ol(wait.sort(byDate),r=>rb(r,sub(r,'who','task','event')),5)||empty('Everything is accepted.'))
 +card('Event responsibilities',ol(op.filter(r=>d(r,'event')).sort(byDate),r=>rb(r,sub(r,'event','task','who','backup','stage')),6))
 +card('Rotation',ol(X(all,'rs_rot'),r=>rb(r,sub(r,'task','rotation','order','current')),4))
 +card('Household tasks (from Household Operations)',ol(chores.slice(0,6),r=>rb(r,sub(r,'assignee','room','activity')),6))
 +card('Age-appropriate for children',ol(X(all,'rs_age'),r=>rb(r,sub(r,'who','task','minage')+' yrs+'),5))
 +card('Handover and reassignment',ol(recent(X(all,'rs_re','rs_ho')),r=>rb(r,sub(r,'task','from','to','reason')),5))
 +card('History',ol(recent(X(all,'rs_hist','rs_wl')),r=>rb(r,sub(r,'task','who','outcome','hours')),5))
 +linksCard('Connected modules',[link('Household Operations',3,0),link('Family Governance',0,6)])
}

// ---------- 19 assistant ----------
V['c-assistant']=(spec,rs,c)=>{
 const all=A(c),t=c.today,its=allItems(c,t,addDays(t,21)),days=Array.from({length:14},(_,i)=>addDays(t,i)),cf=findConflicts(its,c).filter(x=>x.genuine)
 const win=days.flatMap(day=>freeSlots(its,c,day,names(c).filter(n=>!/Ife|Tobi/.test(n)),90,9*60,21*60).map(s=>({day,s}))).slice(0,4)
 const crowded=[...groupBy(its.filter(i=>i.s!==null&&i.fixed==='Fixed'),i=>i.x)].filter(([k,a])=>a.length>=7).slice(0,3)
 const loadBy=names(c).filter(n=>adults(c).some(a=>sameN(a,n))).map(n=>[n,its.filter(i=>i.x<=addDays(t,6)&&i.people.some(p=>sameN(p,n))).length]).sort((a,b)=>a[1]-b[1])
 const bdays=X(all,'bd','an','bd_ext').map(r=>({r,x:nextOcc(r,t)})).filter(o=>o.x&&diff(o.x,t)<=21),noGift=bdays.filter(o=>!X(all,'gf').some(g=>(d(g,'for')||'').toLowerCase()===(d(o.r,'who')||'').toLowerCase()&&d(g,'stage')!=='Idea'))
 const fam=its.filter(i=>/^ft/.test(fm(i.r))),famDays=new Set(fam.map(i=>i.x)),empty7=days.slice(0,7).filter(d2=>!famDays.has(d2))
 const unconf=its.filter(i=>/^(tp|sc_pick|md_tp)/.test(fm(i.r))&&d(i.r,'confirmed')!=='Yes'&&i.x<=addDays(t,7))
 const sug=[]
 if(win[0])sug.push(['Family meeting',`Best time for a family meeting: ${fd(win[0].day)} ${hm(win[0].s[0])}–${hm(win[0].s[1])}. Everyone old enough to join is free.`])
 cf.slice(0,2).forEach(x=>sug.push(['Conflict',`${x.n} is in two places on ${fd(x.a.x)}: ${label(x.a,c)} and ${label(x.b,c)}. You decide which to move.`]))
 crowded.forEach(([k,a])=>sug.push(['Crowded day',`${fd(k)} has ${a.length} timed events. Consider moving one flexible item.`]))
 if(loadBy.length>1&&loadBy.at(-1)[1]-loadBy[0][1]>=3)sug.push(['Workload',`${loadBy[0][0]} has fewer commitments this week than ${loadBy.at(-1)[0]}. Consider asking ${loadBy[0][0]} to help with a run or two.`])
 noGift.slice(0,3).forEach(o=>sug.push(['Celebration',`${d(o.r,'who')||o.r.title} on ${fd(o.x)}: no gift is bought yet.`]))
 if(empty7.length>=5)sug.push(['Family time',`No family time is planned on ${empty7.length} of the next 7 days. Consider protecting an evening.`])
 unconf.slice(0,3).forEach(i=>sug.push(['Transport',`${i.title} on ${fd(i.x)} has no confirmed driver.`]))
 return tiles([[String(sug.length),'Suggestions now'],[String(win.length),'Good meeting times'],[String(cf.length),'Conflicts found'],[String(X(all,'ai_nl').length),'Typed requests'],[String(X(all,'ai_set').filter(r=>d(r,'state')==='Off').length),'Features switched off']])
 +card('Suggestions',sug.length?sug.map(([k,t2])=>`<div class="wrow"><b>${esc(k)}</b><span>${esc(t2)}</span></div>`).join(''):empty('Your schedule looks balanced.'))
 +card('Good times for the whole family',win.length?ol(win.map(w=>({day:w.day,txt:hm(w.s[0])+'–'+hm(w.s[1])})),w=>`<span class="wlink">${fd(w.day)} · ${w.txt}</span>`,4):empty('No shared window in two weeks.'))
 +card('Workload this week',bars(loadBy,x=>x+' events'))
 +card('Saved suggestions',ol(recent(X(all,'ai','ai_find','ai_plan','ai_conf','ai_best','ai_trip','ai_load','ai_rtn','ai_prot','ai_cel','ai_rem','ai_asg','ai_cong','ai_sub','ai_week','ai_seas','ai_fu')),r=>rb(r,sub(r,'topic','for','suggestion','purpose','stage')),6))
 +card('Typed requests',ol(X(all,'ai_nl'),r=>rb(r,sub(r,'text','result','stage')),4))
 +card('Preferences and settings',ol(X(all,'ai_pref','ai_set'),r=>rb(r,sub(r,'who','likes','avoid','feature','state')),5))
 +`<p class="wnote">This assistant is optional and uses simple rules on your own records. It suggests. It never cancels, moves or assigns anything. You can switch features off in the settings above.</p>`
 +note(SAFE)
}

// ---------- 20 dashboard ----------
V['c-dashboard']=(spec,rs,c)=>{
 const all=A(c),t=c.today,its=items(c,t,addDays(t,30)),td=its.filter(i=>i.x===t),cf=findConflicts(allItems(c,t,addDays(t,14)),c).filter(x=>x.genuine)
 const rm=X(all,'rm','rm_multi','rm_adv','rm_same','rm_dep','rm_prep','rm_pay','rm_doc','rm_fu','rm_loc','rm_ass','rm_ack','rm_snz','rm_esc','sc_rem','md_prep','mt_pr','tr_home').filter(open)
 const sp=X(all,'bd','an','bd_ext','ms','gr','cm','sm','mem','ce').map(r=>({r,x:nextOcc(r,t)})).filter(o=>o.x).sort((a,b)=>a.x.localeCompare(b.x))
 const kind=k=>its.filter(i=>i.kind===k)
 const prot=its.filter(i=>d(i.r,'protect')==='Yes'),ev=X(all,'ep').filter(open),rs2=X(all,'rs','rs_pri','rs_sh','rs_acc','rs_dl','rs_bk','rs_age','rs_hh','rs_out').filter(open),ann=X(all,'c_ann').filter(r=>!d(r,'until')||d(r,'until')>=t)
 const runs=its.filter(i=>/^(tp|sc_pick|md_tp)/.test(fm(i.r))&&i.x<=addDays(t,7))
 return tiles([[String(td.length),'Today'],[String(its.filter(i=>i.x<=addDays(t,6)).length),'This week'],[String(cf.length),'Conflicts',cf.length?'bad':'good'],[String(rm.filter(r=>r.date<=t).length),'Reminders due'],[sp[0]?String(diff(sp[0].x,t)):'—','Days to next celebration']])
 +(ann.length?card('Announcements',ol(ann,r=>rb(r,sub(r,'level')+' · '+clip(d(r,'text'),80)),3)):'')
 +card('Today’s family schedule',evList(td,c,8)||empty('A free day.'))
 +card('This week',weekBoard(its,c,t))
 +card('Birthdays and special occasions',`<div class="wagenda">${sp.slice(0,4).map(o=>btn(o.r,`<time>${fd(o.x)}</time>${esc(o.r.title)}<em>${diff(o.x,t)} days</em>`)).join('')}</div>`)
 +card('School',evList(kind('School'),c,3)||empty('None ahead.'))
 +card('Work',evList(kind('Work'),c,3)||empty('None ahead.'))
 +card('Medical',evList(kind('Medical'),c,3)||empty('None ahead.'))
 +card('Meetings',evList(kind('Meeting'),c,3)||empty('None ahead.'))
 +card('Spiritual',evList(kind('Spiritual'),c,3)||empty('None ahead.'))
 +card('Travel and holidays',evList(kind('Travel'),c,3)||empty('None ahead.'))
 +card('Reminders to acknowledge',ol(rm.filter(r=>r.date<=addDays(t,2)).sort(byDate),r=>rb(r,sub(r,'who','level','what'),LV[d(r,'level')]>=2?'warn':''),5)||empty('All clear.'))
 +card('Routines today',ol(X(all,'tb','tb_am','tb_pm','tb_bed','tb_sch','tb_study').slice(0,5),r=>rb(r,sub(r,'who','block','time')),5))
 +card('Conflicts',cf.length?cf.slice(0,3).map(x=>`<div class="wrow"><b>${esc(x.n)} · ${esc(x.kind)}</b><span>${fd(x.a.x)} · ${esc(label(x.a,c))} and ${esc(label(x.b,c))}</span></div>`).join(''):empty('No conflicts.'))
 +card('Availability',`<p>${names(c).length} people. Check the Availability module for shared free windows.</p>`+link('Open availability',8,12))
 +card('Transport',evList(runs,c,4)||empty('No runs this week.'))
 +card('Protected family time',evList(prot,c,3)||empty('None set.'))
 +card('Events being planned',ol(ev.sort(byDate),r=>rb(r,sub(r,'kind','stage')),4)||empty('None.'))
 +card('Responsibilities',ol(rs2.sort(byDate),r=>rb(r,sub(r,'who','task')),4)||empty('None.'))
 +card('Reports',`<p class="wnote">${its.length} events in the next 30 days. Download the calendar from the Shared Family Calendar module.</p>`+link('Open the shared calendar',8,0))
 +linksCard('Connected modules',[link('Health and Wellness',6),link('Family Spiritual',5),link('Food and Nutrition',7),link('Household Operations',3),link('Family Governance',0),link('Family Finance',2)])
 +note(SAFE)
}

// ---------- dispatch ----------
const prevModule=hooks.module
hooks.module=(spec,rs,c)=>spec.cat===8?`<div class="wb">${(V[spec.view]||(()=>''))(spec,rs,c)}</div>`:prevModule(spec,rs,c)

document.addEventListener('click',e=>{if(e.target.closest?.('[data-print]'))window.print()})
