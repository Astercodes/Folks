// Marriage and Relationship Administration: workflows and views.
import {hooks,esc,tiles,card,bars,meter,ring,empty,badge,fd,rel,addDays,pct,spark,groupBy,uniq,sum,open,diff,num,specOf} from './workbench.js'
import {tally,lines} from './govviews.js'
import {MARS,MAR_ACCESS} from './govdefs.js'
import {ASSESS,EXPECT,LANGS} from './mardefs.js'
import {nextDate} from './relationship.js'

const d=(r,k)=>String(r.data?.[k]??'')
const F=(rs,n)=>rs.filter(r=>r.feature===n)
const btn=(r,inner,cls='')=>`<button data-act="record" data-id="${r.id}" data-cat="1" class="${cls}">${inner}</button>`
const byTime=(a,b)=>b.time-a.time
const byDate=(a,b)=>(a.date||'9').localeCompare(b.date||'9')
const list=(items,fn,limit=8)=>items.length?`<div class="wagenda">${items.slice(0,limit).map(fn).join('')}</div>`:''
const dateBtn=(r,sub,cls='')=>btn(r,`<time>${r.date?fd(r.date):'—'}</time>${esc(r.title)}<em>${esc(sub||'')}</em>${r.access==='Together'?'':'<i class="wlock">Private</i>'}`,cls)
const avg=a=>a.length?sum(a,x=>x)/a.length:0
const one=n=>(Math.round(n*10)/10).toFixed(1)
const money=n=>'$'+Math.round(n).toLocaleString('en-US')
const nm=c=>c.people.map(p=>p.name)
const sameN=(a,b)=>String(a||'').toLowerCase()===String(b||'').toLowerCase()
const freqOf=f=>({Annual:'Yearly',Yearly:'Yearly',Monthly:'Monthly',Weekly:'Weekly',Daily:'Daily'})[f]||'Once'
const nextOf=(r,t)=>nextDate(r.date,freqOf(d(r,'freq')),t)
const score=r=>{const q=[1,2,3,4].map(i=>num(d(r,'q'+i))).filter(Boolean);return q.length?avg(q):num(d(r,'score'))}
const privacyNote=(text)=>`<div class="wprivacy"><b>Private by default</b><span>${esc(text)}</span></div>`
const sig=(rs)=>{const p=rs.filter(r=>r.access!=='Together').length;return `${rs.length-p} shared · ${p} private`}

// ---------- hooks ----------
let P=[];const prevSet=hooks.setPeople;hooks.setPeople=p=>{P=p;prevSet(p)}
const missing=r=>{const v=new Set(lines(r,'_votes').map(x=>x[0].toLowerCase()));return P.filter(p=>!v.has(p.name.toLowerCase())).map(p=>p.name)}
const prevStatus=hooks.status,prevMeta=hooks.meta,prevActions=hooks.actions,prevApply=hooks.apply
hooks.status=(spec,r,t)=>{
 if(r.category!==1)return prevStatus(spec,r,t)
 const f=spec.form
 if(r.status==='Complete'&&spec.ap)return ['Agreed by both','ok']
 if(spec.ap&&r.status!=='Complete'){const m=missing(r);return [m.length&&m.length<P.length?'Awaiting '+m.join(' and '):'Awaiting agreement','warn']}
 if(['k_concern','k_support','c_issue','c_prop','d_idea','d_night','d_bucket','n_appt','n_rec','i_prompt','i_resource','i_concern','j_topic','r_plan'].includes(f)){
  const k={k_concern:'stage',k_support:'stage',c_issue:'stage',c_prop:'stage',d_idea:'stage',d_night:'stage',d_bucket:'stage',n_appt:'stage',n_rec:'stage',i_prompt:'stage',i_resource:'stage',i_concern:'stage',j_topic:'stage',r_plan:'stage'}[f],v=d(r,k)
  if(v){const good=['Resolved','Reconciled','Agreed','Done','Attended','Completed','Discussed','Met','Read','Accepted'].includes(v),bad=['Cancelled','Declined'].includes(v);return [v,good?'ok':bad?'bad':['Raised','Serious'].includes(v)?'warn':'']}
 }
 if(f==='c_track'||f==='v_track')return [d(r,'rag')||d(r,'note').slice(0,12),['On track','Improving'].includes(d(r,'rag'))?'ok':['Behind','Slipping'].includes(d(r,'rag'))?'bad':'warn']
 return prevStatus(spec,r,t)
}
hooks.meta=(spec,r,t)=>{
 if(r.category!==1)return prevMeta(spec,r,t)
 const j=a=>a.filter(Boolean).join(' · '),f=spec.form
 const who=d(r,'person')||d(r,'taker')||d(r,'who')||d(r,'from')||d(r,'planner')||r.owner
 if(spec.ap&&r.status!=='Complete')return j([d(r,'area')||d(r,'person')||d(r,'issue'),(P.length-missing(r).length)+' of '+P.length+' agreed',r.date&&fd(r.date)])
 if(/^as\d/.test(f))return j([d(r,'space'),d(r,'taker'),one(score(r))+' / 5',r.date&&fd(r.date)])
 if(f==='a_joint')return j([d(r,'area'),d(r,'space'),d(r,'taker'),d(r,'score')&&d(r,'score')+' / 5'])
 if(f==='k_check')return j([d(r,'cadence'),d(r,'taker'),'mood '+d(r,'mood')+' · sat '+d(r,'sat'),r.date&&fd(r.date)])
 if(f==='v_goal'||f==='v_mile'||f==='i_goal'||f==='n_exercise'||f==='a_plan')return j([d(r,'area')||d(r,'freq'),d(r,'scope')||d(r,'who'),num(d(r,'progress'))+'% done',r.date&&'by '+fd(r.date)])
 if(/^cm\d$/.test(f))return j([d(r,'person'),d(r,'freq'),num(d(r,'progress'))+'% kept on track',r.date&&'review '+fd(r.date)])
 if(f==='d_night')return j([d(r,'kind'),d(r,'venue'),d(r,'budget')&&money(num(d(r,'budget'))),r.date&&fd(r.date)+' ('+rel(r.date,t)+')'])
 if(f==='l_profile')return j([d(r,'person'),'top: '+topLang(r)])
 if(/^x\d$/.test(f))return j([d(r,'alignment'),d(r,'priority'),r.date&&'review '+fd(r.date)])
 if(f==='r_plan')return j([d(r,'kind'),d(r,'theme'),d(r,'budget')&&money(num(d(r,'budget'))),r.date&&fd(r.date)])
 const b=prevMeta(spec,r,t);if(b)return b
 return j([who,r.date&&fd(r.date),r.access==='Together'?'Shared':'Private'])
}
const topLang=r=>{const k=[['w','Words of affirmation'],['q','Quality time'],['a','Acts of service'],['g','Receiving gifts'],['t','Physical touch']];return k.sort((a,b)=>num(d(r,b[0]))-num(d(r,a[0])))[0][1]}
hooks.actions=(spec,r,t,c)=>{
 if(r.category!==1)return prevActions(spec,r,t,c)
 const a=prevActions(spec,r,t,c).filter(x=>x.a!=='ratify').map(x=>x.a==='approve'?{...x,label:'Agree'}:x)
 const mine=c?.viewer&&(sameN(r.owner,c.viewer)||!r.owner)
 if(mine&&r.access!=='Together')a.push({a:'share',label:'Share with spouse',tone:'go'})
 if(mine&&r.access==='Together'&&MARS&&spec.form!=='m_report')a.push({a:'unshare',label:'Make private'})
 return a
}
hooks.apply=(spec,r,act,arg,t,c)=>{
 if(r.category===1){
  if(act==='share')return {access:'Together',data:{_sharedOn:t,_sharedBy:c?.viewer||''}}
  if(act==='unshare')return {access:'Private',data:{_sharedOn:''}}
  const out=prevApply(spec,r,act,arg,t,c)
  if(act==='approve'&&out&&!out.error){const tl=tally({...r,data:{...r.data,...out.data}},c?.people||P,'Unanimous');if(arg.choice==='Approve'&&tl.pass){out.status='Complete';out.data._ratified=t}}
  return out
 }
 return prevApply(spec,r,act,arg,t,c)
}

