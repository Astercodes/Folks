// Family Human Resource Management: hooks and views for the 13 modules.
// Staff are household employees. Confidential records are visible only to the parents.
import {hooks,esc,tiles,card,bars,meter,empty,fd,rel,addDays,groupBy,sum,open,diff,num,monthKey,specOf,d,FM,money,byDate,btn,sameN,note,V,privacyNote} from './finlib.js'
import {steps,occurrences} from './workbench.js'
import './cviews.js'

const prevStatus=hooks.status,prevMeta=hooks.meta,prevActions=hooks.actions,prevApply=hooks.apply
const GOOD=['Active','Approved','Paid','Done','Completed','Verified','Compliant','Signed','Issued','Revoked','Returned','Resolved','Present','Valid','Renewed','Closed','Read','Checked','Provided','Pass','Filled','Taken','Served','Confirmed','Hired','Accepted','Arranged','Repaid','Replied','Left','Sent']
const BAD=['Declined','Rejected','Expired','Overdue','Late','Absent','Missed','Lost','Problem found','Not suitable','Needs redoing','Needs improvement','Struggling','Serious','Action needed','Outstanding','Not confirmed','Not renewed','Needs attention']
const FINAL=new Set(['Done','Paid','Completed','Hired','Rejected','Declined','Filled','Withdrawn','Signed','Issued','Revoked','Returned','Resolved','Closed','Taken','Cancelled','Left','Served','Waived','Renewed','Not renewed','Confirmed','Not confirmed','Ended','Repaid','Verified','Provided','Checked','Replied','Read','Lost','Approved','Accepted','Reviewed','Compliant'])
const stageField=spec=>spec.fields.find(f=>f.o&&f.k==='stage')
const MONTHLY=r=>{const a=num(d(r,'amount')),f=d(r,'freq');return f==='Weekly'?a*4.33:f==='Daily'?a*26:a}

hooks.status=(spec,r,t)=>{
 if(r.category!==9)return prevStatus(spec,r,t)
 const sk=stageField(spec)
 if(sk&&spec.act==='stage'){const v=d(r,'stage')||sk.o[0];if(r.date&&spec.dated&&!FINAL.has(v)&&r.date<t&&!['Active','On leave','Probation','Scheduled','Open','Sourcing'].includes(v))return ['Overdue','bad'];return [v,GOOD.includes(v)?'ok':BAD.includes(v)?'bad':'warn']}
 if(d(r,'expiry')){const n=diff(d(r,'expiry'),t);return n<0?['Expired','bad']:n<=60?['Expires in '+n+' days','warn']:['Valid','ok']}
 return prevStatus(spec,r,t)
}
hooks.meta=(spec,r,t)=>{
 if(r.category!==9)return prevMeta(spec,r,t)
 const skip=new Set(['notes','notes2','steps','duties','detail','text','review','strengths','focus','items','reason','outcome','concern','summary','expect','stage','staff','role','candidate'])
 const out=[],who=d(r,'staff')||d(r,'candidate');if(who)out.push(who)
 if(d(r,'role')&&d(r,'staff'))out.push(d(r,'role'))
 if(d(r,'time'))out.push(d(r,'time')+(d(r,'end')?'–'+d(r,'end'):''))
 for(const f of spec.fields){
  if(out.length>=4)break
  const v=d(r,f.k);if(!v||skip.has(f.k)||f.t==='textarea'||['time','end','repeat'].includes(f.k))continue
  if(f.t==='checklist'){const s=steps(v);if(s.length)out.push(s.filter(x=>x.done).length+' of '+s.length+' steps');continue}
  if(f.t==='money')out.push(f.l+' '+money(v));else if(f.t==='number')out.push(f.l+' '+v);else if(f.t==='date')out.push(f.l+' '+fd(v));else out.push(v)
 }
 if(r.date&&spec.dated&&open(r))out.push(rel(r.date,t))
 return out.filter(Boolean).join(' · ')+(spec.o.conf==='1'?' · Confidential':'')
}
hooks.actions=(spec,r,t,c)=>prevActions(spec,r,t,c)
hooks.apply=(spec,r,act,arg,t,c)=>{
 if(r.category!==9)return prevApply(spec,r,act,arg,t,c)
 const out=prevApply(spec,r,act,arg,t,c)
 if(out&&!out.error&&/^set:stage:/.test(act)){const v=act.split(':').slice(2).join(':');out.status=FINAL.has(v)?'Complete':'Active'}
 return out
}

// ---------- helpers ----------
const A=c=>c.everything.filter(r=>r.category===9)
const fm=r=>FM(r).replace(/^r_/,'')
const X=(all,...forms)=>all.filter(r=>forms.includes(fm(r)))
const ol=(items,fn,n=8)=>items.length?`<div class="wagenda">${items.slice(0,n).map(fn).join('')}</div>`:''
const cnt=(rs,f)=>[...groupBy(rs,f)].map(([k,a])=>[k||'Unspecified',a.length]).sort((a,b)=>b[1]-a[1])
const recent=rs=>[...rs].sort((a,b)=>(b.date||'').localeCompare(a.date||''))
const sub=(r,...ks)=>ks.map(k=>d(r,k)).filter(Boolean).join(' · ')
const link=(label,id,m)=>`<button data-act="go" data-id="${id}"${m!==undefined?` data-m="${m}"`:''}>${esc(label)}</button>`
const linksCard=(title,items)=>card(title,`<div class="wreports">${items.join('')}</div>`)
const clip=(s,n=100)=>{s=String(s||'');return s.length>n?s.slice(0,n-1)+'…':s}
const rb=(r,sb,cls)=>btn(r,`<time>${r.date?fd(r.date):'—'}</time>${esc(r.title)}<em>${esc(sb||'')}</em>`,cls)
const nm=r=>d(r,'staff')||d(r,'candidate')
const isParent=c=>c.people.some(p=>/parent|head/i.test(p.role)&&sameN(p.name,c.viewer))
const lock=c=>isParent(c)?'':privacyNote('Some details here are confidential and are visible only to the parents.')
const same=(a,b)=>(a||'').trim().toLowerCase()===(b||'').trim().toLowerCase()
const ROLEORDER=['Nanny','Housekeeper','Driver','Caregiver','Cook','Security','Gardener','Other']
const pct=(a,b)=>b?Math.min(100,Math.round(100*a/b)):0

