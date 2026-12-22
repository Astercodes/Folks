// Household Operations: hooks and views for the 18 modules.
import {hooks,esc,tiles,card,bars,meter,ring,empty,fd,rel,addDays,pct,cols,groupBy,uniq,sum,open,diff,num,monthKey,monthsBack,specOf,lines,d,FM,money,ofForm,reForm,byTime,byDate,btn,avg,sameN,col,perMonth,tbl,note,V} from './finlib.js'
import {steps,advance} from './workbench.js'
import {tally} from './govviews.js'
import './finviews2.js'

const prevStatus=hooks.status,prevMeta=hooks.meta,prevActions=hooks.actions,prevApply=hooks.apply
const GOOD=['Done','Delivered','Received','Paid','Approved','Accepted','Collected','Hired','Certified','Resolved','Bought','Attended','Completed','Running','Connected','Added','Ready','Present','Reviewed','Held']
const BAD=['Problem','Declined','Rejected','Cancelled','Skipped','Disputed','Absent','Sent back']
const stageField=spec=>spec.fields.find(f=>f.o&&['stage','state'].includes(f.k))
const isStock=spec=>spec.o?.xk==='stock'
const isSop=spec=>spec.ap
let P=[];const prevSet=hooks.setPeople;hooks.setPeople=p=>{P=p;prevSet(p)}

hooks.status=(spec,r,t)=>{
 if(r.category!==3)return prevStatus(spec,r,t)
 const f=spec.form
 if(isStock(spec)){
  const q=num(d(r,'qty')),m=d(r,'min'),ex=d(r,'expiry')
  if(ex){const n=diff(ex,t);if(n<0)return ['Expired','bad'];if(n<=30)return ['Expires in '+n+'d','warn']}
  if(m!==''&&q<=num(m))return [q===0?'Out of stock':'Low stock','bad']
  return ['In stock','ok']
 }
 if(isSop(spec))return r.status==='Complete'?['Approved','ok']:['Awaiting approval','warn']
 if(f==='o_sf'){const s=d(r,'sstate')||'Active';return [s,s==='Active'?'ok':s==='On leave'?'warn':'']}
 if(f==='o_sid')return [d(r,'verified')==='Yes'?'Verified':d(r,'verified')==='No'?'Not verified':'Pending',d(r,'verified')==='Yes'?'ok':'warn']
 if(f==='o_sref')return [d(r,'outcome'),d(r,'outcome')==='Satisfactory'?'ok':d(r,'outcome')==='Concern'?'bad':'warn']
 if(f==='o_satt'){const s=d(r,'status');return [s,s==='Present'?'ok':s==='Absent'?'bad':'warn']}
 if(spec.act==='stage'){const sk=stageField(spec);if(sk){const v=d(r,sk.k)||sk.o[0];return [v,GOOD.includes(v)?'ok':BAD.includes(v)?'bad':['Paused'].includes(v)?'':'warn']}}
 if(/^o_ua/.test(f)&&r.status==='Complete')return ['Settled','ok']
 if(/^o_ua/.test(f)&&d(r,'auto')==='Yes'&&r.date&&diff(r.date,t)>=0)return ['Auto-pay','ok']
 if(f==='o_gcmp'||f==='o_pcmp')return null
 return prevStatus(spec,r,t)
}
hooks.meta=(spec,r,t)=>{
 if(r.category!==3)return prevMeta(spec,r,t)
 const out=[],skip=new Set(['steps','notes'])
 if(isStock(spec)){return [d(r,'stype'),d(r,'qty')+(d(r,'min')!==''?' of min '+d(r,'min'):'')+' '+d(r,'unit'),d(r,'loc'),d(r,'expiry')&&'expires '+fd(d(r,'expiry'))].filter(Boolean).join(' · ')}
 for(const f of spec.fields){
  if(out.length>=4)break
  const v=d(r,f.k);if(!v||skip.has(f.k)||f.t==='textarea')continue
  if(f.t==='checklist'){const s=steps(v);if(s.length)out.push(s.filter(x=>x.done).length+' of '+s.length+' steps');continue}
  if(f.t==='money')out.push(f.l+' '+money(v));else if(f.t==='number')out.push(f.l+' '+v);else if(f.t==='date')out.push(f.l+' '+fd(v));else out.push(v)
 }
 if(r.date&&spec.dated&&open(r))out.push(rel(r.date,t));else if(r.date&&!spec.dated)out.push(fd(r.date))
 return out.join(' · ')
}
hooks.actions=(spec,r,t,c)=>{
 if(r.category!==3)return prevActions(spec,r,t,c)
 let a=prevActions(spec,r,t,c).filter(x=>x.a!=='ratify')
 a=a.map(x=>x.a==='approve'?{...x,label:'Approve'}:x.a==='closedec'?{...x,label:'Record decision'}:x)
 if(isStock(spec)){a.push({a:'minus',label:'Use one',any:1},{a:'restock',label:'Restock',tone:'go',any:1,ask:{label:'Quantity added',type:'number',value:''}})}
 if(/^o_ua/.test(spec.form)&&open(r))a.push({a:'paid',label:'Mark paid',tone:'go',any:1})
 return a
}
hooks.apply=(spec,r,act,arg,t,c)=>{
 if(r.category!==3)return prevApply(spec,r,act,arg,t,c)
 if(act==='restock'){const n=num(arg);if(n<=0)return {error:'Enter how many were added.',data:{}};return {data:{qty:String(num(d(r,'qty'))+n),_restocked:t}}}
 if(act==='done'&&['o_rot','o_resp_rot'].includes(spec.form)){
  const mem=d(r,'members').split(/\s*(?:,|\/|·|&|\band\b)\s*/).filter(Boolean),cur=d(r,'next')||mem[(Math.max(0,mem.findIndex(x=>sameN(x,d(r,'current'))))+1)%Math.max(1,mem.length)]||d(r,'current')
  const nxt=mem.length?mem[(Math.max(0,mem.findIndex(x=>sameN(x,cur)))+1)%mem.length]:cur,rep=d(r,'every')||'Weekly'
  let nd=advance(r.date&&r.date>=t?r.date:t,rep);if(nd<=t)nd=advance(t,rep)
  return {date:nd,data:{current:cur,next:nxt,_done:String(num(d(r,'_done'))+1),_last:t}}
 }
 const out=prevApply(spec,r,act,arg,t,c)
 if(act==='approve'&&out&&!out.error&&isSop(spec)){const n=lines({data:{...r.data,...out.data}},'_votes').filter(x=>x[1]==='Approve').length;if(n>=2){out.status='Complete';out.data._ratified=t}}
 if(act==='vote'&&spec.vote&&out&&!out.error){const rr={...r,data:{...r.data,...out.data}},tl=tally(rr,c?.people||P,d(rr,'rule')||'Unanimous');if(tl.pass||tl.voted>=tl.eligible){out.data.outcome=tl.pass?'Approved':'Declined';out.data._closed=t;out.status='Complete'}}
 return out
}

// ---------- helpers ----------
const A=c=>c.everything.filter(r=>r.category===3)
const ob=(r,sub,cls='')=>btn(r,`<time>${r.date?fd(r.date):'—'}</time>${esc(r.title)}<em>${esc(sub||'')}</em>`,cls)
const ol=(items,fn,n=8)=>items.length?`<div class="wagenda">${items.slice(0,n).map(fn).join('')}</div>`:''
const forms=(all,...rx)=>all.filter(r=>rx.some(x=>x.test(FM(r))))
const mine=(a,k)=>a.filter(r=>d(r,k))
const due=(rs,t)=>rs.filter(r=>open(r)&&r.date&&r.date<=t)
const late=(rs,t)=>rs.filter(r=>open(r)&&r.date&&r.date<t)
const ps=(r,k)=>{const s=steps(d(r,k||'steps'));return s.length?s.filter(x=>x.done).length+'/'+s.length+' steps':''}
const names=c=>c.people.map(p=>p.name)
const who=r=>d(r,'assignee')||d(r,'person')||d(r,'who')||d(r,'by')||r.owner||'Unassigned'
const unassigned=r=>!d(r,'assignee')||/unassigned/i.test(d(r,'assignee'))
const cnt=(rs,f)=>[...groupBy(rs,f)].map(([k,a])=>[k,a.length]).sort((a,b)=>b[1]-a[1])
const weekAgo=t=>addDays(t,-7)
const mkey=t=>monthKey(t)
const recent=(rs,t,n=7)=>rs.filter(r=>r.date&&r.date>addDays(t,-n)&&r.date<=t)
const wbvr=(items)=>`<div class="wbvr">${items.map(x=>`<button data-act="record" data-id="${x.r.id}" data-cat="3"><span>${esc(x.l)}</span>${meter(Math.min(100,x.u),x.u>100?'bad':x.u>90?'warn':'')}<b>${esc(x.v)}</b><em>${x.u}%</em></button>`).join('')}</div>`
const star=n=>'★'.repeat(Math.round(num(n)))+'☆'.repeat(5-Math.round(num(n)))
const link=(label,id,m)=>`<button data-act="go" data-id="${id}" data-m="${m}">${esc(label)}</button>`
const linksCard=(title,items)=>card(title,`<div class="wreports">${items.join('')}</div>`)
const stockOf=all=>all.filter(r=>specOf(r)?.o?.xk==='stock')
const lowOf=all=>stockOf(all).filter(r=>d(r,'min')!==''&&num(d(r,'qty'))<=num(d(r,'min')))

