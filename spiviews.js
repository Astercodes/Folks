// Family Spiritual Administration: hooks and views for the 19 modules.
// Faith is never scored here. Counts describe activity (sessions held, verses learned), never a person's standing.
import {hooks,esc,tiles,card,bars,meter,empty,fd,rel,addDays,groupBy,sum,open,diff,num,monthKey,specOf,d,FM,money,byDate,btn,lock,dateBtn,sameN,note,V,privacyNote} from './finlib.js'
import {steps,occurrences} from './workbench.js'
import './opsviews.js'

const prevStatus=hooks.status,prevMeta=hooks.meta,prevActions=hooks.actions,prevApply=hooks.apply
const GOOD=['Answered','Memorised','Fulfilled','Confirmed','Taken','Finished','Completed','Done','Booked','Joining','Connected','Seeing fruit']
const stageField=spec=>spec.fields.find(f=>f.o&&['stage','state'].includes(f.k))
const FINAL={Answered:1,Memorised:1,Fulfilled:1,Taken:1,Finished:1,Archived:1,'Set aside':1,Done:1,Completed:1}

hooks.status=(spec,r,t)=>{
 if(r.category!==5)return prevStatus(spec,r,t)
 if(spec.act==='stage'){const sk=stageField(spec);if(sk){const v=d(r,sk.k)||sk.o[0];return [v,GOOD.includes(v)?'ok':['Archived','Set aside'].includes(v)?'':'warn']}}
 const f=spec.form
 if(/^s_pr(_|$)/.test(f)&&d(r,'urgency')==='Urgent'&&open(r))return ['Urgent','bad']
 if(f==='s_pwrev'){const v=d(r,'standing');return [v,v==='Fulfilled'||v==='Seeing fruit'?'ok':'warn']}
 if(f==='s_vquiz'){const v=d(r,'result');return [v,v==='Confident'?'ok':'warn']}
 if(f==='s_fpart'){const v=d(r,'choice');return [v,v==='Joining'?'ok':'']}
 if(spec.o?.fin&&r.access!=='Together')return ['Private','']
 return prevStatus(spec,r,t)
}
hooks.meta=(spec,r,t)=>{
 if(r.category!==5)return prevMeta(spec,r,t)
 const out=[],skip=new Set(['steps','notes','body','story','text','word','insight','revelation','reflection','how','declaration'])
 for(const f of spec.fields){
  if(out.length>=4)break
  const v=d(r,f.k);if(!v||skip.has(f.k)||f.t==='textarea')continue
  if(f.t==='checklist'){const s=steps(v);if(s.length)out.push(s.filter(x=>x.done).length+' of '+s.length+' steps');continue}
  if(f.t==='money')out.push(f.l+' '+money(v));else if(f.t==='number')out.push(f.l+' '+v);else if(f.t==='date')out.push(f.l+' '+fd(v));else out.push(v)
 }
 if(r.date&&spec.dated&&open(r))out.push(rel(r.date,t));else if(r.date&&!spec.dated)out.push(fd(r.date))
 out.push(r.access==='Together'?'Shared':'Private')
 return out.join(' · ')
}
hooks.actions=(spec,r,t,c)=>{
 if(r.category!==5)return prevActions(spec,r,t,c)
 const a=prevActions(spec,r,t,c).filter(x=>!['ratify','approve','closedec'].includes(x.a))
 const mine=c?.viewer&&(sameN(r.owner,c.viewer)||!r.owner)
 if(mine&&r.access!=='Together')a.push({a:'share',label:'Share with the family',tone:'go'})
 if(mine&&r.access==='Together')a.push({a:'unshare',label:'Make private'})
 return a
}
hooks.apply=(spec,r,act,arg,t,c)=>{
 if(r.category!==5)return prevApply(spec,r,act,arg,t,c)
 if(act==='share')return {access:'Together',data:{_sharedOn:t,_sharedBy:c?.viewer||''}}
 if(act==='unshare')return {access:'Private',data:{_sharedOn:''}}
 if(act==='done'&&spec.form==='s_alrot'){
  const mem=d(r,'members').split(/\s*(?:,|\/|·|&|\band\b)\s*/).filter(Boolean),cur=d(r,'next')||d(r,'current')
  const nxt=mem.length?mem[(Math.max(0,mem.findIndex(x=>sameN(x,cur)))+1)%mem.length]:cur,rep=({Daily:'Daily',Monthly:'Monthly'})[d(r,'every')]||'Weekly'
  let nd=advanceDate(r.date&&r.date>=t?r.date:t,rep);if(nd<=t)nd=advanceDate(t,rep)
  return {date:nd,data:{current:cur,next:nxt,_done:String(num(d(r,'_done'))+1),_last:t}}
 }
 const out=prevApply(spec,r,act,arg,t,c)
 if(out&&!out.error&&/^set:stage:/.test(act)){
  const v=act.split(':').slice(2).join(':')
  if(FINAL[v]){out.status='Complete';if(/^s_pr(_|$)/.test(spec.form)&&v==='Answered')out.data={...out.data,answered:t}}
  else if(v&&!FINAL[v])out.status='Active'
 }
 return out
}
const advanceDate=(s,cad)=>{const n=cad==='Daily'?1:cad==='Monthly'?30:7;return addDays(s,n)}

