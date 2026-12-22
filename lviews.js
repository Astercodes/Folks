// Family Legal and Compliance Management: hooks and views for the 17 modules.
// This organises legal affairs. It is not legal advice, and it never changes a legally binding record on its own.
import {hooks,esc,tiles,card,bars,meter,empty,fd,rel,groupBy,sum,open,diff,num,specOf,d,FM,money,byDate,btn,sameN,note,V,privacyNote} from './finlib.js'
import {steps} from './workbench.js'
import './sfviews.js'

const prevStatus=hooks.status,prevMeta=hooks.meta,prevApply=hooks.apply
const FINAL=new Set(['Compliant','Settled','Paid','Filed','Done','Approved','Granted','Closed','Renewed','Completed','Submitted','Received','Held','Attended','Sent','Revoked','Expired','Terminated','Withdrawn','Not applicable','Cancelled','Transferred','Discharged','Superseded','Rejected','Declined','Refused','Resolved','Reviewed','Updated','Met','Responded','Noted','Actioned','Lapsed','Ended','Not renewed','Dismissed','Verified','Accepted','Complete','Acknowledged','Registered'].filter(x=>!['Verified','Registered','Granted','Approved'].includes(x)))
const GOOD=new Set(['Compliant','Executed','Verified','Registered','Granted','Approved','Active','Effective','Current','Resolved','Settled','Paid','Filed','Done','Signed','Renewed','Completed','Reviewed','Updated','Met','Responded','Valid','Accepted','Held','Attended','Sent','Engaged','Amended','Appointed','Eligible','Received'])
const BAD=new Set(['Expired','Late','Refused','Disputed','Non-compliant','Below minimum','Over limit','Owed','Lapsed','Overdue'])
const WARN=new Set(['Under review','Pending','Draft','Needs update','Needs professional review','Outstanding','Expiring','Ending soon','Review due','Expiring soon','Raised','In mediation','Escalated','Needs review','Suggested','Awaiting approval','Alert','Changed','Court','Mediation','Payment plan','Preparing'])
const stageF=spec=>spec.fields.find(f=>f.k==='stage')
const has=(spec,k)=>spec.fields.some(f=>f.k===k)
const ONGOING=new Set(['Active','Effective','Tracking','Engaged','Available','Current','Valid','Executed'])
hooks.status=(spec,r,t)=>{
 if(r.category!==12)return prevStatus(spec,r,t)
 const v=d(r,'stage')||(stageF(spec)?.o?.[0]||'')
 if(spec.act==='task')return prevStatus(spec,r,t)
 const e=d(r,'expiry'),rv=d(r,'review')
 if(has(spec,'lawyer')&&!['Revoked','Expired'].includes(v)){
  if(e&&e<t)return ['Expired','bad']
  if(e&&diff(e,t)<=90)return ['Expiring soon','warn']
  if(rv&&rv<=addD(t,60)&&v!=='Draft')return ['Review due','warn']
 }
 if(has(spec,'expiry')&&!has(spec,'lawyer')&&e&&!FINAL.has(v)){if(e<t)return ['Expired','bad']}
 if(stageF(spec)){
  if(spec.dated&&r.date&&r.date<t&&!FINAL.has(v)&&!ONGOING.has(v)&&!BAD.has(v)&&v!=='Not applicable'&&v!=='Under review')return ['Overdue','bad']
  return [v,GOOD.has(v)?'ok':BAD.has(v)?'bad':WARN.has(v)?'warn':'']
 }
 return prevStatus(spec,r,t)
}
const addD=(s,n)=>{const x=new Date(s+'T12:00:00');x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)}
hooks.meta=(spec,r,t)=>{
 if(r.category!==12)return prevMeta(spec,r,t)
 const skip=new Set(['notes','stage','who','steps','what','summary','details','findings','instructions','duties','wishes','note','instruction','terms','scope','owner'])
 const out=[];if(d(r,'who'))out.push(d(r,'who'))
 for(const f of spec.fields){
  if(out.length>=4)break
  const v=d(r,f.k);if(!v||skip.has(f.k)||f.t==='textarea'||f.k==='time'||f.k==='who')continue
  if(f.t==='checklist'){const s=steps(v);if(s.length)out.push(s.filter(x=>x.done).length+' of '+s.length+' steps');continue}
  if(f.t==='money')out.push(f.l+' '+money(v));else if(f.t==='number')out.push(f.l+' '+v);else if(f.t==='date')out.push(f.l+' '+fd(v));else out.push(v)
 }
 return out.join(' · ')+(r.access==='Together'?'':' · Confidential')
}
hooks.apply=(spec,r,act,arg,t,c)=>{
 if(r.category!==12)return prevApply(spec,r,act,arg,t,c)
 const out=prevApply(spec,r,act,arg,t,c)
 if(out&&!out.error&&/^set:stage:/.test(act)){const v=act.split(':').slice(2).join(':');out.status=FINAL.has(v)?'Complete':'Active'}
 return out
}