// ---------- 1 chores ----------
V['o-chores']=(spec,rs,c)=>{
 const all=A(c),t=c.today,ch=forms(all,/^o_chore/),op=ch.filter(open),log=forms(all,/^o_clog/),rot=forms(all,/^o_rot/)
 const dueNow=due(op,t),over=late(op,t),un=op.filter(unassigned),wk=log.filter(r=>r.date>weekAgo(t))
 const byP=cnt(op,r=>d(r,'assignee')||'Unassigned'),age=[['Under 8',r=>num(d(r,'minage'))&&num(d(r,'minage'))<8],['8 to 12',r=>num(d(r,'minage'))>=8&&num(d(r,'minage'))<=12],['13 and over',r=>num(d(r,'minage'))>=13],['Any age',r=>!num(d(r,'minage'))]]
 const weeks=[3,2,1,0].map(i=>{const from=addDays(t,-7*i-6),to=addDays(t,-7*i);return {l:i?i+'w ago':'This week',a:log.filter(r=>r.date>=from&&r.date<=to).length,b:log.filter(r=>r.date>=from&&r.date<=to&&d(r,'check')==='Needs redo').length}})
 return tiles([[String(op.length),'Open chores'],[String(dueNow.length),'Due today or earlier',dueNow.length?'warn':'good'],[String(over.length),'Overdue',over.length?'bad':'good'],[String(un.length),'Unassigned',un.length?'warn':'good'],[String(wk.length),'Completed this week','good']])
 +(over.length?`<div class="walert bad"><b>Overdue</b> ${over.slice(0,4).map(r=>esc(r.title)+' ('+esc(who(r))+')').join(' · ')}</div>`:'')
 +card('Today and overdue',ol(dueNow.sort(byDate),r=>ob(r,`${who(r)} · ${d(r,'room')} · ${d(r,'priority')} priority${ps(r)?' · '+ps(r):''}`,diff(r.date,t)<0?'bad':''),8)||empty('Nothing is due. Well done.'))
 +card('Open chores by person',byP.length?bars(byP,x=>x+' open'):'')
 +card('By room',op.length?bars(cnt(op,r=>d(r,'room')),x=>String(x)):'')
 +card('By activity',op.length?bars(cnt(op,r=>d(r,'activity')),x=>String(x)):'')
 +card('Shared and individual',op.length?bars(cnt(op,r=>d(r,'space')||'Shared'),x=>String(x)):'')
 +card('Age-appropriate chores',`<div class="wcols">${age.map(([l,fn])=>col(l,ol(op.filter(fn),r=>ob(r,d(r,'assignee')||'Unassigned'),4)||'<p class="wempty">None</p>',op.filter(fn).length)).join('')}</div>`)
 +card('Priorities',op.length?bars(['Urgent','High','Normal','Low'].map(p=>[p,op.filter(r=>d(r,'priority')===p).length]),x=>String(x)):'')
 +card('Rotations',ol(rot.sort(byDate),r=>ob(r,`${d(r,'current')} now · next ${d(r,'next')} · rotates ${d(r,'every').toLowerCase()}`),6))
 +card('Completion trend',log.length?cols(weeks,['Completed','Needed redoing'],x=>String(x)):'')
 +card('Recent completions',ol(log.sort(byDate).reverse(),r=>ob(r,`${d(r,'by')} · ${d(r,'minutes')?d(r,'minutes')+' min · ':''}${d(r,'check')}`),6))
}

// ---------- 2 responsibilities ----------
V['o-resp']=(spec,rs,c)=>{
 const all=A(c),t=c.today,rp=forms(all,/^o_resp$|^o_resp_(ind|sh|hh)$/),op=rp.filter(open),dl=forms(all,/^o_deleg/),wl=forms(all,/^o_workload/),av=forms(all,/^o_avail/),rot=forms(all,/^o_resp_rot/),ra=forms(all,/^o_realloc/)
 const active=dl.filter(r=>!d(r,'until')||d(r,'until')>=t),latest=new Map();wl.sort(byDate).forEach(r=>latest.set(d(r,'person'),r))
 const load=names(c).map(n=>{const rr=op.filter(r=>sameN(d(r,'assignee'),n)),h=sum(rr,r=>num(d(r,'hours'))),w=latest.get(n),cap=w?num(d(w,'capacity')):0;return {n,h:w?num(d(w,'hours')):h,cap,k:rr.length}})
 const away=av.filter(r=>d(r,'away')&&(d(r,'back')||'9')>=t)
 return tiles([[String(op.length),'Responsibilities'],[String(op.filter(r=>d(r,'kind')==='Shared').length),'Shared'],[String(op.filter(unassigned).length),'Unassigned',op.some(unassigned)?'warn':'good'],[String(active.length),'Delegated now'],[String(away.length),'Members away',away.length?'warn':'']])
 +card('Responsibility register',ol(op.sort((a,b)=>d(a,'area').localeCompare(d(b,'area'))),r=>ob(r,`${d(r,'assignee')||'Unassigned'}${d(r,'backup')?' · backup '+d(r,'backup'):''} · ${d(r,'kind')} · ${d(r,'household')}`),10))
 +card('Workload distribution',load.some(x=>x.h)?`<div class="wbvr">${load.filter(x=>x.h||x.k).map(x=>`<div><span>${esc(x.n)}</span>${meter(x.cap?pct(x.h,x.cap):Math.min(100,x.h*5),x.cap&&x.h>x.cap?'bad':x.cap&&x.h>x.cap*.9?'warn':'')}<b>${x.h} h${x.cap?' of '+x.cap:''} a week</b><em>${x.k} duties</em></div>`).join('')}</div>`:'')
 +card('By household',op.length?bars(cnt(op,r=>d(r,'household')),x=>String(x)):'')
 +card('Temporary delegations',ol(active.sort(byDate),r=>ob(r,`${d(r,'from')} → ${d(r,'to')}${d(r,'until')?' until '+fd(d(r,'until')):''} · ${d(r,'reason')}`),5))
 +card('Rotations',ol(rot.sort(byDate),r=>ob(r,`${d(r,'current')} now · next ${d(r,'next')} · ${d(r,'every').toLowerCase()}`),5))
 +card('Availability',ol(av.sort(byTime),r=>btn(r,`<time>${esc(d(r,'person'))}</time>${esc(r.title)}<em>${d(r,'days')} · ${d(r,'hours')} h a week${d(r,'away')?' · away '+fd(d(r,'away'))+' to '+(d(r,'back')?fd(d(r,'back')):'?'):''}</em>`),6))
 +card('Reassignment history',ol(ra.sort(byDate).reverse(),r=>ob(r,`${d(r,'from')} → ${d(r,'to')} · ${d(r,'reason')}`),5))
 +card('Reviews due',ol(forms(all,/^o_review/).filter(open).sort(byDate),r=>ob(r,d(r,'area')+' · '+d(r,'reviewer')),4))
}

// ---------- 3 cleaning ----------
V['o-clean']=(spec,rs,c)=>{
 const all=A(c),t=c.today,cl=forms(all,/^o_clean/),op=cl.filter(open),done=forms(all,/^o_cdone/),sup=forms(all,/^o_csup/),staff=forms(all,/^o_cstaff/)
 const rooms=uniq(cl.map(r=>d(r,'room'))),last=rm=>done.filter(r=>d(r,'room')===rm).sort(byDate).at(-1)
 const month=done.filter(r=>monthKey(r.date)===mkey(t)),need=sup.filter(r=>d(r,'state')!=='Have it')
 return tiles([[String(op.length),'Cleaning tasks'],[String(late(op,t).length),'Overdue',late(op,t).length?'bad':'good'],[String(month.length),'Completed this month','good'],[String(need.length),'Supplies to buy',need.length?'warn':'good'],[String(staff.length),'Cleaners assigned']])
 +card('Due now',ol(due(op,t).sort(byDate),r=>ob(r,`${d(r,'room')} · ${d(r,'ctype')} · ${d(r,'assignee')||d(r,'provider')||'Unassigned'}${ps(r)?' · '+ps(r):''}`,diff(r.date,t)<0?'bad':''),8)||empty('Everything is clean.'))
 +card('Room by room',rooms.length?tbl(['Room','Tasks','Overdue','Next due','Last cleaned'],rooms.map(rm=>{const a=op.filter(r=>d(r,'room')===rm).sort(byDate),l=last(rm);return [rm,String(a.length),String(late(a,t).length),a[0]?.date?fd(a[0].date):'—',l?.date?fd(l.date):'—']})):'')
 +card('By type',op.length?bars(cnt(op,r=>d(r,'ctype')),x=>String(x)):'')
 +card('Upcoming this month',ol(op.filter(r=>r.date>t&&diff(r.date,t)<=30).sort(byDate),r=>ob(r,`${d(r,'room')} · ${d(r,'ctype')}`),8))
 +card('Supplies required',ol(need,r=>btn(r,`<time>${esc(d(r,'qty'))}</time>${esc(r.title)}<em>${esc(d(r,'usedfor'))} · ${esc(d(r,'state'))}${d(r,'cost')?' · '+money(d(r,'cost')):''}</em>`),8))
 +card('Cleaning personnel',ol(staff,r=>btn(r,`<time>${esc(d(r,'hours'))} h</time>${esc(d(r,'person')||r.title)}<em>${esc(d(r,'rooms'))} · ${esc(d(r,'days'))} · ${esc(d(r,'provider'))}</em>`),6))
 +card('Completion records',ol(done.sort(byDate).reverse(),r=>ob(r,`${d(r,'room')} · ${d(r,'ctype')} · ${d(r,'by')} · ${d(r,'result')}`),6))
}