// ---------- helpers ----------
const A=c=>c.everything.filter(r=>r.category===5)
const F5=(all,...bases)=>all.filter(r=>{const f=FM(r).replace(/^s_/,'');return bases.some(b=>f===b||f.startsWith(b+'_'))})
const ol=(items,fn,n=8)=>items.length?`<div class="wagenda">${items.slice(0,n).map(fn).join('')}</div>`:''
const cnt=(rs,f)=>[...groupBy(rs,f)].map(([k,a])=>[k||'Unspecified',a.length]).sort((a,b)=>b[1]-a[1])
const up=(rs,t)=>rs.filter(r=>open(r)&&r.date&&r.date>=t).sort(byDate)
const recent=rs=>[...rs].sort((a,b)=>(b.date||'').localeCompare(a.date||''))
const link=(label,id,m)=>`<button data-act="go" data-id="${id}" data-m="${m}">${esc(label)}</button>`
const linksCard=(title,items)=>card(title,`<div class="wreports">${items.join('')}</div>`)
const who=r=>d(r,'who')||d(r,'person')||d(r,'member')||d(r,'giver')||r.owner||''
const sb=(r,sub,cls)=>dateBtn(r,sub,cls)
const quote=(text,cite)=>`<blockquote class="wquote">${esc(text)}${cite?`<cite>${esc(cite)}</cite>`:''}</blockquote>`
const clip=(s,n=140)=>{s=String(s||'');return s.length>n?s.slice(0,n-1)+'…':s}
const yr=t=>t.slice(0,4)
const thisYear=(rs,t)=>rs.filter(r=>(r.date||'').startsWith(yr(t)))
const prog=(r,k='steps')=>{const s=steps(d(r,k));return s.length?s.filter(x=>x.done).length+'/'+s.length+' steps':''}
const VERSES=[['Psalm 119:105','Thy word is a lamp unto my feet, and a light unto my path.'],['Proverbs 3:5','Trust in the LORD with all thine heart; and lean not unto thine own understanding.'],['Joshua 1:9','Be strong and of a good courage; be not afraid, neither be thou dismayed: for the LORD thy God is with thee whithersoever thou goest.'],['Philippians 4:6','Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God.'],['Isaiah 41:10','Fear thou not; for I am with thee: be not dismayed; for I am thy God: I will strengthen thee; yea, I will help thee.'],['Psalm 23:1','The LORD is my shepherd; I shall not want.'],['Psalm 46:1','God is our refuge and strength, a very present help in trouble.'],['Matthew 6:33','But seek ye first the kingdom of God, and his righteousness; and all these things shall be added unto you.'],['Joshua 24:15','As for me and my house, we will serve the LORD.'],['Proverbs 22:6','Train up a child in the way he should go: and when he is old, he will not depart from it.'],['Psalm 107:1','O give thanks unto the LORD, for he is good: for his mercy endureth for ever.'],['Matthew 5:16','Let your light so shine before men, that they may see your good works, and glorify your Father which is in heaven.']]
const dayNo=t=>Math.floor(+new Date(t+'T12:00:00')/864e5)
const verseOfDay=(all,t)=>{const v=F5(all,'vscr').filter(r=>d(r,'ref')&&d(r,'text'));if(v.length){const r=v[dayNo(t)%v.length];return {ref:d(r,'ref'),text:d(r,'text')}}const x=VERSES[dayNo(t)%VERSES.length];return {ref:x[0],text:x[1]}}
const theme=(all,t)=>{const f=F5(all,'vfocus').sort((a,b)=>d(b,'year').localeCompare(d(a,'year')));return f.find(r=>d(r,'year')===yr(t))||f[0]}
const kids=c=>c.people.filter(p=>/child|teen/i.test(p.role)).map(p=>p.name)
const ORCHARD='https://orchard-iota-blue.vercel.app'
const orchard=(c,all)=>{
 const ks=kids(c)
 const rows=ks.map(k=>{const mine=all.filter(r=>sameN(who(r),k)||sameN(d(r,'person'),k));const v=F5(mine,'vr').filter(r=>d(r,'stage')==='Memorised').length,m=F5(mine,'ms').length,g=F5(mine,'gp','gdisc','ggift','gfruit').length
  return `<div class="wrow"><b>${esc(k)}</b><span>${v} memory verses learned · ${m} milestones · ${g} growth notes</span></div>`}).join('')
 return card('Children’s spiritual development · ORCHARD',`<p class="wnote">Each child’s spiritual development is kept with their learning and character record in ORCHARD. What you share here stays a family record of encouragement, not a grade.</p>${rows}<p><a class="wlink" href="${ORCHARD}" target="_blank" rel="noopener">Open ORCHARD ↗</a></p>`)
}
const finCard=(rs,t,label='Giving')=>{
 const g=rs.filter(r=>specOf(r)?.o?.fin==='give'&&r.access==='Together'||specOf(r)?.o?.fin==='give'&&r.owner),yy=thisYear(g,t)
 return card(label+' · counted in Family Finance',`<p class="wnote">Tithes, offerings, missions and ministry spending entered here also appear in Family Financial Management, so nothing is recorded twice. Mark an entry “Spiritual only” to keep it out.</p><div class="wbvr">${bars(cnt(yy,r=>d(r,'gtype')).map(([k])=>[k,sum(yy.filter(r=>d(r,'gtype')===k),r=>num(d(r,'amount')))]),money)}</div>`)
}
const giveRecs=all=>all.filter(r=>specOf(r)?.o?.fin==='give')
const giveTotals=(all,t)=>{const g=thisYear(giveRecs(all),t).filter(r=>r.date<=t||d(r,'freq')!=='One-time');return [...groupBy(g,r=>d(r,'gtype')||'Other')].map(([k,a])=>[k,sum(a,r=>num(d(r,'amount')))]).sort((a,b)=>b[1]-a[1])}
const gentle='Spiritual growth is walked, not measured. These pages hold plans, practices and reflections. There are no scores or rankings of anyone’s faith.'

// ---------- 1 vision ----------
V['s-vision']=(spec,rs,c)=>{
 const all=A(c),t=c.today,vs=F5(all,'vs'),th=theme(all,t),goals=F5(all,'vgoal'),sc=F5(all,'vscr')
 const type=x=>vs.filter(r=>d(r,'stype')===x)
 const block=(title,items)=>card(title,items.length?items.slice(0,3).map(r=>`<button data-act="record" data-id="${r.id}" data-cat="5" class="wquoteb">${quote(clip(d(r,'body'),260),d(r,'scripture')||'')}<em>${esc(r.title)}${lock(r)}</em></button>`).join(''):empty('Nothing written yet. Add one from the features below.'))
 return tiles([[th?d(th,'year'):'—','Annual focus year'],[String(vs.length),'Vision statements'],[String(sc.length),'Foundational scriptures'],[String(goals.filter(open).length),'Open goals'],[String(F5(all,'vrev').filter(open).length),'Reviews planned']])
 +(th?card('Our theme for '+d(th,'year'),quote(d(th,'theme'),d(th,'scripture'))+`<p>${esc(d(th,'declaration'))}</p>${d(th,'prayerfocus')?`<p class="wnote">Prayer focus: ${esc(d(th,'prayerfocus'))}</p>`:''}`):'')
 +block('Vision',type('Vision'))+block('Mission',type('Mission'))+block('Identity and purpose',type('Identity and purpose'))
 +card('Convictions, values and principles',ol([...type('Conviction'),...type('Value or principle')],r=>sb(r,d(r,'stype')+' · '+d(r,'scripture')),8)||empty('No convictions recorded yet.'))
 +card('Foundational scriptures',ol(sc,r=>sb(r,clip(d(r,'text'),90)),6)||empty('Add the verses your family builds on.'))
 +card('Goals by area',goals.length?bars(cnt(goals.filter(open),r=>d(r,'area')),x=>String(x)):'')
 +card('Individual and family goals',ol(goals.filter(open).sort(byDate),r=>sb(r,`${d(r,'scope')==='Family'?'Family':who(r)} · ${d(r,'horizon')} ${prog(r)}`),6))
 +card('Generational vision',ol(F5(all,'vgen'),r=>sb(r,d(r,'generation')+' · '+clip(d(r,'vision'),70)),5))
 +card('Development plans and reviews',ol([...F5(all,'vplan'),...F5(all,'vrev')].filter(open).sort(byDate),r=>sb(r,`${who(r)||'Family'} · ${prog(r)||d(r,'change')}`),6))
 +note(gentle)
}

