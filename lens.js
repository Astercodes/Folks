// Feature lenses: each feature workspace is drawn the way its data wants to be read.
// A payment feature reads as a ledger, a dated feature as a timeline, a staged feature as a board, and so on.
import {esc,fd,money,num,d,diff,sum} from './finlib.js'
import {steps} from './workbench.js'

const ICON={
 ledger:'<path d="M4 6h16M4 12h16M4 18h10"/><circle cx="19" cy="18" r="2"/>',
 timeline:'<circle cx="6" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><path d="M6 8v8M11 6h9M11 18h9"/>',
 board:'<rect x="4" y="4" width="4.5" height="16" rx="1"/><rect x="10" y="4" width="4.5" height="10" rx="1"/><rect x="16" y="4" width="4.5" height="13" rx="1"/>',
 todo:'<path d="M5 7l2 2 3-4M5 17l2 2 3-4M13 8h7M13 18h7"/>',
 checklist:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12l3 3 5-6"/>',
 gauges:'<path d="M4 17a8 8 0 1116 0"/><path d="M12 17l4-6"/>',
 stock:'<path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/>',
 heat:'<rect x="4" y="4" width="6" height="6"/><rect x="14" y="4" width="6" height="6"/><rect x="4" y="14" width="6" height="6"/><rect x="14" y="14" width="6" height="6"/>',
 roster:'<circle cx="9" cy="8" r="3"/><path d="M3 20c0-4 3-6 6-6s6 2 6 6M16 11a3 3 0 100-6M18 20c0-3-1-5-3-6"/>',
 notes:'<path d="M6 5h12v14l-3-2-3 2-3-2-3 2z"/><path d="M9 9h6M9 12h4"/>',
 cards:'<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
 range:'<path d="M4 7h9M8 12h12M6 17h8"/><circle cx="4" cy="7" r="1"/>',
 budget:'<path d="M5 19V9M12 19V5M19 19v-7"/>',
 figures:'<path d="M5 18V12M10 18V7M15 18v-8M20 18V4"/>',
 lanes:'<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="7" cy="6" r="1.6"/><circle cx="11" cy="12" r="1.6"/><circle cx="8" cy="18" r="1.6"/>',
 chips:'<rect x="3" y="5" width="10" height="5" rx="2.5"/><rect x="9" y="13" width="12" height="5" rx="2.5"/>',
 dossier:'<path d="M7 3h8l4 4v14H7z"/><path d="M15 3v4h4M10 12h6M10 16h6"/>',
 table:'<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 10h16M10 10v9"/>'
}
const svg=k=>`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`
const LABEL={ledger:'Log a payment',timeline:'Schedule',board:'New item',todo:'Add task',checklist:'New checklist',gauges:'Record a reading',stock:'Add stock',heat:'Add a risk',roster:'Add a person',notes:'Write an entry',cards:'Add card',range:'Add period',budget:'Add amount',figures:'Add figures',lanes:'Add entry',chips:'Add',dossier:'Add record',table:'Add'}
const EMPTY={ledger:'No payments logged yet. Paid items will appear here and count in Family Finance.',timeline:'Nothing scheduled. Dates you add will line up here.',board:'Nothing on the board yet.',todo:'Nothing to do. Add a task to get started.',checklist:'No checklists yet.',gauges:'No readings yet.',stock:'No stock recorded.',heat:'No risks recorded.',roster:'Nobody added yet.',notes:'Nothing written yet.',cards:'Nothing filed yet.',range:'No periods recorded.',budget:'No amounts recorded.',figures:'No figures recorded.',lanes:'Nobody has an entry yet.',chips:'Nothing listed yet.',dossier:'Nothing on file yet.',table:'Nothing recorded yet.'}

