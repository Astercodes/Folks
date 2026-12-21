// Family Governance workflows and views.
import {hooks,esc,tiles,card,bars,meter,ring,empty,badge,fd,rel,addDays,pct,cols,spark,groupBy,uniq,sum,open,monthsBack,monthKey,wd,num,diff,metaLine,specOf,steps} from './workbench.js'
import {GOV,formSpec} from './govdefs.js'
const d=(r,k)=>String(r.data?.[k]??'')
const lines=(r,k)=>d(r,k).split('\n').filter(Boolean).map(l=>l.split('|'))
const FN=(m,i)=>GOV[m][3][i][0]
const ofM=(c,m)=>c.everything.filter(r=>r.category===0&&r.m===m)
const ofF=(rs,name)=>rs.filter(r=>r.feature===name)
const btn=(r,inner,cls='')=>`<button data-act="record" data-id="${r.id}" data-cat="0" class="${cls}">${inner}</button>`
const first=(a,f)=>a.slice().sort(f)[0]
const byTime=(a,b)=>b.time-a.time
const names=c=>c.people.map(p=>p.name)

export function tally(r,people,rule){
 const el=people.filter(p=>p.vote),E=Math.max(1,el.length),latest=new Map()
 lines(r,'_votes').forEach(([n,ch])=>latest.set(n.toLowerCase(),ch))
 const inEl=n=>el.some(p=>p.name.toLowerCase()===n)
 let f=0,a=0,ab=0
 latest.forEach((ch,n)=>{if(!inEl(n))return;if(ch==='For'||ch==='Approve')f++;else if(ch==='Against'||ch==='Changes')a++;else ab++})
 let need=Math.floor(E/2)+1,pass=f>=need
 if(rule==='Unanimous'){need=E;pass=f===E&&a===0}
 else if(rule==='Two-thirds'){need=Math.ceil(E*2/3);pass=f>=need}
 else if(rule==='Parents decide'){const par=el.filter(p=>/parent|head/i.test(p.role)),pf=par.filter(p=>['For','Approve'].includes(latest.get(p.name.toLowerCase()))).length;need=Math.floor(par.length/2)+1;pass=pf>=need;f=pf}
 return {for:f,against:a,abstain:ab,voted:f+a+ab,eligible:E,need,pass,quorum:f+a+ab>=Math.ceil(E/2),latest}
}
const tallyBar=t=>`<div class="wtally" title="${t.for} for, ${t.against} against, ${t.abstain} abstain of ${t.eligible}"><i class="for" style="width:${100*t.for/t.eligible}%"></i><i class="against" style="width:${100*t.against/t.eligible}%"></i><i class="abs" style="width:${100*t.abstain/t.eligible}%"></i><u style="left:${100*t.need/t.eligible}%"></u></div>`
const tallyText=t=>`${t.for} for · ${t.against} against · ${t.abstain} abstain · ${t.need} needed of ${t.eligible}`

// ---------- hooks: status, meta ----------
hooks.status=(spec,r,t)=>{
 const o=spec.o
 if(r.status==='Complete'){
  if(spec.vote)return [d(r,'outcome')&&d(r,'outcome')!=='Open'?d(r,'outcome'):'Decided',d(r,'outcome')==='Declined'?'bad':'ok']
  if(spec.ap)return ['Ratified','ok']
  if(spec.mt)return [d(r,'minutes')==='Approved'?'Minutes approved':'Held','ok']
  if(spec.form==='resolution')return ['Closed','ok']
  return ['Complete','ok']
 }
 if(spec.form==='grievance')return [d(r,'stage')||'Raised',d(r,'stage')==='Raised'?'warn':'']
 if(spec.form==='amendment')return [d(r,'outcome')||'Proposed','']
 if(spec.form==='risk')return [d(r,'rtype')==='Opportunity'?'Opportunity':(d(r,'likelihood')==='High'&&d(r,'impact')==='High'?'Critical risk':'Risk'),d(r,'rtype')==='Opportunity'?'ok':d(r,'likelihood')==='High'&&d(r,'impact')==='High'?'bad':'']
 if(spec.form==='meeting'&&r.date&&r.date<t&&d(r,'minutes')!=='Approved')return ['Minutes due','warn']
 if(spec.dated&&r.date){const n=diff(r.date,t);if(n<0)return ['Overdue','bad'];if(n<=7)return [n===0?'Due today':'Due in '+n+'d','warn']}
 return null
}
let PEOPLE=[]
hooks.setPeople=p=>{PEOPLE=p}
hooks.meta=(spec,r,t)=>{
 const j=a=>a.filter(Boolean).join(' · ')
 if(spec.vote){const tl=tally(r,PEOPLE,d(r,'rule'));return j([d(r,'dcat'),d(r,'rule'),r.status==='Complete'?d(r,'outcome'):tallyText(tl),r.date&&'decide by '+fd(r.date)])}
 if(spec.ap&&r.status!=='Complete'){const tl=tally(r,PEOPLE,'Two-thirds');return j([d(r,'heading')||d(r,'area')||d(r,'stype'),tl.for+' of '+tl.need+' approvals needed',r.date&&fd(r.date)])}
 if(spec.form==='resolution')return j([d(r,'owner'),d(r,'priority'),num(d(r,'progress'))+'% done',r.date&&'due '+fd(r.date)+' ('+rel(r.date,t)+')'])
 if(spec.form==='kpi')return j([d(r,'dimension'),d(r,'current')+' of '+d(r,'target')+' '+d(r,'unit'),pct(num(d(r,'current'))-num(d(r,'baseline')),num(d(r,'target'))-num(d(r,'baseline')))+'%'])
 if(spec.form==='strategy'||spec.form==='milestone')return j([d(r,'horizon')||d(r,'objective'),d(r,'owner'),num(d(r,'progress'))+'% done',r.date&&'by '+fd(r.date)])
 if(spec.sg&&lines(r,'_sigs').length)return j([lines(r,'_sigs').length+' signed',d(r,'area')||d(r,'doc')])
 return null
}