// ---------- helpers ----------
const A=c=>c.everything.filter(r=>r.category===12)
const fm=r=>FM(r).replace(/^l_/,'')
const X=(all,...k)=>all.filter(r=>k.includes(fm(r)))
const st=(r,t)=>hooks.status(specOf(r),r,t)||['','']
const stat=(r,t)=>st(r,t)[0]
const att=(r,t)=>['warn','bad'].includes(st(r,t)[1])&&!['Revoked','Superseded','Closed'].includes(d(r,'stage'))&&(open(r)||has(specOf(r),'lawyer'))
const row=(r,t,cls)=>{const s=st(r,t);return btn(r,`<time>${r.date?fd(r.date):'—'}</time>${esc(r.title)}<em>${esc([hooks.meta(specOf(r),r,t),s[0]].filter(Boolean).join(' · '))}</em>${r.access==='Together'?'':'<i class="wlock">Confidential</i>'}`,cls??(s[1]==='bad'?'bad':s[1]==='warn'?'warn':''))}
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
const NOT='EDEN organises legal affairs. It is not legal advice and does not register anything with an official authority. Check anything important with a qualified professional.'
const PRIV='Legal records are confidential. Parents see household legal matters. Each person’s own will and similar documents are visible only to them.'
const tiles3=(all,t,m,extra=[])=>{const mr=all.filter(r=>r.m===m);return tiles(extra&&extra.length?[[String(mr.filter(r=>att(r,t)).length),'Need attention',mr.some(r=>att(r,t))?'warn':'good'],...extra]:[[String(mr.length),'Records'],[String(mr.filter(r=>open(r)&&r.date&&r.date>=t&&diff(r.date,t)<=60).length),'Due in 60 days'],[String(mr.filter(r=>att(r,t)).length),'Need attention',mr.some(r=>att(r,t))?'warn':'good']])}
const attn=(all,t,m)=>sec('Needs attention',all.filter(r=>r.m===m&&att(r,t)).sort(byDate),t,6,'Nothing needs attention.')
const docsOf=(all,m)=>all.filter(r=>r.m===m&&has(specOf(r),'lawyer'))
const OBLF=['ma_oblig','im_report','tx_oblig','tx_income','tx_property','tx_invest','tx_estate','tx_gift','tx_hhemp','pr_stat','de_tax','de_pension','de_filing','es_tax','dl_register','dl_statutory','dl_contract','dl_licence','dl_regulatory','dl_tax','dl_immig']
const CLS=(r,t)=>{const s=stat(r,t);return s==='Overdue'?'Overdue':d(r,'stage')||s}
const obls=all=>X(all,...OBLF)
const adults=c=>c.people.filter(p=>!/child|teen/i.test(p.role))
const kids=c=>c.people.filter(p=>/child|teen/i.test(p.role))
const cnt=rs=>[...groupBy(rs,r=>r.feature)].map(([k,a])=>[k,a.length]).sort((a,b)=>b[1]-a[1])
const mod=(m,c,extraTiles,body)=>{const all=A(c),t=c.today;return tiles3(all,t,m,extraTiles?extraTiles(all,t):[])+attn(all,t,m)+body(all,t)+privacyNote(PRIV)}
const CONF=new Set([0,1,2,3,4,5,6,7,8,9,10,12,13,15])

V['l-marriage']=(s,rs,c)=>mod(0,c,(all,t)=>[[String(docsOf(all,0).length),'Legal documents'],[String(X(all,'ma_dispute').filter(open).length),'Open disputes']],(all,t)=>
 sec('Marriage and family agreements',X(all,'ma_reg','ma_prenup','ma_prop','ma_agree'),t,6)+sec('Parental rights and custody',X(all,'ma_parental','ma_custody','ma_adopt'),t,5)
 +sec('Legal obligations',X(all,'ma_oblig'),t,5)+sec('Dispute resolution',X(all,'ma_dispute'),t,4,'No disputes recorded.')
 +linksCard([link('Marriage',1),link('Family Governance',0),link('Family Records',10,7),link('ORCHARD',0)]))