// ---------- module views ----------
const M={}
const col=(title,body,n='')=>`<div class="wcol"><h6>${esc(title)} ${n!==''?`<b>${n}</b>`:''}</h6>${body}</div>`

M['m-vision']=(spec,rs,c)=>{
 const t=c.today,st=F(rs,'Marriage vision and mission statements'),pick=k=>{const a=st.filter(r=>d(r,'stype')===k).sort(byTime);return a.find(r=>r.status==='Complete')||a[0]}
 const goals=rs.filter(r=>specOf(r)?.form==='v_goal'),mil=F(rs,'Goal milestones and timelines'),trk=F(rs,'Progress tracking'),rev=F(rs,'Periodic goal review'),asp=F(rs,'Shared purpose and aspirations')
 const act=goals.filter(open),av=goals.length?Math.round(sum(goals,r=>num(d(r,'progress')))/goals.length):0
 const latest=[...groupBy(trk,r=>d(r,'goal'))].map(([k,a])=>a.slice().sort(byTime)[0])
 const AREA=['Spiritual','Emotional','Financial','Relational']
 const due=[...rev,...mil].filter(r=>open(r)&&r.date&&diff(r.date,t)<=45)
 return `<div class="wvision">${['Vision','Mission'].map(k=>{const r=pick(k);return `<div><small>Marriage ${k.toLowerCase()}</small><p>${r?esc(r.notes||r.title):'Write our '+k.toLowerCase()+' together.'}</p>${r?`<span>${r.status==='Complete'?badge('Agreed by both','ok'):badge('Awaiting agreement','warn')}</span>`:''}</div>`}).join('')}</div>`
 +`<div class="wsplit">${ring(av)}<div>${tiles([[String(act.length),'Active goals'],[String(goals.filter(r=>r.status==='Complete').length),'Goals achieved','good'],[String(latest.filter(r=>['At risk','Behind'].includes(d(r,'rag'))).length),'At risk or behind'],[String(due.length),'Reviews and milestones due soon',due.length?'warn':'good']])}</div></div>`
 +card('Goals by area',`<div class="wboard wb4">${AREA.map(a=>col(a,goals.filter(r=>d(r,'area')===a).sort(byDate).map(r=>btn(r,`${esc(r.title)}<em>${esc(d(r,'scope'))}${d(r,'who')?' · '+esc(d(r,'who')):''}</em>${meter(num(d(r,'progress')))}`)).join('')||'<p class="wnote">None yet.</p>',goals.filter(r=>d(r,'area')===a).length)).join('')}</div>`)
 +card('Aspirations',asp.length?`<div class="wasp">${['Short-term (1-2 years)','Long-term (5+ years)'].map(h=>`<div><h6>${h}</h6>${list(asp.filter(r=>d(r,'horizon')===h),r=>dateBtn(r,d(r,'area')+' · '+d(r,'measure')))||'<p class="wnote">None yet.</p>'}</div>`).join('')}</div>`:'')
 +card('Milestones and timelines',list(mil.filter(open).sort(byDate),r=>dateBtn(r,d(r,'goal')+' · '+num(d(r,'progress'))+'%'),8))
 +card('Progress check',list(latest,r=>btn(r,`<time>${esc(d(r,'rag'))}</time>${esc(d(r,'goal')||r.title)}<em>${esc(d(r,'note'))}</em>`,d(r,'rag')==='On track'?'ok':d(r,'rag')==='Behind'?'bad':'warn')))
 +card('Goal reviews',list(rev.sort(byDate),r=>dateBtn(r,d(r,'cycle')+' · '+(d(r,'outcome')||''))))
}

M['m-assess']=(spec,rs,c)=>{
 const rows=ASSESS.map(([f,label])=>{
  const a=F(rs,f).sort((x,y)=>(x.date||'').localeCompare(y.date||'')||x.time-y.time)
  const latestBy=new Map();a.forEach(r=>latestBy.set(d(r,'space')==='Joint'?'Joint':d(r,'taker'),r))
  const ind=[...latestBy].filter(([k])=>k!=='Joint').map(([k,r])=>[k,score(r)]),joint=latestBy.get('Joint')
  const cur=joint?score(joint):ind.length?avg(ind.map(x=>x[1])):0
  const gap=ind.length>1?Math.max(...ind.map(x=>x[1]))-Math.min(...ind.map(x=>x[1])):0
  return {f,label,a,ind,joint,cur,gap,trend:a.map(score)}
 })
 const done=rows.filter(r=>r.a.length),overall=avg(done.map(r=>r.cur)),plans=F(rs,'Relationship improvement plans')
 const weakest=done.slice().sort((x,y)=>x.cur-y.cur)[0],gapped=done.filter(r=>r.gap>=1)
 const quests=F(rs,'Customisable relationship assessment questionnaires')
 return tiles([[done.length+' of '+rows.length,'Areas assessed'],[overall?one(overall)+' / 5':'—','Overall health',overall>=4?'good':overall&&overall<3?'warn':''],[weakest?weakest.label:'—','Needs most care'],[String(gapped.length),'Areas where we see it differently',gapped.length?'warn':'good'],[String(plans.filter(open).length),'Improvement plans open']])
 +card('Health by area',`<div class="wassess">${rows.map(r=>`<button data-act="go" data-id="1" data-m="${1+rows.indexOf(r)}" class="wassr"><span>${esc(r.label)}</span>${meter(r.cur*20,r.cur&&r.cur<3?'warn':'')}<b>${r.cur?one(r.cur):'—'}</b>${r.trend.length>1?spark(r.trend):'<small>Take it again to see a trend</small>'}${r.gap>=1?`<em class="wbadge warn">Gap ${one(r.gap)}</em>`:''}</button>`).join('')}</div>`)
 +card('Individual and joint scores',`<div class="wtable"><div class="wth"><b>Area</b>${c.people.map(p=>`<b>${esc(p.name)}</b>`).join('')}<b>Joint</b></div>${rows.map(r=>`<div class="wtr"><span>${esc(r.label)}</span>${c.people.map(p=>{const x=r.ind.find(i=>sameN(i[0],p.name));return `<span>${x?one(x[1]):'—'}</span>`}).join('')}<span>${r.joint?one(score(r.joint)):'—'}</span></div>`).join('')}</div><p class="wnote">Individual results are private to the person who took them until they choose to share.</p>`)
 +card('Improvement plans',list(plans.sort(byDate),r=>dateBtn(r,d(r,'area')+' · '+num(d(r,'progress'))+'%')))
 +card('Questionnaires',list(quests,r=>dateBtn(r,d(r,'area')+' · '+d(r,'questions').split('\n').filter(Boolean).length+' questions')))
 +card('Historical comparison',done.length?bars(done.map(r=>[r.label+(r.trend.length>1?' ('+one(r.trend[0])+' → '+one(r.trend.at(-1))+')':''),r.trend.length>1?r.trend.at(-1)-r.trend[0]+3:r.cur,r.trend.length>1&&r.trend.at(-1)<r.trend[0]?'bad':'']),x=>'').replace(/<b><\/b>/g,''):'')
}

