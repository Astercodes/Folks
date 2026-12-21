// Family Records and Documentation: hooks and views for the 14 modules.
// Every document is one authoritative record. Documents are private to their owner unless shared.
import {hooks,esc,tiles,card,bars,meter,empty,fd,rel,addDays,groupBy,sum,open,diff,num,monthKey,specOf,d,FM,money,byDate,btn,sameN,note,V,privacyNote} from './finlib.js'
import {steps} from './workbench.js'
import './hrviews.js'

const prevStatus=hooks.status,prevMeta=hooks.meta,prevActions=hooks.actions,prevApply=hooks.apply
const GOOD=['Valid','Approved','Paid','Done','Verified','Confirmed','Accepted','Authorised','Active','Resolved','Received','Collected','Complete','Renewed','Filed','Checked','Found','Same document','Merged','Read','Scanned','Sent','Tracking','Acknowledged','Compliant']
const BAD=['Expired','Rejected','Refused','Overdue','Revoked','Failed','Lost','Lapsed','Missing','Declined','Different document','Incomplete']
const FINAL=new Set(['Archived','Done','Paid','Approved','Verified','Confirmed','Accepted','Resolved','Received','Collected','Complete','Renewed','Filed','Checked','Found','Merged','Rejected','Refused','Dismissed','Not needed','Replaced','Lapsed','Revoked','Expired','Cancelled','Restored','Deleted','Corrected','Complete','Same document','Different document','Not applicable','Acknowledged','Renewal started','Replied','Rejected'])
const stageField=spec=>spec.fields.find(f=>f.o&&f.k==='stage')
const isDoc=r=>specOf(r)?.o?.doc==='1'
const status6=(r,t)=>{const st=d(r,'stage');if(st==='Archived')return 'Archived';if(st==='Pending renewal')return 'Pending renewal';if(st==='Under review')return 'Under review';const e=d(r,'expiry');if(e){if(e<t)return 'Expired';if(diff(e,t)<=90)return 'Expiring soon'}return 'Valid'}
const TONE={Valid:'ok','Expiring soon':'warn',Expired:'bad','Pending renewal':'warn','Under review':'warn',Archived:''}

hooks.status=(spec,r,t)=>{
 if(r.category!==10)return prevStatus(spec,r,t)
 if(spec.o.doc==='1'){const s=status6(r,t);return [s,TONE[s]]}
 const sk=stageField(spec)
 if(sk&&spec.act==='stage'){const v=d(r,'stage')||sk.o[0];if(spec.dated&&r.date&&r.date<t&&!FINAL.has(v)&&!['Tracking','Active','Scheduled','Open','Planned','Due'].includes(v))return ['Overdue','bad'];return [v,GOOD.includes(v)?'ok':BAD.includes(v)?'bad':'warn']}
 return prevStatus(spec,r,t)
}
hooks.meta=(spec,r,t)=>{
 if(r.category!==10)return prevMeta(spec,r,t)
 const skip=new Set(['notes','tags','assoc','steps','text','wishes','summary','stage','docname','who','loc','emerg','country','authority','number','issued','expiry','renew'])
 const out=[]
 if(spec.o.doc==='1'){
  if(d(r,'who'))out.push(d(r,'who'))
  if(d(r,'number'))out.push('No. '+d(r,'number'))
  if(d(r,'authority'))out.push(d(r,'authority'))
  if(d(r,'country'))out.push(d(r,'country'))
  if(d(r,'expiry'))out.push((d(r,'expiry')<t?'expired ':'expires ')+fd(d(r,'expiry')))
  if(d(r,'loc'))out.push('Kept: '+d(r,'loc'))
  return out.join(' · ')+(r.access==='Together'?' · Shared':' · Private')
 }
 if(d(r,'who'))out.push(d(r,'who'))
 if(d(r,'docname'))out.push(d(r,'docname'))
 for(const f of spec.fields){
  if(out.length>=4)break
  const v=d(r,f.k);if(!v||skip.has(f.k)||f.t==='textarea'||f.k==='time'||f.k==='end')continue
  if(f.t==='checklist'){const s=steps(v);if(s.length)out.push(s.filter(x=>x.done).length+' of '+s.length+' steps');continue}
  if(f.t==='money')out.push(f.l+' '+money(v));else if(f.t==='number')out.push(f.l+' '+v);else if(f.t==='date')out.push(f.l+' '+fd(v));else out.push(v)
 }
 if(r.date&&spec.dated&&open(r))out.push(rel(r.date,t))
 return out.join(' · ')+(r.access==='Together'?' · Shared':' · Private')
}
hooks.actions=(spec,r,t,c)=>{
 if(r.category!==10)return prevActions(spec,r,t,c)
 const a=prevActions(spec,r,t,c).filter(x=>!['ratify','approve','closedec'].includes(x.a))
 const mine=c?.viewer&&(sameN(r.owner,c.viewer)||!r.owner)
 if(mine&&r.access==='Private')a.push({a:'share',label:'Share with the family',tone:'go'})
 if(mine&&r.access==='Together')a.push({a:'unshare',label:'Make private'})
 if(spec.o.doc==='1'&&open(r)&&d(r,'stage')!=='Pending renewal')a.push({a:'startrenew',label:'Start renewal'})
 return a
}
hooks.apply=(spec,r,act,arg,t,c)=>{
 if(r.category!==10)return prevApply(spec,r,act,arg,t,c)
 if(act==='share')return {access:'Together',data:{_sharedOn:t,_sharedBy:c?.viewer||''}}
 if(act==='unshare')return {access:'Private',data:{_madePrivateOn:t}}
 if(act==='startrenew')return {data:{stage:'Pending renewal',_renewalStarted:t}}
 const out=prevApply(spec,r,act,arg,t,c)
 if(out&&!out.error&&/^set:stage:/.test(act)){const v=act.split(':').slice(2).join(':');out.status=FINAL.has(v)?'Complete':'Active'}
 return out
}

