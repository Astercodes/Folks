// Family Projects and Strategic Initiatives: hooks and views for the 18 modules.
import {hooks,esc,tiles,card,bars,meter,empty,fd,rel,groupBy,sum,open,diff,num,specOf,d,FM,money,byDate,btn,sameN,note,V,privacyNote} from './finlib.js'
import {steps} from './workbench.js'
import './lviews.js'

const prevStatus=hooks.status,prevMeta=hooks.meta,prevApply=hooks.apply
const FINAL=new Set(['Completed','Done','Paid','Approved','Resolved','Closed','Delivered','Handed over','Held','Passed','Met','Received','Accepted','Decided','Signed','Final','Achieved','Complete','Checked','Dropped','Rejected','Declined','Cancelled','Graduated','Secured','Selected','Superseded','Ended','Acknowledged','Reviewed','Not needed','Removed','Replaced','Recovered','Changed','Escalated','Renewed','Booked','Postponed','Marked','Attended','Settled','Placed','Applied','Arranged','Sent','Shared','Kept','Bought','Given','Unable','Set aside','Withdrawn','Missed','Fulfilled','Restocked','Departed','Checked out','Sorted','Signed up','Awaiting','Ready'].filter(x=>!['Booked','Postponed','Changed','Escalated','Factored'].includes(x)))
const GOOD=new Set(['Departed','Restocked','Arrived','Accepted','Sorted','Fulfilled','Marked','Attended','Settled','Placed','Applied','Kept','Given','Confirmed','Shared','Completed','Done','Paid','Approved','Resolved','Closed','Delivered','Handed over','Held','Passed','Met','Received','Accepted','Decided','Signed','Final','Achieved','On track','Secured','Selected','Graduated','Checked','Complete','Booked','Ticketed','Flown','Stayed','Taken','Valid','Renewed','Located','Compensated','Dismissed','Travelled','Collected','Healthy','Good','Packed','Checked in','Checked out','Used','Handled','Narrow','Landed','Dined','Notarised','Not required','Not due','Sent'])
const BAD=new Set(['Missed','Unable','Overdue','Rejected','Off track','Occurred','Refused','Late','Delayed','Needs rework','Blocked','Short','Declined','Expired','Failed','Lost','Contested','Replace'])
const WARN=new Set(['Maybe','Expected','Queued','Due','Seen','Awaiting','Reserved','Considering','Received','Responding','Needed','Paused','Urgent','Suspended','On hold','At risk','Needs rework','Open','Requested','Pending','Proposed','Under review','Invoiced','Shortlisted','Escalated','Raised','Mitigating','Deferred','Draft','Submitted','Alert','Identified','Due soon','Expiring soon','Watch','Weak','Researching','Dreaming','Wish','Reminder set','Preparing','Interview','Reported','Assessing','Drafted','Quoted','Upcoming','Set'])
;['Returned','Surveyed','Sold','Withdrawn','Resolved','Replaced','Actioned','Appraised','Recovered','Renewed','Registered','Cleared','Skipped','Fixed','Won','Lost','Answered','Closed','Bought','Dropped','Accepted','Given','Chosen','Let','Valid','Set','Held','Done'].forEach(x=>FINAL.add(x))
;['Returned','Surveyed','Resolved','Replaced','Actioned','Appraised','Recovered','Renewed','Registered','Cleared','Fixed','Won','Answered','Closed','Bought','Accepted','Given','Chosen','Let','Valid','Sold'].forEach(x=>GOOD.add(x))
;['Lost','Disputed','Missing','Expired','Late','Issue found','Overdue'].forEach(x=>BAD.add(x))
;['Filed','Reported','Quoted','In progress','Snagging','Requested','Expiring','Renew soon','Watch','Act','Not yet','Saving','Looking','Due','Raised','Escalated','Queried','Submitted','Countered','Considering','Listed','Commissioned','Lent','In talks','Shopping','Researching','Expected'].forEach(x=>WARN.add(x))
;['Attended','Taken','Skipped','Missed','Rescheduled','Prayed','Weighed','Learned','Gifted','Borrowed','Set up','Issued','Enrolled','Updated','Printed','Authorised','Resumed','Seen','Ended','Hired','Notified','Managed','Reached','Sent','Fulfilled','Answered','Final','Received','Delivered','Chosen','Completed','Reviewed','Acknowledged','Registered'].forEach(x=>FINAL.add(x))
;['Attended','Taken','Prayed','Weighed','Learned','Gifted','Borrowed','Set up','Issued','Enrolled','Updated','Printed','Authorised','Resumed','Seen','Ended','Hired','Notified','Managed','Reached','Sent','Fulfilled','Answered','Agreed','Ready','Discussed with clinician','Started','Chosen','Final'].forEach(x=>GOOD.add(x))
;['Postponed','Missed','Disputed'].forEach(x=>BAD.add(x))
;['Planned','Praying','Waiting','To weigh','Monitoring','Under way','Paused','Not started','Scheduled','Shortlist','Revisit','Wanted','Asked','Searching','Interviewing','Offered','Outstanding','Part-paid','In follow-up','Being supported','To notify','Gathering','Ready for review','Drafting','Planning','Requested','Needed','Looking','Considering','Due'].forEach(x=>WARN.add(x))
const stageF=spec=>spec.fields.find(f=>f.k==='stage')
hooks.status=(spec,r,t)=>{
 if(!((r.category===4||(r.category>=13&&r.category<=19))))return prevStatus(spec,r,t)
 if(spec.act==='task')return prevStatus(spec,r,t)
 const v=d(r,'stage')||(stageF(spec)?.o?.[0]||'')
 if(!stageF(spec))return prevStatus(spec,r,t)
 if(FM(r)==='j_pf_register'){const e=d(r,'finish');if(v==='Active'&&e&&e<t)return ['Delayed','bad'];return [v,v==='Completed'?'ok':v==='Suspended'?'warn':'']}
 if(spec.dated&&r.date&&r.date<t&&!FINAL.has(v)&&v!=='On hold'&&v!=='Not needed')return ['Overdue','bad']
 return [v,GOOD.has(v)?'ok':BAD.has(v)?'bad':WARN.has(v)?'warn':'']
}
hooks.meta=(spec,r,t)=>{
 if(!((r.category===4||(r.category>=13&&r.category<=19))))return prevMeta(spec,r,t)
 const skip=new Set(['notes','stage','who','steps','project','description','summary','minutes','tasks','update','message','comment','lessons','details','findings'])
 const out=[];if(d(r,'project'))out.push(d(r,'project'));else if(d(r,'person'))out.push(d(r,'person'));if(d(r,'who')&&!out.includes(d(r,'who')))out.push(d(r,'who'))
 for(const f of spec.fields){
  if(out.length>=4)break
  const v=d(r,f.k);if(!v||skip.has(f.k)||f.t==='textarea'||f.k==='time'||f.k==='who')continue
  if(f.t==='checklist'){const s=steps(v);if(s.length)out.push(s.filter(x=>x.done).length+' of '+s.length+' steps');continue}
  if(f.t==='money')out.push(f.l+' '+money(v));else if(f.t==='number')out.push(f.l+' '+v);else if(f.t==='date')out.push(f.l+' '+fd(v));else out.push(v)
 }
 return out.join(' · ')
}
hooks.apply=(spec,r,act,arg,t,c)=>{
 if(!((r.category===4||(r.category>=13&&r.category<=19))))return prevApply(spec,r,act,arg,t,c)
 const out=prevApply(spec,r,act,arg,t,c)
 if(out&&!out.error&&/^set:stage:/.test(act)){const v=act.split(':').slice(2).join(':');out.status=FINAL.has(v)?'Complete':'Active'
  if(FM(r)==='j_tk_task'&&v==='Done')out.data={...(out.data||{}),completed:t}
  if(FM(r)==='j_tl_mile'&&v==='Done')out.data={...(out.data||{}),actual:t,percent:'100'}}
 return out
}

