// Health and Wellness: hooks and views for the 21 modules.
// This portal coordinates and records. It does not diagnose, treat or score anyone’s health.
import {hooks,esc,tiles,card,bars,meter,empty,fd,rel,addDays,groupBy,sum,open,diff,num,monthKey,monthsBack,cols,specOf,d,FM,money,byDate,btn,lock,dateBtn,sameN,note,V,privacyNote,tbl} from './finlib.js'
import {steps} from './workbench.js'
import './spiviews.js'

const prevStatus=hooks.status,prevMeta=hooks.meta,prevActions=hooks.actions,prevApply=hooks.apply
const GOOD=['Attended','Given','Done','Paid','Approved','Reached','Seen','Supported','Complete','Connected','Receiving','Decided','Booked','Confirmed','Taken']
const BAD=['Missed','Denied','Cancelled']
const FINAL={Attended:1,Missed:1,Cancelled:1,Given:1,Done:1,Paid:1,Denied:1,Reached:1,Seen:1,Supported:1,Finished:1,Complete:1,Decided:1,Receiving:1}
const stageField=spec=>spec.fields.find(f=>f.o&&['stage','state'].includes(f.k))
const isStock=spec=>spec.o?.xk==='stock'
const stockState=(r,t)=>{const q=num(d(r,'qty')),m=d(r,'min'),ex=d(r,'expiry');if(ex){const n=diff(ex,t);if(n<0)return ['Expired','bad'];if(n<=60)return ['Expires in '+n+'d','warn']}if(m!==''&&q<=num(m))return [q===0?'Out of stock':'Low stock','bad'];return ['In stock','ok']}

hooks.status=(spec,r,t)=>{
 if(r.category!==6)return prevStatus(spec,r,t)
 if(isStock(spec))return stockState(r,t)
 if(spec.act==='stage'){const sk=stageField(spec);if(sk){const v=d(r,sk.k)||sk.o[0];return [v,GOOD.includes(v)?'ok':BAD.includes(v)?'bad':'warn']}}
 const f=spec.form
 if(f==='h_rx_refill'&&open(r)&&r.date&&diff(r.date,t)<=7)return ['Refill soon','warn']
 if(f==='h_mh_lab'||f==='h_hx_bill')return d(r,'flag')==='Needs follow-up'?['Needs follow-up','warn']:prevStatus(spec,r,t)
 if(f==='h_rx_adh'){const v=d(r,'taken');return [v,v==='Taken'?'ok':v==='Missed'?'bad':'warn']}
 if(f==='h_hp_all'||f==='h_em_all'){const v=d(r,'severity');return [v,v==='Severe'?'bad':v==='Moderate'?'warn':'']}
 if(spec.o?.fin&&r.access!=='Together')return ['Private','']
 return prevStatus(spec,r,t)
}
hooks.meta=(spec,r,t)=>{
 if(r.category!==6)return prevMeta(spec,r,t)
 const out=[],skip=new Set(['steps','notes','notes2','detail','summary','entry','story','body','prep','plan','reflection','observation','finding','advice','instruction','directive','reasons'])
 if(isStock(spec)){return [d(r,'qty')+(d(r,'min')!==''?' of min '+d(r,'min'):''),d(r,'loc'),d(r,'expiry')&&'expires '+fd(d(r,'expiry'))].filter(Boolean).join(' · ')}
 for(const f of spec.fields){
  if(out.length>=4)break
  const v=d(r,f.k);if(!v||skip.has(f.k)||f.t==='textarea'||f.k==='who')continue
  if(f.t==='checklist'){const s=steps(v);if(s.length)out.push(s.filter(x=>x.done).length+' of '+s.length+' steps');continue}
  if(f.t==='money')out.push(f.l+' '+money(v));else if(f.t==='number')out.push(f.l+' '+v);else if(f.t==='date')out.push(f.l+' '+fd(v));else out.push(v)
 }
 if(r.date&&spec.dated&&open(r))out.push(rel(r.date,t));else if(r.date&&!spec.dated)out.push(fd(r.date))
 const w=d(r,'who');out.unshift(w||r.owner)
 return out.filter(Boolean).join(' · ')+(r.access==='Together'?' · Shared':' · Private')
}
hooks.actions=(spec,r,t,c)=>{
 if(r.category!==6)return prevActions(spec,r,t,c)
 const a=prevActions(spec,r,t,c).filter(x=>!['ratify','approve','closedec'].includes(x.a))
 if(isStock(spec))a.push({a:'minus',label:'Use one',any:1},{a:'restock',label:'Restock',tone:'go',any:1,ask:{label:'Quantity added',type:'number',value:''}})
 if(/^h_(in_prem|hx_bill)$/.test(spec.form)&&open(r)&&spec.form==='h_in_prem')a.push({a:'paid',label:'Mark paid',tone:'go',any:1})
 const mine=c?.viewer&&(sameN(r.owner,c.viewer)||!r.owner)
 if(mine&&r.access!=='Together')a.push({a:'share',label:'Share with the family',tone:'go'})
 if(mine&&r.access==='Together'&&!isStock(spec))a.push({a:'unshare',label:'Make private'})
 return a
}
hooks.apply=(spec,r,act,arg,t,c)=>{
 if(r.category!==6)return prevApply(spec,r,act,arg,t,c)
 if(act==='share')return {access:'Together',data:{_sharedOn:t,_sharedBy:c?.viewer||''}}
 if(act==='unshare')return {access:'Private',data:{_sharedOn:''}}
 if(act==='restock'){const n=num(arg);if(n<=0)return {error:'Enter how many were added.',data:{}};return {data:{qty:String(num(d(r,'qty'))+n),_restocked:t}}}
 if(act==='paid'&&spec.form==='h_in_prem')return {status:'Complete',data:{paid:'Yes',_paidOn:t}}
 const out=prevApply(spec,r,act,arg,t,c)
 if(out&&!out.error&&/^set:stage:/.test(act)){const v=act.split(':').slice(2).join(':');if(FINAL[v])out.status='Complete';else out.status='Active'}
 return out
}

// ---------- helpers ----------
const A=c=>c.everything.filter(r=>r.category===6)
const F6=(all,...bases)=>all.filter(r=>{const f=FM(r).replace(/^h_/,'');return bases.some(b=>f===b||f.startsWith(b+'_'))})
const X=(all,...forms)=>all.filter(r=>forms.includes(FM(r).replace(/^h_/,'')))
const ol=(items,fn,n=8)=>items.length?`<div class="wagenda">${items.slice(0,n).map(fn).join('')}</div>`:''
const cnt=(rs,f)=>[...groupBy(rs,f)].map(([k,a])=>[k||'Unspecified',a.length]).sort((a,b)=>b[1]-a[1])
const up=(rs,t)=>rs.filter(r=>open(r)&&r.date&&r.date>=t).sort(byDate)
const recent=rs=>[...rs].sort((a,b)=>(b.date||'').localeCompare(a.date||''))
const who=r=>d(r,'who')||d(r,'person')||d(r,'caregiver')||d(r,'owner2')||r.owner||''
const sb=(r,sub,cls)=>dateBtn(r,sub,cls)
const sub=(r,...ks)=>ks.map(k=>d(r,k)).filter(Boolean).join(' · ')
const link=(label,id,m)=>`<button data-act="go" data-id="${id}"${m!==undefined?` data-m="${m}"`:''}>${esc(label)}</button>`
const linksCard=(title,items)=>card(title,`<div class="wreports">${items.join('')}</div>`)
const clip=(s,n=110)=>{s=String(s||'');return s.length>n?s.slice(0,n-1)+'…':s}
const prog=(r,k='steps')=>{const s=steps(d(r,k));return s.length?s.filter(x=>x.done).length+'/'+s.length+' steps':''}
const yr=t=>t.slice(0,4)
const amt=r=>num(d(r,'amount'))
const ORCHARD='https://orchard-iota-blue.vercel.app'
const AGE=dob=>{if(!dob)return null;const b=new Date(dob+'T12:00:00'),n=new Date();let a=n.getFullYear()-b.getFullYear();if(n<new Date(n.getFullYear(),b.getMonth(),b.getDate()))a--;return a}
const expR=all=>all.filter(r=>specOf(r)?.o?.hcat&&amt(r))
const SAFE='This portal organises health information and reminders. It does not diagnose, treat or replace your clinician’s advice. In an emergency call your local emergency number.'
const mi=(all,hs)=>all.filter(r=>hs.includes(FM(r).replace(/^h_/,'')))
const kids=c=>c.people.filter(p=>/child|teen/i.test(p.role)).map(p=>p.name)
const orchard=(c,all)=>card('Children’s health · ORCHARD',`<p class="wnote">Child development, paediatric care and health milestones live in ORCHARD. Authorised summaries appear here. Parents see their children’s records. Teens’ mental and reproductive health stay private to them.</p>${kids(c).map(k=>`<div class="wrow"><b>${esc(k)}</b><span>${all.filter(r=>sameN(who(r),k)).length} records visible · ${X(all,'vg','vg_child','vg_adult','vg_travel').filter(r=>sameN(who(r),k)).length} vaccinations</span></div>`).join('')}<p><a class="wlink" href="${ORCHARD}" target="_blank" rel="noopener">Open ORCHARD ↗</a></p>`)