// ---------- hooks: actions ----------
const who=c=>({k:'who',label:'Acting as',type:'select',options:names(c)})
hooks.actions=(spec,r,t,c)=>{
 const a=[],isOpen=open(r),people=c?.people||PEOPLE
 const who={k:'who',label:'Acting as',type:'select',options:people.map(p=>p.name)}
 if(spec.vote&&isOpen){a.push({a:'vote',label:'Vote',any:1,form:{title:'Cast a vote',fields:[who,{k:'choice',label:'Your vote',type:'select',options:['For','Against','Abstain']}]}},{a:'closedec',label:'Close vote',tone:'go'})}
 if(spec.ap&&isOpen){a.push({a:'approve',label:'Review',any:1,form:{title:'Member review',fields:[who,{k:'choice',label:'Decision',type:'select',options:['Approve','Changes']}]}},{a:'ratify',label:'Ratify',tone:'go'})}
 if(spec.sg)a.push({a:'sign',label:'Sign',any:1,form:{title:'Digital signature',fields:[who,{k:'typed',label:'Type your full name to sign',type:'text'}]}})
 if(spec.mt){a.push({a:'attend',label:'Attendance',any:1,form:{title:'Record attendance',fields:[who,{k:'status',label:'Status',type:'select',options:['Present','Apologies','Absent']}]}});if(d(r,'minutes')!=='Approved')a.push({a:'minutes',label:'Approve minutes',tone:'go'})}
 if(spec.act==='task'&&isOpen)a.push({a:'done',label:'Done',tone:'go',any:1})
 if(spec.act==='progress'&&isOpen)a.push({a:'setprogress',label:'Progress',ask:{label:'Progress %',type:'number',value:d(r,'progress')}})
 if(spec.act==='measure'&&isOpen)a.push({a:'measure',label:'Record measurement',ask:{label:'New measurement ('+(d(r,'unit')||'units')+')',type:'number',value:d(r,'current')}})
 if(['outcome','verdict','stage'].includes(spec.act)){const f=spec.fields.find(f=>f.k===spec.act)||spec.fields.find(f=>f.o&&f.k==='state');if(f)f.o.forEach((x,i)=>{if(i>0&&x!==d(r,f.k))a.push({a:'set:'+f.k+':'+x,label:x,tone:i===1&&spec.act!=='stage'?'go':''})})}
 return a
}
const stamp=(r,k,line)=>{const m=lines(r,k).filter(x=>x[0]!==line[0]);return m.concat([line]).map(x=>x.join('|')).join('\n')}
hooks.apply=(spec,r,act,arg,t,c)=>{
 const people=c?.people||PEOPLE,data={}
 switch(act){
  case 'vote':data._votes=stamp(r,'_votes',[arg.who,arg.choice,t]);return {data}
  case 'approve':data._votes=stamp(r,'_votes',[arg.who,arg.choice,t]);return {data}
  case 'closedec':{const tl=tally(r,people,d(r,'rule'));data.outcome=tl.pass?'Approved':tl.voted>=tl.eligible?'Declined':'Deferred';data._closed=t;return {data,status:'Complete'}}
  case 'ratify':{const tl=tally(r,people,'Two-thirds');if(!tl.pass)return {error:`Ratification needs ${tl.need} of ${tl.eligible} members to approve. ${tl.for} have so far.`,data};data._ratified=t;return {data,status:'Complete'}}
  case 'sign':{if(!arg.typed||arg.typed.trim().length<3)return {error:'Type your full name to sign.',data};data._sigs=stamp(r,'_sigs',[arg.who,arg.typed.trim(),t]);return {data}}
  case 'attend':data._att=stamp(r,'_att',[arg.who,arg.status,t]);return {data}
  case 'minutes':data.minutes='Approved';data._minutesOn=t;return {data,status:'Complete'}
  case 'measure':{data.current=String(num(arg));data._hist=(d(r,'_hist')?d(r,'_hist')+'\n':'')+t+'|'+num(arg);const done=num(arg)>=num(d(r,'target'));return {data,status:done?'Complete':r.status}}
 }
 return null
}

// ---------- constitution templates ----------
export const TEMPLATES=[
 {name:'Faith-centred family constitution',articles:[
  ['1','Preamble','Our purpose','We, the members of this family, give thanks for one another and covenant to build a home that honours God, protects every member and blesses the generations after us.'],
  ['2','Article','Faith and worship','The family will gather regularly for prayer, Scripture and worship, and will make decisions in a spirit of prayerful consultation.'],
  ['3','Article','Membership and belonging','Every member born into, married into or welcomed into this family has an equal place at the table, with duties suited to their age and role.'],
  ['4','Article','Leadership and authority','The parents lead the family with humility. Authority is exercised for service, never domination, and is shared with the family council as set out in this constitution.'],
  ['5','Article','Decisions and the family council','Significant decisions are brought to the family council, discussed openly and recorded. Approval rules are set for each category of decision.'],
  ['6','Article','Money and stewardship','Family resources are held in trust for the good of the household and for generosity. Large expenditure requires agreement under the financial policy.'],
  ['7','Article','Conduct and reconciliation','Members speak truthfully and kindly. Disagreements are resolved quickly, privately where possible, and with forgiveness.'],
  ['8','Provision','Amendments','This constitution may be amended when two-thirds of voting members approve a written proposal after consultation.'],
  ['9','Provision','Review','The family will review this constitution every year at the annual family review.']]},
 {name:'Secular family charter',articles:[
  ['1','Preamble','Our purpose','This charter sets out how our family lives, decides and supports one another.'],
  ['2','Article','Values','We value honesty, kindness, curiosity and responsibility.'],
  ['3','Article','Membership','All members have a voice in family decisions, proportionate to age and capacity.'],
  ['4','Article','Leadership','Adult members lead day-to-day decisions and bring major ones to the family council.'],
  ['5','Article','Decisions','Decisions are recorded with their reasons. Approval rules depend on cost and impact.'],
  ['6','Article','Resources','Money and property are managed transparently for the benefit of the household.'],
  ['7','Article','Resolving disagreements','Members raise concerns early and respectfully, with a mediator if needed.'],
  ['8','Provision','Changes to this charter','Changes require approval by two-thirds of voting members.']]},
 {name:'Concise family agreement',articles:[
  ['1','Preamble','Purpose','A short, shared agreement about how we treat each other and make decisions.'],
  ['2','Article','Respect','We listen, speak kindly and respect each other’s boundaries.'],
  ['3','Article','Decisions','Big decisions go to the family council and need a majority.'],
  ['4','Article','Responsibility','Everyone has a role at home and keeps their commitments.'],
  ['5','Provision','Review','We review this agreement every year.']]}
]

// ---------- view helpers ----------
const sigPanel=(c,docName,recs)=>{
 const sigs=new Map();recs.forEach(r=>lines(r,'_sigs').forEach(([n,typed,dt])=>sigs.set(n.toLowerCase(),[typed,dt])))
 const rows=c.people.filter(p=>p.vote||true).map(p=>{const s=sigs.get(p.name.toLowerCase());return `<div class="wsig ${s?'ok':''}"><span>${esc(p.name)}<em>${esc(p.role)}</em></span>${s?`<b>${esc(s[0])}</b><small>signed ${fd(s[1])}</small>`:'<small>Not yet signed</small>'}</div>`}).join('')
 return card('Signatures · '+docName,`<div class="wsigs">${rows}</div><button class="wcopy" data-act="signdoc" data-doc="${esc(docName)}">Sign ${esc(docName)}</button>`)+''
}
const sigCount=(c,recs)=>{const s=new Set();recs.forEach(r=>lines(r,'_sigs').forEach(([n])=>s.add(n.toLowerCase())));return c.people.filter(p=>s.has(p.name.toLowerCase())).length}
const list=(items,fn,limit=8)=>items.length?`<div class="wagenda">${items.slice(0,limit).map(fn).join('')}</div>`:''
const dateBtn=(r,sub,t)=>btn(r,`<time>${r.date?fd(r.date):'—'}</time>${esc(r.title)}<em>${esc(sub||'')}</em>`)
const lastBy=(rs,f)=>[...groupBy(rs,f)].map(([k,a])=>[k,a.slice().sort(byTime)[0]])