V['l-wills']=(s,rs,c)=>mod(1,c,(all,t)=>{const w=X(all,'wt_will');return [[adults(c).filter(p=>w.some(r=>same(d(r,'who'),p.name))).length+' of '+adults(c).length,'Adults with a will visible to you'],[String(X(all,'wt_review').filter(open).length),'Reviews waiting']]},(all,t)=>
 card('Wills by person',`<div class="wbvr">${adults(c).map(p=>{const w=X(all,'wt_will').find(r=>same(d(r,'who'),p.name));return `<div><span>${esc(p.name)}</span><b>${w?esc(stat(w,t)+(d(w,'executor')?' · executor '+d(w,'executor'):'')):'None visible'}</b></div>`}).join('')}</div>`)
 +sec('Wills and trusts',X(all,'wt_will','wt_trust','wt_deed'),t,6)+sec('Review reminders',upcoming(X(all,'wt_review'),t,365),t,4,'No reviews scheduled.')+sec('Executors and trustees',X(all,'wt_executor','wt_trustee'),t,6)
 +sec('Execution and verification',X(all,'wt_exec'),t,4)+sec('Trust assets and instructions',X(all,'wt_asset','wt_instr'),t,5)+sec('Amendment history',recent(X(all,'wt_amend')),t,4)
 +linksCard([link('Estate planning',12,10),link('Beneficiaries',12,9),link('Family Finance',2)]))
V['l-poa']=(s,rs,c)=>mod(2,c,(all,t)=>[[String(docsOf(all,2).filter(r=>stat(r,t)!=='Expired'&&d(r,'stage')!=='Revoked').length),'In force'],[String(X(all,'pa_revoke').length),'Revoked']],(all,t)=>
 sec('Powers of attorney',X(all,'pa_gen','pa_fin','pa_health','pa_ltd'),t,8)+sec('Who can act, and for what',X(all,'pa_rep','pa_scope'),t,6)+sec('Effective and expiry dates',X(all,'pa_dates'),t,5)
 +sec('Consents and authorisations',X(all,'pa_consent'),t,4)+sec('Revocations',X(all,'pa_revoke'),t,3,'None revoked.')
 +linksCard([link('Health and Wellness',6),link('Family Records',10,7),link('Family Finance',2)])+note('Anything that gives someone legal authority needs your approval and a qualified professional’s review. This portal only records it.'))
V['l-guardian']=(s,rs,c)=>mod(3,c,(all,t)=>[[String(X(all,'gd_children').length),'Designated guardians'],[String(X(all,'gd_review').filter(open).length),'Reviews waiting']],(all,t)=>
 card('Guardians by child',`<div class="wbvr">${kids(c).map(k=>{const g=X(all,'gd_children').filter(r=>same(d(r,'child'),k.name)),a=X(all,'gd_alt').filter(r=>same(d(r,'child'),k.name)),e=X(all,'gd_emerg').filter(r=>same(d(r,'child'),k.name));return `<div><span>${esc(k.name)}</span><b>${g.length?esc(d(g[0],'guardian')):'None named'} · alternative ${a.length?'✓':'✗'} · emergency ${e.length?'✓':'✗'}</b></div>`}).join('')}</div>`)
 +sec('Guardianship documents',X(all,'gd_record','gd_temp','gd_adult'),t,6)+sec('Alternative and emergency guardians',X(all,'gd_alt','gd_emerg'),t,6)+sec('Contacts and duties',X(all,'gd_contact','gd_resp'),t,5)
 +sec('Supporting documents',X(all,'gd_docs'),t,3)+sec('Reviews',upcoming(X(all,'gd_review'),t,365),t,3)
 +linksCard([link('ORCHARD',0),link('Emergency documents',10,11),link('Child safety',11,11)]))
V['l-immigration']=(s,rs,c)=>mod(4,c,(all,t)=>[[String(X(all,'im_expiry','im_deadline').filter(r=>open(r)&&r.date&&diff(r.date,t)<=180&&r.date>=t).length),'Renewals in 6 months'],[String(X(all,'im_deadline').filter(open).length),'Applications open']],(all,t)=>
 card('Status by person',`<div class="wbvr">${c.people.map(p=>{const r=X(all,'im_status').filter(x=>same(d(x,'person'),p.name));return r.length?`<div><span>${esc(p.name)}</span><b>${esc(r.map(x=>d(x,'country')+': '+d(x,'held')+' ('+stat(x,t)+')').join(' · '))}</b></div>`:''}).join('')||empty('No immigration status recorded.')}</div>`)
 +sec('Expiry dates',upcoming(X(all,'im_expiry'),t,365),t,6)+sec('Application deadlines',upcoming(X(all,'im_deadline'),t,365),t,5)+sec('Reporting obligations',X(all,'im_report'),t,4)
 +sec('Visa conditions and work authorisation',X(all,'im_cond','im_work'),t,5)+sec('Residency requirements and renewals',X(all,'im_resreq','im_renew'),t,5)+sec('Citizenship eligibility',X(all,'im_citizen'),t,4)
 +sec('Correspondence and advisers',X(all,'im_corr','im_adviser'),t,5)+sec('Country checklists',X(all,'im_check'),t,4)
 +linksCard([link('Family Records',10,1),link('Travel and Mobility',16),link('Calendar',8)]))