// ---------- 2 altar ----------
V['s-altar']=(spec,rs,c)=>{
 const all=A(c),t=c.today,ss=F5(all,'al'),next=up(ss,t),hist=F5(all,'alhist'),week=hist.filter(r=>r.date>addDays(t,-7)&&r.date<=t),rot=F5(all,'alrot')[0]
 const today=ss.filter(r=>open(r)&&r.date===t)
 return tiles([[String(today.length),'Sessions today',today.length?'good':''],[String(next.length),'Upcoming sessions'],[String(week.length),'Held this week','good'],[String(sum(week,r=>num(d(r,'minutes')))),'Minutes together this week'],[rot?d(rot,'current'):'—','Leading now']])
 +card('Upcoming altar sessions',ol(next,r=>sb(r,`${d(r,'atype')} · ${d(r,'time')||''} · led by ${d(r,'leader')||'—'} · ${d(r,'theme')}`),7)||empty('No sessions scheduled. Add one below.'))
 +(rot?card('Leadership rotation',`<p>${esc(d(rot,'current'))} leads now. Next: <b>${esc(d(rot,'next'))}</b>. Rotates ${esc(d(rot,'every').toLowerCase())} among ${esc(d(rot,'members'))}.</p>${sb(rot,'Mark session done to pass the lead on')}`):'')
 +card('Themes and series',ol(F5(all,'altheme').sort(byDate),r=>sb(r,d(r,'series')+' · '+d(r,'scripture')),5))
 +card('Session types',ss.length?bars(cnt(ss,r=>d(r,'atype')),x=>String(x)):'')
 +card('Worship song library',ol(F5(all,'song'),r=>sb(r,`${d(r,'artist')} · ${d(r,'occasion')}`),6)||empty('Add the songs your family loves.'))
 +card('Teaching and discussion materials',ol(F5(all,'material'),r=>sb(r,`${d(r,'kind')} · ${d(r,'audience')}`),5))
 +card('Reflections',ol(recent(F5(all,'alref')),r=>sb(r,clip(d(r,'reflection'),80)),4))
 +card('Session history',ol(recent(hist),r=>sb(r,`${d(r,'atype')} · ${d(r,'minutes')} min · ${d(r,'attendees')}`),6))
}

// ---------- 3 prayer schedule ----------
V['s-prayer']=(spec,rs,c)=>{
 const all=A(c),t=c.today,ps=F5(all,'ps'),log=F5(all,'plog'),wk=log.filter(r=>r.date>addDays(t,-7)&&r.date<=t)
 const todays=ps.filter(r=>open(r)&&occurrences(r,t,t).length)
 return tiles([[String(todays.length),'Prayer times today'],[String(ps.filter(open).length),'Schedules'],[String(F5(all,'pwatch').length),'Prayer watches'],[String(wk.length),'Sessions this week','good'],[String(sum(wk,r=>num(d(r,'minutes')))),'Minutes in prayer this week']])
 +card('Today',ol(todays.sort((a,b)=>d(a,'time').localeCompare(d(b,'time'))),r=>sb(r,`${d(r,'when')} ${d(r,'time')} · ${d(r,'ptype')} · ${d(r,'focus')}`),6)||empty('Nothing scheduled today.'))
 +card('Individual and collective schedules',ps.length?bars(cnt(ps.filter(open),r=>d(r,'ptype')),x=>String(x)):'')
 +card('By time of day',ps.length?bars(cnt(ps.filter(open),r=>d(r,'when')),x=>String(x)):'')
 +card('Prayer watches',ol(F5(all,'pwatch').sort(byDate),r=>sb(r,`${d(r,'from')}–${d(r,'to')} · ${d(r,'keeper')} · ${d(r,'focus')}`),5))
 +card('Prayer chains',ol(F5(all,'pchain'),r=>sb(r,`${d(r,'purpose')} · praying now: ${d(r,'current')}`),4))
 +card('Prayer partners',ol(F5(all,'ppart'),r=>sb(r,`${d(r,'a')} with ${d(r,'b')} · ${d(r,'meets').toLowerCase()}`),5))
 +card('Themes and focus areas',ol(F5(all,'ptheme'),r=>sb(r,`${d(r,'period')} · ${d(r,'scripture')}`),4))
 +card('Extended family intercession',ol(F5(all,'pext'),r=>sb(r,`${d(r,'relation')} · ${d(r,'need')} · ${d(r,'rhythm').toLowerCase()}`),6))
 +card('Recent prayer sessions',ol(recent(log),r=>sb(r,`${d(r,'led')} · ${d(r,'minutes')} min`),5))
}

// ---------- 4 prayer requests ----------
V['s-requests']=(spec,rs,c)=>{
 const all=A(c),t=c.today,pr=F5(all,'pr'),op=pr.filter(open),urgent=op.filter(r=>d(r,'urgency')==='Urgent'),shared=op.filter(r=>r.access==='Together')
 return tiles([[String(op.length),'Open requests'],[String(urgent.length),'Urgent',urgent.length?'bad':'good'],[String(shared.length),'Shared with the family'],[String(op.length-shared.length),'Private to the viewer'],[String(pr.filter(r=>d(r,'stage')==='Answered').length),'Answered','good']])
 +(urgent.length?`<div class="walert bad"><b>Urgent</b> ${urgent.slice(0,4).map(r=>esc(r.title)).join(' · ')}</div>`:'')
 +card('Active requests',ol(op.sort((a,b)=>(d(b,'urgency')==='Urgent')-(d(a,'urgency')==='Urgent')||byDate(a,b)),r=>sb(r,`${d(r,'ptype')} · for ${d(r,'who')||'—'} · ${d(r,'stage')}${d(r,'scripture')?' · '+d(r,'scripture'):''}`,d(r,'urgency')==='Urgent'?'bad':''),8)||empty('No open prayer requests.'))
 +card('By category',op.length?bars(cnt(op,r=>d(r,'ptype')),x=>String(x)):'')
 +card('By family member',op.length?bars(cnt(op,r=>d(r,'who')),x=>String(x)):'')
 +card('Extended family',ol(op.filter(r=>d(r,'scope')==='Extended family'),r=>sb(r,d(r,'who')+' · '+d(r,'ptype')),5)||empty('None open.'))
 +card('Prayer commitments',ol(F5(all,'pcom'),r=>sb(r,`${d(r,'person')} · ${d(r,'how')}`),5))
 +card('Follow-up reflections',ol(recent(F5(all,'pfollow')),r=>sb(r,clip(d(r,'reflection'),80)),4))
 +card('Archive',ol(recent(pr.filter(r=>!open(r))),r=>sb(r,d(r,'stage')+(d(r,'answered')?' · answered '+fd(d(r,'answered')):'')),5)||empty('Answered and archived requests collect here.'))
 +privacyNote('Requests are private to whoever wrote them until they choose to share. Switch “Viewing as” to see what each person sees.')
}