// roster: one entry per staff member
const roster=(all,t)=>{
 const prof=X(all,'hd_prof'),job=X(all,'hd_job'),leave=X(all,'at_leave'),shifts=X(all,'at_shift')
 return prof.map(p=>{
  const n=nm(p),jb=job.find(j=>same(nm(j),n)),st=d(jb||{},'stage')||'Active'
  const lv=leave.find(l=>same(nm(l),n)&&['Approved','Taken'].includes(d(l,'stage'))&&l.date<=t&&(d(l,'to')||l.date)>=t)
  const sh=shifts.filter(s=>same(nm(s),n)&&d(s,'stage')!=='Cancelled').flatMap(s=>occurrences(s,t,t)).length>0
  const left=['Resigned','Terminated'].includes(st)
  return {p,n,role:d(p,'role'),st,jb,lv,onDuty:sh&&!lv&&!left,onLeave:!!lv||st==='On leave',left,start:p.date}
 })
}
const tenure=(from,t)=>{if(!from)return '';const m=Math.max(0,Math.round(diff(t,from)/30.4));return m>=12?Math.floor(m/12)+' yr'+(m>=24?'s':'')+(m%12?' '+m%12+' mo':''):m+' months'}
const upcoming=(rs,key,t,days)=>rs.filter(r=>d(r,key)&&diff(d(r,key),t)<=days).sort((a,b)=>d(a,key).localeCompare(d(b,key)))
// monthly pay for a staff member
const payFor=(all,n,t)=>{
 const mk=monthKey(t),sal=recent(X(all,'pr_sal').filter(r=>same(nm(r),n)&&r.date<=t))[0],base=sal?MONTHLY(sal):0
 const allow=sum(X(all,'pr_all').filter(r=>same(nm(r),n)&&monthKey(r.date)===mk),r=>num(d(r,'amount')))
 const ot=sum(X(all,'pr_ot').filter(r=>same(nm(r),n)&&monthKey(r.date)===mk),r=>num(d(r,'amount'))||num(d(r,'hours'))*num(d(r,'rate')))
 const ded=sum(X(all,'pr_ded').filter(r=>same(nm(r),n)),r=>num(d(r,'amount'))||base*num(d(r,'rate'))/100)
 const adv=sum(X(all,'pr_adv').filter(r=>same(nm(r),n)&&d(r,'kind')==='Advance'&&['Approved','Paid'].includes(d(r,'stage'))),r=>num(d(r,'repay')))
 const gross=base+allow+ot,net=gross-ded-adv
 return {base,allow,ot,ded,adv,gross,net,role:sal&&d(sal,'role')}
}

// ---------- 1 directory ----------
V['r-directory']=(spec,rs,c)=>{
 const all=A(c),t=c.today,ro=roster(all,t),act=ro.filter(x=>!x.left)
 const quals=X(all,'hd_qual').filter(r=>d(r,'expiry')),soon=quals.filter(r=>diff(d(r,'expiry'),t)<=90)
 return tiles([[String(act.length),'Active staff'],[String(act.filter(x=>x.onDuty).length),'On duty today'],[String(act.filter(x=>x.onLeave).length),'On leave'],[String(act.filter(x=>x.st==='Probation').length),'On probation'],[String(soon.length),'Certificates expiring in 90 days',soon.length?'warn':'good']])
 +card('Our household team',ro.length?`<div class="wemgrid">${ro.map(x=>btn(x.p,`<b>${esc(x.n)}</b><em>${esc(x.role)} · ${esc(d(x.jb||{},'jobtitle')||'')}</em><small>${esc(x.left?x.st:x.onLeave?'On leave':x.onDuty?'On duty today':'Off today')} · ${esc(tenure(x.start,t))}</small>${d(x.p,'phone')?`<small>${esc(d(x.p,'phone'))}</small>`:''}`)).join('')}</div>`:empty('Add your first staff profile.'))
 +card('By category',bars(cnt(act,x=>x.role),x=>String(x)))
 +card('Employment',ol(X(all,'hd_job'),r=>rb(r,sub(r,'staff','jobtitle','etype','stage')),8))
 +card('Assigned household and supervisor',ol(X(all,'hd_assign'),r=>rb(r,sub(r,'staff','household')+' · supervised by '+d(r,'supervisor')),8))
 +card('Qualifications and certifications',ol(quals.sort((a,b)=>d(a,'expiry').localeCompare(d(b,'expiry'))),r=>rb(r,sub(r,'staff','qual')+' · expires '+fd(d(r,'expiry')),diff(d(r,'expiry'),t)<=90?'warn':''),8))
 +card('Emergency contacts',isParent(c)?ol(X(all,'hd_emerg'),r=>rb(r,sub(r,'staff','contact','relation','phone')),8):empty('Emergency contacts are visible only to the parents.'))
 +card('Start dates and probation',ol(X(all,'hd_start').sort(byDate),r=>rb(r,sub(r,'staff','role')+' · '+tenure(r.date,t)+(d(r,'probation')?' · probation ended '+fd(d(r,'probation')):'')),8))
 +lock(c)+note('Staff are people employed by the household. Their profiles are separate from the family directory.')
}