V['l-tax']=(s,rs,c)=>mod(5,c,(all,t)=>{const lb=X(all,'tx_liab').filter(open);return [[money(sum(lb,r=>num(d(r,'amount')))),'Outstanding tax',lb.length?'warn':'good'],[String(X(all,'tx_deadline').filter(open).length),'Filings coming up']]},(all,t)=>
 card('Compliance status',`<div class="wbvr">${X(all,'tx_status').map(r=>`<div><span>${esc(d(r,'person')||r.title)} · ${esc(d(r,'year'))}</span><b>${esc(stat(r,t))}</b></div>`).join('')||empty('No status recorded.')}</div>`)
 +sec('Filing deadlines',upcoming(X(all,'tx_deadline'),t,365),t,6)+sec('Outstanding liabilities',X(all,'tx_liab').filter(open),t,4,'No tax outstanding.')+sec('Tax obligations',X(all,'tx_oblig','tx_income','tx_property','tx_invest','tx_estate','tx_gift','tx_hhemp'),t,8)
 +sec('Registrations and identification',X(all,'tx_reg','tx_tin'),t,5)+sec('Filing and payment history',recent(X(all,'tx_hist')),t,5)+sec('Tax authority letters',X(all,'tx_corr'),t,3)
 +note('Tax calculations and payments are recorded in Family Finance. This module tracks what the law requires and whether it has been done.')
 +linksCard([link('Family Finance',2),link('Family Records',10,5),link('Human Resource Management',9)]))
V['l-property']=(s,rs,c)=>mod(6,c,(all,t)=>[[String(docsOf(all,6).length),'Property documents'],[String(X(all,'pr_dispute').filter(open).length),'Disputes open']],(all,t)=>
 sec('Ownership',X(all,'pr_struct','pr_joint','pr_land'),t,6)+sec('Agreements',X(all,'pr_purchase','pr_lease','pr_mortgage'),t,6)+sec('Transfers and inheritance',X(all,'pr_transfer','pr_inherit'),t,4)
 +sec('Restrictions',X(all,'pr_restrict'),t,4)+sec('Disputes',X(all,'pr_dispute'),t,3,'No disputes.')+sec('Registration and statutory duties',X(all,'pr_reg','pr_stat'),t,6)
 +linksCard([link('Property and Asset Management',4),link('Family Records',10,4),link('Family Finance',2)]))
V['l-employment']=(s,rs,c)=>mod(7,c,(all,t)=>{const chk=X(all,'de_contract','de_wage','de_hours','de_leave','de_workauth');return [[pct(chk.filter(r=>['Compliant','Verified'].includes(d(r,'stage'))).length,chk.length)+'%','Staff checks compliant']]},(all,t)=>{
 const staff=[...new Set(X(all,'de_contract','de_wage','de_hours','de_leave','de_workauth').map(r=>d(r,'staff')))]
 return card('Compliance by staff member',`<div class="wbvr">${staff.map(sn=>{const rr=X(all,'de_contract','de_wage','de_hours','de_leave','de_workauth').filter(r=>d(r,'staff')===sn);const ok=rr.filter(r=>['Compliant','Verified'].includes(d(r,'stage'))).length;return `<div><span>${esc(sn)}</span>${meter(pct(ok,rr.length))}<b>${ok} of ${rr.length} checks</b></div>`}).join('')}</div><p class="wnote">Staff details are in Human Resource Management. Only the legal checks are recorded here, so nothing is duplicated.</p>`)
 +sec('Employer registration',X(all,'de_reg'),t,3)+sec('Contracts, wages, hours and leave',X(all,'de_contract','de_wage','de_hours','de_leave'),t,10)+sec('Taxes, pensions and filings',X(all,'de_tax','de_pension','de_filing'),t,6)
 +sec('Work authorisation and insurance',X(all,'de_workauth','de_insure'),t,5)+sec('Termination steps and reviews',X(all,'de_term','de_review'),t,4)
 +linksCard([link('Human Resource Management',9),link('Family Finance',2)])})
