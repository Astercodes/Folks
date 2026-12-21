// Family Safety and Security: hooks and views for the 17 modules.
// This portal organises household preparedness. It does not replace emergency services.
import {hooks,esc,tiles,card,bars,meter,empty,fd,rel,addDays,groupBy,sum,open,diff,num,specOf,d,FM,money,byDate,btn,sameN,note,V,privacyNote} from './finlib.js'
import {steps} from './workbench.js'
import './dviews.js'

const prevStatus=hooks.status,prevMeta=hooks.meta,prevApply=hooks.apply
const FINAL=new Set(['Passed','Done','Fixed','Resolved','Closed','Replaced','Returned','Completed','Reviewed','Updated','Taught','Rehearsed','Sent','Acknowledged','Cancelled','Revoked','Ended','Lifted','Recovered','Cleared','Declined','Departed','Checked in','Bought','Renewed','Rekeyed','Deactivated','Skipped','Arrived','Removed','Not needed','Safe','Approved','Subscribed','Not applicable','Agreed','Authorised','Installed','Replacement requested'.slice(0,0)||'Done'])
const GOOD=new Set(['Passed','Ready','Secure','Safe','Acknowledged','Resolved','Closed','Done','Active','Agreed','Approved','Fixed','Recovered','Returned','Sent','Working','Protected','Enabled','Subscribed','Reviewed','Taught','Updated','Rehearsed','Replaced','Checked in','Clear','Authorised','Cleared','Renewed','Bought','Identified','Booked','Arranged','Departed','Arrived','Tracking','Monitoring'])
const BAD=new Set(['Failed','Missing','Replace','Lost','Faulty','Offline','Compromised','Unavailable','Expired','Blocked','At risk','Confirmed fraud','Disabled','Missed'])
const WARN=new Set(['Needs attention','Needs service','Needs assistance','Unconfirmed','Needs confirming','Needs setup','Needs testing','Needs work','Not enabled','Renewal due','Changed','Waiting on bank','Not set','Low stock','Expiring soon','Not installed','Escalated','Investigating','Reported','Due','Urgent'])
const stageF=spec=>spec.fields.find(f=>f.k==='stage')
const has=(spec,k)=>spec.fields.some(f=>f.k===k)
const ONGOING=new Set(['Active','Paused','Monitoring','Tracking','Working','Subscribed','Expected'])
hooks.status=(spec,r,t)=>{
 if(r.category!==11)return prevStatus(spec,r,t)
 const v=d(r,'stage')||(stageF(spec)?.o?.[0]||'')
 const e=d(r,'expiry')||(has(spec,'until')?d(r,'until'):'')
 if(has(spec,'qty')&&has(spec,'min')&&(spec.def?.stage!==undefined||true)&&d(r,'min')!==''&&d(r,'qty')!==''&&num(d(r,'qty'))<num(d(r,'min'))&&!['Missing','Replace'].includes(v))return ['Low stock','warn']
 if(e&&!FINAL.has(v)){if(e<t)return ['Expired','bad'];if(has(spec,'expiry')&&diff(e,t)<=60)return ['Expiring soon','warn']}
 if(spec.act==='task')return prevStatus(spec,r,t)
 if(stageF(spec)){
  if(spec.dated&&r.date&&r.date<t&&!FINAL.has(v)&&!ONGOING.has(v)&&!BAD.has(v)&&!WARN.has(v))return ['Overdue','bad']
  return [v,GOOD.has(v)?'ok':BAD.has(v)?'bad':WARN.has(v)?'warn':'']
 }
 return prevStatus(spec,r,t)
}
hooks.meta=(spec,r,t)=>{
 if(r.category!==11)return prevMeta(spec,r,t)
 const skip=new Set(['notes','stage','who','steps','what','message','text','instructions','keypoints','findings','details','summary','duty','contents','docs'])
 const out=[]
 if(d(r,'who'))out.push(d(r,'who'))
 for(const f of spec.fields){
  if(out.length>=4)break
  const v=d(r,f.k);if(!v||skip.has(f.k)||f.t==='textarea'||f.k==='time'||f.k==='end'||f.k==='who')continue
  if(f.t==='checklist'){const s=steps(v);if(s.length)out.push(s.filter(x=>x.done).length+' of '+s.length+' steps');continue}
  if(f.t==='money')out.push(f.l+' '+money(v));else if(f.t==='number')out.push(f.l+' '+v);else if(f.t==='date')out.push(f.l+' '+fd(v));else out.push(v)
 }
 return out.join(' · ')+(r.access==='Together'?'':' · Private')
}
hooks.apply=(spec,r,act,arg,t,c)=>{
 if(r.category!==11)return prevApply(spec,r,act,arg,t,c)
 const out=prevApply(spec,r,act,arg,t,c)
 if(out&&!out.error&&/^set:stage:/.test(act)){const v=act.split(':').slice(2).join(':');out.status=FINAL.has(v)?'Complete':'Active'}
 return out
}