// ---------- 1 profiles ----------
V['h-profiles']=(spec,rs,c)=>{
 const all=A(c),t=c.today,hp=F6(all,'hp'),prof=X(all,'hp'),cond=X(all,'hp_cond'),al=X(all,'hp_all'),meds=X(all,'hp_med')
 return tiles([[String(prof.length),'Profiles you can see'],[String(cond.filter(r=>d(r,'status')!=='Resolved').length),'Ongoing conditions'],[String(al.length),'Allergies noted'],[String(al.filter(r=>d(r,'severity')==='Severe').length),'Severe allergies',al.some(r=>d(r,'severity')==='Severe')?'warn':'good'],[String(meds.filter(r=>d(r,'status')==='Active').length),'Current medications']])
 +card('Profiles',ol(prof,r=>sb(r,`${d(r,'who')}${AGE(d(r,'dob'))!==null?' · age '+AGE(d(r,'dob')):''} · ${d(r,'blood')||'—'} ${d(r,'genotype')} · ${d(r,'height')?d(r,'height')+' cm':''} ${d(r,'weight')?d(r,'weight')+' kg':''}`),8)||empty('Create a profile for each person.'))
 +card('Blood groups',prof.length?bars(cnt(prof,r=>d(r,'blood')),x=>String(x)):'')
 +card('Allergies and sensitivities',ol(al.sort((a,b)=>(d(b,'severity')==='Severe')-(d(a,'severity')==='Severe')),r=>sb(r,`${d(r,'who')} · ${d(r,'allergen')} · ${d(r,'reaction')}`,d(r,'severity')==='Severe'?'bad':''),7))
 +card('Known conditions',ol(cond,r=>sb(r,`${d(r,'who')} · ${d(r,'condition')} · ${d(r,'status')}`),6))
 +card('Current medications',ol(meds.filter(r=>d(r,'status')==='Active'),r=>sb(r,`${d(r,'who')} · ${d(r,'medicine')} ${d(r,'dose')}`),6))
 +card('Dietary and accessibility needs',ol([...X(all,'hp_diet'),...X(all,'hp_dis')],r=>sb(r,`${d(r,'who')} · ${d(r,'restriction')||d(r,'need')}`),6))
 +card('Providers and insurance',ol([...X(all,'hp_prov'),...X(all,'hp_ins')],r=>sb(r,`${d(r,'who')} · ${d(r,'provider')||d(r,'insurer')} ${d(r,'role')||d(r,'plan')}`),6))
 +card('Emergency contacts',ol(X(all,'hp_emg'),r=>sb(r,`${d(r,'who')} → ${d(r,'contact')} (${d(r,'relation')}) ${d(r,'phone')}`),6))
 +card('Summaries and updates',ol(recent([...X(all,'hp_sum'),...X(all,'hp_upd')]),r=>sb(r,clip(d(r,'summary')||d(r,'change'),90)),5))
 +privacyNote('Health profiles are private to the person they describe. Parents can see their children’s profiles. Switch “Viewing as” to check what each person sees.')
 +note(SAFE)
}

// ---------- 2 history ----------
const HIST=['mh','mh_cond','mh_dx','mh_surg','mh_hosp','mh_proc','mh_lab','mh_img','mh_tx','mh_rx','mh_comp','mh_rec','mh_rep','mh_time']
V['h-history']=(spec,rs,c)=>{
 const all=A(c),t=c.today,h=mi(all,HIST),lab=X(all,'mh_lab')
 return tiles([[String(h.length),'Records'],[String(X(all,'mh_surg').length),'Surgeries'],[String(X(all,'mh_hosp').length),'Hospital stays'],[String(lab.length),'Lab results'],[String(lab.filter(r=>d(r,'flag')==='Needs follow-up').length),'Needing follow-up',lab.some(r=>d(r,'flag')==='Needs follow-up')?'warn':'good']])
 +card('Chronological timeline',h.length?`<div class="wtimeline">${recent(h).slice(0,14).map(r=>`<button data-act="record" data-id="${r.id}" data-cat="6"><time>${r.date?fd(r.date):'—'}</time><b>${esc(r.title)}</b><em>${esc(sub(r,'who','facility','clinician'))}</em></button>`).join('')}</div>`:empty('The timeline fills as records are added.'))
 +card('By kind',h.length?bars(cnt(h,r=>r.feature),x=>String(x)):'')
 +card('By person',h.length?bars(cnt(h,r=>d(r,'who')),x=>String(x)):'')
 +card('Results to follow up',ol(lab.filter(r=>d(r,'flag')==='Needs follow-up'),r=>sb(r,sub(r,'who','test','result')),5)||empty('No results are waiting.'))
 +card('Hospital stays and surgery',ol(recent([...X(all,'mh_hosp'),...X(all,'mh_surg')]),r=>sb(r,sub(r,'who','hospital','outcome')),5))
 +card('Imaging',ol(recent(X(all,'mh_img')),r=>sb(r,sub(r,'who','imaging','area')),4))
 +card('Reports and documents',ol(recent(X(all,'mh_rep')),r=>sb(r,sub(r,'who','doctype','from')),5))
 +note(SAFE)
}

// ---------- 3 appointments ----------
const APF=['ap','ap_pc','ap_sp','ap_den','ap_vis','ap_th','ap_lab']
V['h-appts']=(spec,rs,c)=>{
 const all=A(c),t=c.today,ap=mi(all,APF),next=up(ap.filter(r=>!['Cancelled','Missed'].includes(d(r,'stage'))),t),wk=next.filter(r=>r.date<=addDays(t,7)),mo=next.filter(r=>r.date<=addDays(t,30))
 return tiles([[String(wk.length),'This week'],[String(mo.length),'Next 30 days'],[String(X(all,'aprep').filter(open).length),'Preparations open'],[String(X(all,'apref').filter(open).length),'Referrals open'],[String(X(all,'apfu').filter(open).length),'Follow-ups due']])
 +card('Calendar',ol(next,r=>sb(r,`${d(r,'who')} · ${d(r,'atype')} · ${d(r,'provider')} · ${d(r,'time')}`),9)||empty('No appointments booked.'))
 +card('By type',ap.length?bars(cnt(ap.filter(open),r=>d(r,'atype')),x=>String(x)):'')
 +card('By person',ap.length?bars(cnt(ap.filter(open),r=>d(r,'who')),x=>String(x)):'')
 +card('Preparation checklists',ol(X(all,'aprep').filter(open).sort(byDate),r=>sb(r,sub(r,'who','appointment')+' · '+prog(r,'steps')),5))
 +card('Referrals',ol(X(all,'apref').filter(open),r=>sb(r,sub(r,'who','to','stage')),5))
 +card('Follow-ups',ol(X(all,'apfu').filter(open).sort(byDate),r=>sb(r,sub(r,'who','appointment','provider')),5))
 +card('Appointment notes',ol(recent(X(all,'apnote')),r=>sb(r,sub(r,'who','appointment')),4))
 +card('Providers',ol(X(all,'approv'),r=>sb(r,sub(r,'provider','phone')),4))
 +card('History',ol(recent(X(all,'aphist')),r=>sb(r,sub(r,'who','provider','outcome')),5))
}