// ---------- helpers ----------
const A=c=>c.everything.filter(r=>r.category===10)
const fm=r=>FM(r).replace(/^d_/,'')
const X=(all,...forms)=>all.filter(r=>forms.includes(fm(r)))
const DOCS=all=>all.filter(isDoc)
const ol=(items,fn,n=8)=>items.length?`<div class="wagenda">${items.slice(0,n).map(fn).join('')}</div>`:''
const cnt=(rs,f)=>[...groupBy(rs,f)].map(([k,a])=>[k||'Unspecified',a.length]).sort((a,b)=>b[1]-a[1])
const recent=rs=>[...rs].sort((a,b)=>(b.time||0)-(a.time||0))
const sub=(r,...ks)=>ks.map(k=>d(r,k)).filter(Boolean).join(' · ')
const link=(label,id,m)=>`<button data-act="go" data-id="${id}"${m!==undefined?` data-m="${m}"`:''}>${esc(label)}</button>`
const linksCard=(title,items)=>card(title,`<div class="wreports">${items.join('')}</div>`)
const clip=(s,n=100)=>{s=String(s||'');return s.length>n?s.slice(0,n-1)+'…':s}
const nm=r=>d(r,'who')||r.owner||''
const rb=(r,sb,cls)=>btn(r,`<time>${r.date?fd(r.date):'—'}</time>${esc(r.title)}<em>${esc(sb||'')}</em>${r.access==='Together'?'':'<i class="wlock">Private</i>'}`,cls)
const dr=(r,t,cls)=>{const e=d(r,'expiry'),s=status6(r,t);return btn(r,`<time>${e?fd(e):r.date?fd(r.date):'—'}</time>${esc(r.title)}<em>${esc([nm(r),s,d(r,'number')&&'No. '+d(r,'number'),d(r,'country')].filter(Boolean).join(' · '))}</em>${r.access==='Together'?'':'<i class="wlock">Private</i>'}`,cls||(s==='Expired'?'bad':s==='Expiring soon'?'warn':''))}
const isParent=c=>c.people.some(p=>/parent|head/i.test(p.role)&&sameN(p.name,c.viewer))
const person=(c,n)=>c.people.find(p=>sameN(p.name,n))
const kind=p=>/child/i.test(p.role)?'child':/teen/i.test(p.role)?'teen':/elder|grand/i.test(p.role)?'elder':'adult'
const sees=(c,p)=>sameN(p.name,c.viewer)||(isParent(c)&&/child|teen/i.test(p.role))
const same=(a,b)=>(a||'').trim().toLowerCase()===(b||'').trim().toLowerCase()
const ESS={adult:[['Birth certificate','birth'],['National ID','nid'],['Passport','passport'],['Driving licence','licence'],['Health insurance','inshealth']],
 teen:[['Birth certificate','birth'],['Passport','passport'],['Vaccination record','vax'],['School admission','admission']],
 child:[['Birth certificate','birth'],['Passport','passport'],['Vaccination record','vax'],['School admission','admission']],
 elder:[['Birth certificate','birth'],['National ID','nid'],['Passport','passport'],['Health insurance','inshealth'],['Healthcare directive','directive']]}
const MEDF=new Set(['vax','inshealth','directive'])
// essential documents each person should have, skipping items that are private to someone else
const essentials=(c,all)=>c.people.map(p=>{
 const k=kind(p),docs=DOCS(all).filter(r=>(same(nm(r),p.name)||(fm(r)==='marriage'&&(d(r,'with')||'').includes(p.name)))&&d(r,'stage')!=='Archived')
 const items=(ESS[k]||ESS.adult).concat(['Kemi','Dami'].some(n=>sameN(n,p.name))?[['Marriage certificate','marriage']]:[])
 const visible=sees(c,p)
 const rows=items.map(([lab,key])=>({lab,key,has:docs.some(r=>fm(r)===key),hide:!visible||(MEDF.has(key)&&!sameN(p.name,c.viewer)&&k!=='child')}))
 const shown=rows.filter(x=>!x.hide)
 return {p,visible,rows,have:shown.filter(x=>x.has).length,total:shown.length,missing:shown.filter(x=>!x.has)}
})
const pct=(a,b)=>b?Math.round(100*a/b):0
const PRIV='Documents are private to their owner unless shared. Parents manage their children’s documents. Nobody gets automatic access to another adult’s confidential documents.'
const DOCNOTE='Use “Add” to create a record, then attach the file. Each document has one authoritative record that other modules refer to.'
const essCard=(c,all)=>{const e=essentials(c,all);return card('Essential documents by person',`<div class="wbvr">${e.map(x=>`<div><span>${esc(x.p.name)}</span>${x.visible?meter(pct(x.have,x.total)):''}<b>${x.visible?x.have+' of '+x.total+(x.missing.length?' · missing '+x.missing.map(m=>m.lab).join(', '):''):'Private'}</b></div>`).join('')}</div>`)}