export function kindOf(spec){
 if(!spec)return 'table'
 const f=spec.fields||[],has=k=>f.some(x=>x.k===k),stage=f.find(x=>x.k==='stage')
 if(spec.o?.fin)return 'ledger'
 if(spec.act==='task'||f.some(x=>x.t==='checklist'))return 'checklist'
 if(has('likelihood')&&has('impact'))return 'heat'
 if(has('qty')&&has('min'))return 'stock'
 if(spec.xkind==='event')return 'timeline'
 if(stage&&stage.o&&stage.o.length>=3)return 'board'
 if(stage&&stage.o&&stage.o.length===2)return 'todo'
 if(f.filter(x=>x.t==='date').length>=2)return 'range'
 if(f.some(x=>/^(percent|progress|score|rating|done|raised)$/.test(x.k)))return 'gauges'
 if(f.some(x=>x.k==='phone'||x.k==='email'))return 'roster'
 if(f.some(x=>x.t==='textarea'&&x.k!=='notes'))return 'notes'
 if(spec.dl&&/^(due|next|expires|renew|renewal|deadline|appointment|starts?|when|review|target|valid)/i.test(spec.dl))return 'timeline'
  if(f.filter(x=>x.t==='select').length>=1&&f.length>=3)return 'cards'
 const mo=f.filter(x=>x.t==='money'),nu=f.filter(x=>x.t==='number'),me=f.filter(x=>x.t==='member')
 const body=f.filter(x=>!['notes','stage','who','steps','time'].includes(x.k)&&x.t!=='member')
 if(nu.length>=2)return 'figures'
 if(mo.length)return 'budget'
 if(me.length&&body.length<=3)return 'lanes'
 if(body.length<=2&&!f.some(x=>x.t==='textarea'&&x.k!=='notes'))return 'chips'
 return 'dossier'
}
const val=(r,k)=>d(r,k)
const initials=n=>String(n||'?').replace(/^(Mr|Mrs|Dr|Aunt|Uncle|Pastor|Chief|Pa|Mama|Grandpa|Grandma|Barrister)\.?\s+/i,'').split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase()
const hue=n=>{let h=0;for(const c of String(n))h=(h*31+c.charCodeAt(0))%360;return h}
const rel=(date,t)=>{if(!date)return '';const n=diff(date,t);return n===0?'today':n===1?'tomorrow':n===-1?'yesterday':n>0?`in ${n} days`:`${-n} days ago`}
const cut=(s,n)=>{s=String(s||'');return s.length>n?s.slice(0,n-1)+'…':s}
const person=r=>d(r,'person')||d(r,'guest')||''
const mainField=(spec,r)=>{const f=(spec.fields||[]).find(x=>!['notes','stage','who','person','guest','steps','time'].includes(x.k)&&x.t!=='textarea'&&val(r,x.k));return f?val(r,f.k):''}