// ---------- 4 laundry ----------
V['o-laundry']=(spec,rs,c)=>{
 const all=A(c),t=c.today,ld=forms(all,/^o_ld/),op=ld.filter(open),dry=forms(all,/^o_dry/),lin=forms(all,/^o_linen/),col_=forms(all,/^o_lcol/),prov=forms(all,/^o_lprov/),sup=forms(all,/^o_lsup/),cost=forms(all,/^o_lcost/),garm=forms(all,/^o_garm/),wash=forms(all,/^o_wash/),iron=forms(all,/^o_iron/)
 const m=cost.filter(r=>monthKey(r.date)===mkey(t)),pend=dry.filter(r=>!['Collected'].includes(d(r,'stage')||d(r,'state')))
 return tiles([[String(due(op.concat(lin,iron),t).length+op.filter(r=>r.date>t&&diff(r.date,t)<=7).length),'Laundry tasks this week'],[String(pend.length),'At the dry cleaner'],[String(lowOf(sup).length),'Supplies low',lowOf(sup).length?'warn':'good'],[money(sum(m,r=>num(d(r,'amount')))),'Spent this month'],[String(garm.length),'Garments recorded']])
 +card('Wash schedule',ol(op.sort(byDate),r=>ob(r,`${d(r,'owner2')} · ${d(r,'load')} · ${d(r,'assignee')} · ${d(r,'repeat')}`,diff(r.date,t)<0?'bad':''),8))
 +card('Bedding and linen',ol(lin.filter(open).sort(byDate),r=>ob(r,`${d(r,'bed')} · every ${String(d(r,'every')).toLowerCase()} · ${d(r,'assignee')}`),5))
 +card('Ironing and garment care',ol(iron.filter(open).sort(byDate),r=>ob(r,`${d(r,'person')} · ${d(r,'pieces')} pieces`),4))
 +card('Dry cleaning',ol(dry.sort(byDate),r=>ob(r,`${d(r,'service')} · ${d(r,'stage')||'To take'}${d(r,'pickup')?' · collect '+fd(d(r,'pickup')):''}`),5))
 +card('Collection and delivery',ol(col_.sort(byDate),r=>ob(r,`${d(r,'provider')} · ${d(r,'kind')} · ${d(r,'stage')}`),5))
 +card('Laundry service providers',ol(prov,r=>btn(r,`<time>${star(d(r,'rating'))}</time>${esc(r.title)}<em>${esc(d(r,'contact'))} · ${esc(d(r,'phone'))} · ${esc(d(r,'turnaround'))}</em>`),4))
 +card('Supplies',ol(sup,r=>btn(r,`<time>${esc(d(r,'qty'))}</time>${esc(r.title)}<em>minimum ${esc(d(r,'min'))} ${esc(d(r,'unit'))} · ${esc(d(r,'loc'))}</em>`,num(d(r,'qty'))<=num(d(r,'min'))?'bad':''),6))
 +card('Laundry spending',cost.length?bars(cnt(cost,r=>d(r,'kind')).map(([k])=>[k,sum(cost.filter(r=>d(r,'kind')===k),r=>num(d(r,'amount')))]),money):'')
 +card('Clothing categories',garm.length?bars(cnt(garm,r=>d(r,'gtype')),x=>String(x)):'')
 +card('Washing instructions',ol(wash,r=>btn(r,`<time>${esc(d(r,'temp'))}</time>${esc(d(r,'item')||r.title)}<em>${esc(d(r,'dry'))} · iron ${esc(String(d(r,'iron')).toLowerCase())}</em>`),6))
}

// ---------- 5 routines ----------
V['o-routines']=(spec,rs,c)=>{
 const all=A(c),t=c.today,rt=forms(all,/^o_rt/),op=rt.filter(open),log=forms(all,/^o_rlog/),wk=log.filter(r=>r.date>weekAgo(t)),today=log.filter(r=>r.date===t)
 const adh=wk.length?Math.round(avg(wk.map(r=>num(d(r,'done'))))):0
 const times=['Morning','Evening','Night','Anytime']
 return tiles([[String(op.length),'Routines'],[String(due(op,t).length),'To do today'],[String(today.length),'Logged today'],[wk.length?adh+'%':'—','Steps completed this week',adh>=80?'good':adh>=50?'warn':'bad'],[String(op.filter(r=>d(r,'rtype')==='Collective').length),'Collective routines']])
 +card('Today’s routines',ol(due(op,t).sort(byDate),r=>ob(r,`${d(r,'when')} · ${d(r,'who')||'Everyone'} · ${d(r,'minutes')} min${ps(r)?' · '+ps(r):''}`),8)||empty('All routines are done for now.'))
 +card('Across the day',`<div class="wcols">${times.map(x=>col(x,ol(op.filter(r=>d(r,'when')===x),r=>ob(r,d(r,'who')||'Everyone'),5)||'<p class="wempty">None</p>',op.filter(r=>d(r,'when')===x).length)).join('')}</div>`)
 +card('Individual and collective',op.length?bars(cnt(op,r=>d(r,'rtype')||'Individual'),x=>String(x)):'')
 +card('Adherence by routine',wk.length?bars([...groupBy(wk,r=>d(r,'routine')||r.title)].map(([k,a])=>[k,Math.round(avg(a.map(r=>num(d(r,'done')))))]).sort((a,b)=>b[1]-a[1]),x=>x+'%'):'')
 +card('Recent completions',ol(log.sort(byDate).reverse(),r=>ob(r,`${d(r,'by')} · ${d(r,'done')}% of steps${d(r,'note')?' · '+d(r,'note'):''}`),6))
}

// ---------- 6 groceries ----------
const grocery=all=>forms(all,/^o_gr$|^o_gr_/)
V['o-grocery']=(spec,rs,c)=>{
 const all=A(c),t=c.today,items=grocery(all),need=items.filter(r=>(d(r,'state')||'Needed')==='Needed'&&open(r)),bought=items.filter(r=>d(r,'state')==='Bought')
 const bud=forms(all,/^o_gbud/).sort(byDate).at(-1),rc=forms(all,/^o_grcpt/).filter(r=>monthKey(r.date)===mkey(t)),orders=forms(all,/^o_gorder/),cmp=forms(all,/^o_gcmp/)
 const est=sum(need,r=>num(d(r,'est'))),spent=sum(rc,r=>num(d(r,'total')))+sum(bought.filter(r=>monthKey(r.date)===mkey(t)),r=>num(d(r,'actual'))),b=bud?num(d(bud,'budget')):0
 const everything=c.everything,meals=everything.filter(r=>r.category===7&&specOf(r)?.kind==='mealplan'&&r.date&&r.date>=t&&diff(r.date,t)<=7).sort(byDate),food=everything.filter(r=>r.category===7&&specOf(r)?.kind==='stock'&&d(r,'min')!==''&&num(d(r,'qty'))<=num(d(r,'min')))
 const aisles=uniq(need.map(r=>d(r,'gcat')||'Other'))
 const onList=new Set(items.map(r=>r.title.toLowerCase()))
 const cheapest=[...groupBy(cmp,r=>(d(r,'item')||r.title).toLowerCase())].map(([k,a])=>{const s=a.slice().sort((x,y)=>num(d(x,'price'))/(num(d(x,'qty'))||1)-num(d(y,'price'))/(num(d(y,'qty'))||1));return [d(s[0],'item')||s[0].title,...s.slice(0,3).map(r=>d(r,'store')+' '+money(d(r,'price'))+(d(r,'qty')?' / '+d(r,'qty')+d(r,'unit'):''))]})
 return tiles([[String(need.length),'Items needed'],[money(est),'Estimated cost'],[b?pct(spent,b)+'%':money(spent),b?'Of budget spent':'Spent this month',b&&spent>b?'bad':b&&spent>b*.9?'warn':'good'],[String(orders.filter(r=>!['Delivered'].includes(d(r,'stage'))).length),'Online orders on the way'],[String(lowOf(all).length),'Household supplies low',lowOf(all).length?'warn':'good']])
 +card('Shopping list by aisle',aisles.length?`<div class="wcols">${aisles.map(a=>col(a,ol(need.filter(r=>(d(r,'gcat')||'Other')===a),r=>btn(r,`<time>${esc(d(r,'qty'))} ${esc(d(r,'unit'))}</time>${esc(r.title)}<em>${esc(d(r,'brand'))}${d(r,'store')?' · '+esc(d(r,'store')):''}${d(r,'est')?' · '+money(d(r,'est')):''}${d(r,'requested')?' · for '+esc(d(r,'requested')):''}</em>`),9),need.filter(r=>(d(r,'gcat')||'Other')===a).length)).join('')}</div>`:empty('The list is empty.'))
 +card('Budget',bud?wbvr([{r:bud,l:d(bud,'month')||bud.title,u:pct(spent,b),v:money(spent)+' of '+money(b)}]):'')
 +card('Requests by person',need.length?bars(cnt(need,r=>d(r,'requested')||'Shared'),x=>x+' items'):'')
 +card('Recurring purchases',ol(items.filter(r=>d(r,'repeat')&&d(r,'repeat')!=='Once'),r=>ob(r,`${d(r,'repeat')} · ${d(r,'qty')} ${d(r,'unit')}`),6))
 +card('Shopping trips',ol(forms(all,/^o_gtrip/).filter(open).sort(byDate),r=>ob(r,`${d(r,'shopper')} · ${d(r,'store')}${d(r,'budget')?' · '+money(d(r,'budget')):''}`),4))
 +card('Online orders and deliveries',ol(orders.sort(byDate).reverse().concat(forms(all,/^o_gdel/)),r=>ob(r,FM(r)==='o_gorder'?`${d(r,'store')} · ${d(r,'stage')} · ${money(d(r,'total'))}${d(r,'eta')?' · '+d(r,'eta'):''}`:`${d(r,'provider')} · ${d(r,'slot')} · ${d(r,'repeat')}`),6))
 +card('Price comparison',cheapest.length?tbl(['Product','Best','Next','Next'],cheapest.map(r=>[r[0],r[1]||'',r[2]||'',r[3]||''])):'')
 +card('Stores and brands',ol(forms(all,/^o_gstore/).concat(forms(all,/^o_gbrand/)),r=>btn(r,`<time>${FM(r)==='o_gstore'?'Store':'Brand'}</time>${esc(r.title)}<em>${esc(d(r,'brand')||d(r,'kind'))} ${esc(d(r,'why')||d(r,'days'))}</em>`),6))
 +card('Receipts and history',ol(rc.concat(forms(all,/^o_ghist/)).sort(byDate).reverse(),r=>ob(r,`${d(r,'store')} · ${money(d(r,'total'))}${r.files?.length?' · receipt attached':''}`),6))
 +card('From meal planning',meals.length?ol(meals,r=>btn(r,`<time>${fd(r.date)}</time>${esc(r.title)}<em>${d(r,'ingredients')?'Needs: '+esc(d(r,'ingredients')):'Open Food and Nutrition for the ingredients'}${[...onList].some(x=>d(r,'ingredients').toLowerCase().includes(x))?' · partly on the list':''}</em>`),5)+note('Meals planned in Food and Nutrition Management for the next week. Add their ingredients to the list.'):'')
 +card('Food inventory to restock',food.length?ol(food.filter(r=>!onList.has(r.title.toLowerCase())),r=>btn(r,`<time>${esc(d(r,'qty'))}</time>${esc(r.title)}<em>${esc(d(r,'place'))||'Pantry'} · minimum ${esc(d(r,'min'))} · not on the list yet</em>`),6)+note('Read from the pantry and fridge stock kept under Food and Nutrition Management.'):'')
 +linksCard('Related',[link('Food and nutrition',7,0),link('Household supplies inventory',3,6),link('Operational expenses',3,11)])
}