// ---------- helpers ----------
const A=c=>c.everything.filter(r=>r.category===13)
const fm=r=>FM(r).replace(/^j_/,'')
const X=(all,...k)=>all.filter(r=>k.includes(fm(r)))
const st=(r,t)=>hooks.status(specOf(r),r,t)||['','']
const stat=(r,t)=>st(r,t)[0]
const att=(r,t)=>open(r)&&['warn','bad'].includes(st(r,t)[1])
const row=(r,t,cls)=>{const s=st(r,t);return btn(r,`<time>${r.date?fd(r.date):'—'}</time>${esc(r.title)}<em>${esc([hooks.meta(specOf(r),r,t),s[0]].filter(Boolean).join(' · '))}</em>`,cls??(s[1]==='bad'?'bad':s[1]==='warn'?'warn':''))}
const ol=(items,t,n=8)=>items.length?`<div class="wagenda">${items.slice(0,n).map(r=>row(r,t)).join('')}</div>`:''
const sec=(title,items,t,n,none)=>card(title,ol(items,t,n)||empty(none||'Nothing here yet.'))
const link=(label,id,m)=>`<button data-act="go" data-id="${id}"${m!==undefined?` data-m="${m}"`:''}>${esc(label)}</button>`
const linksCard=items=>card('Connected modules',`<div class="wreports">${items.join('')}</div>`)
const same=(a,b)=>(a||'').trim().toLowerCase()===(b||'').trim().toLowerCase()
const pct=(a,b)=>b?Math.round(100*a/b):0
const recent=rs=>[...rs].sort((a,b)=>(b.time||0)-(a.time||0))
const upcoming=(rs,t,days=90)=>rs.filter(r=>open(r)&&r.date&&r.date>=t&&diff(r.date,t)<=days).sort(byDate)
const parents=c=>c.people.filter(p=>/parent|head/i.test(p.role))
const isParent=c=>parents(c).some(p=>sameN(p.name,c.viewer))
const avg=a=>a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length):0
const cnt=(rs,f)=>[...groupBy(rs,f)].map(([k,a])=>[k||'Unspecified',a.length]).sort((a,b)=>b[1]-a[1])
const PRIV='Project budgets, investments and capital contributions are visible to parents. Everyone sees the projects, tasks and milestones they are part of.'
const MS=['Not started','In progress','Done','Delayed']
// per-project figures built from the records you can see
const projects=(all,t)=>X(all,'pf_register').map(r=>{
 const n=r.title,P=k=>X(all,...k).filter(x=>same(d(x,'project'),n))
 const ms=P(['tl_mile']),tk=P(['tk_task']),rk=P(['rk_register','rk_fin','rk_ops','rk_legal','rk_sched','rk_res','rk_ext']),is=P(['rk_issue'])
 const mp=ms.map(x=>d(x,'stage')==='Done'?100:num(d(x,'percent')))
 const progress=ms.length?avg(mp):num(d(r,'progress'))
 const approved=sum(P(['bg_app']),x=>num(d(x,'amount')))||num(d(r,'budget'))
 const spent=sum(P(['bg_proc','bg_pay']).filter(x=>d(x,'stage')==='Paid'),x=>num(d(x,'amount')))+sum(P(['bg_income']).filter(x=>d(x,'kind')==='Expenditure'&&d(x,'stage')==='Paid'),x=>num(d(x,'amount')))
 const committed=sum(P(['bg_commit']).filter(open),x=>num(d(x,'amount')))
 const addl=sum(P(['bg_addl']).filter(x=>['Identified','Requested'].includes(d(x,'stage'))),x=>num(d(x,'amount')))
 const lateMs=ms.filter(x=>d(x,'stage')!=='Done'&&x.date<t),lateTk=tk.filter(x=>d(x,'stage')!=='Done'&&x.date&&x.date<t)
 const delay=lateMs.length?Math.max(...lateMs.map(x=>diff(t,x.date))):0
 const planned=approved*progress/100,variance=spent?Math.round(spent-planned):0
 const forecast=d(r,'finish')?(delay?new Date(new Date(d(r,'finish')+'T12:00:00').getTime()+delay*864e5).toISOString().slice(0,10):d(r,'finish')):''
 return {r,n,stage:d(r,'stage'),cat:d(r,'category'),obj:d(r,'objective'),start:r.date,end:d(r,'finish'),ms,tk,rk,is,progress:d(r,'stage')==='Completed'?100:progress,approved,spent,committed,addl,lateMs,lateTk,delay,variance,forecast,
  openRk:rk.filter(x=>d(x,'stage')==='Open'||d(x,'stage')==='Mitigating'),openIs:is.filter(x=>d(x,'stage')!=='Resolved'),delayed:stat(r,t)==='Delayed'||lateMs.length>0}})