// generic document module (modules 1-8)
const docModule=(m,spec,c,{extra='',links=[],headline})=>{
 const all=A(c),t=c.today,docs=DOCS(all).filter(r=>r.m===m),st=r=>status6(r,t)
 const attn=docs.filter(r=>['Expired','Expiring soon'].includes(st(r))).sort((a,b)=>(d(a,'expiry')||'').localeCompare(d(b,'expiry')||''))
 return tiles([[String(docs.length),'Documents'],[String(docs.filter(r=>st(r)==='Valid').length),'Valid'],[String(docs.filter(r=>st(r)==='Expiring soon').length),'Expiring soon',attn.some(r=>st(r)==='Expiring soon')?'warn':'good'],[String(docs.filter(r=>st(r)==='Expired').length),'Expired',docs.some(r=>st(r)==='Expired')?'bad':'good'],[String(docs.filter(r=>['Pending renewal','Under review'].includes(st(r))).length),'Renewing or under review']])
 +(attn.length?card('Needs attention',ol(attn,r=>dr(r,t),6)):'')
 +extra
 +card('By document type',docs.length?bars(cnt(docs,r=>r.feature),x=>String(x)):empty('No documents added yet. '+DOCNOTE))
 +card('By family member',docs.length?bars(cnt(docs,nm),x=>String(x)):'')
 +card('All documents',docs.length?ol(recent(docs),r=>dr(r,t),12):empty('Nothing here yet.'))
 +(links.length?linksCard('Connected modules',links):'')
 +privacyNote(PRIV)
}
const timeline=(docs,t)=>{const m=Array.from({length:12},(_,i)=>{const dt=new Date(t+'T12:00:00');dt.setMonth(dt.getMonth()+i);const k=dt.toISOString().slice(0,7);return [dt.toLocaleDateString('en',{month:'short',year:'2-digit'}),docs.filter(r=>d(r,'expiry')&&d(r,'expiry').slice(0,7)===k).length]});return bars(m,x=>x?x+' expiring':'—')}