// ---------- 2 recruitment ----------
V['r-recruit']=(spec,rs,c)=>{
 const all=A(c),t=c.today,needs=X(all,'rc_need').filter(open),apps=X(all,'rc_app'),stages=['Applied','Shortlisted','Interviewed','Offered','Hired','Rejected']
 const ints=X(all,'rc_int').filter(r=>d(r,'stage')==='Scheduled'&&r.date>=t).sort(byDate),prob=X(all,'rc_prob').filter(open)
 return tiles([[String(needs.length),'Open positions'],[String(apps.filter(r=>!['Hired','Rejected'].includes(d(r,'stage'))).length),'Active candidates'],[String(ints.length),'Interviews scheduled'],[String(X(all,'rc_bg').filter(open).length),'Checks in progress'],[String(prob.length),'In probation']])
 +card('Staffing needs',ol(needs.sort(byDate),r=>rb(r,sub(r,'role','count','urgency','why'),d(r,'urgency')==='Urgent'?'warn':''),5)||empty('No open positions.'))
 +card('Candidate pipeline',`<div class="wboard">${stages.map(s=>`<div class="wcol"><h6>${s} <b>${apps.filter(r=>(d(r,'stage')||'Applied')===s).length}</b></h6>${apps.filter(r=>(d(r,'stage')||'Applied')===s).map(r=>btn(r,esc(nm(r)+' · '+d(r,'role')))).join('')}</div>`).join('')}</div>`)
 +card('Interviews and assessments',ol(X(all,'rc_int').sort(byDate),r=>rb(r,sub(r,'candidate','role','panel','time','outcome')+(d(r,'score')?' · scored '+d(r,'score')+'/10':'')),6))
 +card('Job descriptions',ol(X(all,'rc_jd'),r=>rb(r,sub(r,'role','hours','pay')),4))
 +card('Background checks and references',ol(X(all,'rc_bg'),r=>rb(r,sub(r,'candidate','check','referee','stage'),d(r,'stage')==='Problem found'?'bad':''),6))
 +card('Offers',ol(X(all,'rc_off'),r=>rb(r,sub(r,'candidate','role','stage')+(d(r,'salary')?' · '+money(d(r,'salary'))+' a month':'')),4))
 +card('Onboarding',ol(X(all,'rc_onb').sort(byDate),r=>rb(r,sub(r,'staff','role')+' · '+steps(d(r,'steps')).filter(x=>x.done).length+'/'+steps(d(r,'steps')).length+' steps'),4))
 +card('Probation',ol(prob.sort(byDate),r=>rb(r,sub(r,'staff','role','stage')+' · ends '+fd(r.date)),4)||empty('No one is in probation.'))
 +linksCard('Connected modules',[link('Calendar and scheduling',8,15),link('Family Finance',2)])
 +lock(c)+note('Candidates are only shown to the parents. Nobody is hired until an offer is accepted and checks are verified.')
}

// ---------- 3 contracts ----------
V['r-contracts']=(spec,rs,c)=>{
 const all=A(c),t=c.today,con=X(all,'ct_con').filter(r=>d(r,'ends')),soon=con.filter(r=>!['Expired','Ended'].includes(d(r,'stage'))&&diff(d(r,'ends'),t)<=90),nda=X(all,'ct_nda')
 return tiles([[String(X(all,'ct_con').filter(r=>d(r,'stage')==='Active').length),'Active contracts'],[String(soon.length),'Renewals in 90 days',soon.length?'warn':'good'],[String(nda.filter(r=>d(r,'stage')==='Pending').length),'Confidentiality unsigned'],[String(X(all,'ct_pol').length),'Household policies'],[String(X(all,'ct_doc').length),'Documents on file']])
 +card('Contract timeline',con.length?`<div class="wbvr">${con.sort((a,b)=>d(a,'ends').localeCompare(d(b,'ends'))).map(r=>{const left=diff(d(r,'ends'),t),tot=Math.max(1,diff(d(r,'ends'),r.date));return `<div><span>${esc(nm(r))}</span>${meter(pct(tot-left,tot))}<b>${left<0?'Ended '+fd(d(r,'ends')):left+' days left'}</b></div>`}).join('')}</div>`:empty('No contracts yet.'))
 +card('Renewals due',ol(X(all,'ct_ren').filter(open).sort(byDate),r=>rb(r,sub(r,'staff','contract')+' · '+diff(r.date,t)+' days',diff(r.date,t)<=60?'warn':''),5)||empty('No renewals open.'))
 +card('Contracts',ol(X(all,'ct_con'),r=>rb(r,sub(r,'staff','role','ref','stage')),6))
 +card('Terms and conditions',ol(X(all,'ct_terms'),r=>rb(r,sub(r,'staff','hours','notice')+' days notice · '+d(r,'leave')+' days leave'),6))
 +card('Confidentiality agreements',ol(nda,r=>rb(r,sub(r,'staff','stage')),6))
 +card('Household employment policies',ol(X(all,'ct_pol'),r=>rb(r,sub(r,'applies','version')+' · '+clip(d(r,'summary'),70)),6))
 +card('Supporting documents',ol(X(all,'ct_doc'),r=>rb(r,sub(r,'staff','doc','ref')),6))
 +card('Employment history',ol(recent(X(all,'ct_hist')),r=>rb(r,sub(r,'staff','event','detail')),6))
 +lock(c)
}