// ---------- 5 testimonies ----------
V['s-testimonies']=(spec,rs,c)=>{
 const all=A(c),t=c.today,ts=F5(all,'ts'),an=F5(all,'ansr'),yt=thisYear(ts,t)
 return tiles([[String(an.length),'Answered prayers recorded'],[String(ts.length),'Testimonies'],[String(yt.length),'This year'],[String(F5(all,'tmedia').length),'Photos, videos and documents'],[String(F5(all,'tgen').length),'Generational stories']])
 +card('Recent testimonies',ol(recent(ts),r=>sb(r,`${d(r,'ttype')} · ${clip(d(r,'story'),90)}`),6)||empty('Testimonies you record will gather here.'))
 +card('By kind',ts.length?bars(cnt(ts,r=>d(r,'ttype')),x=>String(x)):'')
 +card('Answered prayer register',ol(recent(an),r=>sb(r,`${d(r,'request')} · waited ${d(r,'waited')}`),6))
 +card('Original requests',ol(F5(all,'pr').filter(r=>d(r,'stage')==='Answered'),r=>sb(r,`answered ${d(r,'answered')?fd(d(r,'answered')):''} · ${d(r,'ptype')}`),5))
 +card('Annual review',ol(F5(all,'trev').sort(byDate),r=>sb(r,d(r,'year')+' · '+clip(d(r,'highlights'),70)),3))
 +card('Thanksgiving',ol(F5(all,'tgen'),r=>sb(r,d(r,'generation')+' · '+d(r,'who')),4)||empty('Add thanksgiving reminders from the features below.'))
}

// ---------- 6 bible study ----------
V['s-bible']=(spec,rs,c)=>{
 const all=A(c),t=c.today,st=F5(all,'bs'),plans=F5(all,'brplan'),next=up(st,t)
 const prog2=plans.map(r=>({r,p:num(d(r,'total'))?Math.round(100*num(d(r,'read'))/num(d(r,'total'))):0}))
 return tiles([[String(st.filter(open).length),'Active studies'],[String(plans.length),'Reading plans'],[String(next.length),'Sessions coming up'],[String(F5(all,'binsight').length),'Insights recorded'],[String(F5(all,'bapp').filter(open).length),'Applications to live out']])
 +card('Reading progress',prog2.length?`<div class="wbvr">${prog2.map(x=>`<button data-act="record" data-id="${x.r.id}" data-cat="5"><span>${esc(x.r.title)} · ${esc(d(x.r,'who'))}</span>${meter(x.p)}<b>${d(x.r,'read')} of ${d(x.r,'total')} chapters</b><em>${x.p}%</em></button>`).join('')}</div>`:empty('Add a reading plan to follow progress.'))
 +card('Upcoming studies',ol(next,r=>sb(r,`${d(r,'book')||d(r,'stype')} · ${d(r,'passage')} · led by ${d(r,'leader')||'—'}`),6))
 +card('Studies by kind',st.length?bars(cnt(st,r=>d(r,'stype')),x=>String(x)):'')
 +card('Leaders',st.length?bars(cnt(st.filter(open),r=>d(r,'leader')),x=>x+' studies'):'')
 +card('Notes and insights',ol(recent([...F5(all,'bnote'),...F5(all,'binsight')]),r=>sb(r,clip(d(r,'insight')||d(r,'notes2'),80)),5))
 +card('Discussion questions',ol(F5(all,'bq').sort(byDate),r=>sb(r,d(r,'passage')),4))
 +card('Practical applications',ol(F5(all,'bapp').filter(open),r=>sb(r,`${d(r,'who')} · ${prog(r)}`),4))
 +card('Resources and archive',ol([...F5(all,'bres'),...F5(all,'barch')],r=>sb(r,d(r,'kind')||clip(d(r,'summary'),60)),5))
}

// ---------- 7 memorisation ----------
V['s-memory']=(spec,rs,c)=>{
 const all=A(c),t=c.today,vr=F5(all,'vr'),by=['Learning','Practising','Memorised'],per=cnt(vr.filter(r=>d(r,'stage')==='Memorised'),r=>d(r,'member'))
 return tiles([[String(vr.filter(r=>d(r,'stage')==='Learning').length),'Learning'],[String(vr.filter(r=>d(r,'stage')==='Practising').length),'Practising'],[String(vr.filter(r=>d(r,'stage')==='Memorised').length),'Memorised','good'],[String(F5(all,'vrev2').filter(open).length),'Revisions planned'],[String(F5(all,'vflash').length),'Flashcards']])
 +card('This week’s verses',ol(vr.filter(open).sort(byDate),r=>sb(r,`${d(r,'member')} · ${d(r,'stage')} · ${clip(d(r,'text'),70)}`),7)||empty('No verses assigned.'))
 +card('Stages',`<div class="wboard wb3">${by.map(s=>`<div class="wcol"><h6>${s} <b>${vr.filter(r=>d(r,'stage')===s).length}</b></h6>${vr.filter(r=>d(r,'stage')===s).slice(0,5).map(r=>btn(r,`${esc(d(r,'ref'))}<em>${esc(d(r,'member'))}</em>`)).join('')||'<p>None</p>'}</div>`).join('')}</div>`)
 +card('Verses learned by person',per.length?bars(per,x=>String(x)):'')
 +card('By theme',vr.length?bars(cnt(vr,r=>d(r,'theme')),x=>String(x)):'')
 +card('Revision schedule',ol(up(F5(all,'vrev2'),t),r=>sb(r,`${d(r,'who')} · ${d(r,'ref')} · ${d(r,'repeat').toLowerCase()}`),5))
 +card('Declarations',ol(F5(all,'vdecl'),r=>sb(r,`${d(r,'who')} · ${d(r,'when')}`),4))
 +card('Quizzes and exercises',ol(recent([...F5(all,'vquiz'),...F5(all,'vex')]),r=>sb(r,`${d(r,'who')} · ${d(r,'result')||d(r,'kind')}`),5))
 +card('History',ol(recent(F5(all,'vhist')),r=>sb(r,`${d(r,'who')} · ${d(r,'how')}`),5))
 +note('Memorising is a gift to give a child, not a test. Celebrate each verse that is learned.')
}