// ---------- 4 medication ----------
const MEDF=['rx','rx_pres','rx_otc','rx_vit']
V['h-meds']=(spec,rs,c)=>{
 const all=A(c),t=c.today,m=mi(all,MEDF).filter(r=>d(r,'stage')!=='Finished'),inv=X(all,'rx_inv'),ref=X(all,'rx_refill').filter(open)
 const low=inv.filter(r=>d(r,'min')!==''&&num(d(r,'qty'))<=num(d(r,'min'))),exp=inv.filter(r=>d(r,'expiry')&&diff(d(r,'expiry'),t)<=60)
 const adh=X(all,'rx_adh').filter(r=>r.date>addDays(t,-7)&&r.date<=t),ct=k=>adh.filter(r=>d(r,'taken')===k).length
 const spend=sum([...X(all,'rx_spend')].filter(r=>monthKey(r.date)===monthKey(t)),amt)
 const slots=['Morning','Midday','Evening','Night','With meals','As needed']
 return tiles([[String(m.length),'Active medicines'],[String(ref.filter(r=>r.date<=addDays(t,14)).length),'Refills due in 14 days',ref.some(r=>r.date<=addDays(t,14))?'warn':'good'],[String(low.length),'Low supply',low.length?'warn':'good'],[String(exp.length),'Expiring within 60 days',exp.length?'warn':'good'],[money(spend),'Spent this month']])
 +card('Daily schedule',`<div class="wboard wb3">${slots.slice(0,4).map(s=>`<div class="wcol"><h6>${s} <b>${m.filter(r=>d(r,'schedule')===s).length}</b></h6>${m.filter(r=>d(r,'schedule')===s).map(r=>btn(r,`${esc(d(r,'medicine')||r.title)}<em>${esc(d(r,'who'))} · ${esc(d(r,'dose'))}</em>`)).join('')||'<p>None</p>'}</div>`).join('')}</div>`)
 +card('Refills',ol(ref.sort(byDate),r=>sb(r,sub(r,'who','medicine','pharmacy')),6)||empty('No refills due.'))
 +card('Supply and expiry',ol([...low,...exp.filter(r=>!low.includes(r))],r=>sb(r,sub(r,'who','medicine')+' · '+d(r,'qty')+' left'+(d(r,'expiry')?' · expires '+fd(d(r,'expiry')):''),'warn'),6)||empty('Supplies look fine.'))
 +card('Doses logged this week',adh.length?`<p>${ct('Taken')} taken · ${ct('Late')} late · ${ct('Missed')} missed</p>`+bars(cnt(adh,r=>d(r,'who')),x=>x+' logged'):empty('Log doses to see the week.'))
 +card('Side effects',ol(recent(X(all,'rx_side')),r=>sb(r,sub(r,'who','medicine','symptom','severity')),4))
 +card('Medication allergies',ol(X(all,'rx_allergy'),r=>sb(r,sub(r,'who','medicine','reaction','severity'),d(r,'severity')==='Severe'?'bad':''),4))
 +card('Pharmacies',ol(X(all,'pharm'),r=>sb(r,sub(r,'phone','hours')+(d(r,'delivery')==='Yes'?' · delivers':'')),4))
 +card('Prescribers',ol(X(all,'rx_phys'),r=>sb(r,sub(r,'who','medicine','prescriber')),4))
 +card('History',ol(recent(X(all,'rx_hist')),r=>sb(r,sub(r,'who','medicine','reason')),4))
 +note('Always follow your prescriber’s instructions. This list is a record, not medical advice.')
}

// ---------- 5 vaccination ----------
const VGF=['vg','vg_child','vg_adult','vg_travel'],VDF=['vd','vd_routine','vd_travel']
V['h-vax']=(spec,rs,c)=>{
 const all=A(c),t=c.today,g=mi(all,VGF),du=mi(all,VDF).filter(open),over=du.filter(r=>r.date&&r.date<t)
 const ppl=[...new Set(g.map(r=>d(r,'who')))]
 return tiles([[String(g.length),'Vaccinations recorded'],[String(du.length),'Due or booked'],[String(over.length),'Overdue',over.length?'bad':'good'],[String(X(all,'vx_boost').filter(open).length),'Boosters ahead'],[String(X(all,'vx_react').length),'Reactions recorded']])
 +(over.length?`<div class="walert bad"><b>Overdue</b> ${over.slice(0,4).map(r=>esc(sub(r,'who','vaccine'))).join(' · ')}</div>`:'')
 +card('Coming up',ol(du.sort(byDate),r=>sb(r,sub(r,'who','vaccine','dose','provider')+' · '+d(r,'stage'),r.date<t?'bad':''),8)||empty('Nothing due.'))
 +card('Recorded by person',ppl.length?bars(cnt(g,r=>d(r,'who')),x=>x+' recorded'):'')
 +card('Recent vaccinations',ol(recent(g),r=>sb(r,sub(r,'who','vaccine','dose','manufacturer')),7))
 +card('Boosters',ol(X(all,'vx_boost').filter(open).sort(byDate),r=>sb(r,sub(r,'who','vaccine')),5))
 +card('Outstanding records',ol(X(all,'vx_out').filter(open),r=>sb(r,sub(r,'who','vaccine','reason')),4))
 +card('Certificates',ol(X(all,'vx_cert'),r=>sb(r,sub(r,'who','vaccine','certno')),5))
 +card('Reactions',ol(X(all,'vx_react'),r=>sb(r,sub(r,'who','vaccine','reaction','severity')),4))
 +card('Providers and manufacturers',ol([...X(all,'vx_prov'),...X(all,'vx_mfr')],r=>sb(r,sub(r,'provider','vaccine','manufacturer')),5))
 +orchard(c,all)
 +note('Check your national immunisation schedule with your clinician. Dates here are reminders you enter.')
}

// ---------- 6 insurance ----------
V['h-ins']=(spec,rs,c)=>{
 const all=A(c),t=c.today,pol=X(all,'in_pol'),cl=X(all,'in_claim'),st=['Submitted','In review','Approved','Paid','Denied']
 const claimed=sum(cl,r=>num(d(r,'claimed'))),back=sum(X(all,'in_reimb'),amt),oop=sum(X(all,'in_oop').filter(r=>(r.date||'').startsWith(yr(t))),amt)
 const ren=pol.filter(r=>r.date).sort(byDate)
 return tiles([[String(pol.length),'Policies'],[String(ren.filter(r=>diff(r.date,t)>=0&&diff(r.date,t)<=90).length),'Renewing in 90 days',ren.some(r=>diff(r.date,t)<=90&&diff(r.date,t)>=0)?'warn':'good'],[String(cl.filter(open).length),'Open claims'],[money(claimed),'Claimed'],[money(oop),'Out of pocket this year']])
 +card('Policies and renewals',ol(ren,r=>sb(r,`${d(r,'insurer')} · ${d(r,'plan')} · ${money(d(r,'premium'))} ${d(r,'freq').toLowerCase()}`,diff(r.date,t)<=30?'warn':''),5)||empty('Add a policy.'))
 +card('Claims',`<div class="wboard wb4">${st.map(s=>`<div class="wcol"><h6>${s} <b>${cl.filter(r=>(d(r,'stage')||'Submitted')===s).length}</b></h6>${cl.filter(r=>(d(r,'stage')||'Submitted')===s).map(r=>btn(r,`${esc(r.title)}<em>${esc(d(r,'who'))} · ${money(d(r,'claimed'))}</em>`)).join('')||'<p>None</p>'}</div>`).join('')}</div>`)
 +card('Claimed and reimbursed',`<div class="wbvr"><div><span>Reimbursed of claimed</span>${meter(claimed?Math.min(100,Math.round(100*back/claimed)):0)}<b>${money(back)} of ${money(claimed)}</b></div></div>`)
 +card('Premiums',ol(X(all,'in_prem').filter(open).sort(byDate),r=>sb(r,`${d(r,'policy')} · ${money(d(r,'amount'))}`),5)||empty('No premiums waiting.'))
 +card('Deductibles',X(all,'in_ded').length?`<div class="wbvr">${X(all,'in_ded').map(r=>{const p=num(d(r,'deductible'))?Math.round(100*num(d(r,'met'))/num(d(r,'deductible'))):0;return `<button data-act="record" data-id="${r.id}" data-cat="6"><span>${esc(d(r,'policy'))} ${esc(d(r,'year'))}</span>${meter(Math.min(100,p))}<b>${money(d(r,'met'))} of ${money(d(r,'deductible'))}</b></button>`}).join('')}</div>`:'')
 +card('Dependants',ol(X(all,'in_dep'),r=>sb(r,sub(r,'dependant','relation','memberid')),6))
 +card('Benefits and exclusions',ol([...X(all,'in_ben'),...X(all,'in_cov')],r=>sb(r,sub(r,'kind','item','limit','cover')),6))
 +card('Network',ol(X(all,'in_net'),r=>sb(r,sub(r,'provider','network')),5))
 +card('Correspondence and review',ol(recent([...X(all,'in_corr'),...X(all,'in_rev')]),r=>sb(r,sub(r,'policy','from','finding')),4))
 +linksCard('Finance',[link('See premiums and out-of-pocket in Family Finance',2,1)])
}