const mod=(m,c,extraTiles,body)=>{const all=A(c),t=c.today,mr=all.filter(r=>r.m===m);const ex=extraTiles?extraTiles(all,t):[],at=[String(mr.filter(r=>att(r,t)).length),'Need attention',mr.some(r=>att(r,t))?'warn':'good'];return tiles(ex.length?[at,...ex]:[[String(mr.length),'Records'],[String(upcoming(mr,t,60).length),'Due in 60 days'],at])+sec('Needs attention',mr.filter(r=>att(r,t)).sort(byDate),t,6,'Nothing needs attention.')+body(all,t)+privacyNote(PRIV)}
const g=(all,t,title,forms,n=8,none)=>sec(title,X(all,...forms),t,n,none)
const projLine=(p,c,money_)=>`<div><span>${esc(p.n)}</span>${meter(p.progress)}<b>${p.progress}%${money_?' · '+money(p.spent)+' of '+money(p.approved):''}${p.delayed?' · delayed':''}</b></div>`

// ---------- 1 portfolio ----------
V['j-portfolio']=(s,rs,c)=>{
 const all=A(c),t=c.today,ps=projects(all,t),by=k=>ps.filter(p=>p.stage===k)
 return tiles([[String(ps.length),'Projects'],[String(by('Active').length),'Active'],[String(by('Proposed').length),'Proposed'],[String(by('Completed').length),'Completed'],[String(by('Suspended').length),'Suspended',by('Suspended').length?'warn':'good']])
 +card('Portfolio',ps.length?`<div class="wbvr">${ps.map(p=>projLine(p,c,false)).join('')}</div>`:empty('No projects yet. Use “Register a project”.'))
 +card('By category',bars(cnt(ps,p=>p.cat),x=>String(x)))+card('By horizon',bars(cnt(X(all,'pf_register'),r=>d(r,'horizon')),x=>String(x)))
 +sec('Waiting for approval',X(all,'pf_approval').filter(open),t,5,'No approvals waiting.')
 +sec('Register',X(all,'pf_register'),t,12)+sec('Ownership and objectives',X(all,'pf_owner','pf_objectives'),t,6)+sec('Alignment with the family vision',X(all,'pf_align'),t,6)+sec('Status changes',recent(X(all,'pf_status')),t,4)
 +sec('Categories and priorities',X(all,'pf_category','pf_custom','pf_horizon'),t,6)
 +linksCard([link('Family Governance',0),link('Strategic initiatives',13,16),link('Family Finance',2)])
}
const CATP={2:'Home',3:'Relocation',4:'Business',5:'Investment',6:'Education',7:'Philanthropy'}
const catProj=(all,t,category)=>projects(all,t).filter(p=>p.cat===category)
const catHead=(m,category,workForms,c)=>{const all=A(c),t=c.today,ps=catProj(all,t,category);return card(category+' projects',ps.length?`<div class="wbvr">${ps.map(p=>projLine(p,c,isParent(c))).join('')}</div>`:empty('No '+category.toLowerCase()+' projects yet.'))}
V['j-construction']=(s,rs,c)=>mod(1,c,(all,t)=>{const w=X(all,'hc_land','hc_build','hc_reno','hc_interior','hc_expand','hc_garden');return [[String(w.filter(open).length),'Works in progress'],[String(X(all,'hc_permit').filter(r=>d(r,'stage')==='Applied').length),'Permits waiting'],[String(X(all,'hc_quality').filter(r=>d(r,'stage')==='Needs rework').length),'Inspections needing rework']]},(all,t)=>
 catHead(1,'Home',[],c)+g(all,t,'Works',['hc_land','hc_build','hc_reno','hc_interior','hc_expand','hc_garden'],8)+g(all,t,'Contractors',['hc_contractor'],6)+g(all,t,'Permits and approvals',['hc_permit'],5)
 +g(all,t,'Materials',['hc_material'],6)+g(all,t,'Construction progress',['hc_progress'],4)+g(all,t,'Quality inspections',['hc_quality'],4)+g(all,t,'Completion and handover',['hc_handover'],4)
 +linksCard([link('Property and Asset Management',4),link('Legal permits',12,6),link('Family Records',10,4),link('Safety',11,15)]))
V['j-relocation']=(s,rs,c)=>mod(2,c,(all,t)=>[[String(X(all,'rl_plan').filter(open).length),'Relocation plans'],[String(X(all,'rl_inventory','rl_settle').filter(open).length),'Checklists open']],(all,t)=>
 catHead(2,'Relocation',[],c)+g(all,t,'Plans and destination',['rl_plan','rl_dest'],5)+g(all,t,'Housing, school and work',['rl_housing','rl_school'],6)+g(all,t,'Immigration requirements',['rl_imm'],5)+g(all,t,'Moving',['rl_mover','rl_transport'],4)
 +g(all,t,'Packing and settlement checklists',['rl_inventory','rl_settle'],4)+g(all,t,'Budget and timeline',['rl_budget','rl_timeline'],6)+g(all,t,'After the move',['rl_post'],3)
 +linksCard([link('Immigration compliance',12,4),link('ORCHARD',0),link('Family Human Resources',9),link('Travel',16)]))