// ---------- helpers ----------
const A=c=>c.everything.filter(r=>r.category===11)
const fm=r=>FM(r).replace(/^y_/,'')
const X=(all,...forms)=>all.filter(r=>forms.includes(fm(r)))
const st=(r,t)=>hooks.status(specOf(r),r,t)||['','']
const stat=(r,t)=>st(r,t)[0],tone=(r,t)=>st(r,t)[1]
const att=(r,t)=>open(r)&&['warn','bad'].includes(tone(r,t))
const row=(r,t,cls)=>{const s=st(r,t);return btn(r,`<time>${r.date?fd(r.date):'—'}</time>${esc(r.title)}<em>${esc([hooks.meta(specOf(r),r,t),s[0]].filter(Boolean).join(' · '))}</em>${r.access==='Together'?'':'<i class="wlock">Private</i>'}`,cls??(s[1]==='bad'?'bad':s[1]==='warn'?'warn':''))}
const ol=(items,t,n=8)=>items.length?`<div class="wagenda">${items.slice(0,n).map(r=>row(r,t)).join('')}</div>`:''
const sec=(title,items,t,n,none)=>card(title,ol(items,t,n)||empty(none||'Nothing here yet.'))
const link=(label,id,m)=>`<button data-act="go" data-id="${id}"${m!==undefined?` data-m="${m}"`:''}>${esc(label)}</button>`
const linksCard=items=>card('Connected modules',`<div class="wreports">${items.join('')}</div>`)
const same=(a,b)=>(a||'').trim().toLowerCase()===(b||'').trim().toLowerCase()
const pct=(a,b)=>b?Math.round(100*a/b):0
const recent=rs=>[...rs].sort((a,b)=>(b.time||0)-(a.time||0))
const upcoming=(rs,t,days=60)=>rs.filter(r=>open(r)&&r.date&&r.date>=t&&diff(r.date,t)<=days).sort(byDate)
const sevBars=(rs,k='severity')=>bars(['Critical','High','Medium','Low'].map(s=>[s,rs.filter(r=>d(r,k)===s).length]),x=>String(x))
const NOT='This portal helps your household prepare and coordinate. It does not replace police, fire, ambulance or other emergency services. In an emergency, call them first.'
const EM=card('In an emergency',`<p class="wnote"><b>${NOT}</b></p>`)
const PRIV='Security details are shared on a need-to-know basis. Home security, access, identity and incident records are visible to parents only. No passwords, alarm codes, lock codes or keys are stored here.'
const parents=c=>c.people.filter(p=>/parent|head/i.test(p.role))
const isParent=c=>parents(c).some(p=>sameN(p.name,c.viewer))
const tiles4=(all,t,m,extra=[])=>{const mr=all.filter(r=>r.m===m);return tiles([[String(mr.length),'Records'],[String(mr.filter(r=>open(r)&&r.date&&r.date>=t&&diff(r.date,t)<=30).length),'In the next 30 days'],[String(mr.filter(r=>att(r,t)).length),'Need attention',mr.some(r=>att(r,t))?'warn':'good'],...extra])}
const attn=(all,t,m)=>sec('Needs attention',all.filter(r=>r.m===m&&att(r,t)).sort(byDate),t,6,'Nothing needs attention.')
const ready=(r,t)=>open(r)&&stat(r,t)==='Ready'||(stat(r,t)==='Ready')
const tpl=(m,pre,extra=()=>'')=>(spec,rs,c)=>{const all=A(c),t=c.today;return pre(all,t,c)+extra(all,t,c)}
// completion of a checklist record
const prog=r=>{const s=steps(d(r,'steps'));return s.length?pct(s.filter(x=>x.done).length,s.length):null}

// ---------- 1 planning ----------
V['y-planning']=(spec,rs,c)=>{
 const all=A(c),t=c.today,plans=X(all,'plan'),drills=X(all,'drill'),resp=X(all,'resp')
 const dueReview=plans.filter(r=>d(r,'review')&&diff(d(r,'review'),t)<=60).concat(X(all,'planreview').filter(open))
 const lastDrill=drills.filter(r=>d(r,'stage')==='Done').sort((a,b)=>b.date.localeCompare(a.date))[0]
 return EM+tiles4(all,t,0,[[String(plans.length),'Response plans'],[lastDrill?String(diff(t,lastDrill.date))+' days':'Never','Since last drill',lastDrill&&diff(t,lastDrill.date)>180?'warn':'good'],[String(dueReview.length),'Plans to review']])
 +attn(all,t,0)
 +card('Who does what in an emergency',`<div class="wbvr">${c.people.map(p=>{const rr=resp.filter(r=>same(d(r,'person'),p.name));return `<div><span>${esc(p.name)}</span><b>${rr.length?esc(rr.map(r=>d(r,'role')).join(', ')):'No role assigned yet'}</b></div>`}).join('')}</div>`)
 +sec('Plans to review',dueReview,t,5,'No plans are due for review.')
 +sec('Upcoming drills',upcoming(drills,t,120),t,5,'No drills scheduled.')
 +sec('Emergency plans',[...plans,...X(all,'procedure')],t,6)
 +sec('Meeting points',X(all,'meeting'),t,4)+sec('Reunification and shelter',X(all,'reunion','shelter','altaccom'),t,6)
 +sec('Checklists',X(all,'echeck'),t,4)
 +linksCard([link('Family Governance',0),link('Family Calendar',8),link('Health and Wellness',6)])
 +privacyNote('Plans are shared with the whole household so everyone knows what to do.')
}