V['l-contracts']=(s,rs,c)=>mod(8,c,(all,t)=>{const cs=docsOf(all,8);return [[String(cs.length),'Contracts'],[String(cs.filter(r=>d(r,'expiry')&&diff(d(r,'expiry'),t)<=90&&d(r,'expiry')>=t).length),'Ending in 90 days'],[money(sum(cs,r=>num(d(r,'value')))),'Total value']]},(all,t)=>{const cs=docsOf(all,8)
 return card('By type',bars(cnt(cs),x=>String(x)))+sec('Ending soon',cs.filter(r=>d(r,'expiry')&&diff(d(r,'expiry'),t)<=120&&d(r,'expiry')>=t).sort((a,b)=>d(a,'expiry').localeCompare(d(b,'expiry'))),t,6,'No contracts end in the next 4 months.')
 +sec('Approval and execution',X(all,'ct_exec'),t,5)+sec('Obligations',X(all,'ct_oblig').filter(open),t,6)+sec('Renewal reminders',upcoming(X(all,'ct_renewrem'),t,365),t,5)+sec('All contracts',cs,t,10)+sec('Parties, terms and amendments',X(all,'ct_party','ct_terms','ct_amend'),t,6)
 +linksCard([link('Family Records',10),link('Family Finance',2),link('Human Resource Management',9)])})
// beneficiary consistency review (never changes anything)
const BENF=['bn_life','bn_pension','bn_invest','bn_bank','bn_trust','bn_estate']
const benIssues=(all,t)=>{const rs=X(all,...BENF),out=[]
 for(const [k,a] of groupBy(rs,r=>d(r,'owner')+'|'+d(r,'asset'))){
  const pr=a.filter(r=>d(r,'kind')==='Primary'),tot=sum(pr,r=>num(d(r,'share')))
  if(pr.length&&tot!==100)out.push({r:a[0],why:'Primary shares add up to '+tot+'%, not 100%'})
  if(!pr.length)out.push({r:a[0],why:'No primary beneficiary'})
  const old=a.find(r=>d(r,'designated')&&diff(t,d(r,'designated'))>1095);if(old)out.push({r:old,why:'Designated over 3 years ago'})
 }
 X(all,'bn_event').filter(e=>d(e,'review')).forEach(e=>{const aff=rs.filter(r=>d(r,'designated')&&d(r,'designated')<e.date);if(aff.length&&diff(d(e,'review'),t)<=120)out.push({r:aff[0],why:d(e,'event')+' on '+fd(e.date)+' may affect this designation'})})
 rs.filter(r=>d(r,'stage')==='Needs update'||d(r,'stage')==='Under review').forEach(r=>out.push({r,why:'Marked '+d(r,'stage').toLowerCase()}))
 return out}
V['l-beneficiaries']=(s,rs,c)=>mod(9,c,(all,t)=>[[String(benIssues(all,t).length),'Flagged for review',benIssues(all,t).length?'warn':'good']],(all,t)=>{const bi=benIssues(all,t),seen=new Set()
 return card('Flagged for your review',bi.length?`<div class="wagenda">${bi.filter(x=>{const k=x.r.id+x.why;if(seen.has(k))return false;seen.add(k);return true}).slice(0,10).map(x=>btn(x.r,`<time>${x.r.date?fd(x.r.date):'—'}</time>${esc(x.r.title)}<em>${esc(x.why)}</em>`,'warn')).join('')}</div><p class="wnote">These are possible problems for a person to check. Nothing is changed automatically, because designations are legally binding.</p>`:empty('No designations need review.'))
 +card('Beneficiaries by asset',`<div class="wbvr">${[...groupBy(X(all,...BENF),r=>d(r,'owner')+' · '+d(r,'asset'))].map(([k,a])=>`<div><span>${esc(k)}</span><b>${a.map(r=>esc(d(r,'beneficiary')+' '+d(r,'share')+'% ('+d(r,'kind').toLowerCase()+')')).join(' · ')}</b></div>`).join('')||empty('No designations visible.')}</div>`)
 +sec('Documents and amendments',X(all,'bn_docs','bn_amend','bn_pc','bn_alloc'),t,6)+sec('Reviews',upcoming(X(all,'bn_review'),t,365),t,3)+sec('Life events',X(all,'bn_event'),t,4)
 +linksCard([link('Family Records',10,7),link('Family Finance',2),link('Wills and trusts',12,1)])})