export function workspace(D){
 const {spec,recs,t,deps}=D,kind=kindOf(spec),R=deps
 const f=spec?.fields||[],stageF=f.find(x=>x.k==='stage'),moneyF=f.find(x=>x.t==='money')
 const status=r=>R.status(r)||['','']
 const chip=r=>{const s=status(r);return s[0]?`<span class="lx-chip ${s[1]||''}">${esc(s[0])}</span>`:''}
 const open=(r,inner,cls='')=>`<button class="lx-open ${cls}" data-act="record" data-id="${r.id}" data-cat="${r.category??0}">${inner}</button>`
 const acts=r=>R.acts(r)
 const metaOf=r=>esc(R.meta(r))
 let head='',body=''
 if(kind==='ledger'){
  const amt=r=>num(d(r,moneyF?.k||'amount')),paid=recs.filter(r=>d(r,'stage')==='Paid'),plan=recs.filter(r=>!['Paid','Declined','Settled'].includes(d(r,'stage')))
  const by=new Map();paid.forEach(r=>{const k=(r.date||'').slice(0,7);by.set(k,(by.get(k)||0)+amt(r))})
  const ms=[...by.keys()].sort().slice(-6),mx=Math.max(1,...ms.map(k=>by.get(k)))
  head=`<b>${money(sum(paid,amt))}</b> paid · ${money(sum(plan,amt))} still to pay`
  body=`<div class="lx-ledger"><div class="lx-spark" aria-label="Paid by month">${ms.map(k=>`<i style="height:${Math.max(8,Math.round(100*by.get(k)/mx))}%" title="${esc(k)}: ${money(by.get(k))}"><span>${new Date(k+'-15T12:00:00').toLocaleDateString('en',{month:'short'})}</span></i>`).join('')||'<small>Paid amounts will chart here</small>'}</div><div class="lx-lines">${recs.map(r=>`<div class="lx-line">${open(r,`<time>${r.date?fd(r.date):'—'}</time><span><strong>${esc(r.title)}</strong><em>${metaOf(r)}</em></span><b class="lx-amt ${d(r,'stage')==='Paid'?'paid':''}">${money(amt(r))}</b>${chip(r)}`)}${acts(r)}</div>`).join('')}</div></div>`
 }else if(kind==='timeline'){
  const od=recs.filter(r=>status(r)[0]==='Overdue'),up=recs.filter(r=>!od.includes(r)&&r.date>=t).sort((a,b)=>a.date.localeCompare(b.date)),past=recs.filter(r=>!od.includes(r)&&r.date<t).sort((a,b)=>b.date.localeCompare(a.date))
  const next=up[0]
  head=next?`Next: <b>${esc(cut(next.title,38))}</b> ${rel(next.date,t)}`:`${recs.length} on record`
  const item=(r,cls)=>{const dt=new Date((r.date||t)+'T12:00:00');return `<li class="${cls}"><div class="lx-date"><b>${dt.getDate()}</b><small>${dt.toLocaleDateString('en',{month:'short'})}</small></div><div class="lx-what">${open(r,`<strong>${esc(r.title)}</strong><em>${[rel(r.date,t),val(r,'time'),val(r,'place')].filter(Boolean).map(esc).join(' · ')}${metaOf(r)?' · '+metaOf(r):''}</em>`)}${acts(r)}</div></li>`}
  const grp=(title,l,cls)=>l.length?`<h6 class="lx-sub">${title}</h6><ol class="lx-time">${l.map(r=>item(r,cls)).join('')}</ol>`:''
  body=grp('Overdue',od,'late')+grp('Coming up',up,'')+grp('Earlier',past.slice(0,4),'past')
 }else if(kind==='board'){
  const cols=stageF.o,cur=r=>d(r,'stage')||cols[0]
  head=`${recs.filter(r=>cur(r)!==cols[cols.length-1]).length} in flight · ${recs.filter(r=>cur(r)===cols[cols.length-1]).length} ${esc(cols[cols.length-1].toLowerCase())}`
  body=`<div class="lx-board" style="--n:${cols.length}">${cols.map((c,i)=>{const l=recs.filter(r=>cur(r)===c);return `<div class="lx-col c${Math.min(i,4)}${i===cols.length-1?' last':''}"><h6>${esc(c)} <b>${l.length}</b></h6>${l.slice(0,6).map(r=>`<div class="lx-card">${open(r,`<strong>${esc(r.title)}</strong><em>${metaOf(r)}</em>`)}${acts(r)}</div>`).join('')||'<p class="lx-none">—</p>'}</div>`}).join('')}</div>`
 }else if(kind==='todo'){
  const [a,b]=stageF.o,done=recs.filter(r=>d(r,'stage')===b),openL=recs.filter(r=>d(r,'stage')!==b).sort((x,y)=>(x.date||'9').localeCompare(y.date||'9'))
  head=`${openL.length} to do · ${done.length} done`
  body=`<ul class="lx-todo">${openL.map(r=>`<li class="${status(r)[1]==='bad'?'late':''}"><i></i>${open(r,`<strong>${esc(r.title)}</strong><em>${[r.date?fd(r.date):'',metaOf(r)].filter(Boolean).join(' · ')}</em>`)}${chip(r)}${acts(r)}</li>`).join('')||'<li class="lx-none">All done.</li>'}</ul>${done.length?`<details class="lx-done"><summary>${done.length} done</summary><ul class="lx-todo">${done.map(r=>`<li class="did"><i></i>${open(r,`<strong>${esc(r.title)}</strong>`)}</li>`).join('')}</ul></details>`:''}`
 }else if(kind==='checklist'){
  const pr=r=>{const s=steps(d(r,'steps'));return s.length?Math.round(100*s.filter(x=>x.done).length/s.length):0}
  head=`${recs.filter(r=>pr(r)<100).length} unfinished · average ${recs.length?Math.round(sum(recs,pr)/recs.length):0}% done`
  body=`<div class="lx-checks">${recs.map(r=>{const s=steps(d(r,'steps')),left=s.filter(x=>!x.done);return `<div class="lx-check">${open(r,`<span class="lx-ring" style="--p:${pr(r)}"><b>${pr(r)}%</b></span><span><strong>${esc(r.title)}</strong><em>${[r.date?'Due '+fd(r.date):'',metaOf(r)].filter(Boolean).join(' · ')}</em>${left.slice(0,3).map(x=>`<small>☐ ${esc(cut(x.text,44))}</small>`).join('')}${left.length>3?`<small>+${left.length-3} more</small>`:''}</span>`)}</div>`}).join('')}</div>`
 }else if(kind==='gauges'){
  const g=r=>{const pc=f.find(x=>/^(percent|progress)$/.test(x.k)),sc=f.find(x=>/^(score|rating)$/.test(x.k)),dn=f.find(x=>x.k==='done'),rs=f.find(x=>x.k==='raised')
   if(pc)return {v:num(d(r,pc.k)),label:num(d(r,pc.k))+'%'}
   if(sc){const mx=/5/.test(sc.l)?5:10;return {v:Math.round(100*num(d(r,sc.k))/mx),label:num(d(r,sc.k))+' of '+mx}}
   if(dn&&f.find(x=>x.k==='target')){const tg=num(d(r,'target'));return {v:tg?Math.round(100*num(d(r,'done'))/tg):0,label:num(d(r,'done'))+' of '+tg}}
   if(rs&&f.find(x=>x.k==='target')){const tg=num(d(r,'target'));return {v:tg?Math.round(100*num(d(r,'raised'))/tg):0,label:money(num(d(r,'raised')))+' of '+money(tg)}}
   return {v:0,label:''}}
  const all=recs.map(g)
  head=`Average <b>${all.length?Math.round(sum(all,x=>x.v)/all.length):0}%</b> across ${recs.length}`
  body=`<div class="lx-gauges">${recs.map((r,i)=>`<div class="lx-gauge">${open(r,`<span>${esc(r.title)}<em>${metaOf(r)}</em></span>`)}<div class="lx-meter"><i style="width:${Math.min(100,all[i].v)}%"></i></div><b>${esc(all[i].label)}</b></div>`).join('')}</div>`
 }else if(kind==='stock'){
  const low=recs.filter(r=>num(d(r,'qty'))<num(d(r,'min')))
  head=low.length?`<b>${low.length}</b> running low`:'Everything stocked'
  body=`<div class="lx-stock">${recs.map(r=>{const q=num(d(r,'qty')),m=num(d(r,'min')),mx=Math.max(q,m*2,1);return `<div class="lx-stk ${q<m?'low':''}">${open(r,`<span>${esc(r.title)}<em>${esc(d(r,'place')||'')}${d(r,'condition')&&d(r,'condition')!=='Good'?' · '+esc(d(r,'condition')):''}</em></span>`)}<div class="lx-bar"><i style="width:${Math.round(100*q/mx)}%"></i><u style="left:${Math.round(100*m/mx)}%"></u></div><b>${q}<small> / min ${m}</small></b></div>`}).join('')}</div>`
 }else if(kind==='heat'){
  const L=['Low','Medium','High'],sev=(a,b)=>L.indexOf(a)+1&&L.indexOf(b)+1?(L.indexOf(a)+1)*(L.indexOf(b)+1):1
  const live=recs.filter(r=>!['Closed'].includes(d(r,'stage')))
  head=`${live.length} live · ${live.filter(r=>sev(d(r,'likelihood'),d(r,'impact'))>=6).length} critical`
  body=`<div class="lx-heat"><div class="lx-grid"><span class="ax y">Impact</span>${['High','Medium','Low'].map(i=>L.map(l=>{const n=live.filter(r=>d(r,'likelihood')===l&&d(r,'impact')===i).length,s=sev(l,i);return `<div class="cell s${s>=6?3:s>=3?2:1}">${n||''}</div>`}).join('')).join('')}<span class="ax x">Likelihood →</span></div><div class="lx-list">${[...live].sort((a,b)=>sev(d(b,'likelihood'),d(b,'impact'))-sev(d(a,'likelihood'),d(a,'impact'))).slice(0,6).map(r=>`<div class="lx-card">${open(r,`<strong>${esc(r.title)}</strong><em>${esc(d(r,'likelihood'))} likelihood · ${esc(d(r,'impact'))} impact · ${metaOf(r)}</em>`)}${acts(r)}</div>`).join('')}</div></div>`
 }else if(kind==='roster'){
  head=`${recs.length} ${recs.length===1?'person':'people'}`
  body=`<div class="lx-roster">${recs.map(r=>{const nm=person(r)||r.title,ph=d(r,'phone'),em=d(r,'email');return `<div class="lx-person"><span class="lx-av" style="--h:${hue(nm)}">${esc(initials(nm))}</span><div>${open(r,`<strong>${esc(r.title)}</strong><em>${esc([mainField(spec,r)].filter(Boolean).join(' · '))}</em>`)}<p>${ph?`<a href="tel:${esc(ph.replace(/[^\d+]/g,''))}">${esc(ph)}</a>`:''}${em?`<a href="mailto:${esc(em)}">${esc(em)}</a>`:''}</p></div></div>`}).join('')}</div>`
 }else if(kind==='notes'){
  const tf=f.find(x=>x.t==='textarea'&&x.k!=='notes')
  head=`${recs.length} ${recs.length===1?'entry':'entries'}`
  body=`<div class="lx-notes">${recs.map(r=>`<blockquote>${open(r,`<q>${esc(cut(d(r,tf.k)||r.notes||r.title,200))}</q><cite>${esc(r.title)}${r.date?' · '+fd(r.date):''}${metaOf(r)?' · '+metaOf(r):''}</cite>`)}</blockquote>`).join('')}</div>`
 }else if(kind==='cards'){
  const sel=f.find(x=>x.t==='select'),rest=f.filter(x=>x!==sel&&!['notes','stage','who','steps','time'].includes(x.k)&&x.t!=='textarea').slice(0,3)
  const groups=[...new Set(recs.map(r=>d(r,sel.k)||'Other'))]
  head=`${recs.length} ${recs.length===1?'record':'records'} · ${groups.length} ${esc(sel.l.toLowerCase())}`
  body=groups.map(g=>`<h6 class="lx-sub">${esc(g)} · ${recs.filter(r=>(d(r,sel.k)||'Other')===g).length}</h6><div class="lx-tiles">${recs.filter(r=>(d(r,sel.k)||'Other')===g).map(r=>`<div class="lx-tile">${open(r,`<strong>${esc(r.title)}</strong>${rest.map(c=>d(r,c.k)?`<small><b>${esc(c.l)}</b> ${esc(c.t==='money'?money(num(d(r,c.k))):d(r,c.k))}</small>`:'').join('')}<em>${r.date?fd(r.date)+' · ':''}${metaOf(r)}</em>`)}${chip(r)}</div>`).join('')}</div>`).join('')
 }else if(kind==='range'){
  const [a,b2]=f.filter(x=>x.t==='date'),rs=recs.filter(r=>d(r,a.k)||r.date),st=r=>d(r,a.k)||r.date,en=r=>d(r,b2.k)||st(r)
  const lo=rs.map(st).sort()[0]||t,hi=rs.map(en).sort().slice(-1)[0]||t,span=Math.max(1,diff(hi,lo))
  head=`${recs.length} ${recs.length===1?'period':'periods'} · ${esc(fd(lo))} to ${esc(fd(hi))}`
  body=`<div class="lx-range">${rs.map(r=>{const l=Math.round(100*diff(st(r),lo)/span),w=Math.max(4,Math.round(100*(diff(en(r),st(r))||1)/span));return `<div class="lx-rg">${open(r,`<span>${esc(r.title)}<em>${esc(fd(st(r)))} → ${esc(fd(en(r)))}${metaOf(r)?' · '+metaOf(r):''}</em>`)}<div class="lx-track"><i style="left:${Math.min(l,96)}%;width:${Math.min(w,100-Math.min(l,96))}%"></i></div></div>`}).join('')}</div>`
 }else if(kind==='budget'){
  const [m1,m2]=f.filter(x=>x.t==='money'),v1=r=>num(d(r,m1.k)),v2=r=>m2?num(d(r,m2.k)):0,mx=Math.max(1,...recs.map(r=>Math.max(v1(r),v2(r))))
  head=m2?`${esc(m1.l)} <b>${money(sum(recs,v1))}</b> · ${esc(m2.l)} ${money(sum(recs,v2))}`:`Total <b>${money(sum(recs,v1))}</b>`
  body=`<div class="lx-bud">${recs.map(r=>`<div class="lx-bd">${open(r,`<span>${esc(r.title)}<em>${metaOf(r)}</em>`)}<div class="lx-pair"><div><i style="width:${Math.round(100*v1(r)/mx)}%"></i><b>${money(v1(r))}</b></div>${m2?`<div class="two ${v2(r)>v1(r)&&v1(r)?'over':''}"><i style="width:${Math.round(100*v2(r)/mx)}%"></i><b>${money(v2(r))}</b></div>`:''}</div></div>`).join('')}</div>${m2?`<p class="lx-key"><u></u>${esc(m1.l)} <u class="b"></u>${esc(m2.l)}</p>`:''}`
 }else if(kind==='figures'){
  const ns=f.filter(x=>x.t==='number').slice(0,4)
  head=`${recs.length} ${recs.length===1?'record':'records'} · ${ns.map(x=>esc(x.l)+' '+sum(recs,r=>num(d(r,x.k)))).slice(0,2).join(' · ')}`
  body=`<div class="lx-figs">${recs.map(r=>`<div class="lx-fig">${open(r,`<strong>${esc(r.title)}</strong><em>${metaOf(r)}</em>`)}<div>${ns.map(x=>`<span><b>${num(d(r,x.k))}</b><small>${esc(x.l)}</small></span>`).join('')}</div></div>`).join('')}</div>`
 }else if(kind==='lanes'){
  const mf=f.find(x=>x.t==='member'),by=new Map();recs.forEach(r=>{const k=d(r,mf.k)||r.owner||'Unassigned';(by.get(k)||by.set(k,[]).get(k)).push(r)})
  head=`${recs.length} across ${by.size} ${by.size===1?'person':'people'}`
  body=`<div class="lx-lanes">${[...by].map(([k,a])=>`<div class="lx-lane"><span class="lx-av" style="--h:${hue(k)}">${esc(initials(k))}</span><div><h6>${esc(k)} <b>${a.length}</b></h6>${a.map(r=>`<div class="lx-lr">${open(r,`<strong>${esc(r.title)}</strong><em>${[mainField(spec,r),r.date?fd(r.date):''].filter(Boolean).map(esc).join(' · ')}</em>`)}${chip(r)}</div>`).join('')}</div></div>`).join('')}</div>`
 }else if(kind==='chips'){
  head=`${recs.length} ${recs.length===1?'entry':'entries'}`
  body=`<div class="lx-chips">${recs.map(r=>`<span class="lx-pill">${open(r,`<strong>${esc(r.title)}</strong>${mainField(spec,r)?`<em>${esc(cut(mainField(spec,r),40))}</em>`:''}`)}</span>`).join('')}</div>`
 }else if(kind==='dossier'){
  const cols=f.filter(x=>!['notes','stage','who','steps','time'].includes(x.k)).slice(0,5),tf=f.find(x=>x.t==='textarea'&&x.k!=='notes')
  head=`${recs.length} ${recs.length===1?'record':'records'} on file`
  body=`<div class="lx-doss">${recs.map(r=>`<article class="lx-dc">${open(r,`<strong>${esc(r.title)}</strong><em>${[r.date?fd(r.date):'',metaOf(r)].filter(Boolean).join(' · ')}</em>`)}<dl>${cols.map(c=>d(r,c.k)?`<div><dt>${esc(c.l)}</dt><dd>${esc(c.t==='money'?money(num(d(r,c.k))):cut(d(r,c.k),90))}</dd></div>`:'').join('')}</dl>${tf&&d(r,tf.k)?`<p>${esc(cut(d(r,tf.k),140))}</p>`:''}</article>`).join('')}</div>`
 }else{
  const cols=f.filter(x=>!['notes','stage','who','steps','time'].includes(x.k)&&x.t!=='textarea').slice(0,4)
  head=`${recs.length} ${recs.length===1?'record':'records'}`
  body=`<div class="lx-scroll"><table class="lx-tab"><thead><tr><th>${esc(spec?.dl||'Date')}</th><th>Record</th>${cols.map(c=>`<th>${esc(c.l)}</th>`).join('')}<th></th></tr></thead><tbody>${recs.map(r=>`<tr data-act="record" data-id="${r.id}" data-cat="${r.category??0}"><td>${r.date?fd(r.date):'—'}</td><td><strong>${esc(r.title)}</strong></td>${cols.map(c=>`<td>${esc(c.t==='money'?money(num(d(r,c.k))):d(r,c.k)||'—')}</td>`).join('')}<td>${chip(r)}</td></tr>`).join('')}</tbody></table></div>`
 }
 return {kind,svg:svg(kind),head,body:recs.length?body:`<p class="lx-empty">${EMPTY[kind]}</p>`,add:LABEL[kind]}
}