// ---------- 2 contacts ----------
const SERVICES=[['Police','ec_police'],['Fire and rescue','ec_fire'],['Ambulance','ec_ambulance'],['Hospital and doctor','ec_hospital'],['Poison control','ec_poison'],['Neighbour or relative','ec_neighbour'],['School','ec_school'],['Security provider','ec_security'],['Utilities','ec_utility'],['Embassy','ec_embassy']]
V['y-contacts']=(spec,rs,c)=>{
 const all=A(c),t=c.today,mem=X(all,'ec_member')
 const complete=c.people.map(p=>{const r=mem.find(x=>same(d(x,'person'),p.name));return {p,ok:!!r&&d(r,'primary')&&d(r,'secondary')&&d(r,'pphone')&&d(r,'sphone'),r}})
 const covered=SERVICES.filter(([,k])=>X(all,k).length)
 const key=['ec_police','ec_fire','ec_ambulance','ec_poison'].flatMap(k=>X(all,k)).slice(0,6)
 const stale=all.filter(r=>r.m===1&&r.date&&diff(t,r.date)>180)
 return EM+tiles4(all,t,1,[[pct(complete.filter(x=>x.ok).length,complete.length)+'%','Members with two contacts'],[covered.length+' of '+SERVICES.length,'Service types covered'],[String(stale.length),'Not checked in 6 months',stale.length?'warn':'good']])
 +card('Key numbers',key.length?`<div class="wbvr">${key.map(r=>`<div><span>${esc(r.title)}</span><b>${esc(d(r,'phone'))}</b></div>`).join('')}</div><p><button data-print="1">Print emergency contact card</button></p><p class="wnote">Contacts are stored on this device so they can still be read if the connection drops. Print the card for a paper copy by the door and in the car.</p>`:empty('Add the numbers for police, fire and ambulance.'))
 +card('Primary and secondary contacts by person',`<div class="wbvr">${complete.map(x=>`<div><span>${esc(x.p.name)}</span><b>${x.r?esc(d(x.r,'primary')+' · '+d(x.r,'secondary')):'Missing'}</b></div>`).join('')}</div>`)
 +card('Service coverage',`<div class="wbvr">${SERVICES.map(([l,k])=>`<div><span>${esc(l)}</span><b>${X(all,k).length?'✓ '+X(all,k).length:'✗ missing'}</b></div>`).join('')}</div>`)
 +attn(all,t,1)+sec('Family contacts',X(all,'ec_family'),t,6)+sec('Hospitals and healthcare',X(all,'ec_hospital','ec_poison'),t,5)
 +sec('Neighbours, school and security',X(all,'ec_neighbour','ec_school','ec_security'),t,6)+sec('Utilities and embassies',X(all,'ec_utility','ec_embassy'),t,5)
 +linksCard([link('Health and Wellness',6),link('Family Records',10),link('Travel',16)])
}

// ---------- 3 security ----------
V['y-security']=(spec,rs,c)=>{
 const all=A(c),t=c.today,vul=X(all,'hs_vuln').filter(open),subs=X(all,'hs_sub').filter(open),assess=X(all,'hs_assess').filter(r=>d(r,'stage')==='Done'&&d(r,'score')).sort((a,b)=>b.date.localeCompare(a.date))[0]
 if(!isParent(c))return privacyNote('Home security records are visible to parents only, to keep weaknesses and equipment details private.')
 return tiles4(all,t,2,[[String(vul.length),'Open vulnerabilities',vul.length?'warn':'good'],[assess?d(assess,'score')+'/10':'—','Latest security score'],[String(X(all,'hs_cctv').filter(r=>stat(r,t)!=='Working').length),'Cameras not working']])
 +card('Vulnerabilities by severity',sevBars(vul))+attn(all,t,2)
 +sec('Open vulnerabilities',vul.sort((a,b)=>'CHML'.indexOf(d(a,'severity')[0])-'CHML'.indexOf(d(b,'severity')[0])),t,6,'No open vulnerabilities.')
 +sec('Improvement plans',X(all,'hs_plan'),t,5)+sec('Subscriptions and renewals',subs,t,5)
 +sec('Inspections and maintenance',upcoming(X(all,'hs_doorwin','hs_light','hs_perimeter','hs_maint'),t,90),t,6,'No inspections coming up.')
 +sec('Alarm, cameras and providers',X(all,'hs_alarm','hs_cctv','hs_provider'),t,6)+sec('Assessments and checklists',X(all,'hs_assess','hs_checklist'),t,5)
 +card('Camera privacy',`<p class="wnote">Cameras cover entrances and the perimeter only. Bedrooms, bathrooms and other private spaces are never monitored.</p>`)
 +linksCard([link('Property and Asset Management',4),link('Family Finance',2),link('Calendar',8)])+privacyNote(PRIV)
}

// ---------- 4 visitors ----------
V['y-visitors']=(spec,rs,c)=>{
 const all=A(c),t=c.today,onsite=X(all,'vi_log').filter(r=>d(r,'stage')==='On site'),exp=upcoming(X(all,'vi_reg'),t,30),contr=upcoming(X(all,'vi_contractor'),t,30),rec=X(all,'vi_recurring').filter(open)
 const retain=X(all,'vi_contact').filter(r=>d(r,'keepuntil')&&d(r,'keepuntil')<=t)
 return tiles4(all,t,3,[[String(onsite.length),'On site now'],[String(exp.length+contr.length),'Visits expected'],[String(retain.length),'Contact records to delete',retain.length?'warn':'good']])
 +card('On site now',onsite.length?ol(onsite,t):empty('No visitors on site.'))
 +sec('Expected visitors',exp,t,6,'No visitors expected.')+sec('Contractors and service providers',contr,t,5,'No contractor visits booked.')
 +sec('Awaiting approval',X(all,'vi_approve').filter(r=>d(r,'stage')==='Requested'),t,4,'No approvals waiting.')
 +sec('Recurring visitors',rec,t,5)+sec('Temporary access',X(all,'vi_access').filter(open),t,5)
 +sec('Arrival and departure history',recent(X(all,'vi_log')),t,6)+sec('Guest instructions',X(all,'vi_instr'),t,3)
 +sec('Visitor-related incidents',X(all,'vi_incident'),t,4,'No visitor incidents.')
 +card('Data kept proportionately',`<p class="wnote">Only the details needed for a visit are recorded, and only with consent. Each contact record has a delete-after date.${retain.length?' '+retain.length+' record(s) are past that date and should be deleted.':''}</p>${ol(retain,t,4)}`)
 +linksCard([link('Human Resource Management',9),link('Home access',11,4)])
}