// ---------- 8 fasting ----------
V['s-fasting']=(spec,rs,c)=>{
 const all=A(c),t=c.today,fa=F5(all,'fa'),cur=fa.filter(r=>open(r)&&r.date&&r.date<=t&&addDays(r.date,Math.max(0,num(d(r,'days'))-1))>=t),next=up(fa,t)
 return tiles([[String(cur.length),'Fasting now'],[String(next.length),'Upcoming'],[String(F5(all,'fcons').length),'Consecration periods'],[String(F5(all,'fpart').filter(r=>d(r,'choice')==='Joining').length),'Joining the next fast'],[String(F5(all,'ftest').length),'Testimonies']])
 +card('Under way',ol(cur,r=>sb(r,`${d(r,'ftype')} · ${d(r,'days')} days · ${d(r,'focus')}`),4)||empty('No fast is under way.'))
 +card('Coming up',ol(next,r=>sb(r,`${d(r,'scope')} · ${d(r,'ftype')} · ${d(r,'days')} days · ${d(r,'objective')}`),6))
 +card('Voluntary participation',ol(F5(all,'fpart'),r=>sb(r,`${d(r,'person')}: ${d(r,'choice')}`),6)||empty('Each person chooses for themselves.'))
 +card('Health and age considerations',ol(F5(all,'fpref'),r=>sb(r,`${d(r,'person')} · ${d(r,'ftype')}`),5))
 +card('Consecration periods',ol(F5(all,'fcons').sort(byDate),r=>sb(r,`${d(r,'period')} · ${d(r,'focus')} ${prog(r)}`),4))
 +card('Reflections and testimonies',ol(recent([...F5(all,'fref'),...F5(all,'ftest')]),r=>sb(r,clip(d(r,'reflection')||d(r,'testimony'),80)),5))
 +card('History',ol(recent(F5(all,'fhist')),r=>sb(r,`${d(r,'ftype')} · ${d(r,'days')} days`),5))
 +note('Fasting is voluntary. Children, expectant mothers, elders and anyone with health needs may choose a gentler way. Please speak with a doctor where there are medical concerns.')
}

// ---------- 9 prophetic ----------
V['s-prophetic']=(spec,rs,c)=>{
 const all=A(c),t=c.today,pw=F5(all,'pw'),st=['Weighing','Confirmed','Waiting','Fulfilled']
 return tiles([[String(pw.length),'Words and promises'],[String(pw.filter(r=>d(r,'stage')==='Waiting').length),'Waiting'],[String(pw.filter(r=>d(r,'stage')==='Fulfilled').length),'Fulfilled','good'],[String(F5(all,'pwpts').length),'Prayer points'],[String(F5(all,'pwrev').filter(open).length),'Reviews planned']])
 +card('Where each word stands',`<div class="wboard wb4">${st.map(s=>`<div class="wcol"><h6>${s} <b>${pw.filter(r=>d(r,'stage')===s).length}</b></h6>${pw.filter(r=>d(r,'stage')===s).slice(0,4).map(r=>btn(r,`${esc(r.title)}<em>${esc(d(r,'ptype'))}${r.access==='Together'?'':' · private'}</em>`)).join('')||'<p>None</p>'}</div>`).join('')}</div>`)
 +card('Recent words',ol(recent(pw),r=>sb(r,`${d(r,'ptype')} · ${d(r,'source')} · ${d(r,'scripture')}`),6))
 +card('By kind',pw.length?bars(cnt(pw,r=>d(r,'ptype')),x=>String(x)):'')
 +card('Prayer points',ol(F5(all,'pwpts'),r=>sb(r,clip(d(r,'points'),80)),4))
 +card('Commitments',ol(F5(all,'pwcom').filter(open),r=>sb(r,`${d(r,'commitment')} ${prog(r)}`),4))
 +card('Discernment and reflection',ol(recent([...F5(all,'pwref'),...F5(all,'prev')]),r=>sb(r,clip(d(r,'reflection')||d(r,'revelation'),80)),4))
 +card('Fulfilment testimonies',ol(recent(F5(all,'pwful')),r=>sb(r,clip(d(r,'how'),80)),4))
 +card('Review',ol(F5(all,'pwrev').filter(open).sort(byDate),r=>sb(r,d(r,'standing')),4))
 +card('Heritage archive',ol(F5(all,'pwher'),r=>sb(r,d(r,'generation')+' · '+d(r,'speaker')),4))
 +privacyNote('Words and revelations stay private until you choose to share them. Test every word against scripture and with trusted counsel.')
}

// ---------- 10 retreats ----------
V['s-retreats']=(spec,rs,c)=>{
 const all=A(c),t=c.today,rt=F5(all,'rt'),next=up(rt,t),bud=F5(all,'rtbud'),planned=sum(bud,r=>num(d(r,'planned'))),spent=sum(bud,r=>num(d(r,'amount')))
 return tiles([[String(next.length),'Retreats planned'],[String(rt.filter(r=>d(r,'stage')==='Booked').length),'Booked'],[money(planned),'Retreat budget'],[money(spent),'Spent so far'],[String(F5(all,'rtact').filter(open).length),'Follow-up actions']])
 +card('Upcoming retreats',ol(next,r=>sb(r,`${d(r,'rtype')} · ${d(r,'place')} · ${d(r,'stage')}`),5)||empty('No retreat is planned yet.'))
 +card('Budget',bud.length?`<div class="wbvr"><div><span>Spent of planned</span>${meter(planned?Math.min(100,Math.round(100*spent/planned)):0,spent>planned?'bad':'')}<b>${money(spent)} of ${money(planned)}</b></div></div><p class="wnote">Amounts spent also appear in Family Financial Management.</p>`:'')
 +card('Schedule and itinerary',ol(F5(all,'rtsched').sort(byDate),r=>sb(r,`${d(r,'time')} · ${d(r,'type')} · ${d(r,'lead')}`),6))
 +card('Logistics',ol(F5(all,'rtlog'),r=>sb(r,`${d(r,'accommodation')} ${prog(r,'packing')}`),4))
 +card('Annual planning',ol(F5(all,'rtplan'),r=>sb(r,clip(d(r,'plan'),80)),3))
 +card('Reflections and insights',ol(recent([...F5(all,'rtj'),...F5(all,'rtins')]),r=>sb(r,clip(d(r,'reflection')||d(r,'insight'),80)),4))
 +card('After the retreat',ol([...F5(all,'rtcom'),...F5(all,'rtact')].filter(open).sort(byDate),r=>sb(r,`${d(r,'who')||d(r,'owner2')} · ${d(r,'commitment')||d(r,'action')}`),6))
 +card('History',ol(recent(F5(all,'rthist')),r=>sb(r,`${d(r,'rtype')} · ${d(r,'where')}`),4))
}