// ---------- 7 screenings ----------
const SCF=['sc','sc_sched','sc_annual','sc_den','sc_vis','sc_bp','sc_glu','sc_chol','sc_cancer','sc_repro','sc_hear','sc_bone','sc_gen']
V['h-screen']=(spec,rs,c)=>{
 const all=A(c),t=c.today,sc=mi(all,SCF),du=sc.filter(open),over=du.filter(r=>r.date&&r.date<t)
 return tiles([[String(du.length),'Screenings planned'],[String(over.length),'Overdue',over.length?'bad':'good'],[String(sc.filter(r=>d(r,'result')==='Needs follow-up').length),'Need follow-up'],[String(X(all,'sc_fu').filter(open).length),'Follow-ups open'],[String(X(all,'sc_hist').length),'In history']])
 +card('Due next',ol(du.sort(byDate),r=>sb(r,sub(r,'who','stype','provider')+' · '+d(r,'stage'),r.date<t?'bad':''),9)||empty('No screenings planned.'))
 +card('By type',du.length?bars(cnt(du,r=>d(r,'stype')),x=>String(x)):'')
 +card('By person',du.length?bars(cnt(du,r=>d(r,'who')),x=>String(x)):'')
 +card('Eligibility notes',ol(X(all,'sc_elig'),r=>sb(r,sub(r,'who','stype','guideline')+(d(r,'from')?' · from age '+d(r,'from'):'')),5)||note('Eligibility follows published clinical guidelines. Confirm with your clinician.'))
 +card('Results',ol(recent(X(all,'sc_res')),r=>sb(r,sub(r,'who','stype','result')),5))
 +card('Recommendations',ol(recent(X(all,'sc_rec')),r=>sb(r,sub(r,'who','stype','by')),4))
 +card('Follow-ups',ol(X(all,'sc_fu').filter(open).sort(byDate),r=>sb(r,sub(r,'who','stype','action')),4))
 +card('History',ol(recent(X(all,'sc_hist')),r=>sb(r,sub(r,'who','stype','result')),5))
 +note('Screening schedules differ by age, sex and risk. Your clinician decides what is right for you.')
}

// ---------- 8 family medical history ----------
const FMF=['fm','fm_mat','fm_pat','fm_hered','fm_gen','fm_cv','fm_dm','fm_ca','fm_neuro','fm_mh','fm_auto','fm_allergy']
V['h-famhx']=(spec,rs,c)=>{
 const all=A(c),t=c.today,fh=mi(all,FMF)
 return tiles([[String(fh.length),'Family conditions recorded'],[String(fh.filter(r=>d(r,'side')==='Maternal').length),'Maternal side'],[String(fh.filter(r=>d(r,'side')==='Paternal').length),'Paternal side'],[String(X(all,'fm_risk').length),'Clinician-noted risks'],[String(X(all,'fm_consent').filter(r=>d(r,'granted')==='Yes').length),'Sharing consents']])
 +card('Conditions in the family',fh.length?bars(cnt(fh,r=>d(r,'condition')),x=>String(x)):empty('Record what you know. It helps your clinician.'))
 +card('Family tree',ol(X(all,'fm_tree'),r=>sb(r,sub(r,'relation','parents','conditions')),8)||empty('Add relatives to build the tree.'))
 +card('Maternal side',ol(fh.filter(r=>d(r,'side')==='Maternal'),r=>sb(r,sub(r,'person','relation','condition')),6))
 +card('Paternal side',ol(fh.filter(r=>d(r,'side')==='Paternal'),r=>sb(r,sub(r,'person','relation','condition')),6))
 +card('Clinician-identified risks',ol(X(all,'fm_risk'),r=>sb(r,sub(r,'who','risk','by')),5))
 +card('Screening recommendations',ol(X(all,'fm_rec').filter(open),r=>sb(r,sub(r,'who','screening','reason')),5))
 +card('Genetic testing',ol(X(all,'fm_test'),r=>sb(r,sub(r,'who','test','result')),4))
 +card('Consent',ol(X(all,'fm_consent'),r=>sb(r,sub(r,'who','shared','scope')+' · '+(d(r,'granted')==='Yes'?'consented':'not shared')),5))
 +privacyNote('Family medical history is shared only with consent. Entries you add about relatives should be ones they would be comfortable having recorded.')
}

// ---------- 9 mental health ----------
const MCF=['mc_check','mc_mood','mc_stress','mc_anx','mc_jr','mc_trig','mc_sleep','mc_wlb','mc_burn','mc_cope','mc_pref','mc_goal','mc_ther','mc_priv','mc_trend']
const MOODC={'Very low':'#9a3b8a','Low':'#c26ab4','Okay':'#d9d9d9','Good':'#9cd62b','Very good':'#4a9a0a'}
V['h-mind']=(spec,rs,c)=>{
 const all=A(c),t=c.today,mc=mi(all,MCF),mood=X(all,'mc_mood').filter(r=>r.date>addDays(t,-21)).sort(byDate),th=up(X(all,'mc_ther'),t),req=X(all,'mc_req').filter(open)
 return privacyNote('Everything on this page is private to its author. Parents do not see a teenager’s wellbeing records. Only what you choose to share is shown to others.')
 +tiles([[String(mc.length),'Private entries'],[String(X(all,'mc_goal').filter(open).length),'Goals'],[String(th.length),'Sessions ahead'],[String(req.length),'Support requests'],[String(X(all,'mc_cope').length),'Coping strategies']])
 +card('Recent check-ins',ol(recent(X(all,'mc_check')),r=>sb(r,sub(r,'who','feeling','need')),6)||empty('A check-in takes a minute. Be honest and gentle with yourself.'))
 +card('Mood over three weeks',mood.length?`<div class="wmood">${mood.map(r=>`<button data-act="record" data-id="${r.id}" data-cat="6" title="${esc(fd(r.date)+' · '+d(r,'mood'))}" style="background:${MOODC[d(r,'mood')]||'#ddd'}"></button>`).join('')}</div><p class="wnote">Each dot is a day you recorded. This is your own reflection, not a score.</p>`:empty('Record a mood to see your pattern.'))
 +card('Family support requests',ol(req,r=>sb(r,sub(r,'who','request','ask')+' · '+d(r,'stage')),5)||empty('Nobody has asked for support. Anyone can ask here, voluntarily.'))
 +card('Therapy and counselling',ol(th,r=>sb(r,sub(r,'who','provider','kind','time')),5))
 +card('Goals',ol(X(all,'mc_goal').filter(open),r=>sb(r,sub(r,'who')+' · '+prog(r)),4))
 +card('Coping strategies',ol(X(all,'mc_cope'),r=>sb(r,sub(r,'who','helps','works')),5))
 +card('Support preferences',ol(X(all,'mc_pref'),r=>sb(r,sub(r,'who','want')),4))
 +card('Resource library',ol(X(all,'mc_lib'),r=>sb(r,sub(r,'kind','for')),6))
 +card('Professional support',ol(X(all,'mc_dir'),r=>sb(r,sub(r,'kind','phone','hours')),6))
 +note('If you or someone you love may be in danger, contact your local emergency number or a crisis line now. These pages are not a substitute for professional care.')
}

// ---------- 10 fitness ----------
const FWG=['fw','fw_ind','fw_col','fw_act','fw_walk','fw_wt','fw_str','fw_flex','fw_sleep','fw_nut']
V['h-fit']=(spec,rs,c)=>{
 const all=A(c),t=c.today,g=mi(all,FWG).filter(open),ch=X(all,'fw_chal'),hy=X(all,'fw_hyd').filter(r=>r.date===t),gym=X(all,'fw_gym')
 return tiles([[String(g.length),'Active goals'],[String(g.filter(r=>d(r,'scope')==='Family').length),'Family goals'],[String(ch.length),'Challenges'],[String(up(X(all,'fw_work'),t).length),'Workouts planned'],[money(sum(gym,amt)),'Memberships a month']])
 +card('Goals',g.length?`<div class="wbvr">${g.slice(0,8).map(r=>`<button data-act="record" data-id="${r.id}" data-cat="6"><span>${esc(sub(r,'who')+' · '+r.title)}</span>${meter(Math.min(100,num(d(r,'progress'))))}<b>${esc(d(r,'current')||'')}${d(r,'target')?' → '+esc(d(r,'target')):''}</b><em>${num(d(r,'progress'))}%</em></button>`).join('')}</div>`:empty('Set a goal that feels good.'))
 +card('Family challenges',ch.length?`<div class="wbvr">${ch.map(r=>{const p=num(d(r,'target'))?Math.round(100*num(d(r,'done'))/num(d(r,'target'))):0;return `<button data-act="record" data-id="${r.id}" data-cat="6"><span>${esc(d(r,'challenge')||r.title)}</span>${meter(Math.min(100,p))}<b>${d(r,'done')} of ${d(r,'target')} ${esc(d(r,'metric'))}</b><em>${esc(d(r,'members'))}</em></button>`}).join('')}</div>`:'')
 +card('Hydration today',hy.length?`<div class="wbvr">${hy.map(r=>`<button data-act="record" data-id="${r.id}" data-cat="6"><span>${esc(d(r,'who'))}</span>${meter(Math.min(100,num(d(r,'target'))?Math.round(100*num(d(r,'ml'))/num(d(r,'target'))):0))}<b>${d(r,'ml')} of ${d(r,'target')} ml</b></button>`).join('')}</div>`:empty('Log water to see today.'))
 +card('Workouts and routines',ol(up([...X(all,'fw_work'),...X(all,'fw_rout')],t),r=>sb(r,sub(r,'who','workout','routine','time','place')),6))
 +card('Family activities',ol(up(X(all,'fw_rec'),t),r=>sb(r,sub(r,'who','place','time')),4))
 +card('Wearables',ol(X(all,'fw_wear'),r=>sb(r,sub(r,'who','device','state')),4)||note('Connect wearable devices in the integrations record. Sync is recorded here, not automatic.'))
 +card('Equipment and memberships',ol([...X(all,'fw_equip'),...gym],r=>sb(r,sub(r,'item','gym','condition')+(d(r,'amount')?' · '+money(d(r,'amount'))+'/mo':'')),6))
 +card('Progress log',ol(recent(X(all,'fw_prog')),r=>sb(r,sub(r,'who','metric')+' '+d(r,'value')+' '+d(r,'unit')),5))
 +card('Reviews',ol(up(X(all,'fw_rev'),t),r=>sb(r,sub(r,'who')),3))
 +note('Goals are for encouragement. Speak with a clinician before starting a demanding programme or changing your weight.')
}