M['m-checkins']=(spec,rs,c)=>{
 const t=c.today,ch=rs.filter(r=>specOf(r)?.form==='k_check').sort(byDate).reverse(),m=t.slice(0,7)
 const mood=ch.filter(r=>num(d(r,'mood'))),sat=ch.filter(r=>num(d(r,'sat')))
 const con=F(rs,'Current concerns and challenges'),sup=F(rs,'Individual support needs'),pri=F(rs,'Shared priorities').sort((a,b)=>num(d(a,'rank'))-num(d(b,'rank'))),fu=F(rs,'Agreed follow-up actions')
 const sch=F(rs,'Recurring reminders').map(r=>({r,next:nextOf(r,t)})).sort((a,b)=>(a.next||'9').localeCompare(b.next||'9'))
 const prompts=F(rs,'Customisable conversation prompts'),stages=['Raised','Discussing','Resolved']
 const trend=ch.slice().reverse().slice(-10)
 const streak=(()=>{let n=0,day=t;const have=new Set(ch.map(r=>r.date));while(have.has(day)||(n===0&&have.has(addDays(day,-1)))){if(!have.has(day)){day=addDays(day,-1);continue}n++;day=addDays(day,-1)}return n})()
 const pick=prompts.length?prompts[(new Date(t).getDate())%prompts.length]:null
 return tiles([[String(ch.filter(r=>r.date?.startsWith(m)).length),'Check-ins this month'],[mood.length?one(avg(mood.slice(0,6).map(r=>num(d(r,'mood'))))):'—','Mood, recent average'],[sat.length?one(avg(sat.slice(0,6).map(r=>num(d(r,'sat'))))):'—','Satisfaction, recent average'],[String(fu.filter(open).length),'Follow-ups open',fu.some(open)?'warn':'good'],[String(streak),'Day streak']])
 +card('Next check-in',sch.length?list(sch.map(x=>x.r),r=>dateBtn({...r,date:nextOf(r,t)},`${d(r,'cadence')} · ${d(r,'time')} · ${d(r,'who')}`),3):empty('Set a recurring check-in so it is never forgotten.'))
 +(pick?card('Conversation starter',`<blockquote class="wquote">${esc(pick.title)}</blockquote><p class="wnote">${esc(d(pick,'cat'))} · try it at your next check-in</p>`):'')
 +card('Mood and satisfaction',trend.length>1?`<div class="wsplit"><div><h6>Mood</h6>${spark(trend.map(r=>num(d(r,'mood'))))}</div><div><h6>Satisfaction</h6>${spark(trend.map(r=>num(d(r,'sat'))))}</div></div>`:'')
 +card('Concerns',`<div class="wboard wb3">${stages.map(s=>col(s,con.filter(r=>(d(r,'stage')||'Raised')===s).map(r=>btn(r,`${esc(r.title)}<em>${esc(d(r,'raised'))} · ${esc(d(r,'severity'))}</em>`)).join('')||'<p class="wnote">—</p>',con.filter(r=>(d(r,'stage')||'Raised')===s).length)).join('')}</div>`)
 +card('Support needs',list(sup.filter(open).sort(byDate),r=>btn(r,`<time>${esc(d(r,'urgency'))}</time>${esc(r.title)}<em>${esc(d(r,'person'))} · from ${esc(d(r,'from'))}</em>`,d(r,'urgency')==='Now'?'warn':'')))
 +card('Shared priorities',pri.length?`<ol class="wrank">${pri.map(r=>`<li>${btn(r,`${esc(r.title)}<em>${esc(d(r,'owner2'))}</em>`)}</li>`).join('')}</ol>`:'')
 +card('Agreed follow-up actions',list(fu.filter(open).sort(byDate),r=>dateBtn(r,d(r,'owner2')+' · '+d(r,'from'))))
 +card('Check-in history',list(ch,r=>btn(r,`<time>${r.date?fd(r.date):''}</time>${esc(r.title)}<em>${esc(d(r,'cadence'))} · ${esc(d(r,'taker'))} · mood ${esc(d(r,'mood'))}</em>${r.access==='Together'?'':'<i class="wlock">Private</i>'}`),8))
}

M['m-milestones']=(spec,rs,c)=>{
 const t=c.today,ev=rs.filter(r=>specOf(r)?.form==='ms_event').sort((a,b)=>(d(a,'year')||a.date||'').localeCompare(d(b,'year')||b.date||''))
 const wed=ev.find(r=>d(r,'kind')==='Wedding'),wd=wed?.date||F(rs,'Wedding anniversary').map(r=>r.date).sort()[0]
 const yrs=wd?Math.floor(diff(t,wd)/365.25):0,next=wd?nextDate(wd,'Yearly',t):null
 const mem=rs.filter(r=>specOf(r)?.form==='ms_memory'),ach=rs.filter(r=>specOf(r)?.form==='ms_ach'),media=F(rs,'Milestone photographs and videos'),cel=F(rs,'Milestone celebration planning'),anniv=F(rs,'Wedding anniversary').sort(byDate)
 return tiles([[wd?yrs+' years':'—','Married'],[next?String(diff(next,t)):'—','Days to our anniversary',next&&diff(next,t)<=30?'warn':''],[String(ev.length),'Timeline moments'],[String(mem.length),'Memories kept'],[String(media.reduce((s,r)=>s+r.files.length,0)+media.length),'Photos and videos']])
 +(next?`<div class="widentity"><small>Next anniversary</small><h3>${fd(next,true)}</h3><p>${esc((yrs+1)+(({1:'st',2:'nd',3:'rd'})[(yrs+1)%10]&&![11,12,13].includes((yrs+1)%100)?({1:'st',2:'nd',3:'rd'})[(yrs+1)%10]:'th'))} anniversary · ${rel(next,t)}</p></div>`:'')
 +card('Our story',ev.length?`<ol class="wtimeline">${ev.map(r=>`<li>${btn(r,`<b>${esc(d(r,'year')||(r.date||'').slice(0,4)||'—')}</b><strong>${esc(r.title)}</strong><em>${esc(d(r,'kind'))} · ${esc(r.notes.slice(0,110))}</em>`)}</li>`).join('')}</ol>`:'')
 +card('Celebration planning',list(cel.filter(open).sort(byDate),r=>dateBtn(r,d(r,'occasion')+' · '+(d(r,'budget')?money(num(d(r,'budget'))):'no budget')),5))
 +card('Anniversary plans',list(anniv,r=>dateBtn(r,'Anniversary '+d(r,'nth')+(d(r,'plan')?' · '+d(r,'plan'):'')),4))
 +card('Achievements',list(ach.sort(byTime),r=>btn(r,`<time>${esc(d(r,'year')||(r.date||'').slice(0,4))}</time>${esc(r.title)}<em>${esc(d(r,'kind'))} · ${esc(d(r,'who')||'Together')}</em>`,'ok'),8))
 +card('Memory archive',mem.length?`<div class="wmemories">${mem.sort(byTime).slice(0,8).map(r=>btn(r,`<strong>${esc(r.title)}</strong><em>${esc(d(r,'kind'))} · ${esc(d(r,'place'))}</em><p>${esc(r.notes.slice(0,140))}</p>`)).join('')}</div>`:'')
}