// ---------- 5 access ----------
V['y-access']=(spec,rs,c)=>{
 const all=A(c),t=c.today
 if(!isParent(c))return privacyNote('Home access records are visible to parents only.')
 const keys=X(all,'ac_keys','ac_cards'),out=keys.filter(r=>d(r,'stage')==='Issued'),lost=X(all,'ac_lost').filter(open),rev=X(all,'ac_dir','ac_staff').filter(r=>d(r,'stage')==='Active')
 const rv=X(all,'ac_review').filter(open).sort(byDate)[0]
 return tiles4(all,t,4,[[String(rev.length),'People with access'],[String(out.length),'Keys and cards out'],[String(lost.length),'Lost items open',lost.length?'bad':'good'],[rv?rel(rv.date,t):'None','Next access review']])
 +card('Credentials are not stored here',`<p class="wnote">Alarm codes, door codes, passwords and key details are never recorded. Use your lock’s own app or a password manager. This module only records who has access and what happened.</p>`)
 +attn(all,t,4)+sec('Who has access',X(all,'ac_dir','ac_property'),t,8)+sec('Household staff',X(all,'ac_staff'),t,6)
 +sec('Keys and cards',keys,t,8)+sec('Smart locks',X(all,'ac_smart'),t,4)+sec('Temporary and guest access',X(all,'ac_temp','ac_guest'),t,5)
 +sec('Lost and revoked',[...lost,...X(all,'ac_revoke')],t,5,'Nothing lost or revoked.')+sec('Access activity',recent(X(all,'ac_history')),t,6)+sec('Permission reviews',X(all,'ac_review'),t,4)
 +linksCard([link('Human Resource Management',9),link('Visitor management',11,3)])+privacyNote(PRIV)
}

// ---------- 6 fire ----------
V['y-fire']=(spec,rs,c)=>{
 const all=A(c),t=c.today,eq=X(all,'fs_smoke','fs_co','fs_ext'),bad=eq.filter(r=>stat(r,t)!=='Ready'),needs=c.people.filter(p=>/child|teen|elder|grand/i.test(p.role))
 return tiles4(all,t,5,[[String(eq.length),'Detectors and extinguishers'],[pct(eq.length-bad.length,eq.length)+'%','Ready',bad.length?'warn':'good'],[String(X(all,'fs_expiry').filter(open).length),'Replacements tracked']])
 +card('Equipment status',bars(['Ready','Needs service','Replace','Missing','Expired','Expiring soon','Low stock'].map(s=>[s,eq.filter(r=>stat(r,t)===s).length]).filter(x=>x[1]),x=>String(x)))
 +attn(all,t,5)+sec('Detectors',X(all,'fs_smoke','fs_co'),t,6)+sec('Extinguishers',X(all,'fs_ext'),t,5)+sec('Inspections',upcoming(X(all,'fs_insp'),t,120),t,5,'No inspections scheduled.')
 +card('Help getting out',`<div class="wbvr">${needs.map(p=>{const a=X(all,'fs_assist').find(r=>same(d(r,'person'),p.name));return `<div><span>${esc(p.name)}</span><b>${a?esc(d(a,'method')+' · helped by '+d(a,'helper')):'No plan yet'}</b></div>`}).join('')}</div>`)
 +sec('Exits and assembly points',X(all,'fs_exit','fs_assembly'),t,6)+sec('Evacuation plans',X(all,'fs_evac'),t,3)+sec('Drills',upcoming(X(all,'fs_drill'),t,180),t,4,'No fire drills scheduled.')
 +sec('Training',X(all,'fs_train'),t,4)+sec('Assessments',X(all,'fs_assess'),t,3)
 +linksCard([link('Property and Asset Management',4),link('Calendar',8),link('Household Operations',3)])
}

// ---------- 7 digital ----------
V['y-digital']=(spec,rs,c)=>{
 const all=A(c),t=c.today,dev=X(all,'ds_devices'),stt=X(all,'ds_status'),upd=X(all,'ds_updates').filter(open),mfa=X(all,'ds_mfa')
 return tiles4(all,t,6,[[String(dev.length),'Devices'],[String(upd.length),'Updates waiting',upd.length?'warn':'good'],[pct(mfa.filter(r=>d(r,'stage')==='Enabled').length,mfa.length)+'%','MFA enabled (accounts you can see)'],[String(stt.filter(r=>stat(r,t)!=='Protected').length),'Devices needing attention']])
 +attn(all,t,6)+sec('Device security status',stt,t,6)
 +card('Multi-factor authentication',mfa.length?`<div class="wbvr">${c.people.map(p=>{const m=mfa.filter(r=>same(d(r,'person'),p.name));return m.length?`<div><span>${esc(p.name)}</span><b>${m.filter(r=>d(r,'stage')==='Enabled').length} of ${m.length} accounts</b></div>`:''}).join('')}</div>`:empty('No MFA records visible to you.'))
 +sec('Updates due',upd.sort(byDate),t,6,'Everything is up to date.')+sec('Devices',dev,t,8)+sec('Security software',X(all,'ds_av'),t,5)+sec('Backups',X(all,'ds_backup'),t,4)
 +sec('Network and Wi-Fi',X(all,'ds_network','ds_wifi'),t,4)+sec('Smart home devices',X(all,'ds_smart'),t,5)+sec('Lost-device procedure',X(all,'ds_lost'),t,2)
 +sec('Incidents and improvement plans',[...X(all,'ds_incident'),...X(all,'ds_plan')],t,5)+sec('Account reviews and password manager',X(all,'ds_accounts','ds_pm','ds_assess'),t,5)
 +linksCard([link('Cybersecurity awareness',11,7),link('Identity protection',11,8),link('ORCHARD',0)])+privacyNote('Passwords and recovery codes are never stored here. Adults’ account details are visible only to them; parents see children’s.')
}