// ---------- 1-8 ----------
V['d-civil']=(spec,rs,c)=>docModule(0,spec,c,{extra:essCard(c,A(c)),links:[link('Marriage',1),link('Family Governance',0),link('ORCHARD',0)]})
V['d-immigration']=(spec,rs,c)=>{
 const all=A(c),t=c.today,apps=X(all,'imm_app','cit_app','immtrack').filter(open),hist=X(all,'travelhist')
 const abroad=sum(hist.filter(r=>diff(t,d(r,'left')||r.date)<=365),r=>num(d(r,'days')))
 return docModule(1,spec,c,{extra:card('Applications in progress',ol(apps.sort(byDate),r=>rb(r,sub(r,'who','kind','country','stage','next')),6)||empty('No applications in progress.'))
  +card('Correspondence needing action',ol(X(all,'immcorr').filter(r=>d(r,'action')&&d(r,'action')!=='None'),r=>rb(r,sub(r,'who','from','subject','action'),'warn'),5)||empty('Nothing needs a reply.'))
  +card('Travel history',`<p><b>${abroad}</b> days abroad in the last year across ${hist.filter(r=>diff(t,d(r,'left')||r.date)<=365).length} trips.</p>`+ol(hist.sort((a,b)=>(d(b,'left')||'').localeCompare(d(a,'left')||'')),r=>rb(r,sub(r,'who','country','purpose')+' · '+d(r,'days')+' days'),5)),
  links:[link('Travel and Mobility',16),link('Calendar and scheduling',8,8)]})
}
V['d-education']=(spec,rs,c)=>{
 const all=A(c),kids=c.people.filter(p=>/child|teen/i.test(p.role)),docs=DOCS(all).filter(r=>r.m===2)
 return docModule(2,spec,c,{extra:card('Children’s educational records (ORCHARD)',kids.map(k=>`<p><b>${esc(k.name)}</b> · ${docs.filter(r=>same(nm(r),k.name)).length} documents here</p>`).join('')+`<p class="wnote">Each child’s timetable, grades and reports are kept in ORCHARD. Certificates and admission papers stay here so there is one record.</p><p><a class="wlink" href="https://orchard-iota-blue.vercel.app" target="_blank" rel="noopener">Open ORCHARD ↗</a></p>`)
  +card('Professional licences and memberships',ol(X(all,'proflic','profmem','profqual').sort((a,b)=>(d(a,'expiry')||'9').localeCompare(d(b,'expiry')||'9')),r=>dr(r,c.today),5)),
  links:[link('Human Resource Management',9,2),link('Calendar and scheduling',8,3)]})
}
V['d-medical']=(spec,rs,c)=>{
 const all=A(c),t=c.today,vax=X(all,'vax').filter(r=>d(r,'next')).sort((a,b)=>d(a,'next').localeCompare(d(b,'next')))
 return docModule(3,spec,c,{extra:card('Vaccinations due',ol(vax.filter(r=>diff(d(r,'next'),t)<=180),r=>rb(r,sub(r,'who','vaccine','dose')+' · due '+fd(d(r,'next')),diff(d(r,'next'),t)<0?'bad':'warn'),5)||empty('No vaccinations due soon.'))
  +card('Insurance and directives',ol(X(all,'healthins','directive'),r=>dr(r,t),5)),
  links:[link('Health and Wellness',6),link('Emergency access',10,11)]})+privacyNote('Medical documents are confidential. Parents manage young children’s records. Teens’ and adults’ medical documents are visible only to them unless shared.')
}
V['d-property']=(spec,rs,c)=>{
 const all=A(c),t=c.today,val=X(all,'valuation'),mort=X(all,'mortgage'),war=X(all,'warranty').filter(r=>d(r,'expiry')).sort((a,b)=>d(a,'expiry').localeCompare(d(b,'expiry')))
 return docModule(4,spec,c,{extra:tiles([[money(sum(val,r=>num(d(r,'amount')))),'Valuations on file'],[money(sum(mort,r=>num(d(r,'balance')))),'Mortgage balance'],[String(war.filter(r=>diff(d(r,'expiry'),t)<=180&&d(r,'expiry')>=t).length),'Warranties ending in 6 months']])
  +card('Warranties',ol(war,r=>dr(r,t),6))+card('Vehicles',ol(X(all,'vehreg','vehown'),r=>dr(r,t),5)),
  links:[link('Property and Asset Management',4),link('Family Finance',2)]})
}
V['d-financial']=(spec,rs,c)=>{
 const all=A(c),t=c.today,ob=X(all,'oblig'),loans=X(all,'loan')
 return docModule(5,spec,c,{extra:tiles([[String(X(all,'taxret').length),'Tax returns on file'],[money(sum(loans,r=>num(d(r,'amount')))),'Loans on record'],[String(ob.length),'Financial obligations'],[money(sum(X(all,'pension'),r=>num(d(r,'value')))),'Pension value on file']])
  +card('Tax records',ol(X(all,'taxret','taxclear').sort((a,b)=>(d(b,'taxyear')||'').localeCompare(d(a,'taxyear')||'')),r=>dr(r,t),5))
  +card('Obligations',ol(ob,r=>rb(r,sub(r,'who','obligation','freq')+' · '+money(d(r,'amount'))),5)),
  links:[link('Family Finance',2),link('Legacy and Heritage',18)]})
}
V['d-insurance']=(spec,rs,c)=>{
 const all=A(c),t=c.today,pols=DOCS(all).filter(r=>r.m===6),prem=X(all,'premium'),clm=X(all,'claim').filter(open),ren=X(all,'insrenew').filter(open)
 const yearly=sum(pols,r=>num(d(r,'premium')))
 return docModule(6,spec,c,{extra:tiles([[money(sum(pols,r=>num(d(r,'cover')))),'Total cover'],[money(yearly),'Premiums a year'],[String(ren.filter(r=>diff(r.date,t)<=90).length),'Renewals in 90 days'],[String(clm.length),'Claims open'],[String(prem.filter(r=>d(r,'stage')==='Due').length),'Premiums due']])
  +card('Premiums by policy type',pols.length?bars(cnt(pols,r=>r.feature).map(([k])=>[k,sum(pols.filter(r=>r.feature===k),r=>num(d(r,'premium')))]),x=>money(x)):'')
  +card('Renewals',ol(ren.sort(byDate),r=>rb(r,sub(r,'who','policy','insurer')+' · '+rel(r.date,t),diff(r.date,t)<=30?'warn':''),6)||empty('No renewals open.'))
  +card('Beneficiaries',ol(X(all,'beneficiary'),r=>rb(r,sub(r,'policy','beneficiary','relation')+' · '+d(r,'share')+'%'),6))
  +card('Claims',ol(recent(clm),r=>rb(r,sub(r,'policy','what','stage')),4)||empty('No claims in progress.'))
  +card('Premium payments',ol(prem.sort(byDate),r=>rb(r,sub(r,'policy','period','stage')+' · '+money(d(r,'amount'))),5)+'<p class="wnote">Premiums marked Paid count in Family Finance.</p>'),
  links:[link('Family Finance',2),link('Calendar and scheduling',8,9)]})
}
V['d-legal']=(spec,rs,c)=>{
 const all=A(c),t=c.today,docs=DOCS(all)
 const adults=c.people.filter(p=>kind(p)==='adult'||kind(p)==='elder')
 const rows=adults.map(p=>{const has=k=>docs.some(r=>fm(r)===k&&same(nm(r),p.name));return {p,items:[['Will',has('will')],['Power of attorney',has('poa')],['Beneficiary designations',has('beneficiaryd')]],vis:sees(c,p)}})
 return docModule(7,spec,c,{extra:card('Estate readiness',`<div class="wbvr">${rows.map(x=>`<div><span>${esc(x.p.name)}</span><b>${x.vis?x.items.map(([l,h])=>(h?'✓ ':'✗ ')+l).join(' · '):'Private'}</b></div>`).join('')}</div><p class="wnote">Guardianship for the children: ${docs.some(r=>fm(r)==='guardianship')?'on file':'not yet on file'}.</p>`),
  links:[link('Family Governance',0,0),link('Legacy and Heritage',18),link('Marriage',1)]})
}