M['m-dates']=(spec,rs,c)=>{
 const t=c.today,nights=rs.filter(r=>specOf(r)?.form==='d_night'&&d(r,'kind')!=='Surprise'),sur=rs.filter(r=>specOf(r)?.form==='d_surprise')
 const up=[...nights,...sur].filter(r=>r.date>=t&&!['Done','Cancelled'].includes(d(r,'stage'))).sort(byDate)
 const bud=F(rs,'Date night budgeting').sort(byTime)[0],m=t.slice(0,7),spentM=sum(nights.filter(r=>r.date?.startsWith(m)),r=>num(d(r,'spent')||d(r,'budget')))
 const allow=bud?num(d(bud,'allowance')):0,ideas=F(rs,'Date ideas and inspiration'),buck=F(rs,'Shared experience bucket list'),mem=F(rs,'Date memories and reflections'),pref=F(rs,'Individual date preferences'),book=F(rs,'Reservations and booking records'),sch=F(rs,'Recurring date schedules')
 const doneB=buck.filter(r=>d(r,'stage')==='Done').length
 const cats=[...groupBy(ideas,r=>d(r,'cat'))].map(([k,a])=>[k,a.length])
 const nextRec=sch.map(r=>({r,next:nextOf(r,t)})).sort((a,b)=>(a.next||'9').localeCompare(b.next||'9'))[0]
 return tiles([[String(up.length),'Date nights coming up'],[allow?money(spentM)+' of '+money(allow):money(spentM),'Spent this month',allow&&spentM>allow?'bad':''],[String(ideas.filter(r=>d(r,'stage')==='Idea').length),'Ideas waiting'],[buck.length?pct(doneB,buck.length)+'%':'—','Bucket list done'],[mem.length?one(avg(mem.map(r=>num(d(r,'rating'))))):'—','Average date rating']])
 +(nextRec?card('Our rhythm',`<p class="wnote">${esc(nextRec.r.title)} · ${esc(d(nextRec.r,'freq'))} at ${esc(d(nextRec.r,'time'))} · next ${nextRec.next?fd(nextRec.next):'—'} · planned by ${esc(d(nextRec.r,'who'))}</p>`):'')
 +card('Date night calendar',list(up,r=>dateBtn(r,(specOf(r).form==='d_surprise'?'Surprise · ':'')+(d(r,'venue')||'')+(d(r,'budget')?' · '+money(num(d(r,'budget'))):''),specOf(r).form==='d_surprise'?'wsurprise':''),8)||empty('Nothing planned. Pick an idea below.'))
 +card('Budget',allow?`${meter(pct(spentM,allow),spentM>allow?'bad':'')}<p class="wnote">${money(spentM)} of ${money(allow)} used · ${money(Math.max(0,allow-spentM))} left</p>`:'')
 +card('Ideas by category',cats.length?`<div class="wchips">${cats.map(([k,n])=>`<span>${esc(k)} <b>${n}</b></span>`).join('')}</div>`+list(ideas.filter(r=>d(r,'stage')==='Idea').sort(byTime),r=>btn(r,`<time>${esc(d(r,'cat'))}</time>${esc(r.title)}<em>${esc(d(r,'effort'))} effort · about ${money(num(d(r,'cost')))}</em>`),6):'')
 +card('Preferences',pref.length?`<div class="wcontacts">${pref.map(r=>btn(r,`<strong>${esc(d(r,'person'))}</strong><em>Loves ${esc(d(r,'likes'))}</em><em>Dislikes ${esc(d(r,'dislikes'))}</em>`)).join('')}</div>`:'')
 +card('Bookings',list(book.sort(byDate),r=>dateBtn(r,d(r,'venue')+' · '+d(r,'conf')+' · ref '+d(r,'ref'))))
 +card('Bucket list',buck.length?`<div class="wboard wb3">${['Dreaming','Planned','Done'].map(s=>col(s,buck.filter(r=>d(r,'stage')===s).map(r=>btn(r,`${esc(r.title)}<em>${esc(d(r,'where'))}</em>`)).join(''),buck.filter(r=>d(r,'stage')===s).length)).join('')}</div>`:'')
 +card('Memories',list(mem.sort(byTime),r=>btn(r,`<time>${'★'.repeat(num(d(r,'rating')))}</time>${esc(r.title)}<em>${esc(d(r,'highlight'))}</em>`),5))
}

M['m-journal']=(spec,rs,c)=>{
 const ent=rs.filter(r=>specOf(r)?.form==='j_entry').sort(byTime),top=F(rs,'Conversation topics'),fu=F(rs,'Agreed follow-up discussions'),prep=F(rs,'Conversation preparation'),pref=F(rs,'Communication preferences'),talks=F(rs,'Meaningful conversation records'),vis=F(rs,'Private and shared visibility settings')
 const q=top.filter(r=>d(r,'stage')!=='Discussed').sort((a,b)=>({High:0,Medium:1,Low:2}[d(a,'urgency')]??3)-({High:0,Medium:1,Low:2}[d(b,'urgency')]??3))
 const moods=[...groupBy(ent,r=>d(r,'mood'))].map(([k,a])=>[k,a.length])
 return privacyNote('Personal entries, feelings and observations are visible only to you until you choose to share them. Shared entries are visible to both of you.')
 +tiles([[String(ent.length),'Journal entries'],[sig(ent).split(' · ')[0],'Shared'],[String(q.length),'Topics to talk about',q.length?'warn':'good'],[String(fu.filter(open).length),'Follow-up talks'],[String(talks.length),'Meaningful conversations']])
 +card('Conversation queue',list(q,r=>dateBtn(r,d(r,'urgency')+' · raised by '+d(r,'raiser')+' · '+d(r,'stage')),8)||empty('Nothing waiting to be discussed.'))
 +card('Preparing for a conversation',list(prep.filter(open).sort(byDate),r=>dateBtn(r,d(r,'topic')+' · '+d(r,'tone')),4))
 +card('Recent entries',list(ent,r=>btn(r,`<time>${r.date?fd(r.date):''}</time>${esc(r.title)}<em>${esc(d(r,'kind'))} · ${esc(d(r,'mood'))} · ${esc(r.owner)}</em>${r.access==='Together'?'':'<i class="wlock">Private</i>'}`),8))
 +card('Moods',moods.length?bars(moods,x=>x+' entries'):'')
 +card('How we like to be talked to',pref.length?`<div class="wcontacts">${pref.map(r=>btn(r,`<strong>${esc(d(r,'person'))}</strong><em>Best time: ${esc(d(r,'best'))} · ${esc(d(r,'medium'))}</em><em>Avoid: ${esc(d(r,'avoid'))}</em><em>Helps: ${esc(d(r,'style'))}</em>`)).join('')}</div>`:'')
 +card('Meaningful conversations',list(talks.sort(byDate).reverse(),r=>btn(r,`<time>${esc(d(r,'outcome'))}</time>${esc(r.title)}<em>${esc(d(r,'agreed'))}</em>`),5))
 +card('Visibility settings',vis.length?list(vis,r=>btn(r,`<time>${esc(d(r,'default'))}</time>${esc(d(r,'space')||r.title)}<em>${esc(d(r,'note'))}</em>`)):`<p class="wnote">${sig(ent)}. Every entry has its own visibility switch.</p>`)
}