// ---------- 7 supplies ----------
V['o-stock']=(spec,rs,c)=>{
 const all=A(c),t=c.today,st=stockOf(all),low=lowOf(all),exp=st.filter(r=>d(r,'expiry')&&diff(d(r,'expiry'),t)<=30).sort((a,b)=>d(a,'expiry').localeCompare(d(b,'expiry'))),val=sum(st,r=>num(d(r,'qty'))*num(d(r,'cost')))
 const locs=uniq(st.map(r=>d(r,'loc'))),use=forms(all,/^o_suse/),pur=forms(all,/^o_spur/),sv=forms(all,/^o_sval/)
 return tiles([[String(st.length),'Items tracked'],[String(low.length),'At or below minimum',low.length?'bad':'good'],[String(exp.length),'Expiring within 30 days',exp.length?'warn':'good'],[String(locs.length),'Storage locations'],[money(val),'Stock value']])
 +(low.length?`<div class="walert bad"><b>Restock</b> ${low.slice(0,6).map(r=>esc(r.title)+' ('+esc(d(r,'qty'))+')').join(' · ')}</div>`:'')
 +card('Replenishment list',ol(low.sort((a,b)=>num(d(a,'qty'))-num(d(b,'qty'))),r=>btn(r,`<time>${esc(d(r,'qty'))} left</time>${esc(r.title)}<em>minimum ${esc(d(r,'min'))} ${esc(d(r,'unit'))} · ${esc(d(r,'supplier')||'no preferred supplier')} · ${esc(d(r,'loc'))}</em>`,'bad'),10)||empty('Everything is above its minimum.'))
 +card('Expiry dates',ol(exp,r=>btn(r,`<time>${fd(d(r,'expiry'))}</time>${esc(r.title)}<em>${esc(d(r,'stype'))} · ${esc(d(r,'qty'))} ${esc(d(r,'unit'))} · ${esc(rel(d(r,'expiry'),t))}</em>`,diff(d(r,'expiry'),t)<0?'bad':'warn'),6))
 +card('By category',st.length?tbl(['Category','Items','Low','Value'],uniq(st.map(r=>d(r,'stype'))).map(k=>{const a=st.filter(r=>d(r,'stype')===k);return [k,String(a.length),String(lowOf(a).length),money(sum(a,r=>num(d(r,'qty'))*num(d(r,'cost'))))]})):'')
 +card('Storage locations',locs.length?tbl(['Location','Items','Low'],locs.map(l=>{const a=st.filter(r=>d(r,'loc')===l);return [l,String(a.length),String(lowOf(a).length)]})):'')
 +card('Recent purchases',ol(pur.sort(byDate).reverse(),r=>ob(r,`${d(r,'item')||''} × ${d(r,'qty')} · ${money(d(r,'cost'))} · ${d(r,'store')}`),5))
 +card('Consumption',ol(use.sort(byDate).reverse(),r=>ob(r,`${d(r,'item')||''} × ${d(r,'qty')} · ${d(r,'by')} · ${d(r,'reason')}`),5))
 +card('Valuation history',sv.length?tbl(['Counted','Area','Items','Value'],sv.sort(byDate).reverse().slice(0,5).map(r=>[fd(r.date),d(r,'area'),d(r,'items'),money(d(r,'value'))])):'')
 +card('Suppliers',ol(forms(all,/^o_ssup/),r=>btn(r,`<time>${esc(d(r,'phone'))}</time>${esc(r.title)}<em>${esc(d(r,'items'))} · ${esc(d(r,'terms'))}</em>`),5))
 +linksCard('Related',[link('Grocery shopping list',3,5),link('Procurement',3,16)])
}

// ---------- 8 waste ----------
V['o-waste']=(spec,rs,c)=>{
 const all=A(c),t=c.today,ws=forms(all,/^o_ws/),op=ws.filter(open),log=forms(all,/^o_wlog/).sort(byDate),goals=forms(all,/^o_wgoal/),ex=forms(all,/^o_wexp/),nxt=op.slice().sort(byDate)
 const last=log.at(-1),rate=last?pct(num(d(last,'recycled'))+num(d(last,'composted')),num(d(last,'general'))+num(d(last,'recycled'))+num(d(last,'composted'))):0
 return tiles([[nxt[0]?.date?fd(nxt[0].date):'—','Next collection'],[String(due(op,t).length),'To take out now',due(op,t).length?'warn':'good'],[String(uniq(ws.map(r=>d(r,'stream'))).length),'Waste streams'],[money(sum(ex.filter(r=>monthKey(r.date)===mkey(t)),r=>num(d(r,'amount')))),'Waste costs this month'],[last?rate+'%':'—','Diverted from landfill',rate>=50?'good':'warn']])
 +card('Collection calendar',ol(nxt.filter(r=>diff(r.date,t)<=21),r=>ob(r,`${d(r,'stream')} · ${d(r,'provider')} · ${d(r,'assignee')||'Unassigned'}`,diff(r.date,t)<0?'bad':''),8))
 +card('By stream',op.length?bars(cnt(op,r=>d(r,'stream')),x=>String(x)):'')
 +card('Segregation guidelines',ol(forms(all,/^o_wguide/),r=>btn(r,`<time>${esc(d(r,'bin'))}</time>${esc(d(r,'stream')||r.title)}<em>In: ${esc(d(r,'accepted'))} · Not: ${esc(d(r,'rejected'))}</em>`),6))
 +card('Waste reduction goals',goals.length?`<div class="wbvr">${goals.map(r=>{const b=num(d(r,'baseline')),tg=num(d(r,'target')),cur=num(d(r,'current')),p=b===tg?100:pct(b-cur,b-tg);return `<button data-act="record" data-id="${r.id}" data-cat="3"><span>${esc(r.title)}</span>${meter(p)}<b>${cur} ${esc(d(r,'unit'))} → ${tg}</b><em>${p}%</em></button>`}).join('')}</div>`:'')
 +card('Sustainability tracking',log.length>1?cols(log.slice(-6).map(r=>({l:d(r,'month')||fd(r.date),a:num(d(r,'general')),b:num(d(r,'recycled'))+num(d(r,'composted'))})),['General waste kg','Recycled and composted kg'],x=>String(x)):'')
 +card('Collection services',ol(forms(all,/^o_wprov/),r=>btn(r,`<time>${esc(d(r,'day'))}</time>${esc(r.title)}<em>${esc(d(r,'stream'))||esc(d(r,'streams'))} · ${esc(d(r,'phone'))}${d(r,'fee')?' · '+money(d(r,'fee')):''}</em>`),5))
 +card('Expenses',ol(ex.sort(byDate).reverse(),r=>ob(r,`${d(r,'kind')} · ${money(d(r,'amount'))}`),4))
}