// ---------- 8 awareness ----------
V['y-awareness']=(spec,rs,c)=>{
 const all=A(c),t=c.today,topics=X(all,'ca_edu','ca_privacy','ca_phish','ca_social','ca_browse','ca_comm','ca_fraud'),done=topics.filter(r=>['Taught','Reviewed'].includes(d(r,'stage'))),kids=c.people.filter(p=>/child|teen/i.test(p.role))
 return tiles4(all,t,7,[[String(topics.length),'Topics planned'],[pct(done.length,topics.length)+'%','Taught'],[String(upcoming(X(all,'ca_train','ca_review'),t,60).length),'Sessions coming up']])
 +attn(all,t,7)+sec('Upcoming training and reviews',upcoming(X(all,'ca_train','ca_review'),t,120),t,6,'No sessions scheduled.')
 +card('By age group',bars(['Under 8','8 to 12','13 to 17','Adults','Elders'].map(g=>[g,X(all,'ca_edu').filter(r=>d(r,'group')===g).length]),x=>String(x)))
 +sec('Topics',topics,t,10)+sec('Family guidelines',X(all,'ca_socmedia','ca_gaming'),t,6)+sec('Cyberbullying: how to report',X(all,'ca_bully'),t,3)+sec('Learning resources',X(all,'ca_resource'),t,5)
 +card('Children’s own digital safety learning (ORCHARD)',kids.map(k=>`<p><b>${esc(k.name)}</b> · ${X(all,'ca_edu').filter(r=>/under|to/i.test(d(r,'group'))).length?'family sessions planned':'none yet'}</p>`).join('')+`<p class="wnote">Each child’s own lessons and progress are kept in ORCHARD. This module holds the family’s shared rules and sessions.</p><p><a class="wlink" href="https://orchard-iota-blue.vercel.app" target="_blank" rel="noopener">Open ORCHARD ↗</a></p>`)
 +linksCard([link('Digital security',11,6),link('Child safety',11,11)])+privacyNote('Cyberbullying reports are visible to the child and parents only.')
}

// ---------- 9 identity ----------
V['y-identity']=(spec,rs,c)=>{
 const all=A(c),t=c.today
 if(!isParent(c))return privacyNote('Identity and fraud records are visible to parents only.')
 const inc=X(all,'id_theft','id_fraud','id_suspicious').filter(open),prg=X(all,'id_progress')
 return tiles4(all,t,8,[[String(inc.length),'Open fraud or identity cases',inc.length?'warn':'good'],[String(X(all,'id_freeze').filter(r=>d(r,'stage')==='Active').length),'Freezes and alerts active'],[String(X(all,'id_lostdoc').filter(open).length),'Lost documents open']])
 +attn(all,t,8)+sec('Open cases',inc,t,5,'No open cases.')
 +card('Recovery progress',prg.length?`<div class="wbvr">${prg.map(r=>`<div><span>${esc(r.title)}</span>${meter(num(d(r,'done')))}<b>${num(d(r,'done'))}% · ${esc(d(r,'next'))}</b></div>`).join('')}</div>`:empty('No recovery in progress.'))
 +sec('Lost identification',X(all,'id_lostdoc'),t,4)+sec('Credit monitoring and freezes',X(all,'id_credit','id_freeze'),t,6)+sec('Subscriptions',X(all,'id_subs'),t,4)
 +sec('Checklists and plans',X(all,'id_check','id_compromised','id_recovery'),t,6)+sec('Awareness resources',X(all,'id_resource'),t,4)
 +linksCard([link('Family Records',10),link('Family Finance',2),link('Incidents',11,12)])+privacyNote(PRIV)
}

// ---------- 10 disaster ----------
const HAZ=['weather','flood','hurricane','earthquake','wildfire','winter','power','water'].map(k=>'dp_'+k)
V['y-disaster']=(spec,rs,c)=>{
 const all=A(c),t=c.today,plans=HAZ.map(k=>X(all,k)).flat(),high=X(all,'dp_hazard').filter(r=>d(r,'likelihood')==='High')
 const rows=HAZ.map(k=>{const r=X(all,k)[0];return r?{r,p:prog(r)}:null}).filter(Boolean)
 return tiles4(all,t,9,[[String(X(all,'dp_hazard').length),'Hazards identified'],[String(high.length),'High likelihood',high.length?'warn':'good'],[pct(sum(rows,x=>x.p||0),rows.length*100)+'%','Average preparedness']])
 +attn(all,t,9)+card('Preparedness by hazard',`<div class="wbvr">${rows.map(x=>`<div><span>${esc(x.r.title)} <small>${esc(d(x.r,'risk'))} risk</small></span>${meter(x.p||0)}<b>${x.p||0}%</b></div>`).join('')}</div>`)
 +sec('Hazards for our area',X(all,'dp_hazard').sort((a,b)=>'HML'.indexOf(d(a,'likelihood')[0])-'HML'.indexOf(d(b,'likelihood')[0])),t,8)
 +sec('Shelters and evacuation',X(all,'dp_shelter','dp_evac'),t,6)+sec('Continuity and checklists',X(all,'dp_continuity','dp_checklist'),t,5)+sec('Official alerts',X(all,'dp_alerts'),t,4)+sec('Risk assessments',X(all,'dp_assess'),t,3)
 +card('Official alerts',`<p class="wnote">Alert sources are recorded here so everyone knows where to look. This portal does not receive live alerts. Follow instructions from official emergency services.</p>`)
 +linksCard([link('Emergency supplies',11,14),link('Property and Asset Management',4),link('Food and Nutrition',7)])
}