// ---------- 9 vault ----------
V['d-vault']=(spec,rs,c)=>{
 const all=A(c),t=c.today,docs=DOCS(all)
 const dups=[...groupBy(docs.filter(r=>d(r,'number')),r=>(d(r,'number')+'|'+(d(r,'authority')||'')).toLowerCase())].filter(([k,a])=>a.length>1)
 const tags=new Map();docs.forEach(r=>(d(r,'tags')||'').split(/[,;]/).map(s=>s.trim()).filter(Boolean).forEach(g=>tags.set(g,(tags.get(g)||0)+1)))
 const locs=cnt(docs.filter(r=>d(r,'loc')),r=>d(r,'loc')),arch=docs.filter(r=>d(r,'stage')==='Archived'),untag=docs.filter(r=>!d(r,'tags'))
 return tiles([[String(docs.length),'Documents in the vault'],[String(c.people.filter(p=>docs.some(r=>same(nm(r),p.name))).length),'People with folders'],[String(tags.size),'Tags in use'],[String(dups.length+X(all,'dup').filter(r=>d(r,'stage')==='Suspected').length),'Possible duplicates',dups.length?'warn':'good'],[String(arch.length),'Archived']])
 +card('Family member folders',`<div class="wbvr">${c.people.map(p=>{const n=docs.filter(r=>same(nm(r),p.name)).length;return `<div><span>📁 ${esc(p.name)}</span><b>${sees(c,p)?n+' documents':'Private'}</b></div>`}).join('')}</div>`)
 +card('Shared household folders',ol(X(all,'folder_s','folder_c'),r=>rb(r,sub(r,'name','parent','shared')+' · '+d(r,'items')+' documents'),6)||empty('Add shared folders.'))
 +card('Personal folders and subfolders',ol(X(all,'folder_p'),r=>rb(r,sub(r,'who','name','parent')+' · '+d(r,'items')+' documents'),6))
 +card('Tags',tags.size?`<p>${[...tags].sort((a,b)=>b[1]-a[1]).map(([k,n])=>`<span class="wchip">${esc(k)} · ${n}</span>`).join(' ')}</p><p class="wnote">${untag.length} documents have no tags yet.</p>`:empty('No tags yet.'))
 +card('Scanned and uploaded',ol(recent(X(all,'scan')),r=>rb(r,sub(r,'who','docname','source','pages')+' pages · '+d(r,'stage')),5))
 +card('Text recognition (OCR)',ol(recent(X(all,'ocr')),r=>rb(r,sub(r,'docname','stage')+' · '+clip(d(r,'text'),60)),4))
 +card('Version history',ol(recent(X(all,'version')),r=>rb(r,sub(r,'docname','version','change','by')),5))
 +card('Possible duplicates',dups.length||X(all,'dup').length?ol([...dups.map(([k,a])=>a[0]),...X(all,'dup')],r=>rb(r,fm(r)==='dup'?sub(r,'docname','other','stage'):'Same number as another record: '+d(r,'number'),'warn'),5):empty('No duplicates found.'))
 +card('Where the paper copies are',locs.length?bars(locs,x=>x+' docs'):empty('Record where physical copies are kept.'))
 +card('Archive',ol(recent(arch),r=>dr(r,t),4)||empty('Nothing archived.'))
 +card('Formats and previews',ol(X(all,'formats','preview'),r=>rb(r,sub(r,'format','kind','supported','maxmb')),6))
 +card('Saved searches',ol(X(all,'searchrec'),r=>rb(r,sub(r,'query','scope')),4))
 +note('Search above finds words in titles, notes and extracted text. Anything extracted by text recognition should be checked by a person.')
 +privacyNote(PRIV)
}