// ---------- 9 utilities ----------
V['o-utility']=(spec,rs,c)=>{
 const all=A(c),t=c.today,ua=forms(all,/^o_ua/),op=ua.filter(open),mo=sum(op,r=>perMonth(d(r,'amount'),d(r,'cad')||'Monthly')),out=forms(all,/^o_uout/),ren=forms(all,/^o_urenew/).filter(open),cons=forms(all,/^o_ucons/),meter_=forms(all,/^o_meter/).sort(byDate),goals=forms(all,/^o_ugoal/)
 const upc=op.filter(r=>r.date&&diff(r.date,t)<=14).sort(byDate),months=monthsBack(6,t)
 const kinds=uniq(cons.map(r=>d(r,'utype')))
 return tiles([[money(mo),'Utilities per month'],[String(op.length),'Accounts'],[String(upc.length),'Payments due in 14 days',upc.length?'warn':'good'],[String(out.filter(r=>d(r,'stage')!=='Resolved'&&d(r,'state')!=='Resolved').length),'Open outages'],[String(ren.filter(r=>r.date&&diff(r.date,t)<=60).length),'Renewals within 60 days']])
 +card('Upcoming payments',ol(upc,r=>ob(r,`${d(r,'utype')} · ${money(d(r,'amount'))} · ${d(r,'auto')==='Yes'?'auto-pay':'pay manually'}`,diff(r.date,t)<0?'bad':''),8)||empty('No utility payments in the next two weeks.'))
 +card('Accounts',op.length?tbl(['Utility','Provider','Typical bill','Billing','Next bill','Paid'],op.sort((a,b)=>d(a,'utype').localeCompare(d(b,'utype'))).map(r=>[d(r,'utype'),d(r,'provider'),money(d(r,'amount')),d(r,'cad'),r.date?fd(r.date):'—',d(r,'auto')==='Yes'?'Auto-pay':d(r,'payer')])):'')
 +card('Monthly cost by utility',op.length?bars([...groupBy(op,r=>d(r,'utype'))].map(([k,a])=>[k,Math.round(sum(a,r=>perMonth(d(r,'amount'),d(r,'cad')||'Monthly')))]).sort((a,b)=>b[1]-a[1]),money):'')
 +card('Spending trend',kinds.length?cols(months.map(m=>({l:m.l,a:sum(cons.filter(r=>monthKey(r.date)===m.k&&/Electric/.test(d(r,'utype'))),r=>num(d(r,'cost'))),b:sum(cons.filter(r=>monthKey(r.date)===m.k&&!/Electric/.test(d(r,'utype'))),r=>num(d(r,'cost')))})),['Electricity','Water, gas and others'],money):'')
 +card('Meter readings',meter_.length?tbl(['Date','Utility','Reading','Used','Read by'],meter_.slice(-6).reverse().map(r=>[fd(r.date),d(r,'utype'),d(r,'reading'),String(num(d(r,'reading'))-num(d(r,'prev')))+' '+d(r,'unit'),d(r,'by')])):'')
 +card('Service interruptions',ol(out.sort(byDate).reverse(),r=>ob(r,`${d(r,'utype')} · ${d(r,'impact')} · ${d(r,'stage')||d(r,'state')}`),4))
 +card('Renewals and contracts',ol(ren.sort(byDate),r=>ob(r,`${d(r,'utype')} · ${d(r,'provider')} · plan: ${d(r,'action')}${d(r,'saving')?' · could save '+money(d(r,'saving')):''}`),5))
 +card('Conservation goals',goals.length?`<div class="wbvr">${goals.map(r=>{const b=num(d(r,'baseline')),tg=num(d(r,'target')),cur=num(d(r,'current')),p=pct(b-cur,b-tg);return `<button data-act="record" data-id="${r.id}" data-cat="3"><span>${esc(r.title)}</span>${meter(p)}<b>${cur} → ${tg} ${esc(d(r,'unit'))}</b><em>${p}%</em></button>`}).join('')}</div>`:'')
 +card('Provider directory',ol(forms(all,/^o_uprov/),r=>btn(r,`<time>${esc(d(r,'phone'))}</time>${esc(r.title)}<em>${esc(d(r,'utype'))} · fault line ${esc(d(r,'emergency'))}</em>`),6))
}

// ---------- 10 domestic staff ----------
V['o-staff']=(spec,rs,c)=>{
 const all=A(c),t=c.today,sf=forms(all,/^o_sf$/),act=sf.filter(r=>(d(r,'sstate')||'Active')==='Active'),att=forms(all,/^o_satt/),pay=forms(all,/^o_spay/),leave=forms(all,/^o_sleave/),ot=forms(all,/^o_sot/),tr=forms(all,/^o_str/),perf=forms(all,/^o_sperf/)
 const month=att.filter(r=>monthKey(r.date)===mkey(t)),pres=month.filter(r=>['Present','Late'].includes(d(r,'status'))).length
 const ids=forms(all,/^o_sid|^o_sref/),pendId=ids.filter(r=>!['Yes','Satisfactory'].includes(d(r,'verified')||d(r,'outcome')))
 const ending=sf.filter(r=>r.date&&diff(r.date,t)<=60&&diff(r.date,t)>=0)
 const days=[6,5,4,3,2,1,0].map(i=>addDays(t,-i))
 return tiles([[String(act.length),'Active staff'],[money(sum(act,r=>num(d(r,'wage')))),'Monthly payroll'],[month.length?pct(pres,month.length)+'%':'—','Attendance this month'],[String(leave.filter(r=>d(r,'stage')==='Requested').length),'Leave requests',leave.some(r=>d(r,'stage')==='Requested')?'warn':'good'],[String(ending.length),'Contracts ending in 60 days',ending.length?'warn':'good']])
 +card('Staff register',ol(sf,r=>btn(r,`<time>${esc(d(r,'sstate')||'Active')}</time>${esc(d(r,'person')||r.title)}<em>${esc(d(r,'role'))} · ${money(d(r,'wage'))} a month · ${esc(d(r,'days'))} · ${esc(d(r,'household'))}</em>`),8))
 +card('Attendance, last seven days',att.length?tbl(['Staff',...days.map(x=>fd(x).replace(/ \d{4}/,''))],uniq(att.map(r=>d(r,'person'))).map(p=>[p,...days.map(x=>{const a=att.find(r=>d(r,'person')===p&&r.date===x);return a?({Present:'✓',Late:'Late',Absent:'Absent','On leave':'Leave'})[d(a,'status')]||d(a,'status'):'–'})])):'')
 +card('Payroll',ol(pay.sort(byDate).reverse(),r=>ob(r,`${d(r,'person')} · net ${money(d(r,'amount'))} · ${d(r,'period')} · ${d(r,'stage')}`),6))
 +card('Leave and overtime',ol(leave.concat(ot).sort(byDate).reverse(),r=>ob(r,FM(r)==='o_sleave'?`${d(r,'person')} · ${d(r,'kind')} · ${d(r,'days')} days · ${d(r,'stage')}`:`${d(r,'person')} · ${d(r,'hours')} h overtime · ${money(d(r,'amount'))} · ${d(r,'stage')}`),6))
 +card('Contracts and renewals',ol(forms(all,/^o_sren|^o_scon/).sort(byDate),r=>ob(r,`${d(r,'person')} · ${d(r,'decision')||d(r,'terms')}`),5))
 +card('Verification',ol(pendId,r=>ob(r,`${d(r,'person')} · ${FM(r)==='o_sid'?d(r,'idtype')+' '+(d(r,'verified')||'Pending'):'reference '+d(r,'referee')+' '+d(r,'outcome')}`,'warn'),5))
 +card('Training',ol(tr.sort(byDate),r=>ob(r,`${d(r,'person')} · ${d(r,'course')} · ${d(r,'stage')}`),5))
 +card('Performance',perf.length?bars(perf.sort(byDate).map(r=>[d(r,'person'),num(d(r,'rating'))]),x=>star(x)):'')
 +card('Welfare and emergency contacts',ol(forms(all,/^o_swel|^o_sem/),r=>btn(r,`<time>${esc(d(r,'person'))}</time>${esc(r.title)}<em>${esc(d(r,'detail')||d(r,'contact')+' ('+d(r,'relation')+') '+d(r,'phone'))}</em>`),5))
 +card('Onboarding and offboarding',ol(forms(all,/^o_sonb|^o_soff/).filter(open).sort(byDate),r=>ob(r,`${d(r,'person')} · ${ps(r)}`),4))
}

// ---------- 11 providers ----------
V['o-providers']=(spec,rs,c)=>{
 const all=A(c),t=c.today,sp=forms(all,/^o_sp(_|$)/),book=forms(all,/^o_book/).filter(open),q=forms(all,/^o_quote/),rate=forms(all,/^o_rate/),hist=forms(all,/^o_shist/),cont=forms(all,/^o_scont/)
 const rt=sp.map(r=>num(d(r,'rating'))).filter(Boolean),trades=uniq(sp.map(r=>d(r,'trade')))
 return tiles([[String(sp.length),'Providers'],[String(sp.filter(r=>d(r,'preferred')==='Yes').length),'Preferred'],[String(book.filter(r=>r.date>=t).length),'Upcoming bookings'],[String(q.filter(r=>['Requested','Received'].includes(d(r,'stage'))).length),'Quotes open'],[rt.length?(Math.round(avg(rt)*10)/10)+' ★':'—','Average rating']])
 +card('Upcoming bookings',ol(book.sort(byDate),r=>ob(r,`${d(r,'provider')} · ${d(r,'stage')} · ${d(r,'contact')}${d(r,'cost')?' · '+money(d(r,'cost')):''}`),6))
 +card('Directory by trade',`<div class="wcols">${trades.map(k=>col(k,ol(sp.filter(r=>d(r,'trade')===k),r=>btn(r,`<time>${star(d(r,'rating'))}</time>${esc(r.title)}${d(r,'preferred')==='Yes'?' ★ preferred':''}<em>${esc(d(r,'phone'))} · ${esc(d(r,'area'))}${d(r,'rate')?' · '+money(d(r,'rate')):''}</em>`),5),sp.filter(r=>d(r,'trade')===k).length)).join('')}</div>`)
 +card('Preferred providers',ol(sp.filter(r=>d(r,'preferred')==='Yes').sort((a,b)=>d(a,'trade').localeCompare(d(b,'trade'))),r=>btn(r,`<time>${esc(d(r,'trade'))}</time>${esc(r.title)}<em>${esc(d(r,'contact'))} · ${esc(d(r,'phone'))}</em>`),8))
 +card('Quotations',q.length?tbl(['Work','Provider','Amount','Stage'],q.sort((a,b)=>d(a,'work').localeCompare(d(b,'work'))||num(d(a,'amount'))-num(d(b,'amount'))).map(r=>[d(r,'work'),d(r,'provider'),money(d(r,'amount')),d(r,'stage')])):'')
 +card('Contracts',ol(cont.sort(byDate),r=>ob(r,`${d(r,'provider')} · ${d(r,'scope')} · ends ${d(r,'ends')?fd(d(r,'ends')):'—'}`),5))
 +card('Performance ratings',rate.length?bars([...groupBy(rate,r=>d(r,'provider'))].map(([k,a])=>[k,Math.round(avg(a.map(r=>num(d(r,'rating'))))*10)/10]).sort((a,b)=>b[1]-a[1]),x=>x+' ★'):'')
 +card('Service history',ol(hist.sort(byDate).reverse(),r=>ob(r,`${d(r,'provider')} · ${d(r,'job')} · ${money(d(r,'cost'))}`),6))
 +card('Spent by provider',hist.length?bars([...groupBy(hist,r=>d(r,'provider'))].map(([k,a])=>[k,sum(a,r=>num(d(r,'cost')))]).sort((a,b)=>b[1]-a[1]).slice(0,6),money):'')
}