V['l-estate']=(s,rs,c)=>mod(10,c,(all,t)=>{const ov=X(all,'es_overview')[0];return [[ov?money(num(d(ov,'assets'))-num(d(ov,'liabilities'))):'—','Net estate'],[String(X(all,'es_admin').filter(r=>['Appointed','Active'].includes(d(r,'stage'))).length),'Active estate matters'],[money(sum(X(all,'es_spend'),r=>num(d(r,'amount')))),'Administration costs']]},(all,t)=>{const pg=X(all,'es_progress')
 return sec('Estate plans and overview',X(all,'es_plan','es_overview','es_struct'),t,5)+card('Administration progress',pg.length?`<div class="wbvr">${pg.map(r=>`<div><span>${esc(d(r,'estate'))}</span>${meter(num(d(r,'done')))}<b>${num(d(r,'done'))}% · ${esc(d(r,'next'))}</b></div>`).join('')}</div>`:empty('No estate in administration.'))
 +sec('Executors and probate',X(all,'es_admin','es_probate'),t,5)+sec('Inheritance and distribution',X(all,'es_inherit','es_dist','es_transfer'),t,6)+sec('Settlement obligations and tax',X(all,'es_settle','es_tax'),t,5)
 +sec('Outstanding tasks',X(all,'es_tasks'),t,4)+sec('Expenditure',X(all,'es_spend'),t,4)+sec('History',recent(X(all,'es_hist')),t,4)
 +linksCard([link('Family Finance',2),link('Family Records',10,5)])})
V['l-advisers']=(s,rs,c)=>mod(11,c,(all,t)=>{const fees=X(all,'ad_fee');return [[String(X(all,'ad_family','ad_estate','ad_immig','ad_tax','ad_property','ad_employ','ad_notary','ad_mediator').length),'Professionals'],[money(sum(fees.filter(r=>d(r,'stage')==='Paid'),r=>num(d(r,'amount')))),'Fees paid'],[String(upcoming(X(all,'ad_appt'),t,60).length),'Appointments coming up']]},(all,t)=>
 [['Family lawyers','ad_family'],['Estate planning','ad_estate'],['Immigration','ad_immig'],['Tax','ad_tax'],['Property','ad_property'],['Employment law','ad_employ'],['Notaries','ad_notary'],['Mediators','ad_mediator']].map(([l,k])=>sec(l,X(all,k),t,4,'None added.')).join('')
 +sec('Appointments',upcoming(X(all,'ad_appt'),t,180),t,5,'None scheduled.')+sec('Engagements and consultations',[...X(all,'ad_engage'),...recent(X(all,'ad_consult'))],t,6)+sec('Fees',X(all,'ad_fee'),t,5)+sec('Contact details and specialisations',X(all,'ad_contact','ad_special','ad_juris'),t,6)
 +linksCard([link('Family Finance',2),link('Calendar',8)]))
V['l-cases']=(s,rs,c)=>mod(12,c,(all,t)=>{const cl=X(all,'cs_claim').filter(r=>!['Settled','Closed'].includes(d(r,'stage')));return [[String(cl.length),'Active matters',cl.length?'warn':'good'],[String(upcoming(X(all,'cs_hearing'),t,120).length),'Hearings coming up'],[money(sum(X(all,'cs_spend'),r=>num(d(r,'amount')))),'Legal costs']]},(all,t)=>
 sec('Active matters',X(all,'cs_claim','cs_status').filter(r=>!['Settled','Closed'].includes(d(r,'stage'))),t,6,'No active matters.')+sec('Hearings',upcoming(X(all,'cs_hearing'),t,365),t,4,'No hearings scheduled.')+sec('Response deadlines',upcoming(X(all,'cs_deadline'),t,120),t,4)
 +sec('Correspondence and notices',recent(X(all,'cs_corr','cs_notice','cs_reg')),t,6)+sec('Court documents and evidence',X(all,'cs_court','cs_evidence'),t,5)+sec('Representatives and references',X(all,'cs_rep','cs_ref'),t,5)
 +sec('Settlements and resolutions',X(all,'cs_settle','cs_resolve'),t,4)+sec('Costs',X(all,'cs_spend'),t,4)+sec('Confidential notes',X(all,'cs_notes'),t,3)
 +linksCard([link('Family Records',10,7),link('Family Finance',2),link('Advisers',12,11)]))