// ---------- 11 library ----------
V['s-library']=(spec,rs,c)=>{
 const all=A(c),t=c.today,lb=F5(all,'lb'),inv=F5(all,'lbinv')
 return tiles([[String(lb.length),'Resources'],[String(lb.filter(r=>d(r,'stage')==='In progress').length),'In progress'],[String(lb.filter(r=>d(r,'stage')==='Finished').length),'Finished'],[String(F5(all,'lblist').length),'Reading lists'],[String(sum(inv,r=>num(d(r,'qty'))||1)),'Items in inventory']])
 +card('Reading and listening now',ol(lb.filter(r=>d(r,'stage')==='In progress'),r=>sb(r,`${d(r,'rtype')} · ${d(r,'author')} · ${d(r,'audience')}`),6)||empty('Nothing in progress.'))
 +card('By kind',lb.length?bars(cnt(lb,r=>d(r,'rtype')),x=>String(x)):'')
 +card('For the children',ol(lb.filter(r=>d(r,'audience')==='Children'),r=>sb(r,`${d(r,'rtype')} · ${d(r,'author')}`),5))
 +card('Lists',ol(F5(all,'lblist'),r=>sb(r,`${d(r,'who')} · ${prog(r,'items')}`),4))
 +card('Recommendations',ol(F5(all,'lbrec'),r=>sb(r,`to ${d(r,'to')} · ${d(r,'why')}`),4))
 +card('Notes',ol(recent(F5(all,'lbnote')),r=>sb(r,clip(d(r,'note'),80)),4))
 +card('Physical and digital',lb.length?bars(cnt(lb,r=>d(r,'format')),x=>String(x)):'')
 +card('Categories',ol(F5(all,'lbcat'),r=>sb(r,d(r,'description')),6))
}

// ---------- 12 church and ministry ----------
V['s-church']=(spec,rs,c)=>{
 const all=A(c),t=c.today,mem=F5(all,'chm'),mins=F5(all,'chmin'),res=F5(all,'chresp'),giv=giveRecs(all).filter(r=>/^s_chgive/.test(FM(r)))
 const gy=sum(thisYear(giv,t),r=>num(d(r,'amount')))
 const occ=[...F5(all,'chs'),...F5(all,'chc'),...F5(all,'chvol'),...F5(all,'chconf'),...F5(all,'choutr'),...F5(all,'chtr')].filter(open)
 return tiles([[String(mem.length),'Church records'],[String(mins.length),'Ministry memberships'],[String(sum([...mins,...res],r=>num(d(r,'hours')))),'Service hours a month'],[money(gy),'Given this year'],[String(up(occ,t).length),'Coming up']])
 +card('This week and next',ol(up(occ,t).filter(r=>r.date<=addDays(t,14)),r=>sb(r,`${who(r)} · ${d(r,'service')||d(r,'event')||d(r,'activity')||d(r,'slot')||d(r,'course')||''}`),7)||empty('No activities in the next two weeks.'))
 +card('Church membership',ol(mem,r=>sb(r,`${d(r,'member')} · ${d(r,'status')} · ${d(r,'pastor')}`),5))
 +card('Ministry roles',ol([...mins,...F5(all,'chlead')],r=>sb(r,`${d(r,'member')||d(r,'person')} · ${d(r,'role')} · ${d(r,'ministry')}`),6))
 +card('Hours by person',mins.length||res.length?bars([...groupBy([...mins,...res],r=>d(r,'member')||d(r,'person'))].map(([k,a])=>[k,sum(a,r=>num(d(r,'hours')))]),x=>x+' h'):'')
 +card('Training and conferences',ol(up([...F5(all,'chtr'),...F5(all,'chconf')],t),r=>sb(r,`${who(r)} · ${d(r,'course')||d(r,'event')}`),4))
 +card('Ministry giving',giv.length?bars(giveTotals(all,t),money):'')
 +card('Pastoral and ministry contacts',ol(F5(all,'chdir'),r=>sb(r,`${d(r,'role')} · ${d(r,'phone')}`),5))
 +card('Activity history',ol(recent(F5(all,'chhist')),r=>sb(r,`${d(r,'who')} · ${d(r,'activity')}`),4))
 +linksCard('Finance',[link('See giving in Family Finance',2,16)])
}

// ---------- 13 kingdom ----------
V['s-kingdom']=(spec,rs,c)=>{
 const all=A(c),t=c.today,pj=F5(all,'pj'),act=pj.filter(r=>open(r)&&d(r,'stage')!=='Complete'),gt=giveTotals(all,t),imp=F5(all,'kimp')
 return tiles([[String(act.length),'Active projects'],[money(sum(thisYear(giveRecs(all),t),r=>num(d(r,'amount')))),'Kingdom giving this year'],[money(sum(act,r=>num(d(r,'budget')))),'Budgets'],[String(sum(imp,r=>num(d(r,'reached')))),'People reached'],[String(F5(all,'kben').length),'Beneficiaries']])
 +(F5(all,'kvis')[0]?card('Family kingdom vision',quote(clip(d(F5(all,'kvis')[0],'statement'),260),d(F5(all,'kvis')[0],'scripture'))):'')
 +card('Projects',pj.length?`<div class="wbvr">${pj.slice(0,8).map(r=>{const p=num(d(r,'budget'))?Math.round(100*num(d(r,'funded'))/num(d(r,'budget'))):0;return `<button data-act="record" data-id="${r.id}" data-cat="5"><span>${esc(r.title)}</span>${meter(Math.min(100,p))}<b>${money(d(r,'funded'))} of ${money(d(r,'budget'))}</b><em>${esc(d(r,'stage'))}</em></button>`}).join('')}</div>`:empty('No projects yet.'))
 +card('By kind',pj.length?bars(cnt(pj,r=>d(r,'ptype')),x=>String(x)):'')
 +card('Kingdom giving by type',gt.length?bars(gt,money):'')
 +card('Missions and missionary support',ol(F5(all,'kmis'),r=>sb(r,`${d(r,'org')} · ${money(d(r,'amount'))} ${d(r,'freq').toLowerCase()}`),4))
 +card('Milestones',ol(F5(all,'kmile').filter(open).sort(byDate),r=>sb(r,`${d(r,'project')} · ${d(r,'owner2')}`),5))
 +card('Progress updates',ol(recent(F5(all,'kprog')),r=>sb(r,clip(d(r,'update'),80)),4))
 +card('Beneficiaries and impact',ol(recent([...F5(all,'kben'),...imp]),r=>sb(r,d(r,'need')||clip(d(r,'story'),70)),5))
 +finCard(all,t,'Kingdom giving')
 +linksCard('Finance',[link('See giving in Family Finance',2,16)])
}

// ---------- 14 milestones ----------
V['s-milestones']=(spec,rs,c)=>{
 const all=A(c),t=c.today,ms=F5(all,'ms'),cel=F5(all,'mscel')
 return tiles([[String(ms.length),'Milestones'],[String(thisYear(ms,t).length),'This year'],[String(cnt(ms,r=>d(r,'mtype')).length),'Kinds recorded'],[String(up(cel,t).length),'Remembrances coming'],[String(ms.filter(r=>r.files?.length).length),'With photos or documents']])
 +card('Journey timeline',ms.length?`<div class="wtimeline">${recent(ms).slice(0,12).map(r=>`<button data-act="record" data-id="${r.id}" data-cat="5"><time>${fd(r.date)}</time><b>${esc(r.title)}</b><em>${esc(d(r,'mtype'))} · ${esc(d(r,'who'))}</em></button>`).join('')}</div>`:empty('Record your first milestone.'))
 +card('By kind',ms.length?bars(cnt(ms,r=>d(r,'mtype')),x=>String(x)):'')
 +card('By person',ms.length?bars(cnt(ms,r=>d(r,'who')),x=>String(x)):'')
 +card('Remembrance and celebration',ol(up(cel,t),r=>sb(r,`${d(r,'milestone')} · ${d(r,'how')}`),6))
 +orchard(c,all)
}