// ---------- 12 expenses ----------
V['o-expenses']=(spec,rs,c)=>{
 const all=A(c),t=c.today,ex=forms(all,/^o_ex/),k=mkey(t),pk=monthKey(addDays(t,-31)),cur=ex.filter(r=>monthKey(r.date)===k),prev=ex.filter(r=>monthKey(r.date)===pk),bud=forms(all,/^o_obud/).filter(r=>monthKey(r.date)===k)
 const sp=cat=>sum(cur.filter(r=>d(r,'ecat')===cat),r=>num(d(r,'amount'))),lines_=bud.map(r=>{const p=num(d(r,'planned')),a=num(d(r,'actual'))||sp(d(r,'ecat')||r.title);return {r,l:d(r,'ecat')||r.title,p,a,u:pct(a,p)}})
 const P_=sum(lines_,x=>x.p),A_=sum(lines_,x=>x.a),linked=ex.filter(r=>d(r,'link')!=='Operations only'),inv=forms(all,/^o_inv/),pend=ex.filter(r=>d(r,'pay')==='Pending').concat(inv.filter(r=>d(r,'stage')==='Unpaid'))
 return tiles([[money(sum(cur,r=>num(d(r,'amount')))),'Operations spending this month'],[prev.length?money(sum(prev,r=>num(d(r,'amount')))):'—','Last month'],[P_?pct(A_,P_)+'%':'—','Operational budget used',A_>P_?'bad':P_&&A_>P_*.9?'warn':'good'],[String(pend.length),'Payments pending',pend.length?'warn':'good'],[String(linked.length),'Records shared with Family Finance']])
 +card('One record, two places',`<p class="wnote">Every expense recorded here also counts in Family Financial Management: in its spending totals, budgets and reports. Enter it once. ${ex.length-linked.length?ex.length-linked.length+(ex.length-linked.length===1?' record is':' records are')+' marked “Operations only” and stays out of the finance reports.':'Choose “Operations only” on a record if it should not appear in the finance reports.'}</p><div class="wreports">${link('Open Family Financial expense tracking',2,2)}${link('Open Family Financial budgets',2,1)}</div>`)
 +(lines_.some(x=>x.a>x.p)?`<div class="walert bad"><b>Over budget</b> ${lines_.filter(x=>x.a>x.p).map(x=>esc(x.l)+' by '+money(x.a-x.p)).join(' · ')}</div>`:'')
 +card('Budget versus actual',lines_.length?wbvr(lines_.sort((a,b)=>b.u-a.u).map(x=>({r:x.r,l:x.l,u:x.u,v:money(x.a)+' of '+money(x.p)}))):empty('Add a household operations budget line for this month.'))
 +card('By category this month',cur.length?bars([...groupBy(cur,r=>d(r,'ecat'))].map(([k2,a])=>[k2,sum(a,r=>num(d(r,'amount')))]).sort((a,b)=>b[1]-a[1]),money):'')
 +card('Six-month trend',cols(monthsBack(6,t).map(m=>({l:m.l,a:sum(ex.filter(r=>monthKey(r.date)===m.k),r=>num(d(r,'amount'))),b:sum(ex.filter(r=>monthKey(r.date)===m.k&&['Groceries','Utilities'].includes(d(r,'ecat'))),r=>num(d(r,'amount')))})),['All operations','Groceries and utilities'],money))
 +card('By household',cur.length?bars([...groupBy(cur,r=>d(r,'household'))].map(([k2,a])=>[k2,sum(a,r=>num(d(r,'amount')))]),money):'')
 +card('Payments and invoices',ol(pend.sort(byDate),r=>ob(r,`${d(r,'vendor')||d(r,'ecat')} · ${money(d(r,'amount'))} · ${d(r,'stage')||d(r,'pay')}`,'warn'),6))
 +card('Cost comparison',(()=>{const cc=forms(all,/^o_ccmp/);return cc.length?tbl(['Item','Vendor','Price','Per'],cc.sort((a,b)=>d(a,'item').localeCompare(d(b,'item'))||num(d(a,'price'))-num(d(b,'price'))).map(r=>[d(r,'item')||r.title,d(r,'vendor'),money(d(r,'price')),d(r,'unit')])):''})())
 +card('Recent expenses',ol(ex.sort(byDate).reverse(),r=>ob(r,`${d(r,'ecat')} · ${money(d(r,'amount'))} · ${d(r,'payer')} · ${d(r,'receipt')==='Yes'?'receipt kept':'no receipt'}`),8))
}

// ---------- 13 SOPs ----------
V['o-sops']=(spec,rs,c)=>{
 const all=A(c),t=c.today,sop=forms(all,/^o_sop/),ap=sop.filter(r=>r.status==='Complete'),ack=forms(all,/^o_sack/),ver=forms(all,/^o_sver/),dueR=sop.filter(r=>r.date&&diff(r.date,t)<=30)
 const people=names(c).length+forms(all,/^o_sf$/).length,areas=uniq(sop.map(r=>d(r,'area')))
 return tiles([[String(sop.length),'Procedures'],[String(ap.length),'Approved','good'],[String(sop.length-ap.length),'Awaiting approval',sop.length-ap.length?'warn':'good'],[String(dueR.length),'Review due within 30 days',dueR.length?'warn':'good'],[ack.length?pct(ack.filter(r=>d(r,'ack')==='Yes').length,ack.length)+'%':'—','Acknowledged']])
 +card('Operations manual',areas.length?`<div class="wcols">${areas.map(a=>col(a,ol(sop.filter(r=>d(r,'area')===a),r=>btn(r,`<time>v${esc(d(r,'version')||'1')}</time>${esc(r.title)}<em>${esc(ps(r)||'No steps yet')} · ${r.status==='Complete'?'approved':'awaiting approval'}${r.date?' · review '+fd(r.date):''}</em>`),5),sop.filter(r=>d(r,'area')===a).length)).join('')}</div>`:empty('No procedures yet.'))
 +card('Awaiting approval',ol(sop.filter(r=>r.status!=='Complete'),r=>btn(r,`<time>${lines(r,'_votes').filter(x=>x[1]==='Approve').length}/2</time>${esc(r.title)}<em>${esc(d(r,'area'))} · owner ${esc(d(r,'owner2'))}</em>`),5))
 +card('Reviews due',ol(dueR.sort(byDate),r=>ob(r,`${d(r,'area')} · v${d(r,'version')||'1'} · ${d(r,'owner2')}`,diff(r.date,t)<0?'bad':'warn'),6))
 +card('Acknowledgement',ack.length?tbl(['Procedure','Acknowledged','Not yet'],[...groupBy(ack,r=>d(r,'procedure'))].map(([k,a])=>[k,String(a.filter(r=>d(r,'ack')==='Yes').length),String(a.filter(r=>d(r,'ack')!=='Yes').length)])):note('Family members and staff can acknowledge each procedure. ('+people+' people in the household.)'))
 +card('Version history',ol(ver.sort(byDate).reverse(),r=>ob(r,`${d(r,'procedure')} · v${d(r,'version')} · ${d(r,'change')}`),6))
}

// ---------- 14 automation ----------
V['o-automation']=(spec,rs,c)=>{
 const all=A(c),t=c.today,au=forms(all,/^o_au(_|$)/).filter(r=>!/^o_au_tpl/.test(FM(r))),run=au.filter(r=>(d(r,'state')||'Running')==='Running'),paused=au.filter(r=>d(r,'state')==='Paused'),log=forms(all,/^o_alog/).sort(byDate),tpl=forms(all,/^o_au_tpl/)
 const mo=log.filter(r=>monthKey(r.date)===mkey(t))
 return tiles([[String(run.length),'Running automations','good'],[String(paused.length),'Paused',paused.length?'warn':''],[String(mo.filter(r=>d(r,'result')==='Created task').length),'Tasks created this month'],[String(mo.filter(r=>d(r,'result')==='Escalated').length),'Escalations this month',mo.some(r=>d(r,'result')==='Escalated')?'warn':'good'],[String(tpl.length),'Workflow templates']])
 +card('Running',ol(run.sort(byDate),r=>ob(r,`${d(r,'trigger')||d(r,'condition')||d(r,'task')} → ${d(r,'action')||'create task'}${d(r,'assignee')?' · '+d(r,'assignee'):''} · ${d(r,'repeat')||'conditional'}`),8))
 +card('Paused',ol(paused,r=>ob(r,`${d(r,'trigger')||d(r,'condition')||d(r,'task')} · paused`),4))
 +card('Conditions and dependencies',ol(au.filter(r=>/^o_au_(cond|dep|esc)/.test(FM(r))),r=>btn(r,`<time>${esc(FM(r).replace('o_au_',''))}</time>${esc(r.title)}<em>${esc(d(r,'condition')||('after '+d(r,'after')))} → ${esc(d(r,'action')||d(r,'task')||d(r,'escalate'))}</em>`),6))
 +card('History',ol(log.slice().reverse(),r=>ob(r,`${d(r,'automation')} · ${d(r,'result')} · ${d(r,'detail')}`),8))
 +card('Workflow templates',ol(tpl,r=>btn(r,`<time>${steps(d(r,'steps')).length} steps</time>${esc(d(r,'tname')||r.title)}<em>${esc(d(r,'applies'))}</em>`),5))
}