M['m-conflict']=(spec,rs,c)=>{
 const iss=rs.filter(r=>specOf(r)?.form==='c_issue'),stages=['Raised','Discussing','Agreed','Reconciled'],per=F(rs,'Individual perspectives'),und=F(rs,'Identification of underlying concerns'),prop=F(rs,'Proposed solutions'),agr=F(rs,'Mutually agreed resolutions'),rec=F(rs,'Reconciliation commitments'),fu=F(rs,'Follow-up actions'),track=F(rs,'Resolution progress tracking'),gd=F(rs,'Conflict resolution guidelines'),res=F(rs,'Professional support resources'),refl=F(rs,'Emotional reflection')
 const openI=iss.filter(r=>d(r,'stage')!=='Reconciled'&&r.status!=='Complete')
 const thread=r=>{const k=r.title.toLowerCase(),m=a=>a.filter(x=>sameN(d(x,'issue'),r.title));return {per:m(per),und:m(und),prop:m(prop),agr:m(agr),rec:m(rec),refl:m(refl)}}
 return privacyNote('Conflict notes are private until you share them. Each person writes their own perspective; only agreements need both of you.')
 +tiles([[String(openI.length),'Open concerns',openI.length?'warn':'good'],[String(iss.length-openI.length),'Resolved'],[String(agr.filter(r=>r.status==='Complete').length),'Agreements made by both'],[String(rec.filter(open).length+fu.filter(open).length),'Follow-ups open']])
 +card('Resolution board',`<div class="wboard wb4">${stages.map(s=>col(s,iss.filter(r=>(d(r,'stage')||'Raised')===s).map(r=>{const t=thread(r);return btn(r,`${esc(r.title)}<em>${esc(d(r,'area'))} · ${esc(d(r,'severity'))}</em><em>${t.per.length} view${t.per.length===1?'':'s'} · ${t.prop.length} proposal${t.prop.length===1?'':'s'}</em>`,d(r,'severity')==='Serious'?'warn':'')}).join('')||'<p class="wnote">—</p>',iss.filter(r=>(d(r,'stage')||'Raised')===s).length)).join('')}</div>`)
 +card('Working through it',openI.length?openI.slice(0,3).map(r=>{const t=thread(r);return `<div class="wthread"><h5>${esc(r.title)}</h5><div class="wgrid2">${[['Perspectives',t.per.map(x=>`${esc(d(x,'person'))}: ${esc(d(x,'view').slice(0,110))}`)],['Underlying needs',t.und.map(x=>`${esc(d(x,'person'))}: ${esc(d(x,'need'))}`)],['Proposed solutions',t.prop.map(x=>`${esc(x.title)} (${esc(d(x,'stage')||'Proposed')})`)]].map(([h,a])=>`<div><h6>${h}</h6>${a.length?'<ul>'+a.map(x=>`<li>${x}</li>`).join('')+'</ul>':'<p class="wnote">Nothing recorded.</p>'}</div>`).join('')}</div></div>`}).join(''):empty('No open concerns.'))
 +card('Our ground rules',gd.length?`<ol class="wrank">${gd.map(r=>`<li>${btn(r,`${esc(r.title)}<em>${esc(d(r,'why'))}</em>`)}</li>`).join('')}</ol>`:'')
 +card('Agreements',list(agr.sort(byDate),r=>dateBtn(r,d(r,'agreement').slice(0,100))))
 +card('Reconciliation and follow-up',list([...rec,...fu].filter(open).sort(byDate),r=>dateBtn(r,r.feature+' · '+(d(r,'issue')))))
 +card('Progress',list(track.sort(byTime),r=>btn(r,`<time>${esc(d(r,'rag'))}</time>${esc(d(r,'issue')||r.title)}<em>${esc(d(r,'note'))}</em>`,d(r,'rag')==='Improving'?'ok':d(r,'rag')==='Slipping'?'bad':''),5))
 +card('Professional support',list(res,r=>btn(r,`<time>${esc(d(r,'kind'))}</time>${esc(r.title)}<em>${esc(d(r,'contact'))}</em>`)))
}

M['m-counselling']=(spec,rs,c)=>{
 const t=c.today,dir=rs.filter(r=>specOf(r)?.form==='n_dir'),men=rs.filter(r=>specOf(r)?.form==='n_mentor'),ap=rs.filter(r=>specOf(r)?.form==='n_appt'),up=ap.filter(r=>r.date>=t&&d(r,'stage')==='Booked').sort(byDate),att=ap.filter(r=>d(r,'stage')==='Attended')
 const sp=F(rs,'Counselling expenditure'),tot=sum(sp,r=>num(d(r,'amount'))),ex=F(rs,'Assigned exercises and activities'),fu=F(rs,'Follow-up commitments'),rec=F(rs,'Professional recommendations'),cons=F(rs,'Individual consent and access controls'),docs=F(rs,'Confidential document storage'),notes=F(rs,'Voluntarily shared session notes'),obj=F(rs,'Session objectives')
 const byP=[...groupBy(sp,r=>d(r,'provider'))].map(([k,a])=>[k,sum(a,r=>num(d(r,'amount')))])
 return privacyNote('Counselling information stays private to the person who records it. Session notes are shared only when the author chooses, and each person controls what their spouse can see.')
 +tiles([[String(up.length),'Upcoming sessions'],[String(att.length),'Sessions attended'],[money(tot),'Spent on counselling'],[String(ex.filter(open).length),'Exercises in progress'],[String(fu.filter(open).length+rec.filter(r=>d(r,'stage')!=='Done').length),'Follow-ups and recommendations']])
 +card('Upcoming appointments',list(up,r=>dateBtn(r,d(r,'provider')+' · '+d(r,'time')+' · '+d(r,'mode')+(d(r,'attending')?' · '+d(r,'attending'):'')),5)||empty('No sessions booked.'))
 +card('Counsellors and therapists',dir.length?`<div class="wcontacts">${dir.map(r=>btn(r,`<strong>${esc(r.title)}</strong><em>${esc(d(r,'kind'))} · ${esc(d(r,'specialty'))}</em><em>${esc(d(r,'phone'))} · ${money(num(d(r,'rate')))} per session</em>`)).join('')}</div>`:'')
 +card('Marriage mentors',men.length?`<div class="wcontacts">${men.map(r=>btn(r,`<strong>${esc(r.title)}</strong><em>${esc(d(r,'church'))} · ${esc(d(r,'focus'))}</em><em>${esc(d(r,'phone'))}</em>`)).join('')}</div>`:'')
 +card('Session objectives and shared notes',list([...obj,...notes].sort(byTime),r=>btn(r,`<time>${r.date?fd(r.date):''}</time>${esc(r.title)}<em>${esc(r.feature)}${d(r,'summary')?' · '+esc(d(r,'summary').slice(0,90)):''}</em>`),6))
 +card('Exercises and recommendations',list([...ex,...rec].sort(byDate),r=>btn(r,`<time>${esc(d(r,'freq')||d(r,'stage'))}</time>${esc(r.title)}<em>${esc(d(r,'appointment'))}${d(r,'progress')?' · '+num(d(r,'progress'))+'%':''}</em>`),6))
 +card('Expenditure',byP.length?bars(byP,money):'')
 +card('Consent and access',cons.length?`<div class="wtable"><div class="wth"><b>Person</b><b>Covers</b><b>Access</b></div>${cons.map(r=>`<button data-act="record" data-id="${r.id}" data-cat="1"><span>${esc(d(r,'person'))}</span><span>${esc(d(r,'scope'))}</span><span>${esc(d(r,'grant'))}</span></button>`).join('')}</div>`:`<p class="wnote">No consent preferences saved. Everything is private to its author.</p>`)
 +card('Confidential documents',list(docs,r=>btn(r,`<time>${esc(d(r,'kind'))}</time>${esc(r.title)}<em>${esc(d(r,'provider'))} · ${r.files.length} file${r.files.length===1?'':'s'}</em>`)))
}

M['m-expect']=(spec,rs,c)=>{
 const rows=EXPECT.map((f,i)=>{const a=F(rs,f).sort(byTime);const al=a.map(r=>d(r,'alignment'));return {f,i,a,al,ok:al.filter(x=>x==='Aligned').length,need:al.filter(x=>x==='Needs discussion').length,part:al.filter(x=>x==='Partly aligned').length}})
 const all=rows.flatMap(r=>r.a),ok=sum(rows,r=>r.ok),need=all.filter(r=>d(r,'alignment')==='Needs discussion'),talk=F(rs,'Expectation alignment discussions'),rev=F(rs,'Periodic review and updates'),t=c.today
 const agreed=all.filter(r=>r.status==='Complete').length,due=all.filter(r=>r.date&&diff(r.date,t)<=45)
 return `<div class="wsplit">${ring(all.length?pct(ok,all.length):0)}<div>${tiles([[String(all.length),'Expectations recorded'],[String(agreed),'Agreed by both'],[String(need.length),'Need a conversation',need.length?'warn':'good'],[String(due.length),'Reviews due soon']])}</div></div>`
 +card('Alignment by area',`<div class="wtable"><div class="wth"><b>Area</b><b>Aligned</b><b>Partly</b><b>To discuss</b></div>${rows.map(r=>`<button data-act="go" data-id="8" data-m="${r.i}"><span>${esc(r.f.replace(' expectations',''))}</span><span>${r.ok}</span><span>${r.part}</span><span class="${r.need?'wwarn':''}">${r.need}</span></button>`).join('')}</div>`)
 +card('Needs a conversation',list(need.sort(byDate),r=>dateBtn(r,r.feature.replace(' expectations','')+' · '+d(r,'expectation').slice(0,80)),8)||empty('Everything recorded is aligned or partly aligned.'))
 +card('Alignment discussions',list(talk.sort(byTime),r=>btn(r,`<time>${esc(d(r,'outcome'))}</time>${esc(r.title)}<em>${esc(d(r,'area'))} · led by ${esc(d(r,'led'))}</em>`),5))
 +card('Reviews',list([...rev,...all.filter(r=>r.date)].filter(open).sort(byDate),r=>dateBtn(r,r.feature),6))
}