V['j-business']=(s,rs,c)=>mod(3,c,(all,t)=>[[String(X(all,'bz_idea').filter(r=>['Idea','Exploring','Shortlisted'].includes(d(r,'stage'))).length),'Ideas in play'],[isParent(c)?money(sum(X(all,'bz_capital'),r=>num(d(r,'amount')))):'Parents only','Family capital committed']],(all,t)=>
 catHead(3,'Business',[],c)+g(all,t,'Ideas and opportunities',['bz_idea'],5)+g(all,t,'Establishment and feasibility',['bz_est','bz_feas','bz_plan'],6)+g(all,t,'Capital and ownership',['bz_capital','bz_own'],6)+g(all,t,'Development and expansion',['bz_dev','bz_expand'],4)
 +g(all,t,'Family responsibilities',['bz_resp'],5)+g(all,t,'Milestones',['bz_mile'],4)+g(all,t,'Performance',['bz_perf'],3)+note('This tracks the family’s involvement in a business, not the running of the business.')
 +linksCard([link('Family Finance',2),link('Legal contracts',12,8)]))
V['j-investment']=(s,rs,c)=>mod(4,c,(all,t)=>[[money(sum(X(all,'iv_capital'),r=>num(d(r,'capital')))),'Capital required'],[money(sum(X(all,'iv_contrib').filter(r=>d(r,'stage')==='Paid'),r=>num(d(r,'amount')))),'Contributed']],(all,t)=>
 catHead(4,'Investment',[],c)+g(all,t,'Proposed opportunities',['iv_prop'],5)+g(all,t,'Investments',['iv_property','iv_agri','iv_business','iv_joint'],6)+g(all,t,'Capital and contributions',['iv_capital','iv_contrib'],6)
 +g(all,t,'Feasibility, returns and risk',['iv_feas','iv_return','iv_objective'],6)+g(all,t,'Approvals',['iv_approval'],4)+g(all,t,'Milestones and reviews',['iv_mile','iv_review'],5)
 +linksCard([link('Family Finance',2),link('Family Governance',0)])+note('Transactions and holdings are recorded in Family Financial Management.'))
V['j-education']=(s,rs,c)=>mod(5,c,(all,t)=>[[String(X(all,'ed_benef').filter(r=>d(r,'stage')==='Selected').length),'Beneficiaries selected'],[money(sum(X(all,'ed_disb').filter(r=>d(r,'stage')==='Paid'),r=>num(d(r,'amount')))),'Disbursed']],(all,t)=>
 catHead(5,'Education',[],c)+g(all,t,'Programmes',['ed_spons','ed_schol','ed_prof','ed_higher','ed_skills','ed_mentor','ed_research','ed_infra'],8)+g(all,t,'Beneficiaries',['ed_benef'],6)+g(all,t,'Budget and disbursement',['ed_budget','ed_disb'],6)
 +g(all,t,'Progress assessments',['ed_assess'],4)+g(all,t,'Impact',['ed_impact'],3)
 +card('Children’s own education (ORCHARD)',`<p class="wnote">Each child’s own learning journey stays in ORCHARD. This module is for sponsoring others and for family-wide programmes.</p><p><a class="wlink" href="https://orchard-iota-blue.vercel.app" target="_blank" rel="noopener">Open ORCHARD ↗</a></p>`)
 +linksCard([link('Family Finance',2),link('Spiritual',5)]))
V['j-philanthropy']=(s,rs,c)=>mod(6,c,(all,t)=>[[money(sum(X(all,'ph_donate').filter(r=>d(r,'stage')==='Paid'),r=>num(d(r,'amount')))),'Given'],[String(sum(X(all,'ph_impact'),r=>num(d(r,'people')))),'People reached']],(all,t)=>
 catHead(6,'Philanthropy',[],c)+g(all,t,'Initiatives',['ph_charity','ph_community','ph_human','ph_ministry','ph_outreach','ph_health','ph_poverty','ph_foundation'],8)+g(all,t,'Beneficiaries',['ph_benef'],5)+g(all,t,'Donations',['ph_donate'],6)
 +g(all,t,'Volunteers',['ph_volunteer'],4)+g(all,t,'Impact',['ph_impact'],4)+g(all,t,'Continuity',['ph_sustain'],3)
 +linksCard([link('Spiritual Administration',5),link('Family Finance',2)]))

// ---------- 8 planning ----------
const PROFILE=[['Name and description','pi_name'],['Category','pi_category'],['Purpose','pi_purpose'],['Objectives','pi_objectives'],['Scope','pi_scope'],['Deliverables','pi_deliver'],['Success criteria','pi_success'],['Sponsor','pi_sponsor'],['Leader','pi_leader'],['Team','pi_team'],['External stakeholders','pi_external'],['Estimated budget','pi_budget'],['Resources','pi_resources'],['Dates','pi_dates'],['Priority','pi_priority'],['Approval','pi_approval']]
V['j-planning']=(s,rs,c)=>mod(7,c,(all,t)=>[[String(X(all,'pi_template').length),'Templates']],(all,t)=>{const ps=projects(all,t)
 return card('Project profile completeness',`<div class="wbvr">${ps.map(p=>{const got=PROFILE.filter(([,k])=>X(all,k).some(r=>same(d(r,'project'),p.n)||(k==='pi_name'&&same(r.title,p.n))));const miss=PROFILE.filter(x=>!got.includes(x));return `<div><span>${esc(p.n)}</span>${meter(pct(got.length,16))}<b>${got.length} of 16${miss.length&&miss.length<=4?' · missing '+miss.map(x=>x[0].toLowerCase()).join(', '):''}</b></div>`}).join('')}</div>`)
 +card('Profile fields',`<p class="wnote">Every project’s profile holds: ${PROFILE.map(x=>x[0].toLowerCase()).join(', ')}.</p>`)
 +sec('Approval status',X(all,'pi_approval'),t,6)+sec('Reusable templates',X(all,'pi_template'),t,6,'No templates yet.')+g(all,t,'Purpose, scope and deliverables',['pi_purpose','pi_scope','pi_deliver','pi_success'],8)+g(all,t,'Sponsor, leader and team',['pi_sponsor','pi_leader','pi_team','pi_external'],8)
 +g(all,t,'Budget, resources, dates and priority',['pi_budget','pi_resources','pi_dates','pi_priority'],8)+linksCard([link('Project portfolio',13,0),link('Documentation',13,14)])})