// ---------- 11 travel ----------
V['y-travel']=(spec,rs,c)=>{
 const all=A(c),t=c.today,chk=X(all,'tv_checkin'),adv=X(all,'tv_advisory'),req=X(all,'tv_check','tv_lostdoc').filter(open)
 return tiles4(all,t,10,[[String(req.length),'Open travel safety tasks'],[String(chk.filter(open).length),'Check-ins expected'],[String(adv.filter(r=>/caution|reconsider|not/i.test(d(r,'level'))).length),'Advisories above normal']])
 +attn(all,t,10)+sec('Travel safety requirements',req.sort(byDate),t,5,'Nothing outstanding.')+sec('Advisories',adv,t,4)+sec('Destinations',X(all,'tv_dest','tv_assess'),t,5)
 +sec('Check-ins (the traveller agrees first)',chk.sort(byDate),t,5)+sec('Itinerary sharing (voluntary)',X(all,'tv_share'),t,3)
 +sec('Contacts, embassies and insurance',X(all,'tv_contacts','tv_embassy','tv_insure'),t,6)+sec('Medical, accommodation and return arrangements',X(all,'tv_medical','tv_accom','tv_return'),t,5)
 +sec('Lost document procedure',X(all,'tv_lostdoc'),t,2)+sec('Travel incidents',X(all,'tv_incident'),t,3,'None reported.')
 +card('Privacy',`<p class="wnote">Location sharing and check-ins happen only with the traveller’s agreement and end when the trip ends.</p>`)
 +linksCard([link('Travel and Mobility',16),link('Family Records',10,1),link('Family Finance',2)])
}

// ---------- 12 vulnerable ----------
V['y-vulnerable']=(spec,rs,c)=>{
 const all=A(c),t=c.today,kids=c.people.filter(p=>/child|teen/i.test(p.role)),pick=X(all,'cv_pickup').filter(r=>d(r,'stage')==='Authorised'),haz=X(all,'cv_hazard').filter(open)
 return tiles4(all,t,11,[[String(pick.length),'Authorised pickups'],[String(haz.length),'Open hazards',haz.length?'warn':'good'],[String(X(all,'cv_concern').filter(open).length),'Concerns open']])
 +attn(all,t,11)+card('Who may collect each child',`<div class="wbvr">${kids.map(k=>{const p=pick.filter(r=>same(d(r,'child'),k.name));return `<div><span>${esc(k.name)}</span><b>${p.length?esc(p.map(r=>d(r,'person')).join(', ')):'No one authorised yet'}</b></div>`}).join('')}</div><p class="wnote">Pickup is allowed only for people on this list, after the agreed identity check.</p>`)
 +sec('Childproofing and fall prevention',X(all,'cv_proof','cv_fall'),t,6)+sec('Hazards',haz,t,5,'No open hazards.')+sec('Elderly safety assessments',X(all,'cv_elder'),t,4)
 +sec('Disability and assistance needs',X(all,'cv_disability','cv_assist'),t,5)+sec('Caregiver instructions',X(all,'cv_caregiver'),t,4)+sec('Safeguarding and missing person plans',X(all,'cv_safeguard','cv_missing'),t,4)
 +sec('Personal safety education',X(all,'cv_edu'),t,5)+sec('Safeguarding concerns',X(all,'cv_concern'),t,4,'No concerns raised.')
 +card('Children’s safety learning (ORCHARD)',`<p class="wnote">Each child’s age-appropriate safety lessons are tracked in ORCHARD.</p><p><a class="wlink" href="https://orchard-iota-blue.vercel.app" target="_blank" rel="noopener">Open ORCHARD ↗</a></p>`)
 +linksCard([link('Health and Wellness',6),link('Human Resource Management',9),link('Emergency planning',11,0)])+privacyNote('Safeguarding concerns are visible to parents only.')
}

// ---------- 13 incidents ----------
const INCF=['in_phys','in_unauth','in_theft','in_suspect','in_accident','in_digital','in_idfraud','in_safeguard']
V['y-incidents']=(spec,rs,c)=>{
 const all=A(c),t=c.today
 if(!isParent(c))return privacyNote('Incident records are visible to parents only.')
 const incs=X(all,...INCF),act=incs.filter(open),fu=X(all,'in_followup','in_cpa').filter(open)
 return tiles4(all,t,12,[[String(incs.length),'Incidents recorded'],[String(act.length),'Active',act.length?'warn':'good'],[String(fu.length),'Follow-ups outstanding',fu.length?'warn':'good'],[String(X(all,'in_authority').filter(r=>d(r,'stage')==='To report').length),'To report to authorities']])
 +card('Active incidents by severity',sevBars(act))+attn(all,t,12)
 +sec('Active incidents',act.sort((a,b)=>'CHML'.indexOf(d(a,'severity')[0])-'CHML'.indexOf(d(b,'severity')[0])),t,6,'No active incidents.')
 +card('By type',bars(cnt(incs),x=>String(x)))
 +sec('Follow-ups and corrective actions',fu.sort(byDate),t,6,'Nothing outstanding.')+sec('Reports to authorities',X(all,'in_authority'),t,4)+sec('Response actions',X(all,'in_response'),t,4)
 +sec('Evidence',X(all,'in_evidence','in_when','in_sev'),t,5)+sec('Resolution tracking',X(all,'in_resolve'),t,4)+sec('History',recent(X(all,'in_history')),t,5)
 +note('Severity levels: Low, Medium, High and Critical. Photos and documents are attached to the record.')
 +linksCard([link('Family Records',10),link('Family Finance',2),link('Family Governance',0)])+privacyNote(PRIV)
}
const cnt=rs=>[...groupBy(rs,r=>r.feature)].map(([k,a])=>[k,a.length]).sort((a,b)=>b[1]-a[1])