// ---------- 15 calendar ----------
const COLORS={chores:'#ffb020',cleaning:'#6fcf97',laundry:'#56b4e9',groceries:'#f2a900',staff:'#9b5de5',waste:'#8a8f98',utilities:'#e8590c',appointments:'#d6007a',maintenance:'#b5651d',deliveries:'#0aa89e',other:'#71001e'}
const calKind=r=>{const f=FM(r),e=d(r,'ecolor').toLowerCase();if(e&&COLORS[e])return e;if(/^o_(chore|rot|rt)/.test(f))return 'chores';if(/^o_(clean|cdone)/.test(f))return 'cleaning';if(/^o_(ld|linen|iron|dry|lcol)/.test(f))return 'laundry';if(/^o_(gtrip|gorder|gdel|gr)/.test(f))return 'groceries';if(/^o_(ssched|sf|sonb|soff|sren)/.test(f))return 'staff';if(/^o_ws/.test(f))return 'waste';if(/^o_(ua|urenew)/.test(f))return 'utilities';if(/^o_(book)/.test(f))return 'appointments';if(/^o_mt/.test(f))return 'maintenance';return 'other'}
V['o-calendar']=(spec,rs,c)=>{
 const all=A(c),t=c.today,end=addDays(t,14),items=all.filter(r=>open(r)&&r.date&&r.date>=t&&r.date<=end&&/^o_(chore|rot|rt|clean|ld|linen|iron|dry|lcol|gtrip|gorder|gdel|ws|ua|urenew|book|mt|ev|sleave|soff|sren)/.test(FM(r))).sort((a,b)=>a.date.localeCompare(b.date)||(d(a,'time')||'').localeCompare(d(b,'time')||''))
 const days=[...groupBy(items,r=>r.date)],kinds=uniq(items.map(calKind)),byP=cnt(items,r=>who(r)),hh=cnt(all.filter(r=>d(r,'household')&&open(r)),r=>d(r,'household'))
 const conflicts=[];days.forEach(([day,a])=>{const g=groupBy(a.filter(r=>who(r)&&who(r)!=='Unassigned'),who);g.forEach((x,p)=>{const timed=x.filter(r=>d(r,'time'));for(let i=0;i<timed.length;i++)for(let j=i+1;j<timed.length;j++){const A_=timed[i],B_=timed[j],e1=d(A_,'end')||d(A_,'time'),e2=d(B_,'end')||d(B_,'time');if(d(A_,'time')<e2&&d(B_,'time')<e1||d(A_,'time')===d(B_,'time'))conflicts.push([day,p,A_,B_])}if(x.length>=8)conflicts.push([day,p,x[0],x[1],x.length])})})
 return tiles([[String(items.length),'Items in the next 14 days'],[String(items.filter(r=>r.date===t).length),'Today'],[String(conflicts.length),'Scheduling conflicts',conflicts.length?'bad':'good'],[String(kinds.length),'Activity types'],[String(hh.length||1),'Households']])
 +`<div class="wchips">${Object.keys(COLORS).filter(k=>kinds.includes(k)).map(k=>`<span style="border-left:6px solid ${COLORS[k]}">${k}</span>`).join('')}</div>`
 +(conflicts.length?`<div class="walert bad"><b>Conflicts</b> ${conflicts.slice(0,4).map(x=>esc(x[1])+' on '+fd(x[0])+': '+(x[4]?x[4]+' tasks on one day':esc(x[2].title)+' and '+esc(x[3].title)+' overlap')).join(' · ')}</div>`:'')
 +card('Next 14 days',days.length?days.map(([day,a])=>`<div class="wcalday"><h6>${fd(day)}${day===t?' · today':''}</h6>${a.slice(0,10).map(r=>btn(r,`<time style="border-left:5px solid ${COLORS[calKind(r)]};padding-left:8px">${esc(d(r,'time')||calKind(r))}</time>${esc(r.title)}<em>${esc(who(r))}${d(r,'household')?' · '+esc(d(r,'household')):''}</em>`)).join('')}</div>`).join(''):empty('Nothing is scheduled.'))
 +card('Whose week',byP.length?bars(byP,x=>x+' items'):'')
 +card('By household',hh.length>1?bars(hh,x=>x+' open'):'')
 +card('Calendar synchronisation',ol(forms(all,/^o_sync/),r=>btn(r,`<time>${esc(d(r,'state'))}</time>${esc(d(r,'provider'))}<em>${esc(d(r,'direction'))}</em>`),3)+note('Connections only record your choice. Nothing leaves this device.'))
}

// ---------- 16 maintenance ----------
V['o-maintenance']=(spec,rs,c)=>{
 const all=A(c),t=c.today,mt=forms(all,/^o_mt|^o_mrep/),op=mt.filter(open),stage=r=>d(r,'state')||d(r,'stage')||'Reported',bud=forms(all,/^o_mbud/),war=forms(all,/^o_mwar/),q=forms(all,/^o_mquo/),hist=mt.filter(r=>!open(r)||stage(r)==='Done')
 const ur=op.filter(r=>['Urgent','High'].includes(d(r,'priority'))),over=late(op,t)
 const stages=['Reported','Quoted','Scheduled','In progress']
 return tiles([[String(op.length),'Open items'],[String(ur.length),'High or urgent',ur.length?'bad':'good'],[String(over.length),'Overdue',over.length?'bad':'good'],[String(war.filter(r=>r.date&&diff(r.date,t)<=60&&diff(r.date,t)>=0).length),'Warranties expiring in 60 days'],[money(sum(op,r=>num(d(r,'cost')))),'Estimated cost open']])
 +card('Work in progress',`<div class="wcols">${stages.map(s=>col(s,ol(op.filter(r=>stage(r)===s),r=>ob(r,`${d(r,'maint')} · ${d(r,'priority')} · ${d(r,'provider')||'no provider yet'}`,['Urgent'].includes(d(r,'priority'))?'bad':''),4)||'<p class="wempty">None</p>',op.filter(r=>stage(r)===s).length)).join('')}</div>`)
 +card('Preventive schedule',ol(op.filter(r=>d(r,'repeat')&&d(r,'repeat')!=='Once').sort(byDate),r=>ob(r,`${d(r,'maint')} · ${d(r,'repeat')} · ${d(r,'provider')||'unassigned'}`),6))
 +card('By area',op.length?bars(cnt(op,r=>d(r,'maint')||d(r,'room')),x=>String(x)):'')
 +card('Quotations',q.length?tbl(['Job','Provider','Amount','Stage'],q.map(r=>[d(r,'job'),d(r,'provider'),money(d(r,'amount')),d(r,'stage')])):'')
 +card('Maintenance budgets',bud.length?wbvr(bud.map(r=>({r,l:d(r,'area')||r.title,u:pct(num(d(r,'spent')),num(d(r,'planned'))),v:money(d(r,'spent'))+' of '+money(d(r,'planned'))}))):'')
 +card('Warranties',ol(war.sort(byDate),r=>ob(r,`${d(r,'item')} · ${d(r,'provider')} · ${d(r,'cover')}`,diff(r.date,t)<60?'warn':''),6))
 +card('History',ol(hist.concat(forms(all,/^o_shist/)).sort(byDate).reverse(),r=>ob(r,`${d(r,'maint')||d(r,'provider')} · ${money(d(r,'cost'))||''}`),6))
}