const AREAS=['Family','Tax','Immigration','Property','Employment','Contract','Court','Licence']
V['l-deadlines']=(s,rs,c)=>mod(13,c,(all,t)=>{const ob=obls(all),na=ob.filter(r=>d(r,'stage')==='Not applicable').length;return [[pct(ob.filter(r=>d(r,'stage')==='Compliant').length,ob.length-na)+'%','Compliant'],[String(ob.filter(r=>stat(r,t)==='Overdue').length),'Overdue',ob.some(r=>stat(r,t)==='Overdue')?'bad':'good']]},(all,t)=>{const ob=obls(all)
 const by=['Compliant','Upcoming','Pending','Under review','Overdue','Not applicable'].map(k=>[k,ob.filter(r=>CLS(r,t)===k).length])
 return card('Obligations by status',bars(by,x=>String(x)))+sec('Overdue',ob.filter(r=>stat(r,t)==='Overdue').sort(byDate),t,6,'Nothing is overdue.')+sec('Coming up',upcoming(ob,t,120),t,8)
 +card('By area',bars(AREAS.map(a=>[a,ob.filter(r=>d(r,'area')===a).length]).filter(x=>x[1]),x=>String(x)))+sec('Expiring documents and licences',upcoming(X(all,'dl_expiry','dl_licence'),t,180),t,5)+sec('Court dates',upcoming(X(all,'dl_court'),t,365),t,3)
 +sec('Responsibilities',X(all,'dl_assign'),t,5)+sec('Checklists and reminders',X(all,'dl_checklist','dl_remind'),t,5)+sec('Overdue alerts',X(all,'dl_alert'),t,3)+sec('Evidence of compliance',X(all,'dl_evidence'),t,4)+sec('Review history',X(all,'dl_review'),t,4)
 +linksCard([link('Calendar',8),link('Family Records',10,9),link('Family Governance',0)])})
V['l-jurisdiction']=(s,rs,c)=>mod(14,c,(all,t)=>[[String(X(all,'jx_country','jx_state','jx_cross','jx_tax').length),'Requirements tracked'],[String(X(all,'jx_change').filter(open).length),'Changes to review']],(all,t)=>
 card('Where each person is covered',`<div class="wbvr">${X(all,'jx_member').map(r=>`<div><span>${esc(d(r,'person'))}</span><b>${esc(d(r,'jurisdictions'))}</b></div>`).join('')||empty('Add each person’s jurisdictions.')}</div>`)
 +sec('Country requirements',X(all,'jx_country'),t,6)+sec('State and regional requirements',X(all,'jx_state'),t,4)+sec('Property jurisdictions',X(all,'jx_property'),t,4)+sec('Cross-border and tax',X(all,'jx_cross','jx_tax'),t,5)
 +sec('Authorities and official sources',X(all,'jx_auth','jx_source'),t,6)+sec('Changes',X(all,'jx_change'),t,3)+sec('Reviews',upcoming(X(all,'jx_review'),t,365),t,3)
 +note('Every requirement names its jurisdiction, official source and effective date. Check the official source before relying on anything here.'))
V['l-intelligent']=(s,rs,c)=>mod(15,c,(all,t)=>[[String(X(all,'in_cat','in_extract','in_expiring','in_missing','in_check','in_gap','in_renew','in_benrem','in_prof').filter(r=>d(r,'stage')==='Suggested').length),'Suggestions waiting for you']],(all,t)=>{
 const docs=all.filter(r=>has(specOf(r),'lawyer')),exp=docs.filter(r=>d(r,'expiry')&&diff(d(r,'expiry'),t)<=120&&d(r,'expiry')>=t),ob=obls(all),over=ob.filter(r=>stat(r,t)==='Overdue')
 const missing=[];adults(c).forEach(p=>{if(!X(all,'wt_will').some(r=>same(d(r,'who'),p.name))&&p.role&&/parent|head/i.test(p.role))missing.push(p.name+': no will visible'); if(!X(all,'pa_health').some(r=>same(d(r,'who'),p.name))&&/parent|head/i.test(p.role))missing.push(p.name+': no healthcare power of attorney visible')})
 kids(c).forEach(k=>{if(!X(all,'gd_children').some(r=>same(d(r,'child'),k.name)))missing.push(k.name+': no designated guardian')})
 const review=all.filter(r=>['cs_claim','pr_dispute','ma_dispute'].includes(fm(r))&&open(r))
 return card('Not final',`<p class="wnote"><b>${NOT}</b> These checks only point to things worth a look. A person decides what to do.</p>`)
 +card('Missing documents',missing.length?`<div class="wbvr">${missing.map(x=>`<div><span>${esc(x)}</span><b>Check</b></div>`).join('')}</div>`:empty('Nothing obvious is missing.'))
 +sec('Agreements ending soon',exp.sort((a,b)=>d(a,'expiry').localeCompare(d(b,'expiry'))),t,6,'None ending soon.')
 +sec('Possible compliance gaps',over,t,5,'No overdue obligations.')
 +sec('Beneficiaries to review',benIssues(all,t).map(x=>x.r).filter((r,i,a)=>a.indexOf(r)===i),t,4,'None.')
 +sec('Matters that may need a professional',review,t,5,'None.')
 +sec('Suggestions saved for verification',recent(X(all,'in_cat','in_extract','in_expiring','in_missing','in_check','in_gap','in_renew','in_benrem','in_prof')),t,8)
 +card('Renewal summary',`<p>${exp.length?exp.map(r=>esc(r.title+' ends '+fd(d(r,'expiry')))).join('; '):'Nothing ends in the next four months.'}</p>`)})