// ---------- 11 providers ----------
const isProv=r=>/^h_pv/.test(FM(r))&&FM(r)!=='h_pv_hist'
V['h-prov']=(spec,rs,c)=>{
 const all=A(c),t=c.today,pv=all.filter(isProv),fees=pv.filter(r=>num(d(r,'fee')))
 return tiles([[String(pv.length),'Providers'],[String(pv.filter(r=>d(r,'preferred')==='Yes').length),'Preferred'],[String(pv.filter(r=>d(r,'network')==='In network').length),'In network'],[String(cnt(pv,r=>d(r,'ptype')).length),'Kinds of care'],[money(fees.length?sum(fees,r=>num(d(r,'fee')))/fees.length:0),'Average consultation fee']])
 +card('Preferred providers',ol(pv.filter(r=>d(r,'preferred')==='Yes'),r=>sb(r,sub(r,'ptype','phone','speciality')),6)||empty('Mark your favourites as preferred.'))
 +card('By kind',pv.length?bars(cnt(pv,r=>d(r,'ptype')),x=>String(x)):'')
 +card('Directory',pv.length?tbl(['Name','Type','Phone','Fee','Network'],pv.slice(0,24).map(r=>[d(r,'name')||r.title,d(r,'ptype'),d(r,'phone'),d(r,'fee')?money(d(r,'fee')):'—',d(r,'network')])):'')
 +card('Visit history',ol(recent(X(all,'pv_hist')),r=>sb(r,sub(r,'name','who','reason')),6))
 +linksCard('Related',[link('Appointments',6,2),link('Insurance networks',6,5)])
}

// ---------- 12 emergency ----------
V['h-emerg']=(spec,rs,c)=>{
 const all=A(c),t=c.today,em=X(all,'em')
 const per=em.map(r=>{const n=d(r,'who'),own=a=>all.filter(x=>sameN(d(x,'who'),n)&&FM(x)===('h_'+a))
  return `<button data-act="record" data-id="${r.id}" data-cat="6" class="wemcard"><b>${esc(n)}</b><span>${esc(d(r,'blood'))} · ${esc(d(r,'genotype'))}</span><i>Allergies</i> ${esc(d(r,'allergies')||'None recorded')}<i>Conditions</i> ${esc(d(r,'conditions')||'None')}<i>Medicines</i> ${esc(d(r,'medicines')||'None')}<i>Contact</i> ${esc(own('em_contact')[0]?d(own('em_contact')[0],'contact')+' '+d(own('em_contact')[0],'phone'):'—')}</button>`}).join('')
 return tiles([[String(em.length),'Emergency profiles'],[String(X(all,'em_all').length),'Severe allergies noted'],[String(X(all,'em_contact').length),'Emergency contacts'],[String(X(all,'em_poa').length+X(all,'em_dir').length),'Legal directives'],[String(X(all,'em_off').length),'Offline copies']])
 +card('Emergency cards',per?`<div class="wemgrid">${per}</div>`:empty('Create a profile for each person.'))
 +card('Critical conditions and allergies',ol([...X(all,'em_crit'),...X(all,'em_all')],r=>sb(r,sub(r,'who','condition','allergen','severity'),d(r,'severity')==='Severe'?'bad':''),6))
 +card('Contacts, physicians and facilities',ol([...X(all,'em_contact'),...X(all,'em_phys'),...X(all,'em_fac')],r=>sb(r,sub(r,'who','contact','physician','facility','phone')),8))
 +card('Instructions and care plans',ol([...X(all,'em_inst'),...X(all,'em_plan')],r=>sb(r,sub(r,'who','condition')+' '+clip(d(r,'instruction')||d(r,'plan'),70)),5))
 +card('Medical power of attorney and directives',ol([...X(all,'em_poa'),...X(all,'em_dir')],r=>sb(r,sub(r,'who','agent','kept')),5))
 +card('Who can see this in an emergency',ol([...X(all,'em_access'),...X(all,'em_consent')],r=>sb(r,sub(r,'who','canview','shared','when')),6))
 +card('Offline copies and documents',ol([...X(all,'em_off'),...X(all,'em_doc'),...X(all,'em_trans')],r=>sb(r,sub(r,'who','format','doctype','kept','plan')),6))
 +card('Offline copy',`<p class="wnote">Download everything you can see here as a file you can keep on your phone or print for the fridge.</p><div class="wreports"><button data-act="export">Download emergency information (CSV)</button></div>`)
 +linksCard('Related',[link('Family safety and emergency plans',11),link('Records and documents',10)])
 +note(SAFE)
}

// ---------- 13 pregnancy ----------
V['h-preg']=(spec,rs,c)=>{
 const all=A(c),t=c.today,pg=X(all,'pg'),prep=X(all,'pg_prep','pg_bag'),bud=X(all,'pg_bud')
 const ap=up([...X(all,'pg_appt'),...X(all,'pg_post')],t),pl=num(d(pg[0]||{},'weeks'))
 return privacyNote('Maternal records are private to the mother unless she chooses to share. Parents do not see them for teenagers.')
 +tiles([[String(pg.length),'Pregnancy profiles'],[pg[0]?fd(d(pg[0],'edd')):'—','Due date'],[String(ap.length),'Appointments ahead'],[String(prep.filter(open).length),'Checklists open'],[money(sum(bud,amt)),'Spent so far']])
 +card('Profile',ol(pg,r=>sb(r,sub(r,'who','weeks')+(d(r,'weeks')?' weeks':'')+' · '+sub(r,'provider','hospital','status')),3)||empty('No pregnancy profile is visible to you.'))
 +card('Prenatal and postpartum appointments',ol(ap,r=>sb(r,sub(r,'who','provider','place','time')),6))
 +card('Scans and screening',ol(recent([...X(all,'pg_us'),...X(all,'pg_scr')]),r=>sb(r,sub(r,'who','scan','screening','finding','result')),5))
 +card('Milestones',ol(recent(X(all,'pg_mile')),r=>sb(r,sub(r,'who','milestone')+(d(r,'week')?' · week '+d(r,'week'):'')),5))
 +card('Conditions, medicines and nutrition',ol([...X(all,'pg_cond'),...X(all,'pg_med'),...X(all,'pg_nut')],r=>sb(r,sub(r,'who','condition','item','dietitian')),6))
 +card('Birth preparation',prep.length?`<div class="wbvr">${prep.map(r=>{const s=steps(d(r,'steps')),p=s.length?Math.round(100*s.filter(x=>x.done).length/s.length):0;return `<button data-act="record" data-id="${r.id}" data-cat="6"><span>${esc(r.title)}</span>${meter(p)}<b>${s.filter(x=>x.done).length} of ${s.length}</b></button>`}).join('')}</div>`:'')
 +card('Birth plan and facility',ol([...X(all,'pg_pref'),...X(all,'pg_fac'),...X(all,'pg_dir')],r=>sb(r,sub(r,'name','facility','support','phone')),6))
 +card('Leave and budget',ol([...X(all,'pg_leave'),...bud],r=>sb(r,sub(r,'employer','item')+(amt(r)?' · '+money(amt(r)):'')),5))
 +card('After the birth',ol(recent([...X(all,'pg_labour'),...X(all,'pg_rec'),...X(all,'pg_bf'),...X(all,'pg_mh')]),r=>sb(r,sub(r,'who','type','area','support','feeling')),6))
 +card('Support',ol(X(all,'pg_sup'),r=>sb(r,sub(r,'person','help','days')),4))
 +card('Newborn care · ORCHARD',`<p class="wnote">Newborn care continues in ORCHARD. Choose what to share, and only a summary comes across.</p><p><a class="wlink" href="${ORCHARD}" target="_blank" rel="noopener">Open ORCHARD ↗</a></p>`+ol(X(all,'pg_orch'),r=>sb(r,sub(r,'baby','summary')),3))
 +note(SAFE)
}