// ---------- 17 procurement ----------
V['o-procurement']=(spec,rs,c)=>{
 const all=A(c),t=c.today,pr=forms(all,/^o_pr$|^o_pr_req/),ord=forms(all,/^o_pord/),appr=forms(all,/^o_pappr/),q=forms(all,/^o_pquo/),cmp=forms(all,/^o_pcmp/),ret=forms(all,/^o_pret/),ref=forms(all,/^o_pref/),pay=forms(all,/^o_ppay/),perf=forms(all,/^o_psperf/),inv=forms(all,/^o_pinv/),need=forms(all,/^o_pr_need/)
 const st=r=>d(r,'state')||d(r,'stage'),openReq=pr.filter(r=>!['Received','Rejected','Delivered'].includes(st(r))),transit=ord.filter(r=>['Ordered','Shipped'].includes(d(r,'stage')))
 const stages=['Requested','Quoted','Approved','Ordered','Delivered']
 const grp=[...groupBy(cmp,r=>(d(r,'item')||r.title).toLowerCase())].map(([k,a])=>a.slice().sort((x,y)=>num(d(x,'price'))+num(d(x,'delivery'))-num(d(y,'price'))-num(d(y,'delivery'))))
 return tiles([[String(openReq.length),'Open purchase requests'],[String(appr.filter(open).length),'Awaiting approval',appr.some(open)?'warn':'good'],[String(transit.length),'Orders in transit'],[money(sum(openReq,r=>num(d(r,'amount')))),'Value of open requests'],[money(sum(ref.filter(r=>d(r,'state')==='Expected'),r=>num(d(r,'amount')))),'Refunds expected']])
 +card('Pipeline',`<div class="wcols">${stages.map(s=>col(s,ol(pr.filter(r=>st(r)===s),r=>ob(r,`${d(r,'item')||''} · ${money(d(r,'amount'))} · ${d(r,'requester')}`),4)||'<p class="wempty">None</p>',pr.filter(r=>st(r)===s).length)).join('')}</div>`)
 +card('Purchase approvals',ol(appr.sort(byDate),r=>btn(r,`<time>${money(d(r,'amount'))}</time>${esc(r.title)}<em>${esc(d(r,'requester'))} · ${open(r)?(()=>{const tl=tally(r,c.people,d(r,'rule')||'Unanimous');return tl.for+' of '+tl.need+' approvals'})():esc(d(r,'outcome'))}</em>`),6))
 +card('Requirements',ol(need.filter(open).sort(byDate),r=>ob(r,`${d(r,'item')} · ${d(r,'why')} · ${money(d(r,'budget'))}`),4))
 +card('Orders and deliveries',ol(ord.sort(byDate).reverse(),r=>ob(r,`${d(r,'supplier')} · ${d(r,'stage')} · ${money(d(r,'amount'))}${d(r,'eta')?' · due '+d(r,'eta'):''}`),6))
 +card('Price comparison',grp.length?tbl(['Item','Best offer','Other offers'],grp.map(a=>[d(a[0],'item')||a[0].title,d(a[0],'supplier')+' '+money(num(d(a[0],'price'))+num(d(a[0],'delivery'))),a.slice(1).map(r=>d(r,'supplier')+' '+money(num(d(r,'price'))+num(d(r,'delivery')))).join(', ')||'—'])):'')
 +card('Quotations',ol(q.sort(byDate).reverse(),r=>ob(r,`${d(r,'supplier')} · ${money(d(r,'amount'))} · ${d(r,'stage')}`),5))
 +card('Returns and refunds',ol(ret.concat(ref).sort(byDate).reverse(),r=>ob(r,FM(r)==='o_pret'?`${d(r,'kind')} · ${d(r,'reason')} · ${d(r,'state')}`:`Refund ${money(d(r,'amount'))} · ${d(r,'state')} · ${d(r,'from')}`),5))
 +card('Supplier scorecard',perf.length?bars([...groupBy(perf,r=>d(r,'supplier'))].map(([k,a])=>[k,Math.round(avg(a.map(r=>num(d(r,'rating'))))*10)/10]),x=>x+' ★'):'')
 +card('Supplier payments',pay.length?bars([...groupBy(pay,r=>d(r,'supplier'))].map(([k,a])=>[k,sum(a,r=>num(d(r,'amount')))]).sort((a,b)=>b[1]-a[1]),money):'')
 +card('Add to inventory',ol(inv.filter(r=>d(r,'state')!=='Added'),r=>btn(r,`<time>${esc(d(r,'qty'))}</time>${esc(d(r,'item')||r.title)}<em>Goes to ${esc(d(r,'loc'))} · minimum ${esc(d(r,'min'))}</em>`),4)+note('Received goods wait here until they are counted into Household Supplies Inventory.'))
 +linksCard('Related',[link('Household supplies inventory',3,6),link('Operational expenses',3,11)])
}

// ---------- 18 dashboard ----------
V['o-dashboard']=(spec,rs,c)=>{
 const all=A(c),t=c.today,tasks=all.filter(r=>specOf(r)?.xkind==='task'&&specOf(r).dated&&open(r)&&r.date),ch=forms(all,/^o_chore/),opc=ch.filter(open),k=mkey(t)
 const doneT=forms(all,/^o_(clog|cdone|rlog)/).length+sum(all,r=>num(d(r,'_done'))),over=late(tasks,t),today=tasks.filter(r=>r.date===t),next=tasks.filter(r=>r.date>t&&diff(r.date,t)<=7).sort(byDate)
 const score=doneT+over.length?Math.round(100*doneT/(doneT+over.length)):100
 const low=lowOf(all),ex=forms(all,/^o_ex/),cur=ex.filter(r=>monthKey(r.date)===k),bud=forms(all,/^o_obud/).filter(r=>monthKey(r.date)===k),P_=sum(bud,r=>num(d(r,'planned'))),A_=sum(bud,r=>num(d(r,'actual'))||sum(cur.filter(x=>d(x,'ecat')===d(r,'ecat')),x=>num(d(x,'amount'))))
 const att=forms(all,/^o_satt/).filter(r=>r.date===t),bills=forms(all,/^o_ua/).filter(r=>open(r)&&r.date&&diff(r.date,t)<=14).sort(byDate),book=forms(all,/^o_book/).filter(r=>open(r)&&r.date>=t&&diff(r.date,t)<=14).sort(byDate),mt=forms(all,/^o_mt|^o_mrep/).filter(open),pr=forms(all,/^o_pr$|^o_pr_req/).filter(r=>!['Received','Rejected','Delivered'].includes(d(r,'state')))
 const grocery_=grocery(all).filter(r=>(d(r,'state')||'Needed')==='Needed'&&open(r)),cons=forms(all,/^o_ucons/).sort(byDate)
 const hh=[...groupBy(all.filter(r=>d(r,'household')),r=>d(r,'household'))].map(([n,a])=>[n,a.filter(open).length])
 const load=cnt(opc,r=>d(r,'assignee')||'Unassigned')
 const cleanLaundry=all.filter(r=>open(r)&&r.date&&r.date<=addDays(t,7)&&/^o_(clean|ld|linen|dry)/.test(FM(r))).sort(byDate)
 return tiles([[String(today.length),'Activities today'],[String(over.length),'Overdue tasks',over.length?'bad':'good'],[String(doneT),'Tasks completed','good'],[String(opc.filter(unassigned).length),'Unassigned chores',opc.some(unassigned)?'warn':'good'],[String(low.length),'Supplies running low',low.length?'warn':'good']])
 +`<div class="wsplit">${ring(score,score+'%')}<div>${tiles([[String(grocery_.length),'Groceries needed'],[P_?pct(A_,P_)+'%':money(A_),'Operations budget used',A_>P_&&P_?'bad':'good'],[String(mt.length),'Maintenance open'],[String(pr.length),'Purchase requests open']])}<p class="wnote">Household performance: completed tasks against overdue ones. It is a prompt for conversation, not a grade.</p></div></div>`
 +(over.length?`<div class="walert bad"><b>Overdue</b> ${over.slice(0,5).map(r=>esc(r.title)).join(' · ')}</div>`:'')
 +card('Today’s activities',ol(today.sort((a,b)=>(d(a,'time')||'').localeCompare(d(b,'time')||'')),r=>ob(r,`${who(r)}${d(r,'room')?' · '+d(r,'room'):''}`),8)||empty('Nothing else is scheduled today.'))
 +card('Coming up this week',ol(next,r=>ob(r,`${who(r)} · ${rel(r.date,t)}`),8))
 +card('Workload distribution',load.length?bars(load,x=>x+' open'):'')
 +card('Cleaning and laundry',ol(cleanLaundry,r=>ob(r,`${FM(r).includes('ld')||FM(r).includes('linen')||FM(r).includes('dry')?'Laundry':'Cleaning'} · ${who(r)}`),5))
 +card('Grocery requirements',grocery_.length?`<p class="wnote">${grocery_.length} items needed, about ${money(sum(grocery_,r=>num(d(r,'est'))))}.</p>`+ol(grocery_.slice(0,5),r=>btn(r,`<time>${esc(d(r,'qty'))}</time>${esc(r.title)}<em>${esc(d(r,'store'))}</em>`),5):'')
 +card('Low-stock supplies',ol(low,r=>btn(r,`<time>${esc(d(r,'qty'))}</time>${esc(r.title)}<em>minimum ${esc(d(r,'min'))}</em>`,'bad'),5))
 +card('Utility payments',ol(bills,r=>ob(r,`${d(r,'utype')} · ${money(d(r,'amount'))}`),5))
 +card('Utility consumption',cons.length?tbl(['Period','Utility','Used','Cost'],cons.slice(-4).reverse().map(r=>[d(r,'period')||fd(r.date),d(r,'utype'),d(r,'units'),money(d(r,'cost'))])):'')
 +card('Staff attendance today',att.length?ol(att,r=>btn(r,`<time>${esc(d(r,'status'))}</time>${esc(d(r,'person'))}<em>${esc(d(r,'hours'))} h${d(r,'note')?' · '+esc(d(r,'note')):''}</em>`),6):note('No attendance recorded yet today.'))
 +card('Service appointments',ol(book,r=>ob(r,`${d(r,'provider')} · ${d(r,'stage')}`),4))
 +card('Pending maintenance',ol(mt.sort(byDate),r=>ob(r,`${d(r,'maint')} · ${d(r,'priority')}`),4))
 +card('Purchase requests',ol(pr,r=>ob(r,`${d(r,'item')||''} · ${money(d(r,'amount'))}`),4))
 +card('Operational spending this month',cur.length?bars([...groupBy(cur,r=>d(r,'ecat'))].map(([n,a])=>[n,sum(a,r=>num(d(r,'amount')))]).sort((a,b)=>b[1]-a[1]),money):'')
 +card('Households',hh.length>1?bars(hh,x=>x+' open'):'')
 +linksCard('Reports and reminders',[link('Chores',3,0),link('Expenses report',3,11),link('Calendar',3,14),link('Reminders',3,0),link('Export records',3,17)].slice(0,4).concat([`<button data-act="export">Export records (CSV)</button>`]))
}

// ---------- dispatch ----------
const prevModule=hooks.module
hooks.module=(spec,rs,c)=>spec.cat===3?`<div class="wb">${(V[spec.view]||(()=>''))(spec,rs,c)}</div>`:prevModule(spec,rs,c)