// ---------- 15 heritage ----------
V['s-heritage']=(spec,rs,c)=>{
 const all=A(c),t=c.today,hr=F5(all,'hr'),lt=hr.filter(r=>FM(r)==='s_hr_let')
 return tiles([[String(hr.length),'Heritage records'],[String(cnt(hr,r=>d(r,'generation')).length),'Generations'],[String(lt.length),'Letters to the future'],[String(hr.filter(r=>FM(r)==='s_hr_cov').length),'Covenants declared'],[String(F5(all,'pw').filter(r=>d(r,'ptype')==='Generational').length),'Generational words']])
 +card('Recently added',ol(recent(hr),r=>sb(r,`${d(r,'htype')||'Letter'} · ${d(r,'generation')||d(r,'to')}`),7)||empty('Begin with one story.'))
 +card('By kind',hr.length?bars(cnt(hr,r=>d(r,'htype')||'Letter'),x=>String(x)):'')
 +card('By generation',hr.length?bars(cnt(hr.filter(r=>d(r,'generation')),r=>d(r,'generation')),x=>String(x)):'')
 +card('Letters to future generations',ol(lt,r=>sb(r,`to ${d(r,'to')} · opens ${d(r,'openon')?fd(d(r,'openon')):'—'}${d(r,'sealed')==='Yes'?' · sealed':''}`),5))
 +card('Covenant declarations',ol(hr.filter(r=>FM(r)==='s_hr_cov'),r=>sb(r,clip(d(r,'declaration'),80)),4))
 +card('Continuity plans',ol(hr.filter(r=>FM(r)==='s_hr_plan').sort(byDate),r=>sb(r,`${d(r,'owner2')} · ${prog(r)}`),4))
}

// ---------- 16 growth ----------
V['s-growth']=(spec,rs,c)=>{
 const all=A(c),t=c.today,gp=F5(all,'gp')
 return card('A word about growth',`<p class="wnote">${esc(gentle)}</p>`)
 +tiles([[String(gp.filter(open).length),'Development plans'],[String(F5(all,'gdisc').length),'Practices'],[String(F5(all,'gment').length),'Mentoring relationships'],[String(F5(all,'gacc').length),'Accountability partners (by choice)'],[String(F5(all,'gref').length),'Reflections']])
 +card('Plans',ol(gp.filter(open).sort(byDate),r=>sb(r,`${d(r,'person')} · ${d(r,'area')} · ${d(r,'practice')}`),6)||empty('Plans written by you are visible only to you until you share them.'))
 +card('Spiritual disciplines',ol(F5(all,'gdisc'),r=>sb(r,`${d(r,'person')} · ${d(r,'discipline')} · ${d(r,'rhythm').toLowerCase()}`),5))
 +card('Gifts and calling',ol([...F5(all,'ggift'),...F5(all,'gcall')],r=>sb(r,`${d(r,'person')} · ${d(r,'gift')||clip(d(r,'sense'),50)}`),5))
 +card('Fruit of the Spirit',ol(F5(all,'gfruit'),r=>sb(r,`${d(r,'person')} · ${d(r,'fruit')}`),4))
 +card('Mentoring and discipleship',ol([...F5(all,'gment'),...F5(all,'gdis')],r=>sb(r,`${d(r,'mentee')||d(r,'person')} with ${d(r,'mentor')} · ${d(r,'focus')||d(r,'program')}`),5))
 +card('Resources',ol(F5(all,'gres'),r=>sb(r,`${d(r,'kind')} · ${d(r,'author')}`),4))
 +card('Annual reflection',ol(recent(F5(all,'grev')),r=>sb(r,clip(d(r,'reflection'),80)),3))
 +orchard(c,all)
}

// ---------- 17 journaling ----------
V['s-journal']=(spec,rs,c)=>{
 const all=A(c),t=c.today,jr=F5(all,'jr'),mine=jr.filter(r=>r.access!=='Together'),shared=jr.filter(r=>r.access==='Together')
 return tiles([[String(jr.length),'Entries you can see'],[String(mine.length),'Private'],[String(shared.length),'Shared with the family'],[String(jr.filter(r=>d(r,'jtype')==='Gratitude').length),'Gratitude entries'],[String(jr.filter(r=>/^(Dream|Revel|Encoun)/.test(d(r,'jtype'))).length),'Dreams, visions and encounters']])
 +privacyNote('Journals are private by default. Only entries you choose to share are visible to others. Switch “Viewing as” to check.')
 +card('Recent entries',ol(recent(jr),r=>sb(r,`${d(r,'jtype')} · ${d(r,'theme')}${d(r,'scripture')?' · '+d(r,'scripture'):''}`),8)||empty('Write the first entry.'))
 +card('By kind',jr.length?bars(cnt(jr,r=>d(r,'jtype')),x=>String(x)):'')
 +card('By theme',jr.length?bars(cnt(jr.filter(r=>d(r,'theme')),r=>d(r,'theme')),x=>String(x)):'')
 +card('Shared family journal',ol(recent(shared),r=>sb(r,`${r.owner} · ${d(r,'jtype')}`),5)||empty('Nothing shared yet.'))
 +card('Scripture cross-references',ol(recent(jr.filter(r=>d(r,'scripture'))),r=>sb(r,d(r,'scripture')),5))
}