// ---------- 14 elderly ----------
V['h-elder']=(spec,rs,c)=>{
 const all=A(c),t=c.today,el=X(all,'el'),eq=X(all,'el_equip'),low=eq.filter(r=>d(r,'min')!==''&&num(d(r,'qty'))<=num(d(r,'min'))),resp=X(all,'el_resp')
 const hs=['To do','Doing','Done']
 return tiles([[String(el.length),'Care profiles'],[String(up(X(all,'el_appt'),t).length),'Appointments ahead'],[String(up(X(all,'el_cgs'),t).length),'Care shifts ahead'],[String(sum(resp,r=>num(d(r,'hours')))),'Caregiving hours a week'],[String(low.length),'Supplies low',low.length?'warn':'good']])
 +card('Care profiles',ol(el,r=>sb(r,sub(r,'who','lives','coordinator')+' · '+clip(d(r,'summary'),70)),4)||empty('Add a profile for each elder.'))
 +card('This week’s care',ol(up([...X(all,'el_cgs'),...X(all,'el_appt'),...X(all,'el_hyg')],t).filter(r=>r.date<=addDays(t,7)),r=>sb(r,sub(r,'who','caregiver','provider','support','slot')),8)||empty('Nothing scheduled.'))
 +card('Medication',ol(X(all,'el_med'),r=>sb(r,sub(r,'who','medicine','dose','times','helper')),6))
 +card('Caregiving responsibilities',resp.length?bars([...groupBy(resp,r=>d(r,'owner2')||'Unassigned')].map(([k,a])=>[k,sum(a,r=>num(d(r,'hours')))]),x=>x+' h'):'')
 +card('Caregivers',ol([...X(all,'el_cg'),...X(all,'el_hhs')],r=>sb(r,sub(r,'name','kind','service','phone')),5))
 +card('Daily living and mobility',ol([...X(all,'el_adl'),...X(all,'el_mob'),...X(all,'el_nut'),...X(all,'el_hyg')],r=>sb(r,sub(r,'who','activity','need','level','support')),6))
 +card('Falls and home safety',`<div class="wboard wb3">${hs.map(s=>`<div class="wcol"><h6>${s} <b>${X(all,'el_home').filter(r=>d(r,'stage')===s).length}</b></h6>${X(all,'el_home').filter(r=>d(r,'stage')===s).map(r=>btn(r,`${esc(r.title)}<em>${esc(d(r,'area'))}</em>`)).join('')||'<p>None</p>'}</div>`).join('')}</div>`+ol(X(all,'el_fall'),r=>sb(r,sub(r,'measure','status')),4))
 +card('Equipment',ol(eq,r=>sb(r,sub(r,'item')+' · '+d(r,'qty')+' left',low.includes(r)?'warn':''),5))
 +card('Observations',ol(recent([...X(all,'el_cog'),...X(all,'el_emo')]),r=>sb(r,sub(r,'who')+' · '+clip(d(r,'observation'),80)),4))
 +card('Social and recreation',ol(up(X(all,'el_soc'),t),r=>sb(r,sub(r,'who','activity','with','time')),4))
 +card('Budget and long-term planning',ol([...X(all,'el_bud'),...X(all,'el_ltc'),...X(all,'el_al')],r=>sb(r,sub(r,'item','option','facility')+(amt(r)?' · '+money(amt(r)):'')),6))
 +card('Reviews',ol(recent(X(all,'el_rev')),r=>sb(r,clip(d(r,'finding'),80)),3))
 +linksCard('Related',[link('Extended family and kinship',14),link('Household operations',3)])
}

// ---------- 15 expenditure ----------
V['h-spend']=(spec,rs,c)=>{
 const all=A(c),t=c.today,ex=expR(all),mo=ex.filter(r=>monthKey(r.date)===monthKey(t)),ye=ex.filter(r=>(r.date||'').startsWith(yr(t)))
 const bud=sum(X(all,'hx_bud').filter(r=>d(r,'scope')==='Family'&&d(r,'period')==='Year'),amt),bl=X(all,'hx_bill').filter(open),back=sum(X(all,'hx_reimb').filter(r=>d(r,'received')==='Yes'),amt)
 const by=[...groupBy(ye,r=>specOf(r).o.hcat)].map(([k,a])=>[k,sum(a,amt)]).sort((a,b)=>b[1]-a[1])
 const trend=monthsBack(6,t).map(m=>({...m,a:sum(ex.filter(r=>monthKey(r.date)===m.k),amt)}))
 return tiles([[money(sum(mo,amt)),'This month'],[money(sum(ye,amt)),'This year'],[bud?Math.round(100*sum(ye,amt)/bud)+'%':'—','Of yearly health budget'],[money(sum(bl,amt)),'Bills outstanding',bl.length?'warn':'good'],[money(back),'Reimbursed']])
 +card('Budget used',bud?`<div class="wbvr"><div><span>Spent of yearly health budget</span>${meter(Math.min(100,Math.round(100*sum(ye,amt)/bud)),sum(ye,amt)>bud?'bad':'')}<b>${money(sum(ye,amt))} of ${money(bud)}</b></div></div>`:empty('Set a yearly health budget.'))
 +card('By kind of spending',by.length?bars(by,money):empty('No spending recorded yet.'))
 +card('Last six months',cols(trend.map(m=>({l:m.l,a:m.a,b:0})),['Health spending'],x=>money(x)))
 +card('Outstanding bills',ol(bl.sort(byDate),r=>sb(r,sub(r,'who','provider')+' · '+money(amt(r))+' · '+d(r,'stage')),6)||empty('No bills waiting.'))
 +card('Recent expenses',ol(recent(ex),r=>sb(r,sub(r,'who','item')+' · '+money(amt(r))+' · '+specOf(r).o.hcat),8))
 +card('Budget versus actual',X(all,'hx_bva').length?tbl(['Category','Budget','Actual'],X(all,'hx_bva').map(r=>[d(r,'category'),money(d(r,'budget')),money(d(r,'actual'))])):'')
 +card('Reimbursements and receipts',ol(recent([...X(all,'hx_reimb'),...X(all,'hx_rec')]),r=>sb(r,sub(r,'who','item','from')+' · '+money(amt(r))),5))
 +card('Family Finance integration',`<p class="wnote">Expenses you enter in any health module appear in Family Financial Management as Health spending. Mark one “Health only” to keep it out.</p>${ol(X(all,'hx_fin'),r=>sb(r,sub(r,'item','state')),3)}<div class="wreports">${link('Open Family Finance',2,2)}</div>`)
 +privacyNote('Counselling and maternal costs are private to the person they belong to, and only appear in totals they can see.')
}

// ---------- 16 nutrition ----------
V['h-nutri']=(spec,rs,c)=>{
 const all=A(c),t=c.today,nu=X(all,'nu'),al=X(all,'nu_all'),gl=X(all,'nu_goal','nu_fam')
 return tiles([[String(nu.length),'Nutrition profiles'],[String(al.length),'Allergies and intolerances'],[String(X(all,'nu_med').length),'Medical diets'],[String(gl.filter(open).length),'Goals'],[String(X(all,'nu_plan').length),'Special plans']])
 +card('Profiles',ol(nu,r=>sb(r,sub(r,'who','goal','restrictions')),6)||empty('Add a nutrition profile.'))
 +card('Allergies and intolerances',ol(al.sort((a,b)=>(d(b,'severity')==='Severe')-(d(a,'severity')==='Severe')),r=>sb(r,sub(r,'who','food','kind','reaction'),d(r,'severity')==='Severe'?'bad':''),6))
 +card('Dietary restrictions and medical requirements',ol([...X(all,'nu_diet'),...X(all,'nu_med')],r=>sb(r,sub(r,'who','restriction','requirement','reason')),6))
 +card('Goals',gl.length?`<div class="wbvr">${gl.map(r=>`<button data-act="record" data-id="${r.id}" data-cat="6"><span>${esc(sub(r,'who')||'Family')} · ${esc(d(r,'goal'))}</span>${meter(Math.min(100,num(d(r,'progress'))))}<em>${num(d(r,'progress'))}%</em></button>`).join('')}</div>`:'')
 +card('Special plans',ol(X(all,'nu_plan'),r=>sb(r,sub(r,'who','plan')),4))
 +card('Dietitian advice',ol(recent([...X(all,'nu_dt'),...X(all,'nu_cons')]),r=>sb(r,sub(r,'who','dietitian','provider')+' · '+clip(d(r,'advice')||d(r,'outcome'),60)),4))
 +card('Intake and hydration',ol(recent([...X(all,'nu_intake'),...X(all,'nu_vit'),...X(all,'nu_hyd')]),r=>sb(r,sub(r,'who','meal','what','nutrient','need')),6))
 +card('Progress',ol(recent(X(all,'nu_prog')),r=>sb(r,sub(r,'who','measure','change')),4))
 +card('Food and Nutrition Management',`<p class="wnote">Allergies, restrictions, goals and medically recommended plans can inform meal planning in Food and Nutrition Management.</p>${ol(X(all,'nu_link'),r=>sb(r,sub(r,'who','shared','state')),3)}<div class="wreports">${link('Open Food and Nutrition',7)}</div>`)
 +note('Dietary changes for medical reasons should follow a dietitian’s or doctor’s advice.')
}