// ---------- 10 renewals ----------
V['d-renewals']=(spec,rs,c)=>{
 const all=A(c),t=c.today,docs=DOCS(all).filter(r=>d(r,'stage')!=='Archived'),st=r=>status6(r,t)
 const by=['Valid','Expiring soon','Expired','Pending renewal','Under review','Archived'].map(k=>[k,DOCS(all).filter(r=>st(r)===k).length])
 const apps=X(all,'renewapp').filter(open),appt=X(all,'renewappt').filter(r=>d(r,'stage')==='Scheduled'&&r.date>=t).sort(byDate),exp=X(all,'renewexp')
 const soon=docs.filter(r=>['Expired','Expiring soon'].includes(st(r))).sort((a,b)=>d(a,'expiry').localeCompare(d(b,'expiry')))
 return tiles([[String(by[1][1]),'Expiring soon',by[1][1]?'warn':'good'],[String(by[2][1]),'Expired',by[2][1]?'bad':'good'],[String(by[3][1]),'Pending renewal'],[String(appt.length),'Appointments booked'],[money(sum(exp,r=>num(d(r,'amount')))),'Renewal spending']])
 +card('Document status',bars(by,x=>String(x)))
 +card('Needs renewing',ol(soon,r=>dr(r,t),8)||empty('Nothing needs renewing.'))
 +card('Expiry timeline',timeline(docs,t))
 +card('Renewal applications',ol(apps.sort(byDate),r=>rb(r,sub(r,'who','docname','stage','office','ref')),6)||empty('No renewals in progress.'))
 +card('Requirements',ol(X(all,'renewreq').filter(open),r=>rb(r,sub(r,'who','docname')+' · '+steps(d(r,'steps')).filter(x=>x.done).length+'/'+steps(d(r,'steps')).length+' ready'),5))
 +card('Appointments',ol(appt,r=>rb(r,sub(r,'who','docname','time','place')),5)||empty('No appointments booked.'))
 +card('Supporting documents needed',ol(X(all,'supporting').sort(byDate),r=>rb(r,sub(r,'who','docname','needed','have')),5))
 +card('Waiting on offices',ol(X(all,'pending').filter(open),r=>rb(r,sub(r,'who','docname','office','stage')),4))
 +card('Expired document alerts',ol(X(all,'expalert').filter(open),r=>rb(r,sub(r,'who','docname','stage'),'bad'),4))
 +card('Reminder settings',ol([...X(all,'remsetting'),...X(all,'advnotice')],r=>rb(r,sub(r,'kind','docname','lead','channel','notice')),5))
 +card('Renewal history',ol(X(all,'renewhist').sort(byDate).reverse(),r=>rb(r,sub(r,'who','docname')+' · new expiry '+fd(d(r,'new'))+' · '+money(d(r,'cost'))),5))
 +linksCard('Connected modules',[link('Calendar and scheduling',8,0),link('Family Finance',2)])
 +note('Renewal fees marked Paid count in Family Finance. Appointments and expiry dates appear in the family calendar.')
}

// ---------- 11 sharing ----------
V['d-sharing']=(spec,rs,c)=>{
 const all=A(c),t=c.today,docs=DOCS(all),shared=docs.filter(r=>r.access==='Together')
 const temp=X(all,'tempacc','pwshare','linkshare','external'),active=temp.filter(r=>['Active','Approved','Requested'].includes(d(r,'stage'))),endingSoon=active.filter(r=>d(r,'until')&&diff(d(r,'until'),t)<=7)
 return tiles([[String(docs.length-shared.length),'Private documents'],[String(shared.length),'Shared documents'],[String(active.length),'Temporary or external shares'],[String(endingSoon.length),'Ending within a week'],[String(X(all,'accesslog').filter(r=>d(r,'action')==='Denied').length),'Access attempts denied']])
 +card('Who can see what',`<p class="wnote">Every document starts private to its owner. Sharing is a choice, per document, and can be removed at any time. Being in the family does not give anyone access to another person’s confidential documents.</p>`+ol(X(all,'roleperm'),r=>rb(r,sub(r,'role','level','applies')),7))
 +card('Shared documents',ol(shared,r=>dr(r,t),6)||empty('Nothing is shared.'))
 +card('Specific permissions',ol(X(all,'docperm','viewdl'),r=>rb(r,sub(r,'docname','person','level','mode')),6))
 +card('Temporary, password-protected and link shares',ol(active.sort((a,b)=>(d(a,'until')||'9').localeCompare(d(b,'until')||'9')),r=>rb(r,sub(r,'docname','person','recipient','organisation','until')+(d(r,'until')?' · ends '+fd(d(r,'until')):''),endingSoon.includes(r)?'warn':''),6)||empty('No temporary shares.'))
 +card('Revoked access',ol(X(all,'revoke'),r=>rb(r,sub(r,'docname','person','reason')),4))
 +card('Sharing history',ol(recent(X(all,'sharehist')),r=>rb(r,sub(r,'docname','to','how')),5))
 +card('Access and download activity',ol(recent(X(all,'accesslog')),r=>rb(r,sub(r,'docname','person','action','device'),d(r,'action')==='Denied'?'bad':''),7))
 +card('Age-appropriate access for children',ol(X(all,'childacc'),r=>rb(r,sub(r,'child','rule')+' · from age '+d(r,'minage')),5))
 +card('Document owners',ol(X(all,'owner','visibility'),r=>rb(r,sub(r,'docname','who','custodian','setting')),5))
 +note('This portal records who has access and what happened. Links and passwords themselves are not created or stored here.')
 +privacyNote(PRIV)
}