// ---------- 9 timelines ----------
const gantt=(ps,t)=>{const rows=ps.filter(p=>p.start&&p.end&&p.stage!=='Proposed');if(!rows.length)return empty('Add start and completion dates to see the chart.')
 const min=rows.map(p=>p.start).sort()[0],max=rows.map(p=>p.end).sort().reverse()[0],span=Math.max(1,diff(max,min)),pos=x=>Math.max(0,Math.min(100,diff(x,min)/span*100))
 return `<div class="wgantt">${rows.map(p=>`<div class="wgr"><span>${esc(p.n)}</span><div class="wgt"><i class="wgb ${p.stage==='Completed'?'done':p.delayed?'late':''}" style="left:${pos(p.start)}%;width:${Math.max(2,pos(p.end)-pos(p.start))}%"></i><i class="wgtoday" style="left:${pos(t)}%"></i></div></div>`).join('')}<p class="wnote">${fd(min)} to ${fd(max)}. The green line is today.</p></div>`}
V['j-timelines']=(s,rs,c)=>mod(8,c,(all,t)=>{const ms=X(all,'tl_mile');return [[pct(ms.filter(r=>d(r,'stage')==='Done').length,ms.length)+'%','Milestones done'],[String(ms.filter(r=>stat(r,t)==='Overdue').length),'Overdue',ms.some(r=>stat(r,t)==='Overdue')?'bad':'good']]},(all,t)=>{const ps=projects(all,t),ms=X(all,'tl_mile'),tk=X(all,'tk_task')
 const months=[...new Set(ms.map(r=>r.date.slice(0,7)))].sort()
 return card('Gantt chart',gantt(ps,t))
 +card('Kanban board',`<div class="wboard" style="grid-template-columns:repeat(4,1fr)">${['To do','In progress','Blocked','Done'].map(k=>`<div class="wcol ${k==='Blocked'?'bad':''}"><h6>${k} <b>${tk.filter(r=>(d(r,'stage')||'To do')===k).length}</b></h6>${tk.filter(r=>(d(r,'stage')||'To do')===k).slice(0,6).map(r=>btn(r,esc(r.title)+'<p>'+esc(d(r,'who')+' · '+d(r,'project'))+'</p>')).join('')}</div>`).join('')}</div>`)
 +card('Milestone calendar',months.length?months.map(m=>`<h6>${new Date(m+'-15T12:00:00').toLocaleDateString('en',{month:'long',year:'numeric'})}</h6>${ol(ms.filter(r=>r.date.startsWith(m)),t,8)}`).join(''):empty('No milestones yet.'))
 +card('Planned against actual',`<div class="wbvr">${ps.map(p=>`<div><span>${esc(p.n)}</span><b>${p.ms.filter(x=>d(x,'stage')==='Done').length} of ${p.ms.length} milestones · ${p.delay?p.delay+' days behind · forecast '+fd(p.forecast):'on schedule'}</b></div>`).join('')}</div>`)
 +sec('Overdue milestones',ms.filter(r=>stat(r,t)==='Overdue'),t,6,'No milestones overdue.')+sec('Upcoming milestones',upcoming(ms,t,60),t,6,'None in the next 60 days.')
 +g(all,t,'Dates and phases',['tl_dates','tl_phase'],8)+g(all,t,'Dependencies and deliverables',['tl_dep','tl_deliv'],6)+g(all,t,'Delays and adjustments',['tl_delay','tl_adjust'],6)+g(all,t,'Forecasts',['tl_forecast','tl_pva','tl_pct'],6)
 +g(all,t,'Alerts, reminders and saved views',['tl_overdue','tl_remind','tl_gantt','tl_kanban','tl_calendar'],6)+linksCard([link('Calendar',8),link('Tasks',13,10)])})

// ---------- 10 budget (parents only) ----------
V['j-budget']=(s,rs,c)=>{const all=A(c),t=c.today
 if(!isParent(c))return privacyNote('Project budgets are visible to parents.')
 const ps=projects(all,t),tot=k=>sum(ps,p=>p[k])
 return tiles([[money(tot('approved')),'Approved budgets'],[money(tot('spent')),'Spent'],[money(tot('committed')),'Committed'],[money(tot('addl')),'Funding still needed',tot('addl')?'warn':'good'],[money(tot('variance')),'Cost variance',tot('variance')>0?'warn':'good']])
 +card('Budget against actual',ps.map(p=>`<div class="wbvr"><div><span>${esc(p.n)}</span>${meter(pct(p.spent,p.approved||1))}<b>${money(p.spent)} of ${money(p.approved)} · ${p.variance>0?'over by '+money(p.variance):'under by '+money(-p.variance)}</b></div></div>`).join('')||empty('No budgets yet.'))
 +card('Funding sources',bars(cnt(X(all,'bg_source'),r=>d(r,'type')).map(([k])=>[k,sum(X(all,'bg_source').filter(r=>d(r,'type')===k),r=>num(d(r,'amount')))]),x=>money(x)))
 +card('Contributions by person',`<div class="wbvr">${[...groupBy(X(all,'bg_contrib'),r=>d(r,'who'))].map(([k,a])=>`<div><span>${esc(k||'Unspecified')}</span><b>${money(sum(a,r=>num(d(r,'amount'))))}</b></div>`).join('')||empty('No contributions recorded.')}</div>`)
 +sec('Needs attention',all.filter(r=>r.m===9&&att(r,t)),t,6,'Nothing needs attention.')+sec('Estimates and approved budgets',X(all,'bg_est','bg_app','bg_phase'),t,8)+sec('Income and expenditure',X(all,'bg_income','bg_proc','bg_pay'),t,8)
 +sec('Outstanding commitments',X(all,'bg_commit').filter(open),t,5)+sec('Contingency and extra funding',X(all,'bg_contingency','bg_addl'),t,5)+sec('Approvals',X(all,'bg_approval'),t,5)+sec('Variance and resources',X(all,'bg_bva','bg_variance','bg_resource'),t,6)+sec('Final expenditure reports',X(all,'bg_final'),t,4)
 +note('Payments and procurement marked Paid are counted in Family Financial Management. Cost variance is spend minus the budget share expected at the project’s current progress.')
 +linksCard([link('Family Finance',2),link('Family Records',10,5)])+privacyNote(PRIV)}