V['l-dashboard']=(s,rs,c)=>{
 const all=A(c),t=c.today,ob=obls(all),na=ob.filter(r=>d(r,'stage')==='Not applicable').length,comp=pct(ob.filter(r=>d(r,'stage')==='Compliant').length,ob.length-na)
 const over=ob.filter(r=>stat(r,t)==='Overdue'),docs=all.filter(r=>has(specOf(r),'lawyer')),cases=X(all,'cs_claim').filter(r=>!['Settled','Closed'].includes(d(r,'stage')))
 const wt=X(all,'wt_will','wt_trust','wt_deed').filter(r=>stat(r,t)==='Review due'||stat(r,t)==='Expired'),bi=benIssues(all,t),est=X(all,'es_admin').filter(r=>['Appointed','Active'].includes(d(r,'stage')))
 const spend=sum(X(all,'ad_fee','cs_spend','es_spend').filter(r=>d(r,'stage')==='Paid'),r=>num(d(r,'amount'))),pend=docs.filter(r=>['Draft','Under review'].includes(d(r,'stage')))
 const imm=[...X(all,'im_expiry','im_deadline')].filter(r=>open(r)&&r.date&&diff(r.date,t)<=180&&r.date>=t),tax=X(all,'tx_liab').filter(open)
 return card('Overall family compliance',`<div class="wbvr"><div><span><b>Obligations compliant</b></span>${meter(comp)}<b>${comp}%</b></div></div>`)
 +tiles([[String(cases.length),'Active legal matters',cases.length?'warn':'good'],[String(ob.filter(r=>open(r)&&d(r,'stage')!=='Compliant').length),'Outstanding obligations'],[String(over.length),'Overdue',over.length?'bad':'good'],[String(imm.length),'Immigration renewals in 6 months'],[money(sum(tax,r=>num(d(r,'amount')))),'Outstanding tax'],[money(spend),'Legal and compliance spending']])
 +sec('Upcoming statutory deadlines',upcoming(ob,t,60),t,5,'None in the next 60 days.')+sec('Overdue compliance requirements',over,t,5,'Nothing overdue.')
 +sec('Expiring contracts and agreements',docs.filter(r=>r.m===8&&d(r,'expiry')&&diff(d(r,'expiry'),t)<=120&&d(r,'expiry')>=t),t,5,'None ending soon.')
 +sec('Upcoming immigration renewals',imm.sort(byDate),t,5,'None.')+sec('Outstanding tax',tax,t,4,'No tax outstanding.')+sec('Pending legal documents',pend,t,5,'None pending.')
 +sec('Upcoming legal consultations',upcoming(X(all,'ad_appt'),t,90),t,4,'None scheduled.')+sec('Wills and trusts to review',wt,t,4,'None to review.')
 +card('Beneficiary designations to review',bi.length?`<p>${bi.length} flagged. Open Beneficiary Designation Management to see why.</p>`:empty('None flagged.'))
 +sec('Active estate administration',est,t,4,'No estate in administration.')+sec('Active matters',cases,t,4,'None.')
 +linksCard([link('Family Governance',0),link('Marriage',1),link('Family Finance',2),link('Calendar',8),link('Human Resource Management',9),link('Family Records',10),link('Property and Asset Management',4),link('Health and Wellness',6),link('ORCHARD',0)])
 +privacyNote(PRIV+' '+NOT)
}

const prevModule=hooks.module
hooks.module=(spec,rs,c)=>{
 if(spec.cat!==12)return prevModule(spec,rs,c)
 if(!isParent(c)&&CONF.has(spec.m)&&!A(c).some(r=>r.m===spec.m))return `<div class="wb">${privacyNote('Legal matters are visible to parents. You can see only legal documents that belong to you.')}</div>`
 return `<div class="wb">${(V[spec.view]||(()=>''))(spec,rs,c)}</div>`
}