// ---------- 12 emergency ----------
V['d-emergency']=(spec,rs,c)=>{
 const all=A(c),t=c.today,perms=X(all,'emperm'),auth=perms.filter(r=>d(r,'stage')==='Authorised'),pend=perms.filter(r=>d(r,'stage')==='Pending')
 const inEm=DOCS(all).filter(r=>d(r,'emerg')==='Yes')
 return tiles([[String(X(all,'emcontact').length),'Emergency contacts'],[String(auth.length),'Access authorised'],[String(pend.length),'Awaiting owner’s approval',pend.length?'warn':'good'],[String(inEm.length),'Documents in emergency folders'],[String(X(all,'emlog').length),'Times used']])
 +card('Emergency contacts',ol(X(all,'emcontact'),r=>rb(r,sub(r,'who','contact','relation','phone','priority')),7)||empty('Name emergency contacts.'))
 +card('Who may open what',ol(perms,r=>rb(r,sub(r,'who')+' allows '+d(r,'granted')+' to open '+d(r,'scope')+' · '+d(r,'stage'),d(r,'stage')==='Pending'?'warn':''),7)+'<p class="wnote">Emergency access works only when the document owner has explicitly authorised it. Pending requests give nobody access.</p>')
 +card('Emergency folders',ol([...X(all,'emfolder'),...inEm],r=>fm(r)==='emfolder'?rb(r,sub(r,'who','folder','items')):dr(r,t),7))
 +card('Identification and medical',ol(X(all,'emid','emmed'),r=>rb(r,sub(r,'who','id','number','doc','why')),6))
 +card('Insurance, guardianship and legal authority',ol(X(all,'eminsure','emguard','emlegal'),r=>rb(r,sub(r,'who','policy','insurer','child','guardian','authority','agent')),6))
 +card('Access procedure',ol(X(all,'emproc'),r=>rb(r,sub(r,'who')+' · '+steps(d(r,'steps')).length+' steps · approved by '+d(r,'approver')),3))
 +card('Recovery arrangements',ol(X(all,'emrecover'),r=>rb(r,sub(r,'who','arrangement','holder')),4))
 +card('Emergency access log',ol(recent(X(all,'emlog')),r=>rb(r,sub(r,'who','by','what','why')+' · '+(d(r,'authorised')==='Yes'?'authorised':'not authorised'),d(r,'authorised')==='Yes'?'':'bad'),5)||empty('Emergency access has never been used.'))
 +privacyNote('Emergency details are visible only to their owner (and parents for young children).')
}

// ---------- 13 intelligent ----------
const REQS={passport:'Passport photos, current passport and fee receipt',visa:'Passport valid for 6 months, funds proof and invitation letter',licence:'Eye test, photo and fee',inshealth:'Renewal form and last year’s claims summary',insveh:'Vehicle papers and road-worthiness certificate',vehreg:'Proof of insurance and inspection certificate',nid:'Birth certificate and proof of address'}
V['d-intelligent']=(spec,rs,c)=>{
 const all=A(c),t=c.today,docs=DOCS(all),e=essentials(c,all),missing=e.flatMap(x=>x.missing.map(m=>({p:x.p,m}))),renew=docs.filter(r=>d(r,'expiry')&&diff(d(r,'expiry'),t)<=180&&d(r,'stage')!=='Archived'&&REQS[fm(r)])
 const untag=docs.filter(r=>!d(r,'tags')),tagFor=r=>(r.m===0?'identity, civil':r.m===1?'immigration, travel':r.m===2?'education':r.m===3?'medical, private':r.m===4?'property':r.m===5?'finance, tax':r.m===6?'insurance':'legal')
 const need=X(all,'extract','dates','autocat').filter(r=>['Needs checking','Suggested'].includes(d(r,'stage')))
 const dups=[...groupBy(docs.filter(r=>d(r,'number')),r=>(d(r,'number')+'|'+(d(r,'authority')||'')).toLowerCase())].filter(([k,a])=>a.length>1)
 return tiles([[String(missing.length),'Essential documents missing',missing.length?'warn':'good'],[String(need.length),'Suggestions waiting for you to check'],[String(renew.length),'Renewals to prepare'],[String(untag.length),'Documents without tags'],[String(dups.length),'Possible duplicates']])
 +card('Suggestions are never final',`<p class="wnote">Anything read or suggested automatically stays marked “needs checking” until a person verifies it.</p>`+ol(need,r=>rb(r,sub(r,'docname','field','found','suggested')+(d(r,'confidence')?' · '+d(r,'confidence')+'% sure':'')+' · '+d(r,'stage'),'warn'),6)||'')
 +card('Missing essential documents',missing.length?`<div class="wbvr">${missing.map(x=>`<div><span>${esc(x.p.name)}</span><b>${esc(x.m.lab)}</b></div>`).join('')}</div>`:empty('Nothing essential is missing for the people you can see.'))
 +card('Completeness by person',`<div class="wbvr">${e.map(x=>`<div><span>${esc(x.p.name)}</span>${x.visible?meter(pct(x.have,x.total)):''}<b>${x.visible?pct(x.have,x.total)+'%':'Private'}</b></div>`).join('')}</div>`)
 +card('What to prepare for renewals',ol(renew.sort((a,b)=>d(a,'expiry').localeCompare(d(b,'expiry'))),r=>rb(r,r.title+' · expires '+fd(d(r,'expiry'))+' · usually needs: '+REQS[fm(r)]),5)||empty('No renewals coming up.'))
 +card('Suggested tags',ol(untag,r=>rb(r,'Suggested: '+tagFor(r)),5)||empty('Every document is tagged.'))
 +card('Possible duplicates',dups.length?ol(dups.map(([k,a])=>a[0]),r=>rb(r,'Shares a number with another record: '+d(r,'number'),'warn'),4):empty('None found.'))
 +card('Personalised checklists',ol(X(all,'checklist'),r=>rb(r,sub(r,'who','name')+' · '+steps(d(r,'steps')).filter(x=>x.done).length+'/'+steps(d(r,'steps')).length),4))
 +card('Saved suggestions and findings',ol(recent(X(all,'tagsug','missing','complete','dupid','renewsug','oblig2')),r=>rb(r,sub(r,'who','docname','needed','suggestion','summary','stage')),6))
 +card('Documentation obligations in the next 90 days',ol(docs.filter(r=>d(r,'expiry')&&diff(d(r,'expiry'),t)>=0&&diff(d(r,'expiry'),t)<=90).sort((a,b)=>d(a,'expiry').localeCompare(d(b,'expiry'))),r=>dr(r,t),6)||empty('Nothing falls due in the next 90 days.'))
 +privacyNote('Checks only cover documents you are allowed to see.')
}