// ---------- 11 tasks ----------
V['j-tasks']=(s,rs,c)=>{const all=A(c),t=c.today,tk=X(all,'tk_task'),mine=tk.filter(r=>sameN(d(r,'who'),c.viewer)&&d(r,'stage')!=='Done')
 return tiles([[String(tk.filter(r=>d(r,'stage')!=='Done').length),'Open tasks'],[String(tk.filter(r=>stat(r,t)==='Overdue').length),'Overdue',tk.some(r=>stat(r,t)==='Overdue')?'bad':'good'],[String(tk.filter(r=>d(r,'stage')==='Blocked').length),'Blocked'],[String(mine.length),'Yours']])
 +card('Your responsibilities',mine.length?ol(mine.sort(byDate),t,10):empty('Nothing assigned to you right now.'))
 +card('Workload by person',`<div class="wbvr">${c.people.map(p=>{const o=tk.filter(r=>same(d(r,'who'),p.name)&&d(r,'stage')!=='Done'),l=o.filter(r=>stat(r,t)==='Overdue').length;return o.length?`<div><span>${esc(p.name)}</span>${meter(Math.min(100,o.length*14))}<b>${o.length} open${l?' · '+l+' overdue':''}</b></div>`:''}).join('')||empty('No open tasks.')}</div>`)
 +sec('Overdue tasks',tk.filter(r=>stat(r,t)==='Overdue').sort(byDate),t,6,'No tasks are overdue.')+sec('Blocked',tk.filter(r=>d(r,'stage')==='Blocked'),t,4,'Nothing is blocked.')+sec('Outstanding action items',X(all,'tk_action').filter(open),t,6)
 +g(all,t,'Team, roles and leadership',['tk_team','tk_roles','tk_lead'],8)+g(all,t,'Delegation and reassignment',['tk_delegate','tk_reassign','tk_shared'],6)+g(all,t,'Approvals and accountability',['tk_approval','tk_account','tk_workload'],6)+g(all,t,'Dependencies and progress',['tk_dep','tk_progress','tk_done','tk_prio'],6)
 +linksCard([link('Timelines',13,8),link('Calendar',8),link('Family Human Resources',9)])+privacyNote('Everyone sees their own responsibilities and the project tasks they are part of.')}

// ---------- 12 risks ----------
const RK=['rk_register','rk_fin','rk_ops','rk_legal','rk_sched','rk_res','rk_ext']
const SEVR=(l,i)=>{const n=({Low:1,Medium:2,High:3}[l]||1)*({Low:1,Medium:2,High:3}[i]||1);return n>=6?'Critical':n>=4?'High':n>=2?'Medium':'Low'}
V['j-risks']=(s,rs,c)=>mod(11,c,(all,t)=>{const rk=X(all,...RK).filter(r=>['Open','Mitigating'].includes(d(r,'stage')));return [[String(rk.length),'Active risks',rk.length?'warn':'good'],[String(rk.filter(r=>SEVR(d(r,'likelihood'),d(r,'impact'))==='Critical').length),'Critical'],[String(X(all,'rk_issue').filter(r=>d(r,'stage')!=='Resolved').length),'Open issues']]},(all,t)=>{const rk=X(all,...RK)
 return card('Risk heat map',`<div class="wbvr">${['High','Medium','Low'].map(i=>`<div><span>Impact ${i}</span><b>${['Low','Medium','High'].map(l=>l+' likelihood: '+rk.filter(r=>d(r,'likelihood')===l&&d(r,'impact')===i&&d(r,'stage')!=='Closed').length).join(' · ')}</b></div>`).join('')}</div>`)
 +card('Open risks by severity',bars(['Critical','High','Medium','Low'].map(k=>[k,rk.filter(r=>['Open','Mitigating'].includes(d(r,'stage'))&&SEVR(d(r,'likelihood'),d(r,'impact'))===k).length]),x=>String(x)))
 +sec('Highest risks',rk.filter(r=>['Open','Mitigating'].includes(d(r,'stage'))).sort((a,b)=>{const f=r=>({Low:1,Medium:2,High:3}[d(r,'likelihood')]||1)*({Low:1,Medium:2,High:3}[d(r,'impact')]||1);return f(b)-f(a)}),t,8,'No active risks.')
 +sec('Issues',X(all,'rk_issue'),t,6,'No issues.')+sec('Corrective actions',X(all,'rk_corr'),t,6)+g(all,t,'Mitigation, owners and contingencies',['rk_mit','rk_owner','rk_cont'],8)+g(all,t,'Assessments and severity',['rk_assess','rk_sev'],5)+g(all,t,'Resolution history',['rk_hist'],4)
 +linksCard([link('Safety and Security',11),link('Legal and Compliance',12),link('Family Finance',2)])})

// ---------- 13 stakeholders ----------
V['j-stakeholders']=(s,rs,c)=>mod(12,c,(all,t)=>[[String(X(all,'sh_partner','sh_contractor','sh_supplier','sh_adviser').length),'External parties'],[String(X(all,'sh_commit').filter(open).length),'Commitments open']],(all,t)=>{const pf=X(all,'sh_perf')
 return g(all,t,'Family stakeholders',['sh_internal'],6)+g(all,t,'Partners',['sh_partner'],5)+g(all,t,'Contractors and consultants',['sh_contractor'],6)+g(all,t,'Suppliers',['sh_supplier'],6)+g(all,t,'Advisers',['sh_adviser'],5)
 +card('Performance of contractors and suppliers',pf.length?`<div class="wbvr">${pf.map(r=>`<div><span>${esc(d(r,'name'))}</span><b>${esc(d(r,'rating'))}/5 · on time ${esc(d(r,'delivery'))} · ${esc(d(r,'quality'))}</b></div>`).join('')}</div>`:empty('No assessments yet.'))
 +g(all,t,'Agreements and quotations',['sh_agree','sh_quote'],6)+g(all,t,'Engagement and communication',['sh_engage','sh_comm'],6)+g(all,t,'Outstanding commitments',['sh_commit'],5)+g(all,t,'Contacts and roles',['sh_contact','sh_roles'],6)
 +linksCard([link('Legal advisers',12,11),link('Contracts',12,8),link('Family Human Resources',9)])})