// ---------- 14 comms ----------
V['y-comms']=(spec,rs,c)=>{
 const all=A(c),t=c.today,board=c.people.map(p=>{const r=recent(X(all,'cm_status','cm_checkin').filter(x=>same(d(x,'person'),p.name)))[0];return {p,s:r?d(r,'stage'):'Unconfirmed',r}})
 const ack=X(all,'cm_ack'),pend=ack.filter(r=>d(r,'stage')==='Sent')
 return card('Household notifications, not emergency services',`<p class="wnote"><b>These messages go to your own family. They are not sent to police, fire or ambulance services. ${NOT}</b></p>`)
 +tiles4(all,t,13,[[String(board.filter(x=>x.s==='Safe').length)+' of '+board.length,'Marked safe'],[String(board.filter(x=>x.s==='Needs assistance').length),'Need assistance',board.some(x=>x.s==='Needs assistance')?'bad':'good'],[String(pend.length),'Messages not acknowledged']])
 +card('Family safety board',`<div class="wbvr">${board.map(x=>`<div><span>${esc(x.p.name)}</span><b>${x.s==='Safe'?'✓ Safe':x.s==='Needs assistance'?'⚠ Needs assistance':'? Unconfirmed'}${x.r?' · '+esc(fd(x.r.date)):''}</b></div>`).join('')}</div>`)
 +attn(all,t,13)+sec('Latest broadcasts',recent(X(all,'cm_broadcast')),t,4)+sec('Waiting for acknowledgement',pend,t,5,'Everyone has acknowledged.')
 +sec('Coordinators and contact tree',X(all,'cm_coord','cm_tree'),t,6)+sec('Channels and system',X(all,'cm_notify','cm_channels'),t,5)+sec('Meeting point notices',X(all,'cm_meetnotice'),t,3)
 +sec('Templates',X(all,'cm_template'),t,5)+sec('When the network is down',X(all,'cm_network'),t,4)
 +linksCard([link('Emergency planning',11,0),link('Contact directory',11,1)])
}

// ---------- 15 supplies ----------
const SUP=[['Food','sp_food'],['Water','sp_water'],['First aid','sp_aid'],['Medication','sp_meds'],['Lighting','sp_light'],['Batteries','sp_batt'],['Power','sp_power'],['Communication','sp_comm'],['Protective','sp_ppe'],['Clothing','sp_cloth'],['Sanitation','sp_sanit'],['Documents','sp_docs'],['Evacuation bags','sp_bags']]
V['y-supplies']=(spec,rs,c)=>{
 const all=A(c),t=c.today,items=X(all,...SUP.map(x=>x[1])),ok=items.filter(r=>stat(r,t)==='Ready'),low=items.filter(r=>att(r,t)),water=sum(X(all,'sp_water'),r=>num(d(r,'litres'))),people=c.people.length
 const cash=X(all,'sp_cash')[0]
 return tiles4(all,t,14,[[pct(ok.length,items.length)+'%','Ready',low.length?'warn':'good'],[String(low.length),'Low, expiring or missing'],[(water/(people*3)).toFixed(1)+' days','Drinking water (3 litres a person a day)'],[cash?money(d(cash,'amount')):'—','Emergency cash']])
 +attn(all,t,14)+card('Readiness by category',`<div class="wbvr">${SUP.map(([l,k])=>{const rr=X(all,k);return rr.length?`<div><span>${esc(l)}</span>${meter(pct(rr.filter(r=>stat(r,t)==='Ready').length,rr.length))}<b>${rr.filter(r=>stat(r,t)==='Ready').length} of ${rr.length} ready</b></div>`:`<div><span>${esc(l)}</span><b>Nothing recorded</b></div>`}).join('')}</div>`)
 +sec('Expiring in 90 days',items.filter(r=>d(r,'expiry')&&diff(d(r,'expiry'),t)<=90).sort((a,b)=>d(a,'expiry').localeCompare(d(b,'expiry'))),t,6,'Nothing expires soon.')
 +sec('Running low',items.filter(r=>stat(r,t)==='Low stock'),t,5,'Nothing is below its minimum.')
 +sec('Replenishment schedule',upcoming(X(all,'sp_replenish'),t,120),t,5)+sec('Stock levels and minimums',X(all,'sp_qty','sp_min'),t,6)+sec('Expiry reminders',X(all,'sp_expire').filter(open),t,5)+sec('Readiness assessments',X(all,'sp_ready'),t,3)
 +sec('Emergency bags and documents',X(all,'sp_bags','sp_docs','sp_cash'),t,5)
 +linksCard([link('Food and Nutrition',7),link('Health and Wellness',6),link('Family Finance',2)])
}