// ---------- 17 sleep ----------
V['h-sleep']=(spec,rs,c)=>{
 const all=A(c),t=c.today,lg=X(all,'sl_dur').filter(r=>r.date>addDays(t,-7)&&r.date<=t),pr=X(all,'sl'),ppl=[...new Set(lg.map(r=>d(r,'who')))]
 const avgOf=n=>{const a=lg.filter(r=>sameN(d(r,'who'),n));return a.length?sum(a,r=>num(d(r,'hours')))/a.length:0}
 return tiles([[String(pr.length),'Sleep profiles'],[String(lg.length),'Nights logged this week'],[String(X(all,'sl_dist').filter(r=>r.date>addDays(t,-14)).length),'Disturbances in 14 days'],[String(X(all,'sl_goal').filter(open).length),'Goals'],[String(X(all,'sl_wear').filter(r=>d(r,'state')==='Connected').length),'Wearables connected']])
 +card('Average hours this week',ppl.length?`<div class="wbvr">${ppl.map(n=>{const p=pr.find(r=>sameN(d(r,'who'),n)),need=p?num(d(p,'need')):8,a=avgOf(n);return `<div><span>${esc(n)}</span>${meter(Math.min(100,Math.round(100*a/need)))}<b>${a.toFixed(1)} h of ${need} h needed</b></div>`}).join('')}</div><p class="wnote">Needs differ with age. Children need more than adults.</p>`:empty('Log nights to see the week.'))
 +card('Profiles',ol(pr,r=>sb(r,sub(r,'who','usual','bed','wake')),6))
 +card('Schedules and routines',ol([...X(all,'sl_sched'),...X(all,'sl_rout')],r=>sb(r,sub(r,'who','bed','wake','routine')),6))
 +card('Disturbances',ol(recent(X(all,'sl_dist')),r=>sb(r,sub(r,'who','issue','cause')),5))
 +card('How rested',ol(recent(X(all,'sl_q')),r=>sb(r,sub(r,'who','quality')),5))
 +card('Rest and recovery',ol(up(X(all,'sl_rest'),t),r=>sb(r,sub(r,'who','rest','when')),4))
 +card('Goals and patterns',ol([...X(all,'sl_goal'),...X(all,'sl_pat')],r=>sb(r,sub(r,'who','goal')+clip(d(r,'finding'),60)),4))
 +card('Medical and assessments',ol([...X(all,'sl_cond'),...X(all,'sl_assess')],r=>sb(r,sub(r,'who','condition','assessment')),4))
 +card('Resources',ol(X(all,'sl_res'),r=>sb(r,sub(r,'kind','for')),4))
 +note('Ongoing sleep problems deserve a conversation with a clinician.')
}

// ---------- 18 equipment ----------
const EQF=['fa','fa_kit','eq','eq_th','eq_bp','eq_glu','eq_mob','eq_dev','eq_cons']
V['h-equip']=(spec,rs,c)=>{
 const all=A(c),t=c.today,st=mi(all,EQF),low=st.filter(r=>d(r,'min')!==''&&num(d(r,'qty'))<=num(d(r,'min'))),exp=st.filter(r=>d(r,'expiry')&&diff(d(r,'expiry'),t)<=60),due=up(X(all,'eq_maint'),t)
 return tiles([[String(st.length),'Items tracked'],[String(low.length),'Below minimum',low.length?'bad':'good'],[String(exp.length),'Expiring in 60 days',exp.length?'warn':'good'],[String(due.filter(r=>r.date<=addDays(t,30)).length),'Maintenance due'],[money(sum(X(all,'eq_pur').filter(r=>(r.date||'').startsWith(yr(t))),amt)),'Spent this year']])
 +card('Needs attention',ol([...low,...exp.filter(r=>!low.includes(r))],r=>sb(r,sub(r,'item','kind')+' · '+d(r,'qty')+' left'+(d(r,'expiry')?' · expires '+fd(d(r,'expiry')):''),low.includes(r)?'bad':'warn'),8)||empty('Everything is stocked and in date.'))
 +card('First aid kit',ol(X(all,'fa','fa_kit'),r=>sb(r,sub(r,'item')+' · '+d(r,'qty')+(d(r,'min')?' / min '+d(r,'min'):'')),9))
 +card('Equipment register',ol(mi(all,['eq','eq_th','eq_bp','eq_glu','eq_mob','eq_dev']),r=>sb(r,sub(r,'item','kind','loc')),8))
 +card('Consumables',ol(X(all,'eq_cons'),r=>sb(r,sub(r,'item')+' · '+d(r,'qty')+' left'),6))
 +card('Maintenance and calibration',ol([...due,...recent(X(all,'eq_cal'))],r=>sb(r,sub(r,'item','task','by')),5))
 +card('Instructions',ol(X(all,'eq_inst'),r=>sb(r,sub(r,'item','warnings')),4))
 +card('Suppliers',ol(X(all,'eq_sup'),r=>sb(r,sub(r,'phone','sells')),4))
 +card('First aid training',ol(X(all,'eq_train'),r=>sb(r,sub(r,'who','course','valid')),5))
 +linksCard('Household operations',[link('Household supplies and inventory',3)])
}

// ---------- 19 recovery ----------
V['h-recov']=(spec,rs,c)=>{
 const all=A(c),t=c.today,rc=mi(all,['rc','rc_surg','rc_inj']),ms=X(all,'rc_mile'),ph=up(X(all,'rc_physio'),t)
 return tiles([[String(rc.filter(open).length),'Active recoveries'],[String(ph.length),'Physio ahead'],[String(ms.filter(r=>d(r,'stage')==='Reached').length)+'/'+ms.length,'Milestones reached'],[String(X(all,'rc_fu').filter(open).length),'Follow-ups'],[money(sum(X(all,'rc_exp'),amt)),'Recovery costs']])
 +card('Recovery plans',ol(rc,r=>sb(r,sub(r,'who','condition','procedure','injury','stage')),5)||empty('No active recovery.'))
 +card('Rehabilitation schedule',ol(up([...X(all,'rc_sched'),...ph,...X(all,'rc_ex')],t),r=>sb(r,sub(r,'who','activity','exercise','provider','time')),7))
 +card('Milestones',`<div class="wboard wb3">${['Open','Reached'].map(s=>`<div class="wcol"><h6>${s} <b>${ms.filter(r=>(d(r,'stage')||'Open')===s).length}</b></h6>${ms.filter(r=>(d(r,'stage')||'Open')===s).map(r=>btn(r,`${esc(r.title)}<em>${esc(d(r,'who'))}</em>`)).join('')||'<p>None</p>'}</div>`).join('')}</div>`)
 +card('Restrictions',ol(X(all,'rc_rest'),r=>sb(r,sub(r,'who','restriction','until')),4))
 +card('Pain and symptom journal',ol(recent(X(all,'rc_pain')),r=>sb(r,sub(r,'who','pain','symptoms')),4))
 +card('Caregivers and leave',ol([...X(all,'rc_cg'),...X(all,'rc_leave')],r=>sb(r,sub(r,'who','caregiver','days','employer')),4))
 +card('Medication and nutrition',ol([...X(all,'rc_med'),...X(all,'rc_nut')],r=>sb(r,sub(r,'who','medicine','need')),4))
 +card('Progress',ol(recent(X(all,'rc_prog')),r=>sb(r,sub(r,'who','measure','value')),4))
 +card('Professional recommendations',ol(X(all,'rc_rec'),r=>sb(r,sub(r,'who','by')),3))
 +note('Follow your care team’s instructions about activity and rest.')
}