// ---------- 14 communication ----------
V['j-communication']=(s,rs,c)=>mod(13,c,(all,t)=>{const dec=X(all,'cm_decision');return [[String(X(all,'cm_meeting').filter(r=>upcoming([r],t,30).length).length),'Meetings in 30 days'],[String(dec.filter(r=>d(r,'stage')==='Pending').length),'Decisions pending'],[String(X(all,'cm_approval','cm_change').filter(r=>d(r,'stage')==='Requested').length),'Approvals waiting']]},(all,t)=>{const dec=X(all,'cm_decision')
 return sec('Meetings',upcoming(X(all,'cm_meeting'),t,120),t,5,'No meetings scheduled.')+card('Decisions for the whole family',`<p class="wnote">Significant decisions go through the family’s governance process.</p>`+ol(dec.filter(r=>d(r,'governance')==='Yes'&&d(r,'stage')==='Pending'),t,5)+`<p>${link('Open Family Governance',0)}</p>`)
 +sec('Decision register',dec,t,6)+sec('Approval and change requests',X(all,'cm_approval','cm_change'),t,6)+sec('Action items and follow-ups',X(all,'cm_action','cm_follow').filter(open),t,6)+sec('Escalations',X(all,'cm_escalate'),t,4,'Nothing escalated.')
 +g(all,t,'Agendas and minutes',['cm_agenda'],4)+g(all,t,'Announcements, updates and discussion',['cm_announce','cm_update','cm_thread'],6)+g(all,t,'Correspondence and history',['cm_corr','cm_history'],5)
 +linksCard([link('Family Governance',0),link('Calendar',8)])})

// ---------- 15 documentation ----------
const DOCT=[['Proposal','dc_proposal'],['Feasibility study','dc_feas'],['Business case','dc_case'],['Plan','dc_plan'],['Contract','dc_contract'],['Permit','dc_permit'],['Inspection report','dc_inspect'],['Financial report','dc_fin'],['Completion certificate','dc_cert'],['Lessons learned','dc_lessons']]
V['j-documentation']=(s,rs,c)=>mod(14,c,(all,t)=>[[String(X(all,...DOCT.map(x=>x[1])).length),'Documents'],[String(X(all,'dc_proposal','dc_feas','dc_case','dc_plan','dc_design','dc_quote','dc_contract','dc_permit','dc_proc','dc_photo','dc_inspect','dc_fin','dc_meeting','dc_cert','dc_handover','dc_lessons').filter(r=>d(r,'kept')==='Not yet filed').length),'Not yet filed in Records']],(all,t)=>{const ps=projects(all,t)
 return card('Key documents by project',`<div class="wbvr">${ps.filter(p=>p.stage!=='Proposed').map(p=>{const have=DOCT.filter(([,k])=>X(all,k).some(r=>same(d(r,'project'),p.n)));return `<div><span>${esc(p.n)}</span>${meter(pct(have.length,DOCT.length))}<b>${have.length} of ${DOCT.length}</b></div>`}).join('')}</div>`)
 +g(all,t,'Proposals and plans',['dc_proposal','dc_feas','dc_case','dc_plan'],8)+g(all,t,'Designs and quotations',['dc_design','dc_quote','dc_proc'],6)+g(all,t,'Contracts and permits',['dc_contract','dc_permit'],6)+g(all,t,'Photographs, inspections and reports',['dc_photo','dc_inspect','dc_fin','dc_meeting'],8)
 +g(all,t,'Completion and handover',['dc_cert','dc_handover','dc_lessons'],5)+g(all,t,'Version history',['dc_version'],5)+note('Files are kept in Family Records and Documentation and linked here by project, so there is one authoritative copy.')
 +linksCard([link('Family Records',10),link('Legal',12)])})

// ---------- 16 performance ----------
V['j-performance']=(s,rs,c)=>mod(15,c,(all,t)=>[[String(X(all,'pm_progress','pm_mile','pm_sched','pm_budget','pm_deliv','pm_resource','pm_out','pm_risk','pm_quality','pm_expact','pm_benefit','pm_social','pm_long').filter(r=>d(r,'stage')==='Off track').length),'Indicators off track']],(all,t)=>{const ps=projects(all,t),isP=isParent(c)
 return card('Project scorecard',`<div class="wbvr">${ps.filter(p=>p.stage!=='Proposed').map(p=>{const sched=p.delay?'behind '+p.delay+' days':'on schedule',bud=isP?(p.variance>0?'over budget':'within budget'):'';return `<div><span>${esc(p.n)}</span>${meter(p.progress)}<b>${p.progress}% · ${sched}${bud?' · '+bud:''} · ${p.openRk.length} risks · ${p.openIs.length} issues</b></div>`}).join('')}</div>`)
 +g(all,t,'Configurable indicators',['pm_progress','pm_mile','pm_sched','pm_budget','pm_deliv','pm_resource','pm_out','pm_risk','pm_quality'],10)+g(all,t,'Outcomes and benefits',['pm_expact','pm_benefit','pm_social','pm_long'],8)
 +g(all,t,'Success and post-project evaluations',['pm_success','pm_post'],5)+g(all,t,'Lessons learned',['pm_lessons'],4)+note('Indicators can be added for each project, with a target, the actual value and a unit that suits its goals.')
 +linksCard([link('Strategic initiatives',13,16),link('Family Finance',2)])})