// ---------- 16 inspections ----------
const INSP=['in_elec','in_gas','in_water','in_struct','in_appl','in_pool','in_stairs','in_hazsub','in_secequip','in_child','in_prof']
V['y-inspections']=(spec,rs,c)=>{
 const all=A(c),t=c.today,ins=X(all,...INSP),haz=X(all,'in_hazard').filter(open),fix=X(all,'in_fix').filter(open),due=ins.filter(r=>open(r)&&r.date&&r.date<t)
 return tiles4(all,t,15,[[String(upcoming(ins,t,30).length),'Due in 30 days'],[String(due.length),'Overdue',due.length?'bad':'good'],[String(haz.length),'Open hazards',haz.length?'warn':'good'],[String(fix.length),'Repairs assigned']])
 +attn(all,t,15)+sec('Upcoming inspections',upcoming(ins,t,120),t,8,'No inspections scheduled.')+sec('Overdue',due,t,5,'Nothing overdue.')
 +card('Hazards by severity',sevBars(haz))+sec('Hazards',haz,t,6,'No open hazards.')+sec('Repair assignments',fix.sort(byDate),t,5)
 +sec('Professional inspections',X(all,'in_prof'),t,4)+sec('Results history',recent(X(all,'in_record')),t,6)
 +linksCard([link('Property and Asset Management',4),link('Household Operations',3),link('Calendar',8)])
}

// ---------- 17 dashboard ----------
V['y-dashboard']=(spec,rs,c)=>{
 const all=A(c),t=c.today,par=isParent(c)
 const vul=X(all,'hs_vuln').filter(open),inc=X(all,...INCF).filter(open),eq=X(all,'fs_smoke','fs_co','fs_ext'),supp=X(all,...SUP.map(x=>x[1])),hz=X(all,'cv_hazard','in_hazard').filter(open)
 const ctc=c.people.map(p=>{const r=X(all,'ec_member').find(x=>same(d(x,'person'),p.name));return r&&d(r,'primary')&&d(r,'secondary')}).filter(Boolean).length
 const upd=X(all,'ds_updates').filter(open),corr=X(all,'in_cpa','in_followup','in_fix').filter(open),plans=X(all,'plan'),drills=upcoming(X(all,'drill','fs_drill'),t,120)
 const ins=X(all,...INSP),insU=upcoming(ins,t,60)
 const comp=[['Emergency contacts',pct(ctc,c.people.length)],['Fire and safety equipment',pct(eq.filter(r=>stat(r,t)==='Ready').length,eq.length)],['Emergency supplies',pct(supp.filter(r=>stat(r,t)==='Ready').length,supp.length)],['Drills done in 6 months',X(all,'drill','fs_drill').some(r=>d(r,'stage')==='Done'&&diff(t,r.date)<=180)?100:0],['Hazards fixed',pct(X(all,'cv_hazard','in_hazard').length-hz.length,X(all,'cv_hazard','in_hazard').length)]]
 const score=Math.round(sum(comp,x=>x[1])/comp.length)
 return card('Household safety and preparedness',`<div class="wbvr"><div><span><b>Overall</b></span>${meter(score)}<b>${score}%</b></div>${comp.map(([l,v])=>`<div><span>${esc(l)}</span>${meter(v)}<b>${v}%</b></div>`).join('')}</div>`)
 +tiles([[par?String(vul.length):'Parents only','Open security vulnerabilities',vul.length?'warn':'good'],[par?String(inc.length):'Parents only','Active incidents',inc.length?'warn':'good'],[String(insU.length),'Inspections in 60 days'],[String(drills.length),'Drills coming up'],[String(hz.length),'Unresolved hazards',hz.length?'warn':'good'],[String(corr.length),'Corrective actions outstanding',corr.length?'warn':'good']])
 +sec('Upcoming inspections',insU,t,5,'None scheduled.')
 +sec('Emergency equipment needing attention',eq.filter(r=>att(r,t)),t,5,'All equipment is ready.')
 +sec('Expiring emergency supplies',supp.filter(r=>d(r,'expiry')&&diff(d(r,'expiry'),t)<=90),t,5,'Nothing expires soon.')
 +card('Emergency contact completeness',`<div class="wbvr">${c.people.map(p=>{const r=X(all,'ec_member').find(x=>same(d(x,'person'),p.name));const ok=r&&d(r,'primary')&&d(r,'secondary');return `<div><span>${esc(p.name)}</span><b>${ok?'✓ two contacts':'Missing'}</b></div>`}).join('')}</div>`)
 +sec('Plan review dates',[...plans.filter(r=>d(r,'review')),...X(all,'planreview').filter(open)].sort((a,b)=>(d(a,'review')||a.date).localeCompare(d(b,'review')||b.date)),t,4)
 +sec('Upcoming drills',drills,t,4,'No drills scheduled.')
 +sec('Digital security concerns',X(all,'ds_status','ds_wifi').filter(r=>att(r,t)),t,4,'No concerns.')+sec('Outstanding updates',upd.sort(byDate),t,4,'Everything is up to date.')
 +sec('Travel safety requirements',X(all,'tv_check','tv_lostdoc','tv_checkin').filter(open).sort(byDate),t,4,'None.')
 +sec('Unresolved hazards',hz,t,4,'None.')+sec('Outstanding corrective actions',corr.sort(byDate),t,5,'None.')
 +linksCard([link('Family Governance',0),link('Family Finance',2),link('Health and Wellness',6),link('Calendar',8),link('Human Resources',9),link('Family Records',10),link('Food and Nutrition',7),link('Property and Asset Management',4)])
 +privacyNote(PRIV+' '+NOT)
}

// ---------- dispatch ----------
const prevModule=hooks.module
hooks.module=(spec,rs,c)=>spec.cat===11?`<div class="wb">${(V[spec.view]||(()=>''))(spec,rs,c)}</div>`:prevModule(spec,rs,c)