// ---------- 20 special needs ----------
V['h-special']=(spec,rs,c)=>{
 const all=A(c),t=c.today,sn=X(all,'sn'),eq=X(all,'sn_eq'),low=eq.filter(r=>d(r,'min')!==''&&num(d(r,'qty'))<=num(d(r,'min'))),hs=['Idea','Quoted','Doing','Done']
 return tiles([[String(sn.length),'Accessibility profiles'],[String(X(all,'sn_plan').length),'Care plans'],[String(up(X(all,'sn_ther'),t).length),'Therapy sessions ahead'],[String(low.length),'Supplies low',low.length?'warn':'good'],[money(sum(X(all,'sn_bud'),amt)),'Care spending']])
 +card('Accessibility profiles',ol(sn,r=>sb(r,sub(r,'who','need','support')),5)||empty('Profiles are private to the person and their guardians.'))
 +card('Care plans',ol(X(all,'sn_plan'),r=>sb(r,sub(r,'who','goal')+' · review '+(d(r,'review')?fd(d(r,'review')):'—')),4))
 +card('Conditions and care records',ol([...X(all,'sn_dis'),...X(all,'sn_chron')],r=>sb(r,sub(r,'who','condition','kind','management')),5))
 +card('Therapy and assistance',ol([...up(X(all,'sn_ther'),t),...X(all,'sn_pa'),...X(all,'sn_cg')],r=>sb(r,sub(r,'who','therapy','provider','support','caregiver')),6))
 +card('Technology and equipment',ol([...X(all,'sn_at'),...eq],r=>sb(r,sub(r,'who','technology','equipment')+(d(r,'qty')?' · '+d(r,'qty')+' left':'')),5))
 +card('Home modifications',`<div class="wboard wb4">${hs.map(s=>`<div class="wcol"><h6>${s} <b>${X(all,'sn_home').filter(r=>d(r,'stage')===s).length}</b></h6>${X(all,'sn_home').filter(r=>d(r,'stage')===s).map(r=>btn(r,`${esc(r.title)}<em>${esc(d(r,'area'))}</em>`)).join('')||'<p>None</p>'}</div>`).join('')}</div>`)
 +card('Benefits and support programmes',ol(X(all,'sn_ben'),r=>sb(r,sub(r,'who','programme','stage')),4))
 +card('Accommodations',ol([...X(all,'sn_req'),...X(all,'sn_edu')],r=>sb(r,sub(r,'who','requirement','setting','accommodation')),5))
 +card('Specialists and emergency support',ol([...X(all,'sn_spec'),...X(all,'sn_emg')],r=>sb(r,sub(r,'who','name','speciality','contact')),5))
 +card('Reviews',ol(X(all,'sn_rev').sort(byDate),r=>sb(r,sub(r,'who')),3))
}

// ---------- 21 dashboard ----------
V['h-dashboard']=(spec,rs,c)=>{
 const all=A(c),t=c.today,prof=X(all,'hp'),ap=up(mi(all,APF),t).filter(r=>!['Cancelled','Missed'].includes(d(r,'stage'))),sc=up(mi(all,SCF),t),vx=up(mi(all,VDF),t),meds=mi(all,MEDF).filter(r=>d(r,'stage')!=='Finished'),ref=up(X(all,'rx_refill'),t)
 const pol=X(all,'in_pol').filter(r=>r.date&&diff(r.date,t)>=0),bills=X(all,'hx_bill').filter(open),ex=expR(all),mo=ex.filter(r=>monthKey(r.date)===monthKey(t)),ye=ex.filter(r=>(r.date||'').startsWith(yr(t)))
 const bud=sum(X(all,'hx_bud').filter(r=>d(r,'scope')==='Family'&&d(r,'period')==='Year'),amt)
 const st=mi(all,EQF),alert=st.filter(r=>(d(r,'min')!==''&&num(d(r,'qty'))<=num(d(r,'min')))||(d(r,'expiry')&&diff(d(r,'expiry'),t)<=60))
 const carers=up(X(all,'el_cgs'),t),goals=mi(all,FWG).filter(r=>open(r)&&d(r,'scope')==='Family'&&r.access==='Together')
 const comm=[...X(all,'aprep'),...X(all,'apfu'),...X(all,'sc_fu'),...X(all,'mc_req')].filter(r=>open(r)&&r.access==='Together')
 const al=[...ref.filter(r=>r.date<=addDays(t,7)),...vx.filter(r=>r.date<t),...alert]
 return tiles([[String(prof.length),'Health profiles'],[String(ap.filter(r=>r.date<=addDays(t,14)).length),'Appointments in 14 days'],[String(vx.length+sc.length),'Vaccinations and screenings ahead'],[String(ref.filter(r=>r.date<=addDays(t,14)).length),'Refills due'],[money(sum(mo,amt)),'Health spending this month']])
 +card('Family health profiles',ol(prof,r=>sb(r,`${d(r,'who')} · ${d(r,'blood')||'—'} ${d(r,'genotype')}`),6))
 +card('Upcoming appointments',ol(ap,r=>sb(r,sub(r,'who','atype','provider')),5)||empty('None booked.'))
 +card('Upcoming screenings',ol(sc,r=>sb(r,sub(r,'who','stype')),4))
 +card('Upcoming vaccinations',ol(vx,r=>sb(r,sub(r,'who','vaccine')),4))
 +card('Medication schedules',ol(meds,r=>sb(r,sub(r,'who','medicine','schedule')),5))
 +card('Prescription refills',ol(ref,r=>sb(r,sub(r,'who','medicine')),4))
 +card('Shared health commitments',ol(comm,r=>sb(r,sub(r,'who','appointment','action','request')),4))
 +card('Insurance renewals',ol(pol,r=>sb(r,sub(r,'insurer','plan')),3))
 +card('Outstanding medical bills',ol(bills,r=>sb(r,sub(r,'who','provider')+' · '+money(amt(r))),4)||empty('No bills outstanding.'))
 +card('Healthcare spending and budget',`<div class="wbvr"><div><span>This year</span>${meter(bud?Math.min(100,Math.round(100*sum(ye,amt)/bud)):0)}<b>${money(sum(ye,amt))}${bud?' of '+money(bud):''}</b></div></div>`)
 +card('Emergency medical information',ol(X(all,'em'),r=>sb(r,sub(r,'who','blood','allergies')),4))
 +card('Maternal care',ol(up([...X(all,'pg_appt'),...X(all,'pg_post')],t),r=>sb(r,sub(r,'who','provider')),3)||empty('Nothing scheduled, or not visible to you.'))
 +card('Elderly care',ol(carers,r=>sb(r,sub(r,'who','caregiver','slot')),4))
 +card('Recovery updates',ol(mi(all,['rc','rc_surg','rc_inj']).filter(open),r=>sb(r,sub(r,'who','condition','stage')),3))
 +card('Shared wellness goals',ol(goals,r=>sb(r,sub(r,'goal')+' · '+num(d(r,'progress'))+'%'),4))
 +card('Supplies and first aid alerts',ol(alert,r=>sb(r,sub(r,'item')+' · '+d(r,'qty')+' left','warn'),4)||empty('All stocked.'))
 +card('Preventive overview',`<p>${sc.length} screenings and ${vx.length} vaccinations are planned. ${mi(all,SCF).filter(r=>open(r)&&r.date<t).length+mi(all,VDF).filter(r=>open(r)&&r.date<t).length} are overdue.</p>`)
 +card('Annual family health and wellness report',`<p class="wnote">${all.length} records visible to ${esc(c.viewer)}: ${mi(all,APF).filter(r=>d(r,'stage')==='Attended').length} appointments attended, ${mi(all,VGF).length} vaccinations recorded, ${money(sum(ye,amt))} spent this year.</p><div class="wreports"><button data-act="export">Export report (CSV)</button></div>`)
 +card('Reminders and notifications',al.length?ol(al,r=>sb(r,sub(r,'who','medicine','vaccine','item')),6):empty('No reminders right now.'))
 +orchard(c,all)
 +linksCard('Connected modules',[link('Family Finance',2),link('Food and Nutrition',7),link('Calendar',8),link('Records',10),link('Safety',11),link('Extended family',14),link('Household operations',3)])
 +privacyNote('Each person sees their own records and what others share. Parents see younger children’s records. Teens’ mental and reproductive health stay private to them.')
 +note(SAFE)
}

// ---------- dispatch ----------
const prevModule=hooks.module
hooks.module=(spec,rs,c)=>spec.cat===6?`<div class="wb">${(V[spec.view]||(()=>''))(spec,rs,c)}</div>`:prevModule(spec,rs,c)