const ll=r=>[['w','Words of affirmation'],['q','Quality time'],['a','Acts of service'],['g','Receiving gifts'],['t','Physical touch']].map(([k,n])=>[n,num(d(r,k))])
const GEST={'Words of affirmation':['Leave a handwritten note where they will find it','Send a voice message naming three things you admire','Say thank you for something small, out loud, today'],'Quality time':['Plan a phone-free evening together','Take a walk with no agenda','Cook a meal together and linger over it'],'Acts of service':['Take one chore off their list this week','Handle an errand they have been dreading','Prepare the morning so they can rest'],'Receiving gifts':['Pick up their favourite treat on the way home','Give a small thing that shows you listened','Plan a thoughtful surprise for no reason'],'Physical touch':['Offer a long hug when they get home','Hold hands on a walk','Give a shoulder massage after a long day']}
M['m-love']=(spec,rs,c)=>{
 const prof=F(rs,'Individual love language profiles').sort(byTime),details=F(rs,'Important personal details'),gifts=F(rs,'Gift preferences'),like=F(rs,'Personal interests and dislikes'),ges=F(rs,'Personalised gesture suggestions'),upd=F(rs,'Preference updates'),t=c.today
 const per=c.people.map(p=>{const r=prof.find(x=>sameN(d(x,'person'),p.name));return {p,r}})
 const PF=['Preferred expressions of affection','Communication preferences','Quality time preferences','Acts of service preferences','Words of affirmation preferences','Emotional support preferences']
 return tiles([[String(prof.length),'Profiles'],[String(PF.reduce((s,f)=>s+F(rs,f).length,0)),'Preferences recorded'],[String(details.length),'Important details'],[String(ges.filter(open).length),'Gestures to do',ges.some(open)?'warn':'good'],[String(upd.length),'Preference updates']])
 +card('Love languages',`<div class="wgrid2">${per.map(({p,r})=>`<div class="wprofile"><h5>${esc(p.name)}</h5>${r?btn(r,bars(ll(r).sort((a,b)=>b[1]-a[1]),x=>x+'/10')):'<p class="wnote">No profile yet, or it is private.</p>'}</div>`).join('')}</div>`)
 +card('Gesture suggestions',per.filter(x=>x.r).map(({p,r})=>{const top=topLang(r),mate=c.people.find(q=>!sameN(q.name,p.name));return `<div class="wsuggest"><h6>For ${esc(p.name)} · speaks ${esc(top.toLowerCase())}</h6><ul>${GEST[top].map(g=>`<li>${esc(g)}</li>`).join('')}</ul></div>`}).join('')||'')
 +card('Gestures planned',list(ges.sort(byDate),r=>dateBtn(r,d(r,'language')+' · for '+d(r,'for')+' · '+d(r,'effort'))))
 +PF.map(f=>card(f.replace(' preferences',''),F(rs,f).length?`<div class="wcontacts">${F(rs,f).map(r=>btn(r,`<strong>${esc(d(r,'person'))}</strong><em>${esc(d(r,'preference'))}</em><em>Example: ${esc(d(r,'example'))}</em>`)).join('')}</div>`:'')).join('')
 +card('Gift ideas',list(gifts.sort(byDate),r=>dateBtn(r,d(r,'person')+' · '+d(r,'occasion')+' · '+money(num(d(r,'budget'))))))
 +card('Interests and dislikes',like.length?`<div class="wcontacts">${like.map(r=>btn(r,`<strong>${esc(d(r,'person'))}</strong><em>Likes ${esc(d(r,'likes'))}</em><em>Dislikes ${esc(d(r,'dislikes'))}</em>`)).join('')}</div>`:'')
 +card('Important details',details.length?`<div class="wchips">${details.map(r=>`<span>${esc(d(r,'person'))} · ${esc(d(r,'label'))}: ${esc(d(r,'value'))}</span>`).join('')}</div>`:'')
 +card('Recent updates',list(upd.sort(byTime),r=>btn(r,`<time>${r.date?fd(r.date):''}</time>${esc(r.title)}<em>${esc(d(r,'person'))}: ${esc(d(r,'what'))}</em>`),4))
}

M['m-intimacy']=(spec,rs,c)=>{
 const goals=F(rs,'Emotional intimacy goals'),pr=F(rs,'Intimacy conversation prompts'),bd=F(rs,'Mutual consent and personal boundaries'),cm=F(rs,'Individual comfort levels'),conc=F(rs,'Intimacy-related concerns'),res=[...F(rs,'Relationship wellness resources'),...F(rs,'Reproductive and sexual wellness resources')],refl=F(rs,'Private reflections'),sh=F(rs,'Consent-based information sharing'),act=F(rs,'Affection and connection activities'),sp=F(rs,'Spiritual intimacy'),pf=F(rs,'Physical intimacy preferences')
 const t=c.today,asked=pr.filter(r=>d(r,'stage')==='Discussed').length
 return privacyNote('Nothing here is shared unless you choose to share it, item by item. Your spouse sees only what you mark as shared, and consent can be withdrawn at any time.')
 +tiles([[String(goals.filter(open).length),'Connection goals'],[pr.length?pct(asked,pr.length)+'%':'—','Prompts discussed'],[String(bd.filter(r=>r.status==='Complete').length)+' of '+bd.length,'Boundaries acknowledged by both'],[String(conc.filter(r=>d(r,'stage')!=='Resolved').length),'Open concerns'],[sig([...goals,...pr,...bd,...cm,...refl,...pf,...sh]).split(' · ')[0],'Items shared']])
 +card('Emotional intimacy goals',list(goals.sort(byDate),r=>dateBtn(r,d(r,'person')+' · '+num(d(r,'progress'))+'%')))
 +card('Conversation prompts',pr.length?`<div class="wagenda">${pr.map(r=>btn(r,`<time>${esc(d(r,'stage'))}</time>${esc(r.title)}<em>${esc(d(r,'cat'))}</em>`,d(r,'stage')==='Discussed'?'ok':'')).join('')}</div>`:'')
 +card('Boundaries and consent',bd.length?`<div class="wtable"><div class="wth"><b>Person</b><b>Boundary</b><b>Importance</b><b>Acknowledged</b></div>${bd.map(r=>`<button data-act="record" data-id="${r.id}" data-cat="1"><span>${esc(d(r,'person'))}</span><span>${esc(d(r,'boundary'))}</span><span>${esc(d(r,'level'))}</span><span>${r.status==='Complete'?'Yes':'Not yet'}</span></button>`).join('')}</div>`:'')
 +card('Comfort levels',cm.length?bars(cm.map(r=>[d(r,'person')+' · '+d(r,'area'),num(d(r,'level'))]),x=>x+' / 5'):'')
 +card('Affection and connection activities',list(act.sort(byDate),r=>dateBtn(r,d(r,'kind')+' · '+d(r,'freq'))))
 +card('Spiritual intimacy',list(sp,r=>btn(r,`<time>${esc(d(r,'freq'))}</time>${esc(r.title)}<em>${esc(d(r,'with'))}</em>`)))
 +card('Concerns',list(conc.sort(byTime),r=>btn(r,`<time>${esc(d(r,'stage'))}</time>${esc(r.title)}<em>since ${d(r,'since')?fd(d(r,'since')):'—'}</em>`)))
 +card('Wellness resources',list(res,r=>btn(r,`<time>${esc(d(r,'kind'))}</time>${esc(r.title)}<em>${esc(d(r,'topic'))} · ${esc(d(r,'stage'))}</em>`),8))
 +card('Information sharing consent',sh.length?`<div class="wtable"><div class="wth"><b>Item</b><b>With</b><b>Consent</b></div>${sh.map(r=>`<button data-act="record" data-id="${r.id}" data-cat="1"><span>${esc(d(r,'item')||r.title)}</span><span>${esc(d(r,'with'))}</span><span>${esc(d(r,'consent'))}</span></button>`).join('')}</div>`:'')
 +card('Private reflections',list(refl.sort(byTime),r=>btn(r,`<time>${r.date?fd(r.date):''}</time>${esc(r.title)}<em>${esc(d(r,'mood'))}</em><i class="wlock">${r.access==='Together'?'Shared':'Private'}</i>`),4))
}