// ---------- 17 strategy ----------
V['j-strategy']=(s,rs,c)=>mod(16,c,(all,t)=>[[String(X(all,'st_objective').length),'Strategic objectives']],(all,t)=>{const ps=projects(all,t),ob=X(all,'st_objective'),orphans=ps.filter(p=>p.stage!=='Completed'&&!ob.some(o=>same(d(o,'objective'),p.obj)))
 return g(all,t,'Family vision and mission',['st_vision'],3)+card('Objectives and the projects behind them',ob.length?`<div class="wbvr">${ob.map(o=>{const lp=ps.filter(p=>same(p.obj,d(o,'objective')));const pr=lp.length?avg(lp.map(p=>p.progress)):num(d(o,'progress'));return `<div><span>${esc(d(o,'objective'))}</span>${meter(pr)}<b>${pr}% · ${lp.length} project${lp.length===1?'':'s'} · ${esc(d(o,'stage'))}</b></div>`}).join('')}</div>`:empty('No objectives yet.'))
 +card('Projects not linked to an objective',orphans.length?`<div class="wbvr">${orphans.map(p=>`<div><span>${esc(p.n)}</span><b>Objective: ${esc(p.obj||'none')}</b></div>`).join('')}</div>`:empty('Every project supports an objective.'))
 +g(all,t,'Annual and multi-year initiatives',['st_annual','st_multi'],6)+g(all,t,'Generational, wealth, capacity and legacy',['st_gen','st_wealth','st_capacity','st_legacy'],8)+g(all,t,'Priorities and dependencies',['st_priority','st_depend'],6)+g(all,t,'Progress and reviews',['st_progress','st_review'],6)
 +linksCard([link('Family Governance',0),link('Project portfolio',13,0)])})

// ---------- 18 dashboard ----------
V['j-dashboard']=(s,rs,c)=>{const all=A(c),t=c.today,ps=projects(all,t),isP=isParent(c),by=k=>ps.filter(p=>p.stage===k),act=ps.filter(p=>['Active','Proposed'].includes(p.stage))
 const tk=X(all,'tk_task'),ms=X(all,'tl_mile'),late=[...tk.filter(r=>stat(r,t)==='Overdue'),...X(all,'tl_deliv').filter(r=>stat(r,t)==='Overdue')]
 const tot=k=>sum(ps,p=>p[k]),ob=X(all,'st_objective'),done=by('Completed')
 return tiles([[String(ps.length),'Projects'],[String(act.length),'Active and proposed'],[String(done.length+by('Suspended').length),'Completed and suspended'],[avg(by('Active').map(p=>p.progress))+'%','Average progress'],[String(ps.filter(p=>p.delayed).length),'Delayed',ps.some(p=>p.delayed)?'warn':'good'],[String(X(all,'pf_approval','cm_approval','cm_change','pi_approval').filter(r=>['Requested','Submitted'].includes(d(r,'stage'))).length),'Approvals waiting']])
 +(isP?tiles([[money(tot('approved')),'Approved budgets'],[money(tot('spent')),'Spent'],[money(tot('variance')),'Variance',tot('variance')>0?'warn':'good'],[money(tot('addl')),'Funding still needed']]):'')
 +card('Projects by category',bars(cnt(ps,p=>p.cat),x=>String(x)))+card('Projects by strategic objective',bars(cnt(ps,p=>p.obj),x=>String(x)))
 +card('Progress by project',`<div class="wbvr">${ps.map(p=>projLine(p,c,false)).join('')}</div>`)
 +sec('Upcoming milestones',upcoming(ms,t,45),t,5,'None in the next 45 days.')+sec('Overdue tasks and deliverables',late,t,6,'Nothing overdue.')
 +card('Projects with delays',ps.filter(p=>p.delayed).length?`<div class="wbvr">${ps.filter(p=>p.delayed).map(p=>`<div><span>${esc(p.n)}</span><b>${p.delay?p.delay+' days behind · forecast '+fd(p.forecast):'past planned completion'}</b></div>`).join('')}</div>`:empty('No delays.'))
 +card('Risks and issues',`<p>${ps.reduce((a,p)=>a+p.openRk.length,0)} active risks · ${ps.reduce((a,p)=>a+p.openIs.length,0)} unresolved issues</p>`)
 +sec('Pending approvals',X(all,'pf_approval','cm_approval','cm_change','pi_approval').filter(r=>['Requested','Submitted'].includes(d(r,'stage'))),t,5,'None waiting.')
 +card('Family member responsibilities',`<div class="wbvr">${c.people.map(p=>{const o=tk.filter(r=>same(d(r,'who'),p.name)&&d(r,'stage')!=='Done');return o.length?`<div><span>${esc(p.name)}</span><b>${o.length} open task${o.length===1?'':'s'}</b></div>`:''}).join('')}</div>`)
 +card('Projected completion dates',`<div class="wbvr">${ps.filter(p=>p.forecast&&p.stage!=='Completed').map(p=>`<div><span>${esc(p.n)}</span><b>${fd(p.forecast)}</b></div>`).join('')}</div>`)
 +card('Strategic initiative achievement',ob.length?`<div class="wbvr">${ob.map(o=>`<div><span>${esc(d(o,'objective'))}</span>${meter(num(d(o,'progress')))}<b>${num(d(o,'progress'))}% · ${esc(d(o,'stage'))}</b></div>`).join('')}</div>`:empty('No objectives.'))
 +card('Completed project outcomes',done.length?`<div class="wbvr">${done.map(p=>`<div><span>${esc(p.n)}</span><b>${esc(X(all,'pm_post').find(r=>same(d(r,'project'),p.n))?d(X(all,'pm_post').find(r=>same(d(r,'project'),p.n)),'what'):'Outcome not yet recorded')}</b></div>`).join('')}</div>`:empty('None completed yet.'))
 +linksCard([link('Family Governance',0),link('Family Finance',2),link('Calendar',8),link('Family Human Resources',9),link('Family Records',10),link('Legal',12),link('Property and Asset Management',4),link('Safety',11),link('Spiritual',5),link('ORCHARD',0)])+privacyNote(PRIV)}

const prevModule=hooks.module
hooks.module=(spec,rs,c)=>spec.cat===13?`<div class="wb">${(V[spec.view]||(()=>''))(spec,rs,c)}</div>`:prevModule(spec,rs,c)