// ---------- 18 calendar ----------
const CAL=[['ev','Calendar'],['al','Family altar'],['ps','Prayer'],['pwatch','Prayer watch'],['bs','Bible study'],['fa','Fasting'],['rt','Retreat'],['chs','Church'],['chc','Church'],['chvol','Ministry'],['chconf','Conference'],['choutr','Outreach'],['kmile','Kingdom'],['mscel','Milestone'],['vrev2','Memory'],['pj','Kingdom project']]
const calItems=(all,from,to)=>{
 const out=[];for(const [b,l] of CAL)F5(all,b).filter(open).forEach(r=>{if(FM(r)==='s_alrot')return;const lab=d(r,'ecolor')||l;occurrences(r,from,to).slice(0,12).forEach(x=>out.push({r,x,l:lab}))})
 return out.sort((a,b)=>a.x.localeCompare(b.x)||d(a.r,'time').localeCompare(d(b.r,'time')))
}
V['s-calendar']=(spec,rs,c)=>{
 const all=A(c),t=c.today,items=calItems(all,t,addDays(t,13)),days=[...Array(14)].map((_,i)=>addDays(t,i))
 const mine=items.filter(i=>sameN(who(i.r),c.viewer))
 return tiles([[String(items.length),'In the next two weeks'],[String(items.filter(i=>i.x===t).length),'Today'],[String(mine.length),'Involving the viewer'],[String(cnt(items,i=>i.l).length),'Kinds of activity'],[String(F5(all,'sync').filter(r=>d(r,'state')==='Connected').length),'Calendars synced']])
 +card('Next 14 days',`<div class="wagenda">${days.filter(x=>items.some(i=>i.x===x)).map(x=>`<div class="wcalday"><h6>${fd(x)}${x===t?' · today':''}</h6>${items.filter(i=>i.x===x).map(i=>btn(i.r,`<time>${esc(d(i.r,'time')||'')}</time>${esc(i.r.title)}<em>${esc(i.l)}${who(i.r)?' · '+esc(who(i.r)):''}</em>${lock(i.r)}`)).join('')}</div>`).join('')||empty('Nothing is scheduled.')}</div>`)
 +card('By kind',items.length?bars(cnt(items,i=>i.l),x=>String(x)):'')
 +card('Calendar synchronisation',ol(F5(all,'sync'),r=>sb(r,`${d(r,'provider')} · ${d(r,'direction')} · ${d(r,'state')}`),3)||note('Connect calendars to see these events alongside work and school. Sync is recorded here; invitations are not sent.'))
}

// ---------- 19 dashboard ----------
V['s-dashboard']=(spec,rs,c)=>{
 const all=A(c),t=c.today,th=theme(all,t),v=verseOfDay(all,t),fs=F5(all,'vscr')[0],vision=F5(all,'vs').find(r=>d(r,'stype')==='Vision')
 const altar=up(F5(all,'al'),t),pray=F5(all,'ps').filter(open).filter(r=>occurrences(r,t,addDays(t,7)).length),reqs=F5(all,'pr').filter(r=>open(r)&&r.access==='Together')
 const ans=recent([...F5(all,'ts'),...F5(all,'ansr')]),plans=F5(all,'brplan'),readP=plans.length?Math.round(100*sum(plans,r=>num(d(r,'read')))/Math.max(1,sum(plans,r=>num(d(r,'total'))))):0
 const gt=giveTotals(all,t),gy=sum(gt,x=>x[1]),mem=F5(all,'vr'),fa=up(F5(all,'fa'),t),rt=up(F5(all,'rt'),t),pj=F5(all,'pj').filter(open)
 const comm=[...F5(all,'rtcom'),...F5(all,'pwcom'),...F5(all,'bapp')].filter(r=>open(r)&&r.access==='Together')
 const church=up([...F5(all,'chs'),...F5(all,'chc'),...F5(all,'chvol'),...F5(all,'chconf'),...F5(all,'choutr')],t)
 const ms=recent(F5(all,'ms')),her=recent(F5(all,'hr'))
 const alerts=[...F5(all,'pr').filter(r=>open(r)&&d(r,'urgency')==='Urgent'),...F5(all,'vrev2').filter(r=>open(r)&&r.date&&r.date<=addDays(t,3))]
 return card('Scripture of the day',quote(v.text,v.ref))
 +tiles([[th?d(th,'year'):'—','Annual theme'],[String(altar.length),'Altar sessions ahead'],[String(reqs.length),'Shared prayer requests'],[readP+'%','Bible reading plans'],[money(gy),'Kingdom giving this year']])
 +card('Vision overview',vision?quote(clip(d(vision,'body'),240)):empty('Write your family vision in module 1.'))
 +card('Annual theme',th?quote(d(th,'theme'),d(th,'scripture')):empty('No theme set.'))
 +card('Foundational scripture',fs?quote(d(fs,'text'),d(fs,'ref')):empty('Add foundational scriptures.'))
 +card('Upcoming altar sessions',ol(altar,r=>sb(r,`${d(r,'atype')} · ${d(r,'leader')}`),4))
 +card('Prayer schedules this week',ol(pray,r=>sb(r,`${d(r,'when')} · ${d(r,'focus')}`),4))
 +card('Active shared prayer requests',ol(reqs,r=>sb(r,`${d(r,'ptype')} · ${d(r,'who')}`),5))
 +card('Answered prayers and testimonies',ol(ans,r=>sb(r,clip(d(r,'story')||d(r,'request'),70)),4))
 +card('Bible reading progress',plans.length?meter(readP)+`<p class="wnote">${sum(plans,r=>num(d(r,'read')))} of ${sum(plans,r=>num(d(r,'total')))} chapters read across ${plans.length} plans.</p>`:empty('No reading plans.'))
 +card('Scripture memorisation',`<p>${mem.filter(r=>d(r,'stage')==='Memorised').length} memorised · ${mem.filter(r=>d(r,'stage')!=='Memorised').length} being learned</p>`+ol(mem.filter(open),r=>sb(r,`${d(r,'member')} · ${d(r,'stage')}`),3))
 +card('Upcoming fasting',ol(fa,r=>sb(r,`${d(r,'scope')} · ${d(r,'days')} days`),3)||empty('None planned.'))
 +card('Retreat plans',ol(rt,r=>sb(r,`${d(r,'rtype')} · ${d(r,'place')}`),3)||empty('None planned.'))
 +card('Shared spiritual commitments',ol(comm,r=>sb(r,`${d(r,'who')||d(r,'owner2')} · ${prog(r)}`),4))
 +card('Church and ministry',ol(church,r=>sb(r,who(r)),4))
 +card('Active kingdom projects',ol(pj,r=>sb(r,`${d(r,'ptype')} · ${d(r,'stage')}`),4))
 +card('Kingdom giving summary',gt.length?bars(gt,money):empty('No giving recorded this year.'))
 +card('Recent milestones',ol(ms,r=>sb(r,`${d(r,'mtype')} · ${d(r,'who')}`),4))
 +card('Heritage highlights',ol(her,r=>sb(r,d(r,'htype')||'Letter'),4))
 +card('Annual spiritual administration report',`<p class="wnote">${all.length} records visible to ${esc(c.viewer)}: ${F5(all,'alhist').length} altar sessions held, ${F5(all,'plog').length} prayer sessions, ${F5(all,'ts').length} testimonies, ${F5(all,'ms').length} milestones.</p><div class="wreports"><button data-act="export">Export report (CSV)</button></div>`)
 +card('Reminders and notifications',alerts.length?ol(alerts,r=>sb(r,d(r,'urgency')==='Urgent'?'Urgent prayer request':'Verse revision due'),5):empty('No reminders right now.'))
 +note(gentle)
}

// ---------- dispatch ----------
const prevModule=hooks.module
hooks.module=(spec,rs,c)=>spec.cat===5?`<div class="wb">${(V[spec.view]||(()=>''))(spec,rs,c)}</div>`:prevModule(spec,rs,c)