// ---------- 14 dashboard ----------
V['d-dashboard']=(spec,rs,c)=>{
 const all=A(c),t=c.today,docs=DOCS(all),st=r=>status6(r,t),e=essentials(c,all),missing=e.flatMap(x=>x.missing.map(m=>({p:x.p,m})))
 const apps=X(all,'renewapp').filter(open),appt=X(all,'renewappt').filter(r=>d(r,'stage')==='Scheduled'&&r.date>=t).sort(byDate)
 const cats=['Personal and civil','Immigration','Education','Medical','Property','Financial','Insurance','Legal']
 const reqs=X(all,'missing').filter(r=>d(r,'stage')==='Requested'||d(r,'stage')==='Missing')
 return tiles([[String(docs.length),'Documents you can see'],[String(missing.length),'Essential documents missing',missing.length?'warn':'good'],[String(docs.filter(r=>st(r)==='Expiring soon').length),'Expiring soon'],[String(docs.filter(r=>st(r)==='Expired').length),'Expired'],[String(appt.length),'Renewal appointments']])
 +card('By category',bars(cats.map((k,i)=>[k,docs.filter(r=>r.m===i).length]),x=>String(x)))
 +card('By family member',bars(cnt(docs,nm),x=>String(x)))
 +card('Recently added',ol(recent(docs),r=>dr(r,t),5))
 +card('Expiring soon',ol(docs.filter(r=>st(r)==='Expiring soon').sort((a,b)=>d(a,'expiry').localeCompare(d(b,'expiry'))),r=>dr(r,t),5)||empty('Nothing is about to expire.'))
 +card('Expired',ol(docs.filter(r=>st(r)==='Expired'),r=>dr(r,t),5)||empty('Nothing has expired.'))
 +card('Pending renewals',ol(apps.sort(byDate),r=>rb(r,sub(r,'who','docname','stage')),5)||empty('No renewals in progress.'))
 +card('Upcoming renewal appointments',ol(appt,r=>rb(r,sub(r,'who','docname','time','place')),4)||empty('None booked.'))
 +card('Missing essential documents',missing.length?`<div class="wbvr">${missing.slice(0,8).map(x=>`<div><span>${esc(x.p.name)}</span><b>${esc(x.m.lab)}</b></div>`).join('')}</div>`:empty('Nothing essential is missing.'))
 +card('Recently shared',ol(recent(X(all,'sharehist')),r=>rb(r,sub(r,'docname','to','how')),4)||empty('Nothing shared recently.'))
 +card('Outstanding document requests',ol(reqs,r=>rb(r,sub(r,'who','needed','stage')),4)||empty('No requests outstanding.'))
 +card('Completeness by family member',`<div class="wbvr">${e.map(x=>`<div><span>${esc(x.p.name)}</span>${x.visible?meter(pct(x.have,x.total)):''}<b>${x.visible?pct(x.have,x.total)+'%':'Private'}</b></div>`).join('')}</div>`)
 +linksCard('Connected modules',[link('Family Governance',0),link('Marriage',1),link('Family Finance',2),link('Health and Wellness',6),link('Calendar and scheduling',8),link('Human Resource Management',9),link('Property and Asset Management',4)])
 +privacyNote(PRIV)
}

// ---------- dispatch ----------
const prevModule=hooks.module
hooks.module=(spec,rs,c)=>spec.cat===10?`<div class="wb">${(V[spec.view]||(()=>''))(spec,rs,c)}</div>`:prevModule(spec,rs,c)