// ---------- 4 payroll ----------
V['r-payroll']=(spec,rs,c)=>{
 const all=A(c),t=c.today,ro=roster(all,t).filter(x=>!x.left),mk=monthKey(t)
 const rows=ro.map(x=>({x,...payFor(all,x.n,t)})),total=sum(rows,r=>r.net),gross=sum(rows,r=>r.gross)
 const paid=X(all,'pr_pay').filter(r=>d(r,'stage')==='Paid'),thisMonth=paid.filter(r=>monthKey(r.date)===mk),due=X(all,'pr_due').filter(open)
 const months=Array.from({length:6},(_,i)=>{const dt=new Date(t+'T12:00:00');dt.setMonth(dt.getMonth()-5+i);const k=dt.toISOString().slice(0,7);return [dt.toLocaleDateString('en',{month:'short'}),sum(paid.filter(r=>monthKey(r.date)===k),r=>num(d(r,'amount')))]})
 const exp=X(all,'pr_exp'),byKind=cnt(exp,r=>d(r,'kind')).map(([k])=>[k,sum(exp.filter(r=>d(r,'kind')===k),r=>num(d(r,'amount')))])
 return tiles([[money(gross),'Gross payroll this month'],[money(total),'Net to be paid'],[money(sum(thisMonth,r=>num(d(r,'amount')))),'Paid this month'],[String(due.length),'Outstanding items',due.length?'warn':'good'],[money(sum(X(all,'pr_adv').filter(r=>d(r,'kind')==='Advance'&&['Approved','Paid'].includes(d(r,'stage'))),r=>num(d(r,'amount'))-0)),'Advances given']])
 +card('This month’s payroll',rows.length?`<div class="whrt"><table><thead><tr><th>Staff</th><th>Salary</th><th>Allowances</th><th>Overtime</th><th>Deductions</th><th>Advance repaid</th><th>Net</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${esc(r.x.n)}<br><small>${esc(r.x.role)}</small></td><td>${money(r.base)}</td><td>${money(r.allow)}</td><td>${money(r.ot)}</td><td>−${money(r.ded)}</td><td>−${money(r.adv)}</td><td><b>${money(r.net)}</b></td></tr>`).join('')}<tr><td><b>Total</b></td><td colspan="5"></td><td><b>${money(total)}</b></td></tr></tbody></table></div>`:empty('Set up salaries to see payroll.'))
 +card('Monthly salary payments',bars(months,x=>money(x)))
 +card('Salary payment history',ol(recent(X(all,'pr_pay')),r=>rb(r,sub(r,'staff','period','method','stage')+' · '+money(d(r,'amount'))),6))
 +card('Outstanding obligations',ol(due.sort(byDate),r=>rb(r,sub(r,'staff','item','stage')+' · '+money(d(r,'amount')),r.date<t?'bad':''),5)||empty('Nothing is owed.'))
 +card('Allowances and bonuses',ol(recent(X(all,'pr_all')),r=>rb(r,sub(r,'staff','kind','reason','stage')+' · '+money(d(r,'amount'))),5))
 +card('Overtime',ol(recent(X(all,'pr_ot')),r=>rb(r,sub(r,'staff','hours','stage')+' hours at '+money(d(r,'rate'))+' = '+money(num(d(r,'amount'))||num(d(r,'hours'))*num(d(r,'rate')))),5))
 +card('Advances and reimbursements',ol(recent(X(all,'pr_adv')),r=>rb(r,sub(r,'staff','kind','stage')+' · '+money(d(r,'amount'))+(d(r,'repay')?' · '+money(d(r,'repay'))+' a month':'')),5))
 +card('Statutory deductions',ol(X(all,'pr_ded'),r=>rb(r,sub(r,'staff','kind')+' · '+(num(d(r,'amount'))?money(d(r,'amount')):d(r,'rate')+'%')),6))
 +card('Payslips',ol(recent(X(all,'pr_slip')),r=>rb(r,sub(r,'staff','period')+' · net '+money(d(r,'net'))),6))
 +card('Employment expenditure',byKind.length?bars(byKind,x=>money(x)):empty('No expenditure recorded.'))
 +linksCard('Connected modules',[link('Family Finance',2)])+note('Salaries paid here count in Family Finance under Other. Figures are in the portal’s display currency.')+lock(c)
}

// ---------- 5 attendance ----------
V['r-attendance']=(spec,rs,c)=>{
 const all=A(c),t=c.today,ro=roster(all,t).filter(x=>!x.left),day=X(all,'at_day').filter(r=>r.date===t),pend=X(all,'at_leave').filter(r=>d(r,'stage')==='Requested')
 const week=Array.from({length:7},(_,i)=>addDays(t,-i)),hrs=n=>sum(X(all,'at_clock').filter(r=>same(nm(r),n)&&week.includes(r.date)),r=>num(d(r,'hours')))
 const bal=n=>{const b=recent(X(all,'at_bal').filter(r=>same(nm(r),n)))[0];return b?num(d(b,'entitled'))+num(d(b,'carried'))-num(d(b,'taken')):null}
 return tiles([[String(ro.filter(x=>x.onDuty).length),'On duty today'],[String(ro.filter(x=>x.onLeave).length),'On leave'],[String(day.filter(r=>['Absent','Late'].includes(d(r,'status'))).length),'Late or absent today'],[String(pend.length),'Leave requests waiting',pend.length?'warn':'good'],[String(X(all,'at_rep').filter(open).length),'Replacements arranged']])
 +card('Today',`<div class="wbvr">${ro.map(x=>{const a=day.find(r=>same(nm(r),x.n));return `<div><span>${esc(x.n)} · ${esc(x.role)}</span><b>${a?esc(d(a,'status')+(d(a,'in')?' · '+d(a,'in'):'')):x.onLeave?'On leave':x.onDuty?'Expected':'Day off'}</b></div>`}).join('')}</div>`)
 +card('Leave waiting for a decision',pend.length?ol(pend.sort(byDate),r=>rb(r,sub(r,'staff','type')+' · '+d(r,'days')+' days · until '+fd(d(r,'to')||r.date)),5):empty('No leave requests are waiting.'))
 +card('Hours this week',`<div class="wbvr">${ro.map(x=>{const h=hrs(x.n);return `<div><span>${esc(x.n)}</span>${meter(pct(h,48))}<b>${h} h</b></div>`}).join('')}</div>`)
 +card('Working hours and overtime',ol(recent(X(all,'at_hours')),r=>rb(r,sub(r,'staff')+' · '+d(r,'hours')+' h worked · '+(num(d(r,'overtime'))||0)+' h overtime of '+(d(r,'limit')||'—')+' contracted'),6))
 +card('Leave balances',`<div class="wbvr">${ro.map(x=>{const b=bal(x.n);return `<div><span>${esc(x.n)}</span><b>${b===null?'—':b+' days left'}</b></div>`}).join('')}</div>`)
 +card('Shifts',ol(X(all,'at_shift').sort(byDate),r=>rb(r,sub(r,'staff','shift','time','end','repeat')),7))
 +card('Leave',ol(recent(X(all,'at_leave')),r=>rb(r,sub(r,'staff','type','stage')+' · '+d(r,'days')+' days'),6))
 +card('Days off and public holidays',ol(X(all,'at_off').filter(r=>r.date>=t).sort(byDate),r=>rb(r,sub(r,'staff','kind')),5))
 +card('Absence records',ol(recent(X(all,'at_abs')),r=>rb(r,sub(r,'staff','reason','evidence')+' · told us '+(d(r,'notified')==='Yes'?'in advance':'late')),5))
 +card('Replacement arrangements',ol(X(all,'at_rep'),r=>rb(r,sub(r,'staff','replacement','cover','stage')),4))
 +card('Clock-in records',ol(recent(X(all,'at_clock')),r=>rb(r,sub(r,'staff','in','out')+' · '+d(r,'hours')+' h'),5))
 +linksCard('Connected modules',[link('Calendar and scheduling',8,0)])+note('Shifts, leave and days off appear in the family calendar.')
}

// ---------- 6 duties ----------
V['r-duties']=(spec,rs,c)=>{
 const all=A(c),t=c.today,ro=roster(all,t).filter(x=>!x.left),tr=X(all,'du_track'),outstanding=tr.filter(open),over=outstanding.filter(r=>r.date<t)
 const todayDuties=X(all,'du_sched').filter(s=>d(s,'stage')!=='Cancelled').flatMap(s=>occurrences(s,t,t).map(x=>({s,x})))
 const load=ro.map(x=>[x.n,sum(X(all,'du_load').filter(r=>same(nm(r),x.n)).slice(-1),r=>num(d(r,'hours')))||X(all,'du_sched','du_ind').filter(r=>same(nm(r),x.n)).length*3]).sort((a,b)=>b[1]-a[1])
 return tiles([[String(todayDuties.length),'Duties today'],[String(outstanding.length),'Outstanding'],[String(over.length),'Overdue',over.length?'warn':'good'],[String(X(all,'du_back').length),'Backup arrangements'],[String(X(all,'du_hand').filter(r=>r.date>=addDays(t,-7)).length),'Handover notes this week']])
 +card('Today’s duties',ol(todayDuties.map(o=>o.s),r=>rb(r,sub(r,'staff','duty','time','end')),8)||empty('Nothing scheduled today.'))
 +card('Outstanding',ol(outstanding.sort(byDate),r=>rb(r,sub(r,'staff','duty','stage'),r.date<t?'bad':''),6)||empty('Everything is up to date.'))
 +card('Workload',bars(load,x=>x+' h/week'))
 +card('Responsibilities',ol(X(all,'du_ind'),r=>rb(r,sub(r,'staff','duty','scope','sharedwith','area')),7))
 +card('Schedules',ol(X(all,'du_sched').sort(byDate),r=>rb(r,sub(r,'staff','duty','freq','days','time')),7))
 +card('Recurring assignments',ol(X(all,'du_rec'),r=>rb(r,sub(r,'staff','duty','repeat')),5))
 +card('Instructions and checklists',ol(X(all,'du_instr'),r=>rb(r,sub(r,'staff','duty')+' · '+steps(d(r,'steps')).length+' steps'),5))
 +card('Reassignment and delegation',ol(recent(X(all,'du_reass')),r=>rb(r,sub(r,'duty','from','to','reason')),4))
 +card('Shift handover notes',ol(recent(X(all,'du_hand')),r=>rb(r,sub(r,'from','to','shift')+' · '+clip(d(r,'notes2'),80)),4))
 +card('Backup staff',ol(X(all,'du_back'),r=>rb(r,sub(r,'duty','primary')+' → '+d(r,'backup')),5))
 +linksCard('Connected modules',[link('Household Operations',3),link('Calendar and scheduling',8,16)])
}

// ---------- 7 role-specific ----------
V['r-roles']=(spec,rs,c)=>{
 const all=A(c),t=c.today,ro=roster(all,t).filter(x=>!x.left)
 const nan=X(all,'ro_nanny'),hou=X(all,'ro_house'),dri=X(all,'ro_driver'),car=X(all,'ro_care'),coo=X(all,'ro_cook'),oth=X(all,'ro_other')
 const lic=dri.filter(r=>d(r,'expiry')),trips=dri.filter(r=>d(r,'kind')==='Trip log'),km=sum(trips.filter(r=>monthKey(r.date)===monthKey(t)),r=>num(d(r,'km')))
 return tiles([[String(nan.filter(r=>r.date===t&&open(r)).length),'Childcare entries today'],[String(hou.filter(open).length),'Housekeeping jobs open'],[String(km),'Kilometres driven this month'],[String(car.filter(r=>r.date===t).length),'Care entries today'],[String(coo.filter(open).length),'Kitchen jobs open']])
 +card('Nanny · children’s routines and reports',ol(recent(nan),r=>rb(r,sub(r,'staff','child','kind','time')+' · '+clip(d(r,'detail'),60)),6))
 +card('Housekeeper · cleaning, laundry and organisation',ol(recent(hou),r=>rb(r,sub(r,'staff','kind','area','repeat','stage')),6))
 +card('Driver · schedules, vehicles and trip logs',ol(recent(dri),r=>rb(r,sub(r,'staff','kind','vehicle','from','to','km')),6))
 +card('Driving licence',ol(lic.sort((a,b)=>d(a,'expiry').localeCompare(d(b,'expiry'))),r=>rb(r,sub(r,'staff','licence')+' · expires '+fd(d(r,'expiry')),diff(d(r,'expiry'),t)<=90?'warn':''),3))
 +card('Caregiver · care schedules and daily reports',isParent(c)||true?ol(recent(car),r=>rb(r,sub(r,'staff','recipient','kind','time')+' · '+clip(d(r,'detail'),60)),6):'')
 +card('Cook · meals, kitchen, procurement and hygiene',ol(recent(coo),r=>rb(r,sub(r,'staff','kind','meal','hygiene')+(num(d(r,'spent'))?' · '+money(d(r,'spent')):'')),6))
 +card('Other household staff',ol(recent(oth),r=>rb(r,sub(r,'staff','role','responsibility','repeat')),5))
 +card('Who covers what',`<div class="wbvr">${ROLEORDER.map(k=>[k,ro.filter(x=>x.role===k)]).filter(([k,a])=>a.length).map(([k,a])=>`<div><span>${k}</span><b>${esc(a.map(x=>x.n).join(', '))}</b></div>`).join('')}</div>`)
 +linksCard('Connected modules',[link('ORCHARD',0),link('Health and Wellness',6),link('Food and Nutrition',7),link('Household Operations',3)])
 +privacyNote('Care reports and children’s routines stay with the family members they concern.')
}

// ---------- 8 performance ----------
V['r-performance']=(spec,rs,c)=>{
 const all=A(c),t=c.today,ass=X(all,'pf_assess'),due=ass.filter(r=>d(r,'stage')==='Due'),trn=X(all,'pf_trn').filter(open),cert=X(all,'pf_cert').filter(r=>d(r,'expiry'))
 const rate={Excellent:4,Good:3,Satisfactory:2,'Needs improvement':1}
 return tiles([[String(due.length),'Assessments due'],[String(X(all,'pf_pip').filter(open).length),'Improvement plans'],[String(trn.length),'Training needed'],[String(cert.filter(r=>diff(d(r,'expiry'),t)<=90).length),'Certificates expiring'],[String(X(all,'pf_rec').filter(r=>diff(t,r.date)<=365).length),'Recognitions this year']])
 +card('Assessments due',ol(due.sort(byDate),r=>rb(r,sub(r,'staff','period','by')),5)||empty('No assessments are due.'))
 +card('Latest ratings',ol(recent(ass.filter(r=>d(r,'stage')==='Done')),r=>rb(r,sub(r,'staff','period','rating'),rate[d(r,'rating')]===1?'warn':''),6))
 +card('Expectations',ol(X(all,'pf_exp'),r=>rb(r,sub(r,'staff','role')+' · '+clip(d(r,'expect'),70)),5))
 +card('Feedback',ol(recent(X(all,'pf_fb')),r=>rb(r,sub(r,'staff','kind','from')+' · '+clip(d(r,'text'),70)),5))
 +card('Improvement plans',ol(X(all,'pf_pip'),r=>rb(r,sub(r,'staff','goal')+' · '+num(d(r,'progress'))+'%'),4))
 +card('Training needed',ol(trn.sort(byDate),r=>rb(r,sub(r,'staff','course','stage')),6)||empty('No training outstanding.'))
 +card('Training schedule and completion',ol(X(all,'pf_sch').sort(byDate),r=>rb(r,sub(r,'staff','course','provider','stage')),6))
 +card('Professional certifications',ol(cert.sort((a,b)=>d(a,'expiry').localeCompare(d(b,'expiry'))),r=>rb(r,sub(r,'staff','cert')+' · expires '+fd(d(r,'expiry')),diff(d(r,'expiry'),t)<=90?'warn':''),6))
 +card('Recognition and rewards',ol(recent(X(all,'pf_rec')),r=>rb(r,sub(r,'staff','kind','reason')),5))
 +card('Career development',ol(X(all,'pf_dev'),r=>rb(r,sub(r,'staff','goal','step','stage')),5))
 +linksCard('Connected modules',[link('Calendar and scheduling',8,15)])+lock(c)+note('Assessments are meant to help people grow. They are kept confidential and shared with the person concerned.')
}

// ---------- 9 welfare ----------
V['r-welfare']=(spec,rs,c)=>{
 const all=A(c),t=c.today,ro=roster(all,t).filter(x=>!x.left),chk=X(all,'wf_chk'),last=n=>recent(chk.filter(r=>same(nm(r),n)))[0]
 const grv=X(all,'wf_grv').filter(open),ann=X(all,'wf_app').map(r=>({r,x:occurrences({...r,data:{...r.data,repeat:'Yearly'}},t,addDays(t,370))[0]})).filter(o=>o.x).sort((a,b)=>a.x.localeCompare(b.x))
 return tiles([[String(ro.filter(x=>!last(x.n)||diff(t,last(x.n).date)>45).length),'Check-ins overdue'],[String(grv.length),'Open concerns',grv.length?'warn':'good'],[String(X(all,'wf_emg').filter(open).length),'Assistance requests'],[String(ann.filter(o=>diff(o.x,t)<=30).length),'Anniversaries in 30 days'],[String(X(all,'wf_ben').length),'Benefits provided']])
 +card('Welfare check-ins',`<div class="wbvr">${ro.map(x=>{const l=last(x.n);return `<div><span>${esc(x.n)}</span><b>${l?'last '+fd(l.date)+' · '+esc(d(l,'mood')):'never'}</b></div>`}).join('')}</div>`)
 +card('Concerns and grievances',ol(grv,r=>rb(r,sub(r,'staff','issue','stage')),5)||empty('No open concerns.'))
 +card('Appreciation and anniversaries',ol(ann.slice(0,5).map(o=>o.r),r=>rb(r,sub(r,'staff','kind','gesture')),5))
 +card('Benefits',ol(X(all,'wf_ben'),r=>rb(r,sub(r,'staff','benefit','frequency')+' · '+money(d(r,'value'))),8))
 +card('Medical and health support',ol(recent(X(all,'wf_med')),r=>rb(r,sub(r,'staff','support','provider','stage')+' · '+money(d(r,'amount'))),5))
 +card('Accommodation',ol(X(all,'wf_acc'),r=>rb(r,sub(r,'staff','kind','place')),5))
 +card('Meals and transport',ol(X(all,'wf_meal'),r=>rb(r,sub(r,'staff','meals','transport')),5))
 +card('Emergency assistance',ol(recent(X(all,'wf_emg')),r=>rb(r,sub(r,'staff','need','stage')+' · '+money(d(r,'amount'))),5))
 +lock(c)+note('Welfare notes are written with respect. Concerns raised by staff are never used against them.')
}

// ---------- 10 safety ----------
V['r-safety']=(spec,rs,c)=>{
 const all=A(c),t=c.today,fa=X(all,'hs_fa'),lic=X(all,'hs_lic'),safe=X(all,'hs_safe'),inc=X(all,'hs_inc')
 const expiring=[...fa,...lic].filter(r=>d(r,'expiry')&&diff(d(r,'expiry'),t)<=90).sort((a,b)=>d(a,'expiry').localeCompare(d(b,'expiry')))
 const gaps=safe.filter(r=>d(r,'stage')!=='Verified')
 return tiles([[String(inc.filter(open).length),'Open incidents'],[String(expiring.length),'Training or licences expiring',expiring.length?'warn':'good'],[String(gaps.length),'Safeguarding items to complete',gaps.length?'warn':'good'],[String(X(all,'hs_comp').filter(r=>d(r,'stage')==='Action needed').length),'Compliance actions'],[String(X(all,'hs_guide').length),'Safety guidelines']])
 +card('Needs attention',ol(expiring,r=>rb(r,sub(r,'staff','course','licence')+' · expires '+fd(d(r,'expiry')),diff(d(r,'expiry'),t)<0?'bad':'warn'),6)||empty('Nothing is about to expire.'))
 +card('Childcare and caregiving safeguarding',ol(safe,r=>rb(r,sub(r,'staff','requirement','stage'),d(r,'stage')==='Verified'?'':'warn'),8))
 +card('First aid and emergency training',ol(fa.sort((a,b)=>(d(a,'expiry')||'').localeCompare(d(b,'expiry')||'')),r=>rb(r,sub(r,'staff','course')+(d(r,'expiry')?' · valid until '+fd(d(r,'expiry')):'')),6))
 +card('Incidents and accidents',ol(recent(inc),r=>rb(r,sub(r,'staff','severity','stage')+' · '+clip(d(r,'what'),60),d(r,'severity')==='Serious'?'bad':''),5)||empty('No incidents recorded.'))
 +card('Safety guidelines',ol(X(all,'hs_guide'),r=>rb(r,sub(r,'applies')+' · '+steps(d(r,'steps')).length+' steps'),5))
 +card('Employment compliance',ol(X(all,'hs_comp'),r=>rb(r,sub(r,'requirement','staff','stage')),6))
 +card('Licences',ol(lic.sort((a,b)=>d(a,'expiry').localeCompare(d(b,'expiry'))),r=>rb(r,sub(r,'staff','licence','number')+' · expires '+fd(d(r,'expiry'))),5))
 +card('Employment obligations',ol(X(all,'hs_obl'),r=>rb(r,sub(r,'obligation','applies')+(d(r,'review')?' · review '+fd(d(r,'review')):'')),5))
 +card('Staff emergency contacts',isParent(c)?ol(X(all,'hs_emg'),r=>rb(r,sub(r,'staff','contact','phone')),6):empty('Visible only to the parents.'))
 +lock(c)+note('Staff who care for children or elders should have safeguarding items verified before they are left alone with them.')
}

// ---------- 11 termination ----------
V['r-exit']=(spec,rs,c)=>{
 const all=A(c),t=c.today,res=X(all,'tm_res'),ret=X(all,'tm_ret'),acc=X(all,'tm_acc'),pay=X(all,'tm_pay'),outs=ret.filter(r=>d(r,'stage')==='Outstanding')
 const owed=r=>num(d(r,'salary'))+num(d(r,'leave'))+num(d(r,'other'))-num(d(r,'deductions'))
 return tiles([[String(res.filter(r=>d(r,'stage')==='In notice').length),'Serving notice'],[String(X(all,'tm_exit').filter(open).length),'Exit checklists open'],[String(outs.length),'Items to return',outs.length?'warn':'good'],[String(acc.filter(r=>d(r,'stage')==='Pending').length),'Access to revoke'],[money(sum(pay.filter(r=>d(r,'stage')!=='Paid'),owed)),'Final pay to settle']])
 +card('Resignations and terminations',ol(recent(res),r=>rb(r,sub(r,'staff','kind','stage')+(d(r,'lastday')?' · last day '+fd(d(r,'lastday')):'')),5)||empty('No exits recorded.'))
 +card('Notice periods',ol(X(all,'tm_not'),r=>rb(r,sub(r,'staff','stage')+' · '+d(r,'days')+' days · ends '+fd(d(r,'ends'))),5))
 +card('Final pay',ol(pay,r=>rb(r,sub(r,'staff','stage')+' · owed '+money(owed(r))),5)+'<p class="wnote">Salary owed plus leave pay and other amounts, less deductions.</p>')
 +card('Exit checklists',ol(X(all,'tm_exit'),r=>rb(r,sub(r,'staff')+' · '+steps(d(r,'steps')).filter(x=>x.done).length+'/'+steps(d(r,'steps')).length+' steps'),4))
 +card('Handover',ol(X(all,'tm_hand'),r=>rb(r,sub(r,'staff','to','stage')+' · '+clip(d(r,'items'),70)),4))
 +card('Assets, keys and equipment',ol(ret,r=>rb(r,sub(r,'staff','item','stage'),d(r,'stage')==='Returned'?'':'warn'),6))
 +card('Access revoked',ol(acc,r=>rb(r,sub(r,'staff','system','stage')),6))
 +card('Reference letters',ol(X(all,'tm_ref'),r=>rb(r,sub(r,'staff','purpose','stage')),4))
 +card('Archived records',ol(X(all,'tm_arch'),r=>rb(r,sub(r,'staff','record')+(d(r,'retain')?' · keep until '+fd(d(r,'retain')):'')),4))
 +linksCard('Connected modules',[link('Family Finance',2)])+lock(c)+note('Leaving staff are treated fairly: final pay is calculated, a reference can be issued and access is revoked on the last day.')
}

// ---------- 12 self-service ----------
V['r-selfservice']=(spec,rs,c)=>{
 const all=A(c),t=c.today,ro=roster(all,t).filter(x=>!x.left),grants=['ss_prof','ss_duty','ss_slip','ss_train','ss_pol'],labels={ss_prof:'Own profile',ss_duty:'Duties and schedule',ss_slip:'Payslips',ss_train:'Training materials',ss_pol:'Household policies'}
 const onFor=(n,k)=>{const g=X(all,k).find(r=>same(nm(r),n));return g?d(g,'enabled')!=='Off':true}
 const mine=n=>({duties:X(all,'du_sched').filter(r=>same(nm(r),n)).length,next:X(all,'at_shift').filter(r=>same(nm(r),n)).flatMap(s=>occurrences(s,t,addDays(t,14)).map(x=>x))[0],slip:recent(X(all,'pr_slip').filter(r=>same(nm(r),n)))[0],train:X(all,'pf_trn','pf_sch').filter(r=>same(nm(r),n)&&open(r)).length,leave:X(all,'ss_leave','at_leave').filter(r=>same(nm(r),n)&&d(r,'stage')==='Requested').length})
 const fb=X(all,'ss_fb')
 return tiles([[String(ro.length),'Staff with access'],[String(X(all,'ss_att').filter(r=>r.date===t).length),'Attendance submitted today'],[String(X(all,'ss_leave').filter(r=>d(r,'stage')==='Requested').length),'Leave requests'],[String(X(all,'ss_task').filter(r=>d(r,'stage')==='Reported').length),'Task reports to check'],[String(X(all,'ss_msg').filter(r=>d(r,'stage')==='Sent').length),'Unread messages']])
 +card('What each person sees',ro.map(x=>{const m=mine(x.n);return `<div class="wrow"><b>${esc(x.n)} · ${esc(x.role)}</b><span>${m.duties} duties · ${m.next?'next shift '+fd(m.next):'no shift in two weeks'} · ${m.slip&&onFor(x.n,'ss_slip')?'latest payslip '+esc(d(m.slip,'period')):'payslips off'} · ${m.train} training item${m.train===1?'':'s'} · ${m.leave} leave request${m.leave===1?'':'s'} waiting</span></div>`}).join('')||empty('No staff yet.'))
 +card('Access settings',`<div class="wbvr">${grants.map(k=>`<div><span>${labels[k]}</span><b>${ro.filter(x=>onFor(x.n,k)).length} of ${ro.length} on</b></div>`).join('')}</div>`)
 +card('Attendance submitted',ol(recent(X(all,'ss_att')),r=>rb(r,sub(r,'staff','in','out')),5))
 +card('Leave requests from staff',ol(recent(X(all,'ss_leave')),r=>rb(r,sub(r,'staff','type','stage')+' · '+d(r,'days')+' days'),5))
 +card('Task completion reports',ol(recent(X(all,'ss_task')),r=>rb(r,sub(r,'staff','duty','stage')+' · '+clip(d(r,'note'),50)),5))
 +card('Messages with family',ol(recent(X(all,'ss_msg')),r=>rb(r,sub(r,'staff','to','stage')+' · '+clip(d(r,'text'),60)),5))
 +card('Confidential feedback',isParent(c)?ol(recent(fb),r=>rb(r,sub(r,'anonymous','stage')==='Yes'?'Anonymous':sub(r,'staff')+' · '+d(r,'stage')+' · '+clip(d(r,'concern'),60)),5):empty('Visible only to the parents.'))
 +note('Staff see only their own information. They never see other staff members’ pay, assessments or concerns, or any private family records.')+lock(c)
}

// ---------- 13 dashboard ----------
V['r-dashboard']=(spec,rs,c)=>{
 const all=A(c),t=c.today,ro=roster(all,t),act=ro.filter(x=>!x.left),mk=monthKey(t)
 const rows=act.map(x=>payFor(all,x.n,t)),gross=sum(rows,r=>r.gross)
 const shifts=X(all,'at_shift').filter(s=>d(s,'stage')!=='Cancelled').flatMap(s=>occurrences(s,t,addDays(t,6)).map(x=>({s,x}))).sort((a,b)=>a.x.localeCompare(b.x))
 const pend=X(all,'at_leave').filter(r=>d(r,'stage')==='Requested'),dues=X(all,'pr_due').filter(open),ren=X(all,'ct_ren').filter(open).filter(r=>diff(r.date,t)<=90)
 const certs=[...X(all,'hd_qual'),...X(all,'pf_cert'),...X(all,'hs_fa'),...X(all,'hs_lic')].filter(r=>d(r,'expiry')&&diff(d(r,'expiry'),t)<=90),trn=X(all,'pf_trn').filter(open)
 const needs=X(all,'rc_need').filter(open),assess=X(all,'pf_assess').filter(r=>d(r,'stage')==='Due'),out=X(all,'du_track').filter(open)
 return tiles([[String(act.length),'Active staff'],[String(act.filter(x=>x.onDuty).length)+' / '+act.filter(x=>x.onLeave).length,'On duty / on leave'],[String(pend.length),'Leave requests waiting'],[money(gross),'Payroll this month'],[String(needs.length),'Open positions']])
 +card('Staff today',`<div class="wbvr">${act.map(x=>`<div><span>${esc(x.n)} · ${esc(x.role)}</span><b>${x.onLeave?'On leave':x.onDuty?'On duty':'Off today'}</b></div>`).join('')}</div>`)
 +card('Upcoming shifts',ol(shifts.map(o=>o.s),r=>rb(r,sub(r,'staff','shift','time','end')),5)||empty('No shifts this week.'))
 +card('Outstanding duties',ol(out.sort(byDate),r=>rb(r,sub(r,'staff','duty'),r.date<t?'bad':''),5)||empty('All duties up to date.'))
 +card('Pending leave requests',ol(pend,r=>rb(r,sub(r,'staff','type')+' · '+d(r,'days')+' days'),4)||empty('None waiting.'))
 +card('Monthly payroll expenditure',`<p><b>${money(gross)}</b> gross. ${money(sum(X(all,'pr_pay').filter(r=>d(r,'stage')==='Paid'&&monthKey(r.date)===mk),r=>num(d(r,'amount'))))} paid so far this month.</p>`)
 +card('Upcoming salary payments',ol(X(all,'pr_pay').filter(open).sort(byDate).concat(dues),r=>rb(r,sub(r,'staff','period','item')+' · '+money(d(r,'amount'))),4)||empty('Nothing due soon.'))
 +card('Contract renewals',ol(ren.sort(byDate),r=>rb(r,sub(r,'staff','contract')+' · '+diff(r.date,t)+' days'),4)||empty('No renewals in 90 days.'))
 +card('Expiring certifications',ol(certs.sort((a,b)=>d(a,'expiry').localeCompare(d(b,'expiry'))),r=>rb(r,sub(r,'staff','qual','cert','course','licence')+' · '+fd(d(r,'expiry')),'warn'),5)||empty('Nothing expires in 90 days.'))
 +card('Upcoming performance assessments',ol(assess.sort(byDate),r=>rb(r,sub(r,'staff','period')),4)||empty('None due.'))
 +card('Training requirements',ol(trn.sort(byDate),r=>rb(r,sub(r,'staff','course')),4)||empty('None outstanding.'))
 +card('Recruitment and staffing needs',ol(needs,r=>rb(r,sub(r,'role','urgency','why')),4)||empty('No open positions.'))
 +linksCard('Connected modules',[link('Family Finance',2),link('Calendar and scheduling',8),link('Household Operations',3),link('Food and Nutrition',7),link('Health and Wellness',6)])
 +lock(c)
}

// confidential modules show nothing to non-parents
for(const k of ['r-payroll','r-contracts','r-performance','r-welfare','r-exit','r-selfservice']){const v=V[k];V[k]=(spec,rs,c)=>isParent(c)?v(spec,rs,c):card('Confidential',privacyNote('Pay, contracts, assessments, welfare notes and exit records are visible only to the parents.'))}
// ---------- dispatch ----------
const prevModule=hooks.module
hooks.module=(spec,rs,c)=>spec.cat===9?`<div class="wb">${(V[spec.view]||(()=>''))(spec,rs,c)}</div>`:prevModule(spec,rs,c)