// ---------- module views ----------
const V={}
V.constitution=(spec,rs,c)=>{
 const arts=rs.filter(r=>['Articles, clauses and provisions','Family rights and obligations'].includes(r.feature)).sort((a,b)=>(parseFloat(d(a,'ref'))||99)-(parseFloat(d(b,'ref'))||99)||a.time-b.time)
 const sigRecs=ofF(rs,'Digital acknowledgement and signatures'),amend=ofF(rs,'Amendments and version history')
 const rat=arts.filter(r=>r.status==='Complete').length,pending=amend.filter(r=>open(r)&&(d(r,'outcome')||'Proposed')==='Proposed').length,adopted=amend.filter(r=>d(r,'outcome')==='Adopted').length
 const out=[tiles([[String(arts.length),'Articles and provisions'],[arts.length?pct(rat,arts.length)+'%':'—','Ratified',rat===arts.length&&arts.length?'good':''],[sigCount(c,sigRecs)+' of '+c.people.length,'Members signed'],[String(pending),'Amendments pending',pending?'warn':''],['v1.'+adopted,'Current version']])]
 if(!arts.length)out.push(card('Start from a template',`<p class="wnote">Pick a template to create your draft articles, then edit each one. Nothing is final until members review and ratify it.</p><div class="wtemplates">${TEMPLATES.map((t,i)=>`<button data-act="template" data-id="${i}"><strong>${esc(t.name)}</strong><em>${t.articles.length} articles · ${esc(t.articles[1][3].slice(0,90))}…</em></button>`).join('')}</div>`))
 else{
  out.push(card('The constitution',`<article class="wconst"><h3>${esc(c.household||'Family')} Family Constitution</h3><p class="wnote">Version 1.${adopted} · ${rat} of ${arts.length} provisions ratified</p>${arts.map(r=>{const tl=tally(r,c.people,'Two-thirds');return `<section><h5>${esc((d(r,'atype')==='Preamble'?'Preamble':(d(r,'rtype')||d(r,'atype')||'Article')+' '+d(r,'ref')))} · ${esc(d(r,'heading')||r.title)} ${r.status==='Complete'?badge('Ratified','ok'):badge(tl.for+'/'+tl.need+' approvals','warn')}</h5><p>${esc(r.notes)}</p>${btn(r,'Open provision','wlink')}</section>`}).join('')}</article><button class="wcopy" data-act="exportdoc" data-doc="constitution">Export as text</button> <button class="wcopy" data-act="print">Print or save as PDF</button>`))
  out.push(card('Review and approval',list(arts.filter(open),r=>{const tl=tally(r,c.people,'Two-thirds');return btn(r,`<time>${tl.for}/${tl.need}</time>${esc(r.title)}<em>${tallyText(tl)}</em>`,tl.pass?'ok':'')})||empty('Every provision has been ratified.')))
 }
 out.push(sigPanel(c,'Family Constitution',sigRecs))
 if(amend.length)out.push(card('Amendments',list(amend.slice().sort(byTime),r=>btn(r,`<time>${esc(d(r,'outcome')||'Proposed')}</time>${esc(r.title)}<em>${esc(d(r,'article'))} · ${esc(d(r,'reason'))}</em>`,d(r,'outcome')==='Adopted'?'ok':''))))
 return out.join('')
}
V.statements=(spec,rs,c)=>{
 const types=[['Vision','Family vision statement'],['Mission','Family mission statement'],['Purpose','Family purpose statement']]
 const cur=types.map(([k,f])=>{const a=ofF(rs,f).sort(byTime);return [k,a.find(r=>r.status==='Complete')||a[0]]})
 const asp=ofF(rs,'Short-term and long-term aspirations'),contrib=ofF(rs,'Member contributions and approval'),rv=ofF(rs,'Periodic review and updates')
 const t=c.today,due=[...cur.map(x=>x[1]),...rv].filter(r=>r&&r.date&&diff(r.date,t)<=60&&open(r)||r&&r.date&&diff(r.date,t)<0)
 return tiles([[String(cur.filter(x=>x[1]?.status==='Complete').length)+' of 3','Statements ratified'],[String(asp.length),'Aspirations'],[String(contrib.filter(r=>d(r,'verdict')==='Suggested').length),'Suggestions awaiting a decision'],[String(due.length),'Reviews due',due.length?'warn':'good']])
  +`<div class="wstate">${cur.map(([k,r])=>`<div class="wstatement"><small>Our ${k.toLowerCase()}</small>${r?`<blockquote>${esc(r.notes||r.title)}</blockquote><footer>${r.status==='Complete'?badge('Ratified','ok'):badge(tally(r,c.people,'Two-thirds').for+'/'+tally(r,c.people,'Two-thirds').need+' approvals','warn')} ${btn(r,'Open','wlink')}</footer>`:`<p>No ${k.toLowerCase()} statement yet. Add one below.</p>`}</div>`).join('')}</div>`
  +card('Aspirations',asp.length?`<div class="wasp">${['Short-term (1-2 years)','Long-term (5+ years)'].map(h=>`<div><h6>${h}</h6>${list(asp.filter(r=>d(r,'horizon')===h),r=>btn(r,`<time>${r.date?fd(r.date,true):'—'}</time>${esc(r.title)}<em>${esc(d(r,'dimension'))} · ${esc(d(r,'measure'))}</em>`))||'<p class="wnote">None yet.</p>'}</div>`).join('')}</div>`:'')
  +card('Member contributions',contrib.length?list(contrib.sort(byTime),r=>btn(r,`<time>${esc(d(r,'verdict')||'Suggested')}</time>${esc(r.title)}<em>${esc(d(r,'contributor'))} · ${esc(d(r,'statement'))}</em>`,d(r,'verdict')==='Accepted'?'ok':'')):'')
}
V.values=(spec,rs,c)=>{
 const vals=ofF(rs,'Core values selection and definition').sort((a,b)=>num(d(a,'rank'))-num(d(b,'rank'))||a.time-b.time),refl=ofF(rs,'Values reflection and review'),ack=ofF(rs,'Family values acknowledgement')
 const score=v=>{const a=refl.filter(r=>d(r,'value').toLowerCase()===v.title.toLowerCase());return a.length?sum(a,r=>num(d(r,'score')))/a.length:0}
 const cnt=(f,v)=>ofF(rs,f).filter(r=>d(r,'value').toLowerCase()===v.title.toLowerCase())
 const avg=refl.length?sum(refl,r=>num(d(r,'score')))/refl.length:0
 return tiles([[String(vals.length),'Core values'],[avg?avg.toFixed(1)+' / 5':'—','How well we live them'],[sigCount(c,ack)+' of '+c.people.length,'Acknowledged'],[String(ofF(rs,'Practical expressions of each value').length),'Practical expressions']])
  +card('Our values',vals.length?`<div class="wvalues">${vals.map((v,i)=>{const sc=score(v),sv=cnt('Scriptural foundations',v)[0];return `<div class="wvalue"><b>${i+1}</b><h5>${esc(v.title)}</h5><p>${esc(d(v,'definition')||v.notes)}</p>${sv?`<blockquote>${esc(d(sv,'verse')||'')} <cite>${esc(d(sv,'ref'))}</cite></blockquote>`:''}<small>${cnt('Supporting beliefs and convictions',v).length} beliefs · ${cnt('Practical expressions of each value',v).length} expressions</small>${sc?`<div class="wline">${meter(sc*20,sc<3?'warn':'')}<b>${sc.toFixed(1)}/5</b></div>`:''}${btn(v,'Open','wlink')}</div>`}).join('')}</div>`:empty('Add your first core value.'))
  +sigPanel(c,'Family Core Values',ack)
}
V.identity=(spec,rs,c)=>{
 const nm=ofF(rs,'Family name and motto'),name=nm.find(r=>d(r,'item')==='Family name')||nm[0],motto=nm.find(r=>d(r,'item')==='Motto'),sym=ofF(rs,'Family crest, emblem and symbols'),an=ofF(rs,'Family anthem or declaration')[0],ph=ofF(rs,'Family language and expressions')
 const trad=[...ofF(rs,'Family traditions and customs'),...ofF(rs,'Cultural practices'),...ofF(rs,'Family celebrations and rituals')],hist=ofF(rs,'Family history and origin').sort((a,b)=>(d(a,'year')||a.date||'').localeCompare(d(b,'year')||b.date||''))
 return `<div class="widentity"><small>The ${esc(c.household||'family')}</small><h3>${esc(name?.title||c.household||'Our family name')}</h3><p>${esc(motto?.notes||motto?.title||'Add a family motto')}</p>${name?`<em>${esc(d(name,'meaning')||name.notes)}</em>`:''}</div>`
  +card('Symbols and emblems',sym.length?`<div class="wcontacts">${sym.map(r=>`<div class="wperson">${btn(r,`<strong>${esc(r.title)}</strong><em>${esc(d(r,'meaning')||r.notes)}</em>`)}${d(r,'colours')?`<span class="wchip">${esc(d(r,'colours'))}</span>`:''}</div>`).join('')}</div>`:'')
  +(an?card('Declaration',`<blockquote class="wquote">${esc(d(an,'lines')||an.notes)}</blockquote><p class="wnote">${esc(d(an,'usage'))}</p>`):'')
  +card('Our words ('+ph.length+')',ph.length?`<div class="wphrases">${ph.map(r=>btn(r,`<strong>${esc(d(r,'phrase')||r.title)}</strong><em>${esc(d(r,'meaning'))} · ${esc(d(r,'language'))}</em>`)).join('')}</div>`:'')
  +card('Traditions, practices and celebrations',list(trad.sort((a,b)=>(a.date||'9').localeCompare(b.date||'9')),r=>dateBtn(r,r.feature+' · '+d(r,'season'),c.today),12))
  +card('Our story',hist.length?`<ol class="wtimeline">${hist.map(r=>`<li>${btn(r,`<b>${esc(d(r,'year')||(r.date||'').slice(0,4)||'—')}</b><strong>${esc(r.title)}</strong><em>${esc(r.notes.slice(0,120))}</em>`)}</li>`).join('')}</ol>`:'')
}
const AREAS=['Financial','Communication','Parenting','Education','Household','Technology','Hospitality','Extended family','Privacy']
V.policies=(spec,rs,c)=>{
 const pol=rs.filter(r=>r.feature!=='Policy approval and revision'),t=c.today
 const area=r=>d(r,'area')||AREAS.find(a=>r.feature.startsWith(a))||'Other'
 const covered=new Set(pol.map(area)),due=pol.filter(r=>r.date&&diff(r.date,t)<=60),pending=pol.filter(r=>open(r))
 return tiles([[String(pol.length),'Policies'],[covered.size+' of '+AREAS.length,'Areas covered'],[String(due.length),'Review due within 60 days',due.length?'warn':'good'],[String(pending.length),'Awaiting approval',pending.length?'warn':'good']])
  +card('Coverage',`<div class="wchips">${AREAS.map(a=>`<span class="${covered.has(a)?'ok':''}">${covered.has(a)?'✓ ':''}${a}</span>`).join('')}</div>`)
  +card('Policy register',pol.length?`<div class="wtable"><div class="wth"><b>Policy</b><b>Area</b><b>Version</b><b>Status</b><b>Review due</b></div>${pol.sort((a,b)=>(a.date||'9').localeCompare(b.date||'9')).map(r=>`<button data-act="record" data-id="${r.id}" data-cat="0"><span>${esc(r.title)}</span><span>${esc(area(r))}</span><span>${esc(d(r,'version')||'1.0')}</span><span>${r.status==='Complete'?badge('In force','ok'):badge(tally(r,c.people,'Two-thirds').for+'/'+tally(r,c.people,'Two-thirds').need+' approvals','warn')}</span><span class="${r.date&&diff(r.date,t)<0?'bad':''}">${r.date?fd(r.date,true):'—'}</span></button>`).join('')}</div>`:empty('No policies yet.'))
  +card('Approval and revision log',list(ofF(rs,'Policy approval and revision').sort(byTime),r=>btn(r,`<time>${esc(d(r,'stage'))}</time>${esc(r.title)}<em>${esc(d(r,'policy'))} · ${esc(d(r,'approver'))}</em>`)))
}
V.leadership=(spec,rs,c)=>{
 const chart=ofF(rs,'Family organisational chart'),pos=ofF(rs,'Leadership positions'),sc=ofF(rs,'Leadership succession'),del=ofF(rs,'Delegated authority'),t=c.today,ends=pos.filter(r=>r.date&&diff(r.date,t)<=90)
 const nodes=chart.length?chart.map(r=>({name:d(r,'person')||r.title,role:d(r,'role'),up:d(r,'reports'),r})):pos.map(r=>({name:d(r,'holder')||r.title,role:r.title,up:d(r,'reports'),r}))
 const kids=n=>nodes.filter(x=>x.up&&x.up.toLowerCase()===n.name.toLowerCase()&&x!==n),roots=nodes.filter(n=>!n.up||!nodes.some(x=>x.name.toLowerCase()===n.up.toLowerCase()))
 const node=(n,seen)=>`<li>${btn(n.r,`<strong>${esc(n.name)}</strong><em>${esc(n.role)}</em>`)}${kids(n).length&&!seen.includes(n.name)?`<ul>${kids(n).map(k=>node(k,[...seen,n.name])).join('')}</ul>`:''}</li>`
 const ready=sc.filter(r=>d(r,'readiness')==='Ready').length
 return tiles([[String(pos.length),'Leadership positions'],[String(ends.length),'Terms ending within 90 days',ends.length?'warn':'good'],[sc.length?pct(ready,sc.length)+'%':'—','Succession ready'],[String(del.filter(r=>!r.date||r.date>=t).length),'Active delegations']])
  +card('Organisational chart',nodes.length?`<ul class="wtree wchart">${roots.map(n=>node(n,[])).join('')}</ul>`:empty('Add people to the chart to draw the structure.'))
  +card('Positions and terms',list(pos.sort((a,b)=>(a.date||'9').localeCompare(b.date||'9')),r=>dateBtn(r,`${d(r,'holder')} · reports to ${d(r,'reports')||'—'} · authority ${d(r,'authority')?'$'+num(d(r,'authority')).toLocaleString('en-US'):'—'}`,t),10))
  +card('Succession readiness',sc.length?bars(sc.map(r=>[d(r,'position')+' → '+d(r,'successor'),{Ready:100,'In training':60,'Not ready':25}[d(r,'readiness')]||0,d(r,'readiness')==='Ready'?'':'bad']),x=>x+'%'):'')
  +card('Delegated authority',list(del,r=>dateBtn(r,`${d(r,'from')} → ${d(r,'to')} · ${d(r,'scope')} · up to $${num(d(r,'limit')).toLocaleString('en-US')}`,t)))
}
V.roles=(spec,rs,c)=>{
 const duty=rs.filter(r=>spec.forms[0]&&r.feature!=='Family member profiles'&&r.feature!=='Delegation and reassignment'&&r.feature!=='Responsibility review'),t=c.today
 const act=duty.filter(open),od=act.filter(r=>r.date&&r.date<t),done=sum(duty,r=>num(d(r,'_done')))+duty.filter(r=>r.status==='Complete').length
 const people=uniq([...c.people.map(p=>p.name),...duty.map(r=>d(r,'assignee'))])
 const prof=ofF(rs,'Family member profiles')
 return tiles([[String(act.length),'Open responsibilities'],[String(od.length),'Overdue',od.length?'bad':'good'],[String(done),'Completed so far','good'],[String(duty.filter(r=>d(r,'repeat')&&d(r,'repeat')!=='Once').length),'Recurring']])
  +card('Who is carrying what',`<div class="wtable wload"><div class="wth"><b>Member</b><b>Open</b><b>Overdue</b><b>Done</b><b>Load</b></div>${people.map(p=>{const a=act.filter(r=>d(r,'assignee')===p),o=a.filter(r=>r.date&&r.date<t).length,dn=sum(duty.filter(r=>d(r,'assignee')===p),r=>num(d(r,'_done')));return `<div><span>${esc(p)}</span><span>${a.length}</span><span class="${o?'bad':''}">${o}</span><span>${dn}</span><span>${meter(Math.min(100,a.length*14),a.length>6?'warn':'')}</span></div>`}).join('')}</div>`)
  +card('Due soon',list(act.filter(r=>r.date&&diff(r.date,t)<=7).sort((a,b)=>a.date.localeCompare(b.date)),r=>dateBtn(r,d(r,'assignee'),t))||empty('Nothing due this week.'))
  +card('Member profiles',prof.length?`<div class="wcontacts">${prof.map(r=>`<div class="wperson">${btn(r,`<strong>${esc(d(r,'member')||r.title)}</strong><em>${esc(d(r,'role'))}</em>`)}<span class="wchip">${esc(d(r,'strengths'))}</span></div>`).join('')}</div>`:'')
}
V.decisions=(spec,rs,c)=>{
 const dec=rs.filter(r=>spec.forms[0]&&specOf(r)?.vote),openD=dec.filter(open),t=c.today,closed=dec.filter(r=>!open(r))
 const consult=ofF(rs,'Member consultation'),esc2=ofF(rs,'Disagreement resolution')
 const cards=openD.sort((a,b)=>(a.date||'9').localeCompare(b.date||'9')).map(r=>{const tl=tally(r,c.people,d(r,'rule')),cs=consult.filter(x=>d(x,'decision').toLowerCase()===r.title.toLowerCase())
  return `<div class="wdecision"><div><strong>${esc(r.title)}</strong><em>${esc(d(r,'dcat'))} · ${esc(d(r,'authority'))} · ${esc(d(r,'rule'))}${d(r,'cost')?' · $'+num(d(r,'cost')).toLocaleString('en-US'):''}</em></div>${tallyBar(tl)}<small>${tallyText(tl)} · ${tl.quorum?'quorum met':'quorum not yet met'}${r.date?' · decide by '+fd(r.date)+' ('+rel(r.date,t)+')':''}${cs.length?' · '+cs.length+' consulted':''}</small><div class="gqs"><button class="gq" data-act="quick" data-id="${r.id}" data-q="vote">Vote</button><button class="gq go" data-act="quick" data-id="${r.id}" data-q="closedec">Close vote</button>${btn(r,'Details','gq')}</div></div>`}).join('')
 return tiles([[String(openD.length),'Pending decisions',openD.length?'warn':'good'],[String(openD.filter(r=>r.date&&r.date<t).length),'Past their deadline',openD.some(r=>r.date&&r.date<t)?'bad':'good'],[String(closed.filter(r=>d(r,'outcome')==='Approved').length),'Approved','good'],[String(esc2.filter(open).length),'Disagreements open']])
  +card('Awaiting a decision',cards||empty('No open decisions.'))
  +card('By category',bars([...groupBy(dec,r=>d(r,'dcat'))].map(([k,a])=>[k,a.length]),x=>x+' decisions'))
  +card('Decision register',list(closed.sort(byTime),r=>btn(r,`<time>${esc(d(r,'outcome')||'Decided')}</time>${esc(r.title)}<em>${esc(d(r,'dcat'))} · ${esc(d(r,'rationale')).slice(0,100)}</em>`,d(r,'outcome')==='Approved'?'ok':d(r,'outcome')==='Declined'?'bad':''),12))
}
const FREQ={Weekly:'Weekly',Monthly:'Monthly',Quarterly:'Quarterly',Annual:'Yearly'}
V.meetings=(spec,rs,c)=>{
 const t=c.today,mt=rs.filter(r=>specOf(r)?.form==='meeting'),upcoming=mt.filter(r=>r.date>=t&&open(r)).sort((a,b)=>a.date.localeCompare(b.date)),past=mt.filter(r=>r.date<t)
 const next=upcoming[0],inv=next?ofF(rs,'Meeting invitations').filter(x=>d(x,'meeting').toLowerCase()===next.title.toLowerCase()):[]
 const att=past.flatMap(r=>lines(r,'_att')),present=att.filter(a=>a[1]==='Present').length
 const pend=past.filter(r=>d(r,'minutes')!=='Approved'),acts=rs.filter(r=>specOf(r)?.form==='actionitem'&&open(r))
 const recur=mt.filter(r=>r.date&&FREQ[d(r,'freq')]&&r.status!=='Complete').flatMap(r=>{let x=r.date,o=[],n=0;while(x<t&&n++<500)x=advance(x,FREQ[d(r,'freq')]);for(let i=0;i<3&&x<=addDays(t,90);i++){o.push({r,x});x=advance(x,FREQ[d(r,'freq')])}return o})
 const years=[...groupBy(past,r=>(r.date||'').slice(0,4))].sort((a,b)=>b[0].localeCompare(a[0]))
 return tiles([[String(upcoming.length),'Upcoming meetings'],[att.length?pct(present,att.length)+'%':'—','Attendance rate'],[String(pend.length),'Minutes awaiting approval',pend.length?'warn':'good'],[String(acts.length),'Open action items',acts.length?'warn':'good']])
  +(next?card('Next meeting',`<div class="wnext"><div><small>${esc(d(next,'mtype'))}</small><h5>${esc(next.title)}</h5><p>${wd(next.date)} ${fd(next.date,true)} ${esc(d(next,'time'))} · ${esc(d(next,'place'))} · chaired by ${esc(d(next,'chair')||'—')}</p><p class="wnote">${inv.filter(x=>d(x,'rsvp')==='Yes').length} yes · ${inv.filter(x=>d(x,'rsvp')==='No').length} no · ${inv.filter(x=>d(x,'rsvp')==='Pending').length} waiting</p></div><ul class="wagendalist">${steps(d(next,'agenda')).map(s=>`<li>${esc(s.text)}</li>`).join('')||'<li class="wnote">No agenda yet.</li>'}</ul></div><div class="gqs">${btn(next,'Open','gq')}<button class="gq" data-act="quick" data-id="${next.id}" data-q="attend">Record attendance</button></div>`):card('Next meeting',empty('Nothing scheduled. Add a meeting to the calendar.')))
  +card('Calendar · next 90 days',list([...upcoming.map(r=>({r,x:r.date})),...recur.filter(o=>!upcoming.some(u=>u.id===o.r.id&&u.date===o.x))].sort((a,b)=>a.x.localeCompare(b.x)),o=>btn(o.r,`<time>${fd(o.x)}</time>${esc(o.r.title)}<em>${esc(d(o.r,'mtype'))} · ${esc(d(o.r,'freq'))}</em>`),10)||empty('No meetings in the next 90 days.'))
  +card('Minutes awaiting approval',list(pend.sort(byTime),r=>dateBtn(r,d(r,'secretary')||'',t)))
  +card('Open action items',list(acts.sort((a,b)=>(a.date||'9').localeCompare(b.date||'9')),r=>dateBtn(r,d(r,'owner')+' · '+d(r,'meeting'),t)))
  +card('Archive',years.length?bars(years.map(([y,a])=>[y,a.length]),x=>x+' meetings'):'')
}
const advance=(s,c)=>{const dd=new Date(s+'T12:00:00');if(c==='Weekly')dd.setDate(dd.getDate()+7);else if(c==='Monthly')dd.setMonth(dd.getMonth()+1);else if(c==='Quarterly')dd.setMonth(dd.getMonth()+3);else dd.setFullYear(dd.getFullYear()+1);return [dd.getFullYear(),String(dd.getMonth()+1).padStart(2,'0'),String(dd.getDate()).padStart(2,'0')].join('-')}
V.resolutions=(spec,rs,c)=>{
 const res=rs.filter(r=>specOf(r)?.form==='resolution'),acts=rs.filter(r=>specOf(r)?.form==='action'&&open(r)),t=c.today,o=res.filter(open)
 const P={Critical:0,High:1,Medium:2,Low:3},avg=o.length?Math.round(sum(o,r=>num(d(r,'progress')))/o.length):0
 return tiles([[String(o.length),'Open resolutions'],[String(o.filter(r=>r.date&&r.date<t).length),'Overdue',o.some(r=>r.date&&r.date<t)?'bad':'good'],[avg+'%','Average progress'],[String(res.length-o.length),'Closed','good']])
  +card('Resolution register',o.length?`<div class="wtable wres"><div class="wth"><b>Resolution</b><b>Owner</b><b>Priority</b><b>Progress</b><b>Due</b></div>${o.sort((a,b)=>(P[d(a,'priority')]??2)-(P[d(b,'priority')]??2)||(a.date||'9').localeCompare(b.date||'9')).map(r=>`<button data-act="record" data-id="${r.id}" data-cat="0"><span>${esc(r.title)}</span><span>${esc(d(r,'owner'))}</span><span>${badge(d(r,'priority')||'Medium',d(r,'priority')==='Critical'?'bad':d(r,'priority')==='High'?'warn':'')}</span><span>${meter(num(d(r,'progress')),r.date&&r.date<t?'bad':'')}<small>${num(d(r,'progress'))}%</small></span><span class="${r.date&&r.date<t?'bad':''}">${r.date?fd(r.date):'—'}</span></button>`).join('')}</div>`:empty('No open resolutions.'))
  +card('Outstanding action reminders',list(acts.sort((a,b)=>(a.date||'9').localeCompare(b.date||'9')),r=>dateBtn(r,d(r,'owner')+' · '+d(r,'resolution'),t),10)||empty('No outstanding actions.'))
  +card('Closure by priority',bars(['Critical','High','Medium','Low'].map(p=>{const a=res.filter(r=>d(r,'priority')===p);return [p,a.length?pct(a.filter(r=>!open(r)).length,a.length):0]}),x=>x+'% closed'))
}
const AREAS_R=['Vision and goals','Spiritual life','Financial','Marriage and relationship','Household','Health and wellbeing','Family projects']
let REVIEW_YEAR=''
hooks.setYear=y=>{REVIEW_YEAR=String(y)}
V.annual=(spec,rs,c)=>{
 const yr=r=>d(r,'year')||(r.date||'').slice(0,4),all=rs.filter(r=>yr(r)&&specOf(r)?.form!=='nextyear'),years=uniq([...all.map(yr),c.today.slice(0,4)]).sort().reverse(),Y=REVIEW_YEAR&&years.includes(REVIEW_YEAR)?REVIEW_YEAR:c.today.slice(0,4)
 const rv=rs.filter(r=>specOf(r)?.form==='yearreview'&&yr(r)===Y),area=a=>rv.filter(r=>(d(r,'area')||'').startsWith(a)||r.feature.toLowerCase().includes(a.split(' ')[0].toLowerCase()))
 const sc=AREAS_R.map(a=>{const x=area(a).filter(r=>d(r,'score'));return [a,x.length?sum(x,r=>num(d(r,'score')))/x.length:0]})
 const scored=sc.filter(x=>x[1]),overall=scored.length?sum(scored,x=>x[1])/scored.length:0
 const by=(f)=>rs.filter(r=>r.feature===f&&yr(r)===Y)
 const trend=years.slice().reverse().map(y=>{const a=rs.filter(r=>specOf(r)?.form==='yearreview'&&yr(r)===y&&d(r,'score'));return {l:y,a:a.length?sum(a,r=>num(d(r,'score')))/a.length:0}})
 const lessons=rs.filter(r=>specOf(r)?.form==='lesson'&&yr(r)===Y),next=rs.filter(r=>specOf(r)?.form==='nextyear'&&(d(r,'year')===String(+Y+1)||yr(r)===Y)).sort((a,b)=>num(d(a,'rank'))-num(d(b,'rank')))
 return `<div class="wchips wyears">${(years.length?years:[Y]).map(y=>`<button data-act="year" data-id="${y}" class="${y===Y?'ok':''}">${y}</button>`).join('')}</div>`
  +tiles([[overall?overall.toFixed(1)+' / 5':'—','Family score '+Y],[String(by('Achievements and milestones').length),'Achievements'],[String(lessons.length),'Lessons and improvements'],[String(next.length),'Priorities for '+(+Y+1)]])
  +card('Scorecard '+Y,bars(sc.map(([a,v])=>[a,v?v*20:0,v&&v<3?'bad':'']),x=>x?(x/20).toFixed(1)+' / 5':'not reviewed'))
  +(trend.length>1?card('Family score by year',cols(trend,['Average score'],x=>x.toFixed(1))):'')
  +card('Achievements and milestones',list(by('Achievements and milestones'),r=>btn(r,`<time>${esc(d(r,'member')||'Family')}</time>${esc(r.title)}<em>${esc(r.notes.slice(0,110))}</em>`,'ok'))||empty('Record the year’s wins.'))
  +card('Challenges, lessons and improvements',list(lessons,r=>btn(r,`<time>${esc(d(r,'kind'))}</time>${esc(r.title)}<em>${esc(d(r,'action')||r.notes.slice(0,110))}</em>`)))
  +card('Priorities for next year',next.length?`<ol class="worder">${next.map(r=>`<li>${btn(r,`${esc(r.title)}<em>${esc(d(r,'owner'))} ${r.date?'· by '+fd(r.date):''}</em>`)}</li>`).join('')}</ol>`:'')
  +`<button class="wcopy" data-act="print">Print the ${Y} annual report</button>`
}
V.conduct=(spec,rs,c)=>{
 const std=rs.filter(r=>specOf(r)?.form==='standard'),com=ofF(rs,'Family member commitments'),gr=ofF(rs,'Concerns and grievance resolution'),ack=ofF(rs,'Code acknowledgement and review')
 const signed=sigCount(c,[...ack,...std,...com])
 const stages=['Raised','Heard','Resolved','Closed']
 return tiles([[String(std.length),'Standards'],[String(com.length),'Member commitments'],[signed+' of '+c.people.length,'Members acknowledged'],[String(gr.filter(r=>open(r)).length),'Open concerns',gr.some(r=>open(r))?'warn':'good']])
  +card('Standards of conduct',std.length?`<div class="wagenda">${std.map(r=>btn(r,`<time>${esc(d(r,'area')||'Code')}</time>${esc(r.title)}<em>${esc(r.notes.slice(0,120))}</em>`,r.status==='Complete'?'ok':'')).join('')}</div>`:'')
  +card('Commitments by member',`<div class="wtable wload"><div class="wth"><b>Member</b><b>Commitments</b><b>Acknowledged</b></div>${c.people.map(p=>{const n=com.filter(r=>d(r,'member').toLowerCase()===p.name.toLowerCase()).length,sg=[...ack,...std,...com].some(r=>lines(r,'_sigs').some(s=>s[0].toLowerCase()===p.name.toLowerCase()));return `<div><span>${esc(p.name)}</span><span>${n}</span><span class="${sg?'okc':''}">${sg?'✓ signed':'Not yet'}</span></div>`}).join('')}</div>`)
  +sigPanel(c,'Family Code of Conduct',[...ack,...std,...com])
  +card('Grievance resolution',`<div class="wboard wb4">${stages.map(s=>`<div class="wcol"><h6>${s} <b>${gr.filter(r=>(d(r,'stage')||'Raised')===s).length}</b></h6>${gr.filter(r=>(d(r,'stage')||'Raised')===s).map(r=>btn(r,`${esc(r.title)}<em>${esc(d(r,'handler'))}</em>`)).join('')||'<p>None</p>'}</div>`).join('')}</div>`)
}
const HZ=['Generational','Lifetime','10-year','5-year','Annual','Quarterly']
V.strategy=(spec,rs,c)=>{
 const t=c.today,st=rs.filter(r=>specOf(r)?.form==='strategy'),kpi=rs.filter(r=>specOf(r)?.form==='kpi'),bud=rs.filter(r=>specOf(r)?.form==='budget'),ms=rs.filter(r=>specOf(r)?.form==='milestone'),rk=rs.filter(r=>specOf(r)?.form==='risk'),tr=rs.filter(r=>specOf(r)?.form==='track')
 const hz=r=>d(r,'horizon')||HZ.find(h=>r.feature.toLowerCase().startsWith(h.toLowerCase()))||'Annual'
 const avg=st.length?Math.round(sum(st,r=>num(d(r,'progress')))/st.length):0
 const kp=r=>pct(num(d(r,'current'))-num(d(r,'baseline')),num(d(r,'target'))-num(d(r,'baseline')))
 const alloc=sum(bud,r=>num(d(r,'amount'))),spent=sum(bud,r=>num(d(r,'spent')))
 const latest=lastBy(tr,r=>d(r,'objective')).map(x=>x[1])
 return `<div class="wsplit">${ring(avg)}<div>${tiles([[String(st.filter(open).length),'Active objectives'],[String(kpi.length),'Indicators'],[String(latest.filter(r=>d(r,'rag')==='At risk'||d(r,'rag')==='Behind').length),'At risk or behind',latest.some(r=>d(r,'rag')!=='On track')?'warn':'good']])}</div></div>`
  +card('Strategy cascade',`<div class="wladder">${HZ.map(h=>{const a=st.filter(r=>hz(r)===h);return `<div><b>${h}</b>${a.length?a.map(r=>btn(r,`${esc(r.title)}${meter(num(d(r,'progress')))}`)).join(''):'<p class="wnote">Nothing set.</p>'}</div>`}).join('')}</div>`)
  +card('Key performance indicators',kpi.length?`<div class="wbars">${kpi.map(r=>{const h=lines(r,'_hist').map(x=>num(x[1]));return `<button class="wline" data-act="record" data-id="${r.id}" data-cat="0"><span>${esc(r.title)}</span>${meter(kp(r),kp(r)<40?'warn':'')}<b>${esc(d(r,'current'))}/${esc(d(r,'target'))} ${esc(d(r,'unit'))}</b></button>`}).join('')}</div>`:'')
  +card('Resource and budget allocation',bud.length?tiles([['$'+alloc.toLocaleString('en-US'),'Allocated'],['$'+spent.toLocaleString('en-US'),'Spent',spent>alloc?'bad':''],['$'+(alloc-spent).toLocaleString('en-US'),'Remaining']])+bars(bud.map(r=>[d(r,'objective')||r.title,num(d(r,'amount'))]),x=>'$'+x.toLocaleString('en-US')):'')
  +card('Milestones and timelines',list(ms.filter(open).sort((a,b)=>(a.date||'9').localeCompare(b.date||'9')),r=>dateBtn(r,d(r,'objective')+' · '+num(d(r,'progress'))+'%',t),8))
  +card('Risks and opportunities',list(rk.sort((a,b)=>(d(b,'likelihood')==='High')-(d(a,'likelihood')==='High')),r=>btn(r,`<time>${esc(d(r,'rtype'))}</time>${esc(r.title)}<em>${esc(d(r,'likelihood'))} likelihood · ${esc(d(r,'impact'))} impact · ${esc(d(r,'response'))}</em>`,d(r,'rtype')==='Opportunity'?'ok':d(r,'likelihood')==='High'&&d(r,'impact')==='High'?'bad':'')))
  +card('Implementation tracking',list(latest,r=>btn(r,`<time>${esc(d(r,'rag'))}</time>${esc(d(r,'objective')||r.title)}<em>${esc(d(r,'note'))}</em>`,d(r,'rag')==='On track'?'ok':d(r,'rag')==='Behind'?'bad':'warn')))
}
V.dashboard=(spec,rs,c)=>{
 const all=c.everything.filter(r=>r.category===0),t=c.today,F=(m,i)=>all.filter(r=>r.m===m&&r.feature===FN(m,i))
 const vis=F(1,0).sort(byTime),mis=F(1,1).sort(byTime),curr=a=>a.find(r=>r.status==='Complete')||a[0]
 const strat=all.filter(r=>r.m===12&&specOf(r)?.form==='strategy'),act=strat.filter(open),avg=strat.length?Math.round(sum(strat,r=>num(d(r,'progress')))/strat.length):0
 const meet=all.filter(r=>r.m===8&&specOf(r)?.form==='meeting'&&r.date>=t&&open(r)).sort((a,b)=>a.date.localeCompare(b.date))
 const dec=all.filter(r=>specOf(r)?.vote&&open(r)),res=all.filter(r=>specOf(r)?.form==='resolution'&&open(r)),duty=all.filter(r=>r.m===6&&specOf(r)?.form==='duty'&&open(r))
 const pol=all.filter(r=>r.m===4&&specOf(r)?.form==='policy'&&r.date&&diff(r.date,t)<=60)
 const ach=all.filter(r=>specOf(r)?.form==='achievement').sort(byTime),rem=all.filter(r=>open(r)&&r.remind&&r.date&&r.date<=addDays(t,7)).sort((a,b)=>a.date.localeCompare(b.date))
 const recent=all.slice().sort(byTime).slice(0,8)
 return `<div class="wvision"><div><small>Family vision</small><p>${esc(curr(vis)?.notes||'Add a vision statement to begin.')}</p></div><div><small>Family mission</small><p>${esc(curr(mis)?.notes||'Add a mission statement.')}</p></div></div>`
  +tiles([[String(act.length),'Active strategic goals'],[String(meet.filter(r=>diff(r.date,t)<=30).length),'Meetings in 30 days'],[String(dec.length),'Pending decisions',dec.length?'warn':'good'],[String(res.length),'Outstanding resolutions',res.some(r=>r.date<t)?'bad':''],[String(duty.length),'Open responsibilities'],[String(pol.length),'Policies due for review',pol.length?'warn':'good']])
  +`<div class="wgrid2">`
  +card('Strategic plan progress',`<div class="wsplit">${ring(avg)}<div>${bars(act.slice(0,5).map(r=>[r.title,num(d(r,'progress'))]),x=>x+'%')}</div></div>`)
  +card('Upcoming family meetings',list(meet,r=>dateBtn(r,d(r,'mtype')+' · '+d(r,'time'),t),4)||empty('None scheduled.'))
  +card('Pending decisions and approvals',list(dec.sort((a,b)=>(a.date||'9').localeCompare(b.date||'9')),r=>{const tl=tally(r,c.people,d(r,'rule'));return btn(r,`<time>${tl.for}/${tl.need}</time>${esc(r.title)}<em>${tallyText(tl)}</em>`)},4)||empty('Nothing waiting.'))
  +card('Outstanding resolutions',list(res.sort((a,b)=>(a.date||'9').localeCompare(b.date||'9')),r=>dateBtn(r,d(r,'owner')+' · '+num(d(r,'progress'))+'%',t),4)||empty('All closed.'))
  +card('Assigned responsibilities',bars([...groupBy(duty,r=>d(r,'assignee')||'Unassigned')].map(([k,a])=>[k,a.length]),x=>x+' open'))
  +card('Policies due for review',list(pol,r=>dateBtn(r,d(r,'area'),t),4)||empty('All policies current.'))
  +card('Family achievements',list(ach,r=>btn(r,`<time>${esc(d(r,'year'))}</time>${esc(r.title)}<em>${esc(d(r,'member'))}</em>`,'ok'),4)||empty('Record an achievement.'))
  +card('Reminders and notifications',list(rem,r=>dateBtn(r,r.feature,t),6)||empty('No reminders due this week.'))
  +card('Recent governance activity',list(recent,r=>btn(r,`<time>${new Date(r.time).toLocaleDateString('en-US',{day:'numeric',month:'short'})}</time>${esc(r.title)}<em>${esc(GOV[r.m]?.[0]||'')}</em>`),6))
  +`</div>`
  +card('Governance reports',`<div class="wreports"><button data-act="export">Export all governance records (CSV)</button><button data-act="exportdoc" data-doc="constitution">Constitution (text)</button><button data-act="go" data-id="0" data-m="10">Annual family report</button><button data-act="print">Print this dashboard</button></div>`)
}
hooks.module=(spec,rs,c)=>`<div class="wb">${(V[spec.view]||(()=>''))(spec,rs,c)}</div>`
export {sigCount,lines}