M['m-appreciation']=(spec,rs,c)=>{
 const t=c.today,all=rs.filter(r=>['p_thanks','p_message','p_gesture','p_letter'].includes(specOf(r)?.form)),m=t.slice(0,7),thanks=rs.filter(r=>specOf(r)?.form==='p_thanks')
 const letters=F(rs,'Love letters'),contrib=F(rs,'Recognition of individual contributions'),ach=F(rs,'Celebration of personal achievements'),ges=F(rs,'Meaningful gestures'),shared=F(rs,'Shared gratitude reflections'),rem=F(rs,'Appreciation reminders')
 const have=new Set(all.map(r=>r.date));let streak=0,day=have.has(t)?t:addDays(t,-1);while(have.has(day)){streak++;day=addDays(day,-1)}
 const given=c.people.map(p=>[p.name,all.filter(r=>sameN(d(r,'from'),p.name)||(!d(r,'from')&&sameN(r.owner,p.name))).length])
 const wall=[...thanks,...F(rs,'Appreciation messages')].sort(byTime)
 return tiles([[String(all.filter(r=>r.date?.startsWith(m)).length),'Expressions this month'],[String(streak),'Day streak',streak>=3?'good':''],[String(letters.length),'Love letters'],[String(ges.length),'Meaningful gestures'],[String(ach.filter(r=>d(r,'celebrate')!=='Yes').length),'Achievements to celebrate']])
 +card('Appreciation wall',wall.length?`<div class="wwall">${wall.slice(0,8).map(r=>btn(r,`<blockquote>${esc(r.notes||r.title)}</blockquote><footer>${esc(d(r,'from')||r.owner)} → ${esc(d(r,'to'))}<time>${r.date?fd(r.date):''}</time></footer>`)).join('')}</div>`:'')
 +card('Who is appreciating whom',bars(given,x=>x+' sent'))
 +card('Love letters',list(letters.sort(byTime),r=>btn(r,`<time>${esc(d(r,'occasion'))}</time>${esc(r.title)}<em>${esc(d(r,'from'))} → ${esc(d(r,'to'))}${d(r,'sealed')&&d(r,'sealed')!=='Delivered'?' · sealed until '+esc(d(r,'sealed')):''}</em>`)))
 +card('Contributions and achievements',list([...contrib,...ach].sort(byTime),r=>btn(r,`<time>${esc(d(r,'person'))}</time>${esc(r.title)}<em>${esc(d(r,'impact')||d(r,'achievement'))}</em>`,'ok'),6))
 +card('Gestures',list(ges.sort(byTime),r=>btn(r,`<time>${r.date?fd(r.date):''}</time>${esc(r.title)}<em>${esc(d(r,'from'))} → ${esc(d(r,'to'))}</em>`),5))
 +card('Shared gratitude',list(shared.sort(byTime),r=>btn(r,`<time>${r.date?fd(r.date):''}</time>${esc(r.title)}<em>${esc(d(r,'theme'))}</em>`),4))
 +card('Reminders',list(rem.map(r=>({...r,date:nextOf({...r,data:{...r.data,freq:d(r,'freq')}},t)||r.date})).sort(byDate),r=>dateBtn(r,d(r,'freq')+' · '+d(r,'idea'))))
}

M['m-retreats']=(spec,rs,c)=>{
 const t=c.today,pl=rs.filter(r=>specOf(r)?.form==='r_plan').sort(byDate),cur=pl.find(r=>r.date>=t&&d(r,'stage')!=='Completed')||pl.filter(r=>d(r,'stage')!=='Completed').sort(byDate).reverse()[0]||pl[0]
 const of=(f,r)=>F(rs,f).filter(x=>!r||sameN(d(x,'retreat'),r.title))
 const STAGES=['Dreaming','Planning','Booked','Completed']
 const bud=cur?of('Retreat budgeting',cur):[],planned=sum(bud,r=>num(d(r,'planned'))),actual=sum(bud,r=>num(d(r,'actual')))
 const lessons=F(rs,'Lessons and reflections'),commits=F(rs,'Post-retreat commitments'),fu=F(rs,'Follow-up action tracking'),res=F(rs,'Retreat resources')
 return tiles([[String(pl.filter(r=>d(r,'stage')!=='Completed').length),'Retreats planned'],[cur?.date?String(Math.max(0,diff(cur.date,t))):'—','Days to next retreat'],[money(planned),'Budgeted'],[money(actual),'Spent so far',actual>planned&&planned?'bad':''],[String(commits.filter(open).length+fu.filter(open).length),'Open commitments',commits.some(open)?'warn':'good']])
 +(cur?card('Our next retreat: '+cur.title,`<div class="wladder">${STAGES.map(s=>`<div class="${STAGES.indexOf(s)<=STAGES.indexOf(d(cur,'stage'))?'wdone':''}"><b>${s}</b></div>`).join('')}</div><p class="wnote">${esc(d(cur,'kind'))} · ${esc(d(cur,'theme'))} · ${num(d(cur,'nights'))} nights · ${cur.date?fd(cur.date):'date to be set'}</p>${btn(cur,'Open retreat plan →')}`):'')
 +card('Objectives',list(of('Retreat objectives',cur),r=>btn(r,`<time>${esc(d(r,'met')||'Not yet')}</time>${esc(r.title)}<em>${esc(d(r,'measure'))}</em>`)))
 +card('Destination and accommodation',list(of('Retreat destination and accommodation',cur),r=>dateBtn(r,d(r,'place')+' · '+d(r,'lodging')+' · '+d(r,'conf'))))
 +card('Budget',bud.length?bars(bud.map(r=>[d(r,'cat')+' · '+r.title,num(d(r,'actual'))||num(d(r,'planned'))]),money)+meter(pct(actual,planned),actual>planned?'bad':''):'')
 +card('Itinerary',(()=>{const it=of('Retreat itineraries',cur).sort((a,b)=>(a.date||'').localeCompare(b.date||'')||d(a,'time').localeCompare(d(b,'time')));return it.length?[...groupBy(it,r=>r.date)].map(([k,a])=>`<h6>${k&&k!=='—'?fd(k,true):'Day'}</h6>`+list(a,r=>btn(r,`<time>${esc(d(r,'time'))}</time>${esc(r.title)}<em>${esc(d(r,'place'))}</em>`),12)).join(''):''})())
 +card('Sessions and reflection exercises',list([...of('Activity and session planning',cur),...of('Discussion topics and reflection exercises',cur)].sort(byDate),r=>dateBtn(r,r.feature+' · '+(d(r,'lead')||d(r,'exercise'))),8))
 +card('Resources',list(res,r=>btn(r,`<time>${esc(d(r,'kind'))}</time>${esc(r.title)}<em>${esc(d(r,'source'))}</em>`),5))
 +card('Lessons and reflections',list(lessons.sort(byTime),r=>btn(r,`<time>${esc(d(r,'who'))}</time>${esc(r.title)}<em>${esc(d(r,'apply'))}</em>`),5))
 +card('Post-retreat commitments and follow-up',list([...commits,...fu].filter(open).sort(byDate),r=>dateBtn(r,(d(r,'who')||d(r,'owner2'))+' · '+d(r,'retreat'))))
}

M['m-commit']=(spec,rs,c)=>{
 const t=c.today,cs=rs.filter(r=>/^cm\d$/.test(specOf(r)?.form||'')),log=F(rs,'Progress tracking'),rev=F(rs,'Commitment review and renewal'),act=cs.filter(open)
 const kept=log.filter(r=>d(r,'kept')==='Kept').length,partly=log.filter(r=>d(r,'kept')==='Partly').length
 const rate=log.length?Math.round(100*(kept+partly/2)/log.length):0,due=cs.filter(r=>r.date&&diff(r.date,t)<=30&&open(r)),mut=cs.filter(r=>r.feature==='Mutual relationship commitments')
 const kinds=[...groupBy(cs,r=>r.feature.replace(' commitments',''))].map(([k,a])=>[k,a.length])
 return `<div class="wsplit">${ring(rate)}<div>${tiles([[String(act.length),'Active commitments'],[log.length?rate+'%':'—','Kept, as logged'],[String(mut.filter(r=>r.status!=='Complete').length),'Mutual, awaiting agreement',mut.some(r=>r.status!=='Complete')?'warn':'good'],[String(due.length),'Reviews due in 30 days',due.length?'warn':'good']])}</div></div>`
 +card('By person',`<div class="wtable wload"><div class="wth"><b>Person</b><b>Active</b><b>Progress</b><b>Kept</b></div>${c.people.map(p=>{const mine=act.filter(r=>sameN(d(r,'person'),p.name)),l=log.filter(r=>sameN(d(r,'person'),p.name)),k=l.filter(r=>d(r,'kept')==='Kept').length;return `<div class="wtr"><span>${esc(p.name)}</span><span>${mine.length}</span><span>${mine.length?Math.round(avg(mine.map(r=>num(d(r,'progress')))))+'%':'—'}</span><span>${l.length?pct(k,l.length)+'%':'—'}</span></div>`}).join('')}</div>`)
 +card('Commitments by kind',kinds.length?bars(kinds,x=>x):'')
 +card('Our commitments',list(act.sort(byDate),r=>btn(r,`<time>${esc(d(r,'freq'))}</time>${esc(r.title)}<em>${esc(d(r,'person'))} · ${esc(r.feature.replace(' commitments',''))} · ${num(d(r,'progress'))}%</em>${meter(num(d(r,'progress')))}`),10))
 +card('Recent follow-through',list(log.sort(byDate).reverse(),r=>btn(r,`<time>${esc(d(r,'kept'))}</time>${esc(d(r,'commitment')||r.title)}<em>${esc(d(r,'person'))}${d(r,'note')?' · '+esc(d(r,'note')):''}</em>`,d(r,'kept')==='Kept'?'ok':d(r,'kept')==='Missed'?'bad':''),6))
 +card('Reviews and renewals',list([...rev,...due].sort(byDate),r=>dateBtn(r,d(r,'outcome')||'Due for review'),6))
}

M['m-dashboard']=(spec,rs,c)=>{
 const t=c.today,all=c.everything.filter(r=>r.category===1),sp=r=>specOf(r)?.form||''
 const vis=all.filter(r=>r.feature==='Marriage vision and mission statements'&&d(r,'stype')==='Vision').sort(byTime)[0],goals=all.filter(r=>sp(r)==='v_goal'&&open(r))
 const mil=all.filter(r=>['ms_celebrate','ms_anniv'].includes(sp(r))&&r.date>=t).sort(byDate)
 const dn=all.filter(r=>['d_night','d_surprise'].includes(sp(r))&&r.date>=t&&!['Done','Cancelled'].includes(d(r,'stage'))).sort(byDate)
 const ck=all.filter(r=>sp(r)==='k_sched').map(r=>({...r,date:nextOf(r,t)})).sort(byDate)
 const as=ASSESS.map(([f,label])=>{const a=all.filter(r=>r.feature===f&&d(r,'space')==='Joint').sort(byTime)[0]||all.filter(r=>r.feature===f).sort(byTime)[0];return a?[label,score(a)]:null}).filter(Boolean)
 const cm=all.filter(r=>/^cm\d$/.test(sp(r))&&open(r)),mut=cm.filter(r=>r.status!=='Complete'&&r.feature==='Mutual relationship commitments')
 const ap=all.filter(r=>sp(r)==='n_appt'&&r.date>=t&&d(r,'stage')==='Booked').sort(byDate),ret=all.filter(r=>sp(r)==='r_plan'&&d(r,'stage')!=='Completed').sort(byDate)[0]
 const app=all.filter(r=>['p_thanks','p_message'].includes(sp(r))&&r.access==='Together').sort(byTime),mem=all.filter(r=>sp(r)==='ms_memory'&&r.access==='Together').sort(byTime)
 const rem=all.filter(r=>open(r)&&r.remind&&r.date&&r.date<=addDays(t,7)).sort(byDate)
 const yr=all.filter(r=>r.feature==='Annual marriage review').sort(byTime)[0]
 const avgP=goals.length?Math.round(sum(goals,r=>num(d(r,'progress')))/goals.length):0
 return `<div class="wvision"><div><small>Our marriage vision</small><p>${esc(vis?.notes||'Write a shared vision to begin.')}</p></div><div><small>Annual marriage review</small><p>${yr?esc(yr.notes||yr.title):'Add your annual review in the Dashboard module.'}</p></div></div>`
 +tiles([[String(goals.length),'Active goals'],[String(dn.length),'Date nights ahead'],[String(mut.length),'Mutual commitments outstanding',mut.length?'warn':'good'],[String(ap.length),'Counselling sessions ahead'],[String(rem.length),'Reminders this week',rem.length?'warn':'good']])
 +`<div class="wgrid2">`
 +card('Vision and goal progress',`<div class="wsplit">${ring(avgP)}<div>${bars(goals.slice(0,5).map(r=>[r.title,num(d(r,'progress'))]),x=>x+'%')}</div></div>`)
 +card('Upcoming milestones',list(mil,r=>dateBtn(r,r.feature),4)||empty('None soon.'))
 +card('Upcoming date nights',list(dn,r=>dateBtn(r,d(r,'venue')),4)||empty('Plan one.'))
 +card('Scheduled check-ins',list(ck,r=>dateBtn(r,d(r,'cadence')+' · '+d(r,'time')),3)||empty('Set a check-in rhythm.'))
 +card('Relationship health',as.length?bars(as.map(([l,v])=>[l,v*20,v<3?'bad':'']),x=>Math.round(x/20*10)/10+'/5'):'')
 +card('Outstanding mutual commitments',list(mut.sort(byDate),r=>dateBtn(r,d(r,'person')),4)||empty('All agreed.'))
 +card('Counselling ahead',list(ap,r=>dateBtn(r,d(r,'provider')),3)||empty('None booked.'))
 +card('Retreat',ret?btn(ret,`<strong>${esc(ret.title)}</strong><em>${esc(d(ret,'stage'))} · ${ret.date?fd(ret.date):'date to be set'}</em>`):'')
 +card('Recent appreciation',list(app,r=>btn(r,`<time>${esc(d(r,'from'))}</time>${esc((r.notes||r.title).slice(0,90))}<em>to ${esc(d(r,'to'))}</em>`),4))
 +card('Shared memories',list(mem,r=>btn(r,`<time>${esc(d(r,'kind'))}</time>${esc(r.title)}<em>${esc(d(r,'place'))}</em>`),3))
 +card('Reminders and notifications',list(rem,r=>dateBtn(r,r.feature),6)||empty('No reminders due this week.'))
 +`</div>`
 +card('Reports',`<div class="wreports"><button data-act="export">Export all marriage records (CSV)</button><button data-act="together">View together</button><button data-act="go" data-id="1" data-m="0">Assessments</button><button data-act="go" data-id="13" data-m="0">Commitments</button><button data-act="print">Print</button></div>`)
}

const prevModule=hooks.module
hooks.module=(spec,rs,c)=>spec.cat===1?`<div class="wb">${(M[spec.view]||(()=>''))(spec,rs,c)}</div>`:prevModule(spec,rs,c)
export {MAR_ACCESS}
