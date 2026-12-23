// Clanor workbench: typed records, per-feature summaries, dashboards and quick actions.
import {specFor,KINDS} from './specs.js'
import {govFeatureSpec} from './govdefs.js'
import {CODES,baseCode,rateTo} from './currency.js'
export {specFor}
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const num=v=>{const x=parseFloat(String(v??'').replace(/[^0-9.\-]/g,''));return isFinite(x)?x:0}
export const money=v=>(num(v)<0?'−':'')+'$'+Math.abs(Math.round(num(v))).toLocaleString('en-US')
const short=v=>{const a=Math.abs(num(v));return (num(v)<0?'−':'')+'$'+(a>=1e6?(a/1e6).toFixed(1)+'M':a>=1e4?Math.round(a/1e3)+'k':a>=1e3?(a/1e3).toFixed(1)+'k':Math.round(a))}
const pct=(a,b)=>b>0?Math.max(0,Math.min(100,Math.round(100*a/b))):0
const stamp=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
const D=s=>s?new Date(s+'T12:00:00'):null
export const diff=(a,b)=>Math.round((D(a)-D(b))/864e5)
const addDays=(s,n)=>{const d=D(s);d.setDate(d.getDate()+n);return stamp(d)}
const addMonths=(s,n)=>{const d=D(s),day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+n);const last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();d.setDate(Math.min(day,last));return stamp(d)}
export const advance=(s,cad)=>({Daily:()=>addDays(s,1),Weekly:()=>addDays(s,7),Monthly:()=>addMonths(s,1),Quarterly:()=>addMonths(s,3),Yearly:()=>addMonths(s,12)}[cad]||(()=>s))()
const fd=(s,y)=>{if(!s)return 'No date';const d=D(s);return d.toLocaleDateString('en-US',y||d.getFullYear()!==new Date().getFullYear()?{day:'numeric',month:'short',year:'numeric'}:{day:'numeric',month:'short'})}
const wd=s=>D(s).toLocaleDateString('en-US',{weekday:'short'})
const rel=(s,t)=>{if(!s)return '';const n=diff(s,t);return n<0?-n+(n===-1?' day':' days')+' overdue':n===0?'today':n===1?'tomorrow':'in '+n+' days'}
export const dv=(r,k)=>r.data?.[k]??''
const d=(r,k)=>String(r.data?.[k]??'')
const sum=(a,f)=>a.reduce((s,x)=>s+f(x),0)
const open=r=>r.status!=='Complete'
const uniq=a=>[...new Set(a.filter(Boolean))]
const monthKey=s=>(s||'').slice(0,7)
const FACT={Weekly:52/12,Monthly:1,Quarterly:1/3,Yearly:1/12}
const monthsBack=(n,t)=>{const o=D(t);return Array.from({length:n},(_,i)=>{const m=new Date(o.getFullYear(),o.getMonth()-(n-1-i),1);return {k:monthKey(stamp(m)),l:m.toLocaleDateString('en-US',{month:'short'})}})}
const field=(spec,k)=>spec.fields.find(f=>f.k===k)

// ---------- shared visuals ----------
const tiles=a=>`<div class="wtiles">${a.map(([v,l,t])=>`<div class="wtile ${t||''}"><strong>${esc(v)}</strong><span>${esc(l)}</span></div>`).join('')}</div>`
const card=(title,body,cls='')=>body?`<section class="wcard ${cls}"><h4>${esc(title)}</h4>${body}</section>`:''
const bars=(items,fmt=x=>x,cls='')=>{const max=Math.max(1,...items.map(i=>i[1]));return `<div class="wbars ${cls}">${items.map(([l,v,tone])=>`<div class="wbar ${tone||''}"><span title="${esc(l)}">${esc(l)}</span><i><u style="width:${Math.max(2,100*v/max)}%"></u></i><b>${esc(fmt(v))}</b></div>`).join('')}</div>`}
const meter=(p,tone='')=>`<div class="wmeter ${tone}"><u style="width:${Math.max(0,Math.min(100,p))}%"></u></div>`
const ring=(p,label)=>`<div class="gring wring" style="--value:${p}%"><b>${esc(label??p+'%')}</b></div>`
const empty=t=>`<p class="wempty">${esc(t)}</p>`
const cols=(series,names,fmt=short)=>{
 const max=Math.max(1,...series.flatMap(s=>[s.a,s.b||0])),w=360,h=130,bw=series.length>8?11:16,gap=(w-30)/series.length
 return `<svg class="wcols" viewBox="0 0 ${w} ${h+22}" role="img" aria-label="${esc(names.join(' and '))} by month">${series.map((s,i)=>{
 const x=20+i*gap,ha=Math.max(1,s.a/max*h),hb=Math.max(s.b?1:0,(s.b||0)/max*h)
 return `<g><rect class="a" x="${x}" y="${h-ha}" width="${s.b!=null?bw:bw*1.6}" height="${ha}" rx="3"><title>${esc(s.l+' · '+names[0]+' '+fmt(s.a))}</title></rect>${s.b!=null?`<rect class="b" x="${x+bw+2}" y="${h-hb}" width="${bw}" height="${hb}" rx="3"><title>${esc(s.l+' · '+names[1]+' '+fmt(s.b))}</title></rect>`:''}<text x="${x+bw}" y="${h+15}" text-anchor="middle">${esc(s.l)}</text></g>`}).join('')}</svg><p class="wlegend"><i class="a"></i>${esc(names[0])}${names[1]?`<i class="b"></i>${esc(names[1])}`:''}</p>`
}
const spark=(vals)=>{if(vals.length<2)return '';const max=Math.max(...vals,1),min=Math.min(...vals,0),w=220,h=44;const pts=vals.map((v,i)=>[i*(w/(vals.length-1)),h-4-(v-min)/(max-min||1)*(h-8)])
 return `<svg class="wspark" viewBox="0 0 ${w} ${h}" aria-hidden="true"><polyline fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" points="${pts.map(p=>p.join(',')).join(' ')}"/></svg>`}
const badge=(t,tone='')=>`<em class="wbadge ${tone}">${esc(t)}</em>`

// ---------- fields ----------
export const fieldList=spec=>spec.fields.filter(f=>!f.k.startsWith('_'))
export function fieldInputs(spec,r,members){
 const data=r.data||{}
 return fieldList(spec).map(f=>{
 const v=data[f.k]??(r.__new?spec.def[f.k]:'')??''
 const n='d.'+f.k
 if(f.t==='textarea')return `<label class="wide">${esc(f.l)}<textarea name="${n}" rows="3">${esc(v)}</textarea></label>`
 if(f.t==='checklist')return `<div class="wide wcheck" data-name="${n}"><span>${esc(f.l)}</span><textarea name="${n}" hidden>${esc(v)}</textarea><div class="wcitems"></div><div class="wcadd"><input placeholder="Add an item" aria-label="Add ${esc(f.l)} item"><button type="button" data-check="add">Add</button></div></div>`
 if(f.t==='select')return `<label>${esc(f.l)}<select name="${n}">${f.o.map(o=>`<option ${o===v||(!v&&o===spec.def[f.k])?'selected':''}>${esc(o)}</option>`).join('')}</select></label>`
 if(f.t==='member')return `<label>${esc(f.l)}<input name="${n}" list="wbmembers" value="${esc(v)}" autocomplete="off"></label>`
 const type=f.t==='money'||f.t==='number'?'number':f.t==='date'?'date':f.t==='time'?'time':'text'
 if(f.t==='money'){const orig=data['_orig_'+f.k];return `<label class="mcur">${esc(f.l)}<span><input name="${n}" type="number" step="any" inputmode="decimal" value="${esc(v)}" placeholder="${esc(globalThis.cklanCurrency||'$')}"><select name="c.${f.k}" aria-label="${esc(f.l)} currency">${CODES.map(c=>`<option ${c===baseCode()?'selected':''}>${c}</option>`).join('')}</select></span>${orig?`<small>Entered as ${esc(orig)}</small>`:'<small>Pick another currency to convert it automatically</small>'}</label>`}
 return `<label>${esc(f.l)}<input name="${n}" type="${type}" ${type==='number'?'step="any" inputmode="decimal"':''} value="${esc(v)}"></label>`
 }).join('')+`<datalist id="wbmembers">${members.map(m=>`<option value="${esc(m)}">`).join('')}</datalist>`
}
export function readData(spec,fd){
 const out={}
 fieldList(spec).forEach(f=>{const v=fd.get('d.'+f.k);if(v!==null&&v!=='')out[f.k]=String(v).trim()
  if(f.t==='money'){out['_orig_'+f.k]='';const cur=fd.get('c.'+f.k);if(cur&&cur!==baseCode()&&out[f.k]!==undefined&&Number.isFinite(Number(out[f.k]))){const r=rateTo(cur),a=Number(out[f.k]);out['_orig_'+f.k]=`${a.toLocaleString('en-US')} ${cur} at ${Math.round(r*1e6)/1e6} ${baseCode()}`;out[f.k]=String(Math.round(a*r*100)/100)}}})
 return out
}
export const steps=v=>String(v||'').split('\n').map(l=>l.trim()).filter(Boolean).map(l=>({done:/^\[x\]/i.test(l),text:l.replace(/^\[( |x)\]\s*/i,'')}))
export const stepsText=a=>a.map(s=>(s.done?'[x] ':'[ ] ')+s.text).join('\n')
const stepPct=r=>{const s=steps(d(r,'steps')||d(r,'items')||d(r,'list')||d(r,'tasks'));return s.length?Math.round(100*s.filter(x=>x.done).length/s.length):null}

// ---------- row display ----------
const status=(spec,r,t)=>{
 if(spec.kind==='gov'&&hooks.status){const x=hooks.status(spec,r,t);if(x)return x}
 if(r.status==='Complete')return ['Complete','ok']
 const k=spec.kind,x=r.date
 if(k==='document'&&x){const n=diff(x,t);return n<0?['Expired','bad']:n<=90?['Expires in '+n+'d','warn']:['Valid','ok']}
 if(k==='stock'){const q=num(d(r,'qty')),m=num(d(r,'min'));if(d(r,'qty')!==''&&q<=0)return ['Out','bad'];if(m&&q<=m)return ['Low','warn'];if(x&&diff(x,t)<=14)return [diff(x,t)<0?'Expired':'Use soon','warn']}
 if(k==='bill'||k==='debt'||k==='task'||k==='project'||(k==='entry'&&spec.dated&&x)){if(x){const n=diff(x,t);if(n<0)return ['Overdue','bad'];if(n<=3)return [n===0?'Due today':'Due soon','warn']}}
 if(k==='prayer')return d(r,'answered')||spec.o.ans?['Answered','ok']:['Open','']
 if(k==='project'){const g=num(d(r,'progress'));if(d(r,'risk')==='High')return ['High risk','bad']}
 if(k==='entry'&&spec.o.warn){const [c,l]=spec.o.warn.split(':'),[key,val]=c.split('=');if(d(r,key)===val)return [l,'bad']}
 if(k==='entry'&&spec.v==='meds'&&d(r,'supply')!==''&&num(d(r,'supply'))<=7)return ['Low supply','bad']
 return [r.status,'']
}
export const badgeFor=(spec,r,t)=>{const [x,tone]=status(spec,r,t);return badge(x,tone)}
export function metaLine(spec,r,t){
 if(spec.kind==='gov'&&hooks.meta){const x=hooks.meta(spec,r,t);if(x)return x}
 const k=spec.kind,x=r.date,dt=f=>d(r,f)
 const j=a=>a.filter(Boolean).join(' · ')
 if(!spec||!r.data)return j([r.owner||'Unassigned',x?fd(x):'No date'])
 switch(k){
 case 'money':return j([(dt('flow')==='Income'?'+':'−')+money(dt('amount')),dt('party')||dt('cat'),x&&fd(x)])
 case 'budget':return j([money(dt('actual'))+' of '+money(dt('planned')),dt('cat')])
 case 'account':return j([money(dt('balance'))+(dt('target')?' of '+money(dt('target')):''),dt('institution')])
 case 'debt':return j([money(dt('balance'))+' owed',dt('rate')&&dt('rate')+'%',dt('payment')&&money(dt('payment'))+'/month',x&&'due '+fd(x)])
 case 'holding':return j([money(dt('value')),dt('cls'),dt('cost')&&'cost '+money(dt('cost'))])
 case 'bill':return j([money(dt('amount'))+' '+(dt('cad')||'monthly').toLowerCase(),x&&'due '+fd(x)+' ('+rel(x,t)+')',dt('pay')])
 case 'goal':return j([dt('current')+' of '+dt('target')+' '+dt('unit'),pct(num(dt('current')),num(dt('target')))+'%',x&&'by '+fd(x)])
 case 'task':return j([dt('assignee')||r.owner,x&&(r.status==='Complete'?'done':rel(x,t)),dt('repeat')!=='Once'&&dt('repeat')])
 case 'event':return j([x&&wd(x)+' '+fd(x),dt('time')&&dt('time')+(dt('end')?'–'+dt('end'):''),dt('who'),dt('place')])
 case 'contact':return j([dt('role')||dt('org'),dt('phone')])
 case 'document':return j([dt('number'),dt('holder'),x?'expires '+fd(x,true)+' ('+rel(x,t)+')':'no expiry'])
 case 'asset':return j([money(dt('value')),dt('atype'),dt('place')])
 case 'stock':return j([dt('qty')+' '+dt('unit'),dt('place'),x&&'best before '+fd(x)])
 case 'journal':return j([dt('rating')&&'★'.repeat(num(dt('rating'))),x&&fd(x),dt('tags')])
 case 'prayer':return j([dt('for'),dt('answered')?'answered '+fd(dt('answered')):x&&'raised '+fd(x)])
 case 'project':return j([num(dt('progress'))+'% done',dt('budget')&&money(dt('spent'))+' of '+money(dt('budget')),x&&'due '+fd(x)])
 case 'mealplan':return j([x&&wd(x)+' '+dt('meal').toLowerCase(),dt('cook'),dt('prep')&&dt('prep')+' min'])
 case 'trip':return j([dt('where'),x&&fd(x)+(dt('back')?' → '+fd(dt('back')):''),dt('booked')])
 case 'kin':return j([dt('relation'),dt('side'),dt('city')])
 }
 const vals=spec.fields.filter(f=>!['textarea','checklist'].includes(f.t)&&dt(f.k)!=='').slice(0,3).map(f=>f.t==='money'?money(dt(f.k)):f.t==='date'?fd(dt(f.k)):dt(f.k))
 const p=stepPct(r)
 return j([...vals,p!==null&&p+'% ticked',x&&(r.status==='Complete'?fd(x):fd(x)+(spec.dated?' ('+rel(x,t)+')':''))])
}

// ---------- quick actions ----------
export function actionsFor(spec,r,t,c){
 if(spec.kind==='gov')return hooks.actions?hooks.actions(spec,r,t,c):[]
 const k=spec.kind,o=!r.data?[]:[]
 const a=[]
 const isOpen=open(r)
 if(k==='task'&&isOpen)a.push({a:'done',label:'Done',tone:'go'})
 if(k==='bill'&&isOpen)a.push({a:'paid',label:'Mark paid',tone:'go'})
 if(k==='debt'&&isOpen)a.push({a:'payment',label:'Log payment',ask:{label:'Amount paid',type:'number',value:d(r,'payment')}})
 if(k==='document')a.push({a:'renew',label:'Renewed',ask:{label:'New expiry date',type:'date',value:r.date?advance(r.date,'Yearly'):''}})
 if(k==='stock'){a.push({a:'minus',label:'−1'},{a:'plus',label:'+1'})}
 if(k==='prayer'&&!d(r,'answered')&&!spec.o.ans)a.push({a:'answered',label:'Answered',tone:'go'})
 if(k==='goal')a.push({a:'progress',label:'+ Progress',ask:{label:'Add to current ('+(d(r,'unit')||'units')+')',type:'number',value:''}})
 if(k==='project')a.push({a:'setprogress',label:'Progress',ask:{label:'Progress %',type:'number',value:d(r,'progress')}})
 if(k==='account')a.push({a:'balance',label:'Update balance',ask:{label:'New balance',type:'number',value:d(r,'balance')}})
 if(k==='holding')a.push({a:'value',label:'Update value',ask:{label:'Current value',type:'number',value:d(r,'value')}})
 if(k==='entry'&&spec.o.act){const f=field(spec,spec.o.act);if(f?.o)f.o.forEach((x,i)=>{if(x!==d(r,f.k)&&!(i===0&&f.k!=='rsvp'))a.push({a:'set:'+f.k+':'+x,label:x,tone:i>0&&['Approved','Paid','Yes','Done','Agreed'].includes(x)?'go':''})})}
 return a
}
export function applyAction(spec,r,act,arg,t,c){
 if(spec.kind==='gov'&&hooks.apply){const x=hooks.apply(spec,r,act,arg,t,c);if(x)return x}
 const data={...(r.data||{})},patch={}
 const q=n=>num(d(r,n))
 switch(act.split(':')[0]){
 case 'done':
  data._done=String(q('_done')+1);data._last=t
  if(d(r,'repeat')&&d(r,'repeat')!=='Once'){patch.date=advance(r.date&&r.date>=t?r.date:t,d(r,'repeat'));if(patch.date<=t)patch.date=advance(t,d(r,'repeat'))}
  else patch.status='Complete'
  break
 case 'paid':data._last=t;data._paid=String(q('_paid')+1);if(d(r,'cad')&&r.date)patch.date=advance(r.date,d(r,'cad'));else patch.status='Complete';if(r.date&&patch.date&&patch.date<=t)patch.date=advance(t,d(r,'cad'));break
 case 'payment':{const p=num(arg);data.balance=String(Math.max(0,q('balance')-p));data._last=t;if(r.date)patch.date=advance(r.date<t?t:r.date,'Monthly');if(q('balance')-p<=0)patch.status='Complete';break}
 case 'renew':patch.date=arg||'';patch.status='Active';data._renewed=t;break
 case 'minus':data.qty=String(Math.max(0,q('qty')-1));break
 case 'plus':data.qty=String(q('qty')+1);break
 case 'answered':data.answered=t;patch.status='Complete';break
 case 'progress':data.current=String(q('current')+num(arg));if(q('current')+num(arg)>=q('target')&&q('target'))patch.status='Complete';break
 case 'setprogress':{const v=Math.max(0,Math.min(100,num(arg)));data.progress=String(v);patch.status=v>=100?'Complete':'Active';break}
 case 'balance':data.balance=String(num(arg));patch.date=t;break
 case 'value':data.value=String(num(arg));patch.date=t;break
 case 'set':{const [,key,...v]=act.split(':');data[key]=v.join(':');if(!['rsvp'].includes(key)&&spec.fields.find(f=>f.k===key)?.o?.indexOf(v.join(':'))>0)patch.status='Complete';break}
 }
 return {...patch,data}
}

// ---------- calendar helpers ----------
export function occurrences(r,from,to){
 const rp=d(r,'repeat'),x=r.date;if(!x)return []
 if(!rp||rp==='Once')return x>=from&&x<=to?[x]:[]
 const out=[];let c=x,n=0
 while(c<from&&n++<4000)c=advance(c,rp)
 while(c<=to&&out.length<400){out.push(c);c=advance(c,rp)}
 return out
}
const clock=s=>s||'00:00'
const overlap=(a,b)=>{const as=clock(a.data?.time),ae=a.data?.end||'23:59',bs=clock(b.data?.time),be=b.data?.end||'23:59';return as<be&&bs<ae}
export function conflicts(events,from,to){
 const occ=events.flatMap(r=>occurrences(r,from,to).map(x=>({r,x}))),out=[]
 for(let i=0;i<occ.length;i++)for(let j=i+1;j<occ.length;j++){
  const a=occ[i],b=occ[j]
  if(a.x!==b.x||a.r.id===b.r.id)continue
  const wa=d(a.r,'who'),wb=d(b.r,'who')
  if(wa&&wb&&wa.toLowerCase()===wb.toLowerCase()&&overlap(a.r,b.r))out.push([a,b])
 }
 return out
}
function monthGrid(items,t,base){
 const first=D(base||t);first.setDate(1)
 const start=new Date(first);start.setDate(1-((first.getDay()+6)%7))
 const days=Array.from({length:42},(_,i)=>{const c=new Date(start);c.setDate(start.getDate()+i);return stamp(c)})
 const by={};items.forEach(i=>(by[i.x]??=[]).push(i))
 return `<div class="wmonth"><h5>${first.toLocaleDateString('en-US',{month:'long',year:'numeric'})}</h5><div class="wgrid">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(x=>`<b>${x}</b>`).join('')}${days.map(x=>{
  const e=by[x]||[],inm=x.slice(0,7)===stamp(first).slice(0,7)
  return `<div class="${inm?'':'out'} ${x===t?'today':''}"><span>${+x.slice(8)}</span>${e.slice(0,3).map(i=>`<button data-act="record" data-id="${i.r.id}" data-cat="${i.r.category}" class="wev c${i.r.category%6}" title="${esc(i.r.title)}">${esc(i.r.title)}</button>`).join('')}${e.length>3?`<small>+${e.length-3} more</small>`:''}</div>`}).join('')}</div></div>`
}
function agenda(items,t,limit=12){
 const sorted=items.slice().sort((a,b)=>a.x.localeCompare(b.x)||clock(a.r.data?.time).localeCompare(clock(b.r.data?.time))).slice(0,limit)
 if(!sorted.length)return empty('Nothing scheduled in this window.')
 let last='';return `<div class="wagenda">${sorted.map(i=>{
  const head=i.x!==last?`<h6>${i.x===t?'Today':wd(i.x)+' '+fd(i.x)} <small>${rel(i.x,t)}</small></h6>`:'';last=i.x
  return head+`<button data-act="record" data-id="${i.r.id}" data-cat="${i.r.category}"><time>${esc(d(i.r,'time')||'All day')}</time>${esc(i.r.title)}<em>${esc([d(i.r,'who'),d(i.r,'place')].filter(Boolean).join(' · '))}</em></button>`}).join('')}</div>`
}
const eventItems=(rs,from,to)=>rs.filter(open).flatMap(r=>occurrences(r,from,to).map(x=>({r,x})))

// ---------- module summaries ----------
const groupBy=(rs,f)=>{const m=new Map();rs.forEach(r=>{const k=f(r)||'—';(m.get(k)||m.set(k,[]).get(k)).push(r)});return m}

const SUM={
 money(spec,rs,c){
  const t=c.today,tm=monthKey(t),fl=r=>d(r,'flow')||spec.def.flow||'Expense'
  const inc=r=>fl(r)==='Income'?num(d(r,'amount')):0,out=r=>fl(r)!=='Income'?num(d(r,'amount')):0
  const mo=rs.filter(r=>monthKey(r.date)===tm)
  const series=monthsBack(6,t).map(m=>({l:m.l,a:sum(rs.filter(r=>monthKey(r.date)===m.k),inc),b:sum(rs.filter(r=>monthKey(r.date)===m.k),out)}))
  const hasInc=rs.some(r=>fl(r)==='Income'),hasOut=rs.some(r=>fl(r)!=='Income')
  const avg=Math.round(sum(series,s=>s.b)/6)
  const cats=[...groupBy(rs.filter(r=>out(r)>0&&r.date>=addMonths(t,-12)),r=>d(r,'cat')||d(r,'party')||r.title)].map(([k,a])=>[k,sum(a,out)]).sort((a,b)=>b[1]-a[1]).slice(0,6)
  return tiles([...(hasInc?[[money(sum(mo,inc)),'Income this month','good']]:[]),...(hasOut?[[money(sum(mo,out)),'Spent this month']]:[]),...(hasInc&&hasOut?[[money(sum(mo,inc)-sum(mo,out)),'Net this month',sum(mo,inc)>=sum(mo,out)?'good':'bad']]:[]),[money(avg),'Monthly spend (6-mo avg)'],[String(rs.length),'Entries']])
   +card('Last six months',cols(series.map(s=>hasInc&&hasOut?s:{l:s.l,a:hasInc?s.a:s.b}),hasInc&&hasOut?['Income','Spent']:[hasInc?'Income':'Spent']))
   +card('Where it goes',cats.length?bars(cats,money):'')
 },
 budget(spec,rs){
  const p=sum(rs,r=>num(d(r,'planned'))),a=sum(rs,r=>num(d(r,'actual')))
  return tiles([[money(p),'Planned'],[money(a),'Spent so far',a>p?'bad':''],[money(p-a),p>=a?'Remaining':'Over budget',p>=a?'good':'bad'],[pct(a,p)+'%','Used']])
   +card('Budget lines',rs.length?`<div class="wbars">${rs.map(r=>{const pl=num(d(r,'planned')),ac=num(d(r,'actual'));return `<button class="wline" data-act="record" data-id="${r.id}"><span>${esc(d(r,'cat')||r.title)}</span>${meter(pct(ac,pl),ac>pl?'bad':ac>pl*.85?'warn':'')}<b>${money(ac)} / ${money(pl)}</b></button>`}).join('')}</div>`:'')
 },
 account(spec,rs,c){
  const bal=sum(rs,r=>num(d(r,'balance'))),tg=sum(rs,r=>num(d(r,'target'))),mo=sum(rs,r=>num(d(r,'monthly')))
  const need=tg>bal&&mo?Math.ceil((tg-bal)/mo):0
  const nw=spec.v==='networth'?netWorth(c.everything):null
  return (nw?netWorthView(nw):'')+tiles([[money(bal),'Total balance'],...(tg?[[pct(bal,tg)+'%','Of target '+short(tg)]]:[]),[money(mo),'Saved each month'],...(need?[[need+' months','To reach target']]:[])])
   +card('Accounts',bars(rs.map(r=>[r.title,num(d(r,'balance'))]).sort((a,b)=>b[1]-a[1]),money))
 },
 debt(spec,rs,c){
  const act=rs.filter(open),tot=sum(act,r=>num(d(r,'balance'))),pay=sum(act,r=>num(d(r,'payment')))
  const calc=r=>{const B=num(d(r,'balance')),P=num(d(r,'payment')),i=num(d(r,'rate'))/1200;if(!B)return {n:0,int:0};if(!P)return {n:Infinity,int:0};if(i===0)return {n:Math.ceil(B/P),int:0};if(P<=B*i)return {n:Infinity,int:Infinity};const n=Math.ceil(-Math.log(1-i*B/P)/Math.log(1+i));return {n,int:Math.round(n*P-B)}}
  const calcs=act.map(r=>({r,...calc(r)})),far=Math.max(0,...calcs.map(x=>x.n)),int=sum(calcs,x=>isFinite(x.int)?x.int:0)
  const free=far&&isFinite(far)?stamp(new Date(D(c.today).getFullYear(),D(c.today).getMonth()+far,1)):''
  return tiles([[money(tot),'Total owed','bad'],[money(pay),'Monthly payments'],[isFinite(far)?(far?fd(free,true):'Debt-free'):'Never at this pace','Debt-free by'],[money(int),'Interest still to pay']])
   +card('Payoff order · highest interest first (avalanche)',act.length?`<ol class="worder">${act.slice().sort((a,b)=>num(d(b,'rate'))-num(d(a,'rate'))).map(r=>`<li><button data-act="record" data-id="${r.id}">${esc(r.title)}<em>${esc(d(r,'rate'))}% · ${money(d(r,'balance'))}</em></button></li>`).join('')}</ol><p class="wnote">Pay the minimum on each debt and put any extra towards the first one.</p>`:'')
   +card('Months left per debt',bars(calcs.filter(x=>isFinite(x.n)).map(x=>[x.r.title,x.n]),n=>n+' mo'))
 },
 holding(spec,rs){
  const v=sum(rs,r=>num(d(r,'value'))),cst=sum(rs,r=>num(d(r,'cost'))),g=v-cst
  return tiles([[money(v),'Portfolio value'],[money(cst),'Invested'],[(g>=0?'+':'')+money(g),'Gain or loss',g>=0?'good':'bad'],[cst?(g>=0?'+':'')+(100*g/cst).toFixed(1)+'%':'—','Return']])
   +card('Allocation',bars([...groupBy(rs,r=>d(r,'cls'))].map(([k,a])=>[k,sum(a,r=>num(d(r,'value')))]).sort((a,b)=>b[1]-a[1]),money))
 },
 bill(spec,rs,c){
  const t=c.today,act=rs.filter(open),mo=sum(act,r=>num(d(r,'amount'))*(FACT[d(r,'cad')||'Monthly']||1))
  const due=act.filter(r=>r.date&&diff(r.date,t)<=30).sort((a,b)=>a.date.localeCompare(b.date))
  return tiles([[money(mo),'Per month'],[money(mo*12),'Per year'],[String(due.length),'Due in 30 days'],[String(act.filter(r=>r.date&&r.date<t).length),'Overdue',act.some(r=>r.date&&r.date<t)?'bad':'good']])
   +card('Coming up',due.length?`<div class="wagenda">${due.map(r=>`<button data-act="record" data-id="${r.id}"><time>${fd(r.date)}</time>${esc(r.title)}<em>${money(d(r,'amount'))} · ${rel(r.date,t)}</em></button>`).join('')}</div>`:empty('Nothing due in the next 30 days.'))
   +card('Cost per month',bars(act.map(r=>[r.title,num(d(r,'amount'))*(FACT[d(r,'cad')||'Monthly']||1)]).sort((a,b)=>b[1]-a[1]).slice(0,8),money))
 },
 goal(spec,rs,c){
  const t=c.today,pcts=rs.map(r=>pct(num(d(r,'current')),num(d(r,'target'))))
  const avg=pcts.length?Math.round(sum(pcts,x=>x)/pcts.length):0
  return `<div class="wsplit">${ring(avg,avg+'%')}<div>${tiles([[String(rs.length),'Goals'],[String(rs.filter(r=>r.status==='Complete'||pct(num(d(r,'current')),num(d(r,'target')))>=100).length),'Reached','good']])}</div></div>`
   +card('Progress',`<div class="wbars">${rs.map(r=>{const p=pct(num(d(r,'current')),num(d(r,'target'))),left=num(d(r,'target'))-num(d(r,'current')),mo=r.date?Math.max(1,diff(r.date,t)/30):0;return `<button class="wline" data-act="record" data-id="${r.id}"><span>${esc(r.title)}</span>${meter(p)}<b>${p}%${left>0&&mo?` · ${num(left/mo).toLocaleString('en-US',{maximumFractionDigits:0})}${esc(d(r,'unit'))}/mo needed`:''}</b></button>`}).join('')}</div>`)
 },
 task(spec,rs,c){
  const t=c.today,act=rs.filter(open),over=act.filter(r=>r.date&&r.date<t),today=act.filter(r=>r.date===t),week=act.filter(r=>r.date>t&&diff(r.date,t)<=7)
  const done=sum(rs,r=>num(d(r,'_done')))
  const load=[...groupBy(act,r=>d(r,'assignee')||r.owner||'Unassigned')].map(([k,a])=>[k,a.length]).sort((a,b)=>b[1]-a[1])
  const col=(h,a,tone)=>`<div class="wcol ${tone}"><h6>${h} <b>${a.length}</b></h6>${a.slice(0,6).map(r=>`<button data-act="record" data-id="${r.id}">${esc(r.title)}<em>${esc(d(r,'assignee')||r.owner||'')}</em></button>`).join('')||'<p>Clear</p>'}</div>`
  return tiles([[String(act.length),'Open'],[String(over.length),'Overdue',over.length?'bad':'good'],[String(today.length),'Due today'],[String(done),'Completed so far','good']])
   +card('Board',`<div class="wboard">${col('Overdue',over,'bad')}${col('Today',today,'warn')}${col('This week',week,'')}</div>`)
   +card('Who is carrying what',bars(load,x=>x+' open'))
 },
 event(spec,rs,c){
  const t=c.today,items=eventItems(rs,t,addDays(t,60)),near=items.filter(i=>i.x<=addDays(t,14)),cf=conflicts(rs.filter(open),t,addDays(t,60))
  return tiles([[String(near.length),'Next 14 days'],[String(items.filter(i=>i.x===t).length),'Today'],[String(cf.length),'Clashes',cf.length?'bad':'good']])
   +card('Agenda',agenda(near,t))+card('This month',monthGrid(items.filter(i=>monthKey(i.x)===monthKey(t)),t))
   +(cf.length?card('Clashes to resolve',conflictList(cf)):'')
 },
 contact(spec,rs){
  return tiles([[String(rs.length),'People and places'],[String(uniq(rs.map(r=>d(r,'role'))).length),'Roles covered']])
   +card('Directory',rs.length?`<div class="wcontacts">${rs.slice().sort((a,b)=>a.title.localeCompare(b.title)).map(r=>`<div class="wperson"><button data-act="record" data-id="${r.id}"><strong>${esc(r.title)}</strong><em>${esc([d(r,'role'),d(r,'org')].filter(Boolean).join(' · '))}</em></button>${d(r,'phone')?`<a href="tel:${esc(d(r,'phone').replace(/[^+\d]/g,''))}">${esc(d(r,'phone'))}</a>`:''}${/^[^\s@<>]+@[^\s@<>]+$/.test(d(r,'email'))?`<a href="mailto:${esc(d(r,'email'))}">${esc(d(r,'email'))}</a>`:''}</div>`).join('')}</div>`:'')
 },
 document(spec,rs,c){
  const t=c.today,st=r=>!r.date?'none':diff(r.date,t)<0?'bad':diff(r.date,t)<=90?'warn':'ok'
  const g=k=>rs.filter(r=>st(r)===k).length
  const sorted=rs.filter(r=>r.date).sort((a,b)=>a.date.localeCompare(b.date))
  return tiles([[String(rs.length),'Documents'],[String(g('bad')),'Expired',g('bad')?'bad':'good'],[String(g('warn')),'Expire within 90 days',g('warn')?'warn':'good'],[String(g('ok')),'Valid','good']])
   +card('Expiry timeline',sorted.length?`<div class="wagenda">${sorted.map(r=>`<button data-act="record" data-id="${r.id}" class="${st(r)}"><time>${fd(r.date,true)}</time>${esc(r.title)}<em>${esc(d(r,'holder')||'')} · ${rel(r.date,t)}</em></button>`).join('')}</div>`:empty('No expiry dates recorded.'))
   +(spec.v==='passport'?card('Travel rule of thumb','<p class="wnote">Many countries require a passport valid for six months beyond your return date. Anything below is flagged.</p>'+bars(sorted.map(r=>[r.title+' · '+d(r,'holder'),Math.max(0,diff(r.date,t))]),n=>Math.round(n/30)+' mo')):'')
 },
 asset(spec,rs,c){
  const t=c.today,v=sum(rs,r=>num(d(r,'value'))),p=sum(rs,r=>num(d(r,'price'))),w=rs.filter(r=>d(r,'warranty')&&diff(d(r,'warranty'),t)<=90&&diff(d(r,'warranty'),t)>=0)
  return tiles([[money(v),'Total value'],[String(rs.length),'Items'],[p?(v-p>=0?'+':'')+money(v-p):'—','Against purchase price',v>=p?'good':'bad'],[String(w.length),'Warranties ending soon',w.length?'warn':'']])
   +card('Most valuable',bars(rs.map(r=>[r.title,num(d(r,'value'))]).sort((a,b)=>b[1]-a[1]).slice(0,8),money))
   +card('Uninsured',rs.filter(r=>d(r,'insured')==='No').length?`<div class="wagenda">${rs.filter(r=>d(r,'insured')==='No').map(r=>`<button data-act="record" data-id="${r.id}">${esc(r.title)}<em>${money(d(r,'value'))}</em></button>`).join('')}</div>`:'')
   +card('Warranty ending',w.length?`<div class="wagenda">${w.map(r=>`<button data-act="record" data-id="${r.id}"><time>${fd(d(r,'warranty'))}</time>${esc(r.title)}<em>${rel(d(r,'warranty'),t)}</em></button>`).join('')}</div>`:'')
 },
 stock(spec,rs,c){
  const t=c.today,low=rs.filter(r=>d(r,'min')!==''&&num(d(r,'qty'))<=num(d(r,'min'))),soon=rs.filter(r=>r.date&&diff(r.date,t)<=14).sort((a,b)=>a.date.localeCompare(b.date))
  const list=low.map(r=>`${r.title} (${Math.max(1,num(d(r,'min'))*2-num(d(r,'qty')))} ${d(r,'unit')})`).join('\n')
  return tiles([[String(rs.length),'Items'],[String(low.length),'Running low',low.length?'warn':'good'],[String(soon.length),'Expiring within 14 days',soon.length?'warn':'good'],[String(rs.filter(r=>num(d(r,'qty'))<=0).length),'Out','']])
   +card('Needs restocking',low.length?`<div class="wagenda">${low.map(r=>`<button data-act="record" data-id="${r.id}">${esc(r.title)}<em>${esc(d(r,'qty'))} left · reorder at ${esc(d(r,'min'))}</em></button>`).join('')}</div><button class="wcopy" data-act="copy" data-text="${esc(list)}">Copy shopping list</button>`:empty('Everything is above its reorder level.'))
   +card('Use first',soon.length?`<div class="wagenda">${soon.map(r=>`<button data-act="record" data-id="${r.id}"><time>${fd(r.date)}</time>${esc(r.title)}<em>${rel(r.date,t)}</em></button>`).join('')}</div>`:'')
 },
 journal(spec,rs,c){
  const t=c.today,rated=rs.filter(r=>d(r,'rating')),avg=rated.length?sum(rated,r=>num(d(r,'rating')))/rated.length:0
  const recent=rated.slice().sort((a,b)=>a.date.localeCompare(b.date)).slice(-12).map(r=>num(d(r,'rating')))
  const last=rs.map(r=>r.date).filter(Boolean).sort().at(-1)
  return tiles([[String(rs.length),'Entries'],[String(rs.filter(r=>monthKey(r.date)===monthKey(t)).length),'This month'],[avg?avg.toFixed(1)+' / 5':'—',(field(spec,'rating')?.l||'Rating')+' average'],[last?Math.max(0,diff(t,last))+' days':'—','Since last entry']])
   +card('Trend',recent.length>1?`<div class="wspark-wrap">${spark(recent)}</div>`:'')
 },
 prayer(spec,rs){
  const ans=rs.filter(r=>d(r,'answered')||spec.o.ans||r.status==='Complete'),op=rs.length-ans.length
  return tiles([[String(op),'Still praying'],[String(ans.length),'Answered','good'],[rs.length?pct(ans.length,rs.length)+'%':'—','Answered']])
 },
 project(spec,rs,c){
  const t=c.today,act=rs.filter(open),b=sum(rs,r=>num(d(r,'budget'))),s=sum(rs,r=>num(d(r,'spent'))),avg=rs.length?Math.round(sum(rs,r=>num(d(r,'progress')))/rs.length):0
  const sched=r=>{if(!r.date||!d(r,'start'))return null;const tot=diff(r.date,d(r,'start'))||1,el=Math.max(0,Math.min(tot,diff(t,d(r,'start'))));return {el:pct(el,tot),late:diff(t,r.date)>0&&open(r)}}
  const v=spec.v
  const head=tiles([[String(act.length),'Active'],[avg+'%','Average progress'],[money(s)+' of '+money(b),'Spent / budget',s>b?'bad':''],[String(act.filter(r=>d(r,'risk')==='High').length),'High risk',act.some(r=>d(r,'risk')==='High')?'bad':'good']])
  if(v==='budgets')return head+card('Budget against spend',`<div class="wbars">${rs.map(r=>`<button class="wline" data-act="record" data-id="${r.id}"><span>${esc(r.title)}</span>${meter(pct(num(d(r,'spent')),num(d(r,'budget'))),num(d(r,'spent'))>num(d(r,'budget'))?'bad':'')}<b>${money(d(r,'spent'))} / ${money(d(r,'budget'))}</b></button>`).join('')}</div>`)
  if(v==='timeline'){const dated=rs.filter(r=>r.date&&d(r,'start'));if(!dated.length)return head;const lo=dated.map(r=>d(r,'start')).sort()[0],hi=dated.map(r=>r.date).sort().at(-1),span=Math.max(1,diff(hi,lo));return head+card('Timeline',`<div class="wgantt">${dated.map(r=>{const l=100*diff(d(r,'start'),lo)/span,w=Math.max(3,100*diff(r.date,d(r,'start'))/span);return `<button data-act="record" data-id="${r.id}"><span>${esc(r.title)}</span><i><u style="left:${l}%;width:${w}%"><s style="width:${num(d(r,'progress'))}%"></s></u><o style="left:${100*Math.max(0,Math.min(span,diff(t,lo)))/span}%"></o></i></button>`}).join('')}</div><p class="wlegend"><small>${fd(lo,true)} → ${fd(hi,true)} · the line marks today</small></p>`)}
  if(v==='milestones'){const ms=rs.flatMap(r=>steps(d(r,'steps')).map(s=>({...s,r})));return head+card('Milestones',ms.length?`<div class="wagenda">${ms.map(m=>`<button data-act="record" data-id="${m.r.id}" class="${m.done?'ok':''}"><time>${m.done?'Done':'Open'}</time>${esc(m.text)}<em>${esc(m.r.title)}</em></button>`).join('')}</div>`:empty('Add milestones to a project to see them here.'))+tiles([[String(ms.filter(m=>m.done).length)+' of '+ms.length,'Milestones reached']])}
  if(v==='performance')return head+card('Schedule vs progress',`<div class="wbars">${rs.map(r=>{const sc=sched(r),p=num(d(r,'progress'));return `<button class="wline" data-act="record" data-id="${r.id}"><span>${esc(r.title)}</span>${meter(p,sc&&sc.el-p>15?'warn':'')}<b>${p}% done${sc?` · ${sc.el}% of time used`:''}${sc&&sc.el-p>15&&open(r)?' · behind':''}</b></button>`}).join('')}</div>`)
  return head+card('Projects',`<div class="wprojects">${rs.map(r=>{const p=num(d(r,'progress')),sc=sched(r),ms=steps(d(r,'steps'));return `<button data-act="record" data-id="${r.id}"><strong>${esc(r.title)}</strong>${meter(p,sc?.late?'bad':'')}<em>${p}%${ms.length?` · ${ms.filter(m=>m.done).length}/${ms.length} milestones`:''}${r.date?' · due '+fd(r.date):''}</em></button>`}).join('')}</div>`)
 },
 mealplan(spec,rs,c){
  const mon=(()=>{const x=D(c.today);x.setDate(x.getDate()-((x.getDay()+6)%7)+7*(c.weekOffset||0));return stamp(x)})()
  const days=Array.from({length:7},(_,i)=>addDays(mon,i)),meals=['Breakfast','Lunch','Dinner','Snack']
  const ing=uniq(rs.filter(r=>r.date>=mon&&r.date<=days[6]).flatMap(r=>d(r,'ingredients').split(',').map(s=>s.trim().toLowerCase())))
  return `<div class="wweek"><button data-act="wk" data-id="-1" aria-label="Previous week">‹</button><strong>Week of ${fd(mon)}</strong><button data-act="wk" data-id="1" aria-label="Next week">›</button></div>`
   +`<div class="wmeals"><b></b>${days.map(x=>`<b class="${x===c.today?'today':''}">${wd(x)}<small>${+x.slice(8)}</small></b>`).join('')}${meals.map(m=>`<b class="row">${m}</b>${days.map(x=>{const e=rs.filter(r=>r.date===x&&(d(r,'meal')||'Dinner')===m);return `<div>${e.map(r=>`<button data-act="record" data-id="${r.id}">${esc(r.title)}<em>${esc(d(r,'cook'))}</em></button>`).join('')}</div>`}).join('')}`).join('')}</div>`
   +(ing.length?`<button class="wcopy" data-act="copy" data-text="${esc(ing.join('\n'))}">Copy this week’s ingredients (${ing.length})</button>`:'')
 },
 trip(spec,rs,c){
  const t=c.today,up=rs.filter(r=>r.date>=t&&open(r)).sort((a,b)=>a.date.localeCompare(b.date)),b=sum(rs,r=>num(d(r,'budget'))),s=sum(rs,r=>num(d(r,'spent')))
  return tiles([[up[0]?diff(up[0].date,t)+' days':'—',up[0]?'Until '+up[0].title:'No trip planned'],[String(up.length),'Upcoming trips'],[money(b),'Planned budget'],[money(s),'Spent so far',s>b?'bad':'']])
   +card('Trips',`<div class="wprojects">${rs.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(r=>`<button data-act="record" data-id="${r.id}"><strong>${esc(r.title)}</strong>${meter(pct(num(d(r,'spent')),num(d(r,'budget'))))}<em>${esc(d(r,'where'))} · ${fd(r.date)}${d(r,'back')?' → '+fd(d(r,'back')):''} · ${money(d(r,'spent'))} of ${money(d(r,'budget'))}</em></button>`).join('')}</div>`)
 },
 kin(spec,rs,c){
  const t=c.today,sup=sum(rs,r=>num(d(r,'support')))
  const bday=rs.filter(r=>d(r,'born')).map(r=>{let n=t.slice(0,4)+d(r,'born').slice(4);if(n<t)n=(+t.slice(0,4)+1)+d(r,'born').slice(4);return {r,x:n}}).sort((a,b)=>a.x.localeCompare(b.x)).slice(0,5)
  const tree=spec.v==='tree'
  return tiles([[String(rs.length),'Relatives'],[String(uniq(rs.map(r=>d(r,'side'))).length),'Branches'],[money(sup),'Support per month']])
   +(tree?card('Family tree',familyTree(rs)):card('By side of the family',bars([...groupBy(rs,r=>d(r,'side'))].map(([k,a])=>[k,a.length]),x=>x+' people')))
   +card('Upcoming birthdays',bday.length?`<div class="wagenda">${bday.map(b=>`<button data-act="record" data-id="${b.r.id}"><time>${fd(b.x)}</time>${esc(b.r.title)}<em>${rel(b.x,t)}</em></button>`).join('')}</div>`:'')
 }
}
function familyTree(rs){
 const names=new Map(rs.map(r=>[r.title.trim().toLowerCase(),r])),kids=new Map()
 rs.forEach(r=>{const p=d(r,'parent').trim().toLowerCase();(kids.get(names.has(p)?p:'')||kids.set(names.has(p)?p:'',[]).get(names.has(p)?p:'')).push(r)})
 const node=(r,seen)=>`<li><button data-act="record" data-id="${r.id}">${esc(r.title)}<em>${esc(d(r,'relation'))}</em></button>${(kids.get(r.title.trim().toLowerCase())||[]).length&&!seen.has(r.id)?`<ul>${kids.get(r.title.trim().toLowerCase()).map(k=>node(k,new Set([...seen,r.id]))).join('')}</ul>`:''}</li>`
 return `<ul class="wtree">${(kids.get('')||[]).map(r=>node(r,new Set())).join('')}</ul><p class="wnote">Add a parent’s name to each person to grow the tree.</p>`
}
function conflictList(cf){
 return `<div class="wagenda">${cf.slice(0,8).map(([a,b])=>`<button data-act="record" data-id="${a.r.id}" data-cat="${a.r.category}" class="bad"><time>${fd(a.x)}</time>${esc(a.r.title)} clashes with ${esc(b.r.title)}<em>${esc(d(a.r,'who'))}</em></button>`).join('')}</div>`
}

// ---------- cross-category helpers ----------
export const specOf=r=>(r.category??0)>=4&&r.category!==4&&r.category!==5&&r.category!==6&&r.category!==7&&r.category!==8&&r.category!==9&&r.category!==10&&r.category!==11&&r.category!==12&&r.category!==13&&r.category!==14&&r.category!==15&&r.category!==16&&r.category!==17&&r.category!==18&&r.category!==19&&r.category!==99?specFor(r.category,r.m):govFeatureSpec(r.m,r.feature,r.category??0)
const ofKind=(all,kind)=>all.filter(r=>{const s=specOf(r);return s?.kind===kind||s?.xkind===kind})
const isInc=r=>d(r,'flow')==='Income'||specOf(r)?.o?.inc==='1'
export function netWorth(all){
 const accounts=sum(ofKind(all,'account'),r=>num(d(r,'balance'))),inv=sum(ofKind(all,'holding'),r=>num(d(r,'value')))
 const property=sum(ofKind(all,'asset'),r=>num(d(r,'value'))),debt=sum(ofKind(all,'debt').filter(open),r=>num(d(r,'balance')))
 return {accounts,inv,property,debt,assets:accounts+inv+property,net:accounts+inv+property-debt}
}
function netWorthView(n){
 return `<div class="wnet"><div><small>Family net worth</small><strong>${money(n.net)}</strong></div>${bars([['Savings and cash',n.accounts],['Investments',n.inv],['Property and possessions',n.property],['Debts',n.debt,'bad']],money)}</div>`
}
const last12=(all,t)=>{
 // monthly cash-flow reports (take-home, bills, food, other) plus ledger entries
 const ms=monthsBack(12,t)
 return ms.map(m=>{
  const rep=ofKind(all,'entry').filter(r=>specOf(r).v==='finreport'&&monthKey(r.date)===m.k)
  const led=ofKind(all,'money').filter(r=>monthKey(r.date)===m.k)
  const inc=sum(rep,r=>num(d(r,'income')))+sum(led.filter(isInc),r=>num(d(r,'amount')))
  const out=sum(rep,r=>num(d(r,'bills'))+num(d(r,'food'))+num(d(r,'other')))+sum(led.filter(r=>!isInc(r)),r=>num(d(r,'amount')))
  return {l:m.l,a:inc,b:out,k:m.k}
 })
}

// ---------- generic entry summary ----------
function entrySummary(spec,rs,c){
 const t=c.today,o=spec.o,out=[]
 const tl=[[String(rs.length),'Records'],[String(rs.filter(open).length),'Open']]
 if(o.sum){const f=field(spec,o.sum);tl.push([f?.t==='money'?money(sum(rs,r=>num(d(r,o.sum)))):String(Math.round(sum(rs,r=>num(d(r,o.sum)))*10)/10),'Total '+(f?.l||o.sum).toLowerCase()])}
 if(o.avg){const f=field(spec,o.avg),v=rs.filter(r=>d(r,o.avg)!=='');tl.push([v.length?(Math.round(sum(v,r=>num(d(r,o.avg)))/v.length*10)/10)+(f?.l?.includes('%')?'%':''):'—','Average '+(f?.l||o.avg).toLowerCase()])}
 if(spec.dated){const od=rs.filter(r=>open(r)&&r.date&&r.date<t).length;tl.push([String(od),'Past their date',od?'bad':'good'])}
 if(rs.some(r=>stepPct(r)!==null)){const ps=rs.map(stepPct).filter(x=>x!==null);tl.push([Math.round(sum(ps,x=>x)/ps.length)+'%','Checklist items ticked'])}
 out.push(tiles(tl.slice(0,5)))
 if(o.grp){const f=field(spec,o.grp);const g=[...groupBy(rs,r=>d(r,o.grp))].map(([k,a])=>[k,o.sum&&field(spec,o.sum)?sum(a,r=>num(d(r,o.sum))):a.length,a]).sort((a,b)=>b[1]-a[1])
  out.push(card('By '+(f?.l||o.grp).toLowerCase(),bars(g.map(([k,v])=>[k,v]),x=>o.sum&&field(spec,o.sum)?(field(spec,o.sum).t==='money'?money(x):String(x)):String(x))))}
 if(spec.dated){const next=rs.filter(r=>open(r)&&r.date&&r.date>=t).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,5);out.push(card('Coming up',next.length?`<div class="wagenda">${next.map(r=>`<button data-act="record" data-id="${r.id}"><time>${fd(r.date)}</time>${esc(r.title)}<em>${rel(r.date,t)}</em></button>`).join('')}</div>`:''))}
 return out.join('')
}

// ---------- specialised views ----------
const VIEWS={
 finreport(spec,rs,c){
  const s=last12(c.everything,c.today),tin=sum(s,x=>x.a),tout=sum(s,x=>x.b)
  const rows=rs.slice().sort((a,b)=>b.date.localeCompare(a.date))
  return tiles([[money(tin),'Income, last 12 months'],[money(tout),'Spending'],[money(tin-tout),'Left to save',tin>=tout?'good':'bad'],[tin?Math.round(100*(tin-tout)/tin)+'%':'—','Savings rate']])
   +card('Cash flow, last 12 months',cols(s,['Income','Spending']))
   +card('Where regular spending goes',(()=>{const lines=[['Bills and regular costs',sum(rows.slice(0,12),r=>num(d(r,'bills')))],['Food',sum(rows.slice(0,12),r=>num(d(r,'food')))],['Other spending',sum(rows.slice(0,12),r=>num(d(r,'other')))]];return lines.some(l=>l[1])?bars(lines,money):''})())
 },
 health(spec,rs){
  return tiles([[String(rs.length),'Profiles'],[String(rs.filter(r=>d(r,'allergies')||d(r,'conditions')).length),'With conditions or allergies']])
   +card('Body mass index',`<div class="wbars">${rs.filter(r=>num(d(r,'height'))&&num(d(r,'weight'))).map(r=>{const b=num(d(r,'weight'))/Math.pow(num(d(r,'height'))/100,2),band=b<18.5?'Under':b<25?'Healthy':b<30?'Over':'High';return `<button class="wline" data-act="record" data-id="${r.id}"><span>${esc(d(r,'member')||r.title)}</span>${meter(Math.min(100,b*2.5),band==='Healthy'?'':'warn')}<b>${b.toFixed(1)} · ${band}</b></button>`}).join('')}</div><p class="wnote">BMI is a rough guide for adults only; speak to a clinician about children and older adults.</p>`)
 },
 meds(spec,rs,c){
  const low=rs.filter(r=>d(r,'supply')!==''&&num(d(r,'supply'))<=7)
  return tiles([[String(rs.length),'Medications'],[String(low.length),'Low supply (7 days or less)',low.length?'bad':'good']])+entrySummary(spec,rs,c)
 },
 risk(spec,rs){
  const lv={Low:1,Medium:2,High:3},cell=(l,i)=>rs.filter(r=>d(r,'likelihood')===l&&d(r,'impact')===i)
  const tone=(a,b)=>{const s=lv[a]*lv[b];return s>=6?'bad':s>=3?'warn':'ok'}
  return tiles([[String(rs.length),'Risks logged'],[String(rs.filter(r=>lv[d(r,'likelihood')]*lv[d(r,'impact')]>=6).length),'Critical','bad']])
   +card('Risk matrix · likelihood down, impact across',`<div class="wmatrix"><b></b>${['Low','Medium','High'].map(i=>`<b>${i}</b>`).join('')}${['High','Medium','Low'].map(l=>`<b>${l}</b>${['Low','Medium','High'].map(i=>`<div class="${tone(l,i)}">${cell(l,i).map(r=>`<button data-act="record" data-id="${r.id}" title="${esc(r.title)}">${esc(r.title)}</button>`).join('')}</div>`).join('')}`).join('')}</div>`)
 },
 beneficiary(spec,rs){
  const by=[...groupBy(rs,r=>d(r,'account'))].map(([k,a])=>[k,sum(a,r=>num(d(r,'share'))),a])
  return tiles([[String(by.length),'Accounts covered'],[String(by.filter(b=>b[1]!==100).length),'Shares not adding to 100%',by.some(b=>b[1]!==100)?'bad':'good']])
   +card('Allocation check',`<div class="wbars">${by.map(([k,v])=>`<div class="wbar ${v===100?'':'bad'}"><span>${esc(k)}</span><i><u style="width:${Math.min(100,v)}%"></u></i><b>${v}%${v===100?' ✓':v>100?' over':' short'}</b></div>`).join('')}</div>`)
 },
 letters(spec,rs,c){
  const t=c.today
  return tiles([[String(rs.length),'Letters written'],[String(rs.filter(r=>r.date>t).length),'Still sealed'],[String(rs.filter(r=>r.date<=t).length),'Ready to open']])+card('Opening dates',`<div class="wagenda">${rs.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(r=>`<button data-act="record" data-id="${r.id}"><time>${r.date?fd(r.date,true):'—'}</time>${esc(r.title)}<em>${r.date>t?'Sealed · opens '+rel(r.date,t):'Open'}</em></button>`).join('')}</div>`)
 },
 expiry(spec,rs,c){
  const docs=ofKind(c.everything,'document').filter(r=>r.date).sort((a,b)=>a.date.localeCompare(b.date))
  const t=c.today
  return tiles([[String(docs.length),'Tracked documents'],[String(docs.filter(r=>diff(r.date,t)<0).length),'Expired','bad'],[String(docs.filter(r=>diff(r.date,t)>=0&&diff(r.date,t)<=90).length),'Expire within 90 days','warn']])
   +card('Everything expiring, across all categories',`<div class="wagenda">${docs.slice(0,20).map(r=>`<button data-act="record" data-id="${r.id}" data-cat="${r.category}" class="${diff(r.date,t)<0?'bad':diff(r.date,t)<=90?'warn':''}"><time>${fd(r.date,true)}</time>${esc(r.title)}<em>${rel(r.date,t)}</em></button>`).join('')}</div>`)
 },
 calendar(spec,rs,c){
  const t=c.today,to=addDays(t,45),mk=monthKey(t)
  const dated=c.everything.filter(r=>open(r)&&r.date&&(specOf(r)?specOf(r).kind==='event'||(r.remind&&specOf(r).dated&&r.category!==99):r.remind))
  const items=dated.flatMap(r=>specOf(r)?.kind==='event'?occurrences(r,t.slice(0,8)+'01',addDays(t,45)).map(x=>({r,x})):r.date>=t.slice(0,8)+'01'&&r.date<=to?[{r,x:r.date}]:[])
  const cf=conflicts(dated.filter(r=>specOf(r)?.kind==='event'),t,to)
  return tiles([[String(items.filter(i=>i.x>=t&&i.x<=addDays(t,7)).length),'Next 7 days'],[String(items.filter(i=>monthKey(i.x)===mk).length),'This month'],[String(cf.length),'Clashes',cf.length?'bad':'good']])
   +card('This month · every dated item in the portal',monthGrid(items.filter(i=>monthKey(i.x)===mk),t))
   +card('Coming up',agenda(items.filter(i=>i.x>=t),t,10))+(cf.length?card('Clashes',conflictList(cf)):'')
 },
 people(spec,rs,c){
  const t=c.today,items=eventItems(c.everything.filter(r=>specOf(r)?.kind==='event'),t,addDays(t,7)),who=uniq([...c.members,...items.map(i=>d(i.r,'who'))])
  const days=Array.from({length:7},(_,i)=>addDays(t,i))
  return card('Next seven days by person',`<div class="wavail" style="--n:7"><b></b>${days.map(x=>`<b>${wd(x)}<small>${+x.slice(8)}</small></b>`).join('')}${who.map(w=>`<b class="row">${esc(w)}</b>${days.map(x=>{const e=items.filter(i=>i.x===x&&d(i.r,'who').toLowerCase()===w.toLowerCase());return `<div class="${e.length?'busy':''}" title="${esc(e.map(i=>i.r.title).join(', '))}">${e.length?e.length:''}</div>`}).join('')}`).join('')}</div>`)+SUM.event(spec,rs,c)
 },
 availability(spec,rs,c){return VIEWS.people(spec,rs,c)},
 conflicts(spec,rs,c){
  const t=c.today,ev=c.everything.filter(r=>open(r)&&specOf(r)?.kind==='event'),cf=conflicts(ev,t,addDays(t,90))
  return tiles([[String(cf.length),'Clashes in the next 90 days',cf.length?'bad':'good']])+card('Clashes',cf.length?conflictList(cf):empty('No one is double-booked. Events are checked for the same person at overlapping times.'))
 },
 reminders(spec,rs,c){
  const t=c.today,r=c.everything.filter(x=>open(x)&&x.remind&&x.date&&x.date<=addDays(t,7)).sort((a,b)=>a.date.localeCompare(b.date))
  return tiles([[String(r.length),'Reminders this week']])+card('Due within seven days',r.length?`<div class="wagenda">${r.map(x=>`<button data-act="record" data-id="${x.id}" data-cat="${x.category}"><time>${fd(x.date)}</time>${esc(x.title)}<em>${rel(x.date,t)}</em></button>`).join('')}</div>`:empty('No reminders due.'))
 },
 recurring(spec,rs,c){return SUM.event(spec,rs.filter(r=>d(r,'repeat')&&d(r,'repeat')!=='Once'),c)},
 timebalance(spec,rs,c){
  const t=c.today,from=addDays(t,-30),ev=c.everything.filter(r=>specOf(r)?.kind==='event')
  const by=new Map();ev.forEach(r=>occurrences(r,from,t).forEach(()=>{const k=d(r,'ptype')||'General';by.set(k,(by.get(k)||0)+(d(r,'time')&&d(r,'end')?Math.max(.5,(num(d(r,'end').replace(':','.'))-num(d(r,'time').replace(':','.')))):1))}))
  return SUM.event(spec,rs,c)+card('How the last 30 days were spent',bars([...by].map(([k,v])=>[k,Math.round(v*10)/10]).sort((a,b)=>b[1]-a[1]),x=>x+' h'))
 }
}
export function moduleView(spec,rs,c){
 if(!spec)return ''
 if(spec.gov)return hooks.module?hooks.module(spec,rs,c):''
 if(spec.v?.startsWith('i-'))return INTEL(spec.v,c)
 const view=VIEWS[spec.v]
 if(view&&!(spec.kind==='account'||spec.kind==='project'||spec.kind==='document'||spec.kind==='kin'))return view(spec,rs,c)
 const fn=SUM[spec.kind]
 if(spec.kind==='document'&&spec.v==='expiry')return VIEWS.expiry(spec,rs,c)
 return fn?fn(spec,rs,c):entrySummary(spec,rs,c)
}

// ---------- category dashboards ----------
export function attention(rs,t){
 return rs.filter(r=>{const s=specOf(r);if(!s)return false;const [,tone]=status(s,r,t);return (tone==='bad'||tone==='warn')&&open(r)})
  .sort((a,b)=>(a.date||'9').localeCompare(b.date||'9'))
}
export function categoryView(category,rs,c){
 const t=c.today,k=n=>rs.filter(r=>specOf(r)?.kind===n),out=[]
 const att=attention(rs,t),soon=rs.filter(r=>open(r)&&specOf(r)?.dated&&r.date&&r.date>=t&&diff(r.date,t)<=14)
 out.push(tiles([[String(rs.length),'Records'],[String(rs.filter(open).length),'Open'],[String(att.length),'Need attention',att.length?'bad':'good'],[String(soon.length),'Due in 14 days']]))
 if(category===2){
  out.push(netWorthView(netWorth(c.everything)))
  const s=last12(c.everything,t);out.push(card('Cash flow, last 12 months',cols(s,['Income','Spending'])))
 }
 if(att.length)out.push(card('Needs attention',`<div class="wagenda">${att.slice(0,6).map(r=>{const s=specOf(r),[x,tone]=status(s,r,t);return `<button data-act="record" data-id="${r.id}" class="${tone}"><time>${esc(x)}</time>${esc(r.title)}<em>${esc(modTitle(c,category,r.m))}</em></button>`}).join('')}</div>`))
 const ev=eventItems(k('event'),t,addDays(t,14));if(ev.length)out.push(card('Next two weeks',agenda(ev,t,6)))
 const bills=k('bill').filter(open);if(bills.length)out.push(card('Recurring costs',tiles([[money(sum(bills,r=>num(d(r,'amount'))*(FACT[d(r,'cad')||'Monthly']||1))),'Per month'],[String(bills.filter(r=>r.date&&diff(r.date,t)<=7).length),'Due this week']])))
 const m=k('money');if(m.length&&category!==2){const tm=monthKey(t),cur=sum(m.filter(r=>monthKey(r.date)===tm&&d(r,'flow')!=='Income'),r=>num(d(r,'amount')));out.push(card('Spending',tiles([[money(cur),'Spent this month'],[money(sum(m.filter(r=>r.date>=addMonths(t,-12)&&d(r,'flow')!=='Income'),r=>num(d(r,'amount')))),'Last 12 months']])))}
 const pr=k('project');if(pr.length){const avg=Math.round(sum(pr,r=>num(d(r,'progress')))/pr.length);out.push(card('Projects',`<div class="wsplit">${ring(avg)}<div>${bars(pr.slice(0,5).map(r=>[r.title,num(d(r,'progress'))]),x=>x+'%')}</div></div>`))}
 const gl=k('goal');if(gl.length){const avg=Math.round(sum(gl,r=>pct(num(d(r,'current')),num(d(r,'target'))))/gl.length);out.push(card('Goals',`<div class="wsplit">${ring(avg)}<div>${bars(gl.slice(0,5).map(r=>[r.title,pct(num(d(r,'current')),num(d(r,'target')))]),x=>x+'%')}</div></div>`))}
 const tk=k('task').filter(open);if(tk.length)out.push(card('Workload',bars([...groupBy(tk,r=>d(r,'assignee')||r.owner||'Unassigned')].map(([n,a])=>[n,a.length]),x=>x+' open')))
 const st=k('stock'),low=st.filter(r=>d(r,'min')!==''&&num(d(r,'qty'))<=num(d(r,'min')));if(st.length)out.push(card('Stock',tiles([[String(st.length),'Items tracked'],[String(low.length),'Running low',low.length?'warn':'good']])))
 const as=k('asset');if(as.length)out.push(card('Assets',tiles([[money(sum(as,r=>num(d(r,'value')))),'Total value'],[String(as.length),'Items']])))
 const pry=k('prayer');if(pry.length)out.push(card('Prayer life',tiles([[String(pry.filter(r=>!d(r,'answered')&&!specOf(r).o.ans).length),'Still praying'],[String(pry.filter(r=>d(r,'answered')||specOf(r).o.ans).length),'Answered','good']])))
 const kn=k('kin');if(kn.length)out.push(card('Family circle',tiles([[String(kn.length),'Relatives'],[money(sum(kn,r=>num(d(r,'support')))),'Support per month']])))
 if(category===99)out.push(scorecards(c))
 return out.join('')
}
const modTitle=(c,cat,m)=>c.titleOf?.(cat,m)||''
function scorecards(c){
 const rows=c.areas.map((a,i)=>{const rs=c.everything.filter(r=>r.category===i),done=rs.filter(r=>r.status==='Complete').length,att=attention(rs,c.today).length;return {t:a.title,n:rs.length,p:pct(done,rs.length),att,i}}).filter(x=>x.i!==19&&x.n)
 return card('Scorecard by category',`<div class="wscore">${rows.map(x=>`<button data-act="go" data-id="${x.i}"><span>${esc(x.t)}</span>${meter(x.p,x.att>3?'bad':x.att?'warn':'')}<b>${x.p}% complete${x.att?` · ${x.att} flagged`:''}</b></button>`).join('')}</div>`)
}

// ---------- family intelligence (computed from every category, on this device) ----------
function metrics(c){
 const all=c.everything,t=c.today,K=n=>ofKind(all,n)
 const fin=last12(all,t),inc=sum(fin,x=>x.a),out=sum(fin,x=>x.b)
 const last3=fin.slice(-3),prev3=fin.slice(-6,-3)
 const docs=K('document'),expired=docs.filter(r=>r.date&&diff(r.date,t)<0&&open(r)),soon=docs.filter(r=>r.date&&diff(r.date,t)>=0&&diff(r.date,t)<=60)
 const monthlySpend=out/12||0,emergency=sum(K('account').filter(r=>/emergency/i.test(d(r,'atype'))||/emergency|essentials/i.test(r.title)),r=>num(d(r,'balance')))
 const meds=all.filter(r=>specOf(r)?.v==='meds'&&d(r,'supply')!==''&&num(d(r,'supply'))<=7)
 const will=docs.some(r=>/will/i.test(d(r,'dtype')))
 const bene=[...groupBy(all.filter(r=>specOf(r)?.v==='beneficiary'),r=>d(r,'account'))].filter(([,a])=>sum(a,r=>num(d(r,'share')))!==100)
 const unins=K('asset').filter(r=>d(r,'insured')==='No')
 const high=all.filter(r=>specOf(r)?.v==='risk'&&d(r,'likelihood')==='High'&&d(r,'impact')==='High')
 const overdue=all.filter(r=>open(r)&&specOf(r)?.dated&&r.date&&r.date<t&&r.category!==99)
 const tasks=K('task'),done=sum(tasks,r=>num(d(r,'_done')))
 return {all,t,fin,inc,out,rate:inc?Math.round(100*(inc-out)/inc):0,last3:sum(last3,x=>x.b),prev3:sum(prev3,x=>x.b),docs,expired,soon,monthlySpend,emergency,cover:monthlySpend?emergency/monthlySpend:0,meds,will,bene,unins,high,overdue,tasks,done,nw:netWorth(all)}
}
function risks(m){
 const r=[]
 m.expired.forEach(x=>r.push({sev:3,t:x.title+' has expired',w:'Renew it or mark the replacement.',rec:x}))
 m.soon.slice(0,6).forEach(x=>r.push({sev:2,t:x.title+' expires '+rel(x.date,m.t),w:'Start the renewal now.',rec:x}))
 if(m.monthlySpend&&m.cover<3)r.push({sev:3,t:'Emergency fund covers '+m.cover.toFixed(1)+' months',w:'Aim for at least three months of spending.'})
 if(!m.will)r.push({sev:2,t:'No will recorded',w:'Add your wills under Legal and Compliance.'})
 m.bene.forEach(([k])=>r.push({sev:2,t:'Beneficiary shares for '+k+' do not add to 100%',w:'Review the designation.'}))
 m.meds.forEach(x=>r.push({sev:3,t:x.title+' is running low',w:'Arrange a refill.',rec:x}))
 m.unins.forEach(x=>r.push({sev:1,t:x.title+' is not insured',w:'Check cover for '+money(d(x,'value'))+'.',rec:x}))
 m.high.forEach(x=>r.push({sev:3,t:'Critical project risk: '+x.title,w:d(x,'mitigation')||'Add a mitigation plan.',rec:x}))
 if(m.overdue.length>5)r.push({sev:2,t:m.overdue.length+' items are past their date',w:'Close or reschedule them.'})
 return r.sort((a,b)=>b.sev-a.sev)
}
const riskRow=(x)=>`<button ${x.rec?`data-act="record" data-id="${x.rec.id}" data-cat="${x.rec.category}"`:'data-act="noop"'} class="${x.sev>=3?'bad':x.sev===2?'warn':''}"><time>${['','Low','Medium','High'][x.sev]}</time>${esc(x.t)}<em>${esc(x.w)}</em></button>`
function insights(m){
 const a=[]
 if(m.inc)a.push(`Over the last 12 months the family saved ${m.rate}% of income (${money(m.inc-m.out)}).`)
 if(m.prev3&&m.last3)a.push(`Spending over the last three months is ${m.last3>m.prev3?'up':'down'} ${Math.abs(Math.round(100*(m.last3-m.prev3)/m.prev3))}% on the three before.`)
 if(m.monthlySpend)a.push(`The emergency fund covers about ${m.cover.toFixed(1)} months of spending.`)
 a.push(`Net worth stands at ${money(m.nw.net)}: ${money(m.nw.assets)} in assets less ${money(m.nw.debt)} in debts.`)
 if(m.expired.length+m.soon.length)a.push(`${m.expired.length} document${m.expired.length===1?' has':'s have'} expired and ${m.soon.length} more expire within 60 days.`)
 if(m.done)a.push(`${m.done} household tasks have been marked done.`)
 const j=m.all.filter(r=>r.category===1&&r.feature==='Daily, weekly and monthly check-ins'&&num(r.data?.sat));if(j.length){const recent=j.slice().sort((x,y)=>x.date.localeCompare(y.date)).slice(-4);a.push(`Recent marriage check-ins rate satisfaction at ${(sum(recent,r=>num(r.data.sat))/recent.length).toFixed(1)} out of 5.`)}
 const pr=ofKind(m.all,'prayer');if(pr.length)a.push(`${pr.filter(r=>d(r,'answered')||r.status==='Complete').length} of ${pr.length} prayer requests are marked answered.`)
 return a
}
function INTEL(v,c){
 const m=metrics(c),t=c.today,all=m.all
 const note='<p class="wnote">Worked out on this device from the records you keep. Nothing is sent anywhere, and the wording comes from fixed rules rather than an AI service.</p>'
 const cat=n=>all.filter(r=>r.category===n)
 switch(v){
 case 'i-health':{const h=cat(6),k=n=>h.filter(r=>specOf(r).kind===n),appts=eventItems(k('event'),t,addDays(t,30))
  return tiles([[String(m.meds.length),'Medications running low',m.meds.length?'bad':'good'],[String(appts.length),'Appointments in 30 days'],[String(h.filter(r=>specOf(r).o.dl==='Next due'&&open(r)&&r.date&&r.date<=addDays(t,60)).length),'Screenings and jabs due in 60 days'],[money(sum(k('money').filter(r=>r.date>=addMonths(t,-12)),r=>num(d(r,'amount')))),'Health spending, 12 months']])
   +card('Upcoming appointments',agenda(appts,t,6))+card('Needs attention',attention(h,t).length?`<div class="wagenda">${attention(h,t).slice(0,8).map(r=>`<button data-act="record" data-id="${r.id}" data-cat="6">${esc(r.title)}<em>${esc(metaLine(specOf(r),r,t))}</em></button>`).join('')}</div>`:empty('Nothing flagged.'))}
 case 'i-review':{const y=t.slice(0,4),yr=all.filter(r=>(r.date||'').startsWith(y)),done=yr.filter(r=>r.status==='Complete')
  return tiles([[String(yr.length),'Records dated '+y],[String(done.length),'Completed','good'],[money(m.inc-m.out),'Saved over 12 months'],[String(m.overdue.length),'Still past due',m.overdue.length?'warn':'good']])
   +card('Records by category',bars(c.areas.map((a,i)=>[a.title,yr.filter(r=>r.category===i).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,10),x=>String(x)))+card('Recently completed',`<div class="wagenda">${done.sort((a,b)=>b.date.localeCompare(a.date)).slice(0,6).map(r=>`<button data-act="record" data-id="${r.id}" data-cat="${r.category}">${esc(r.title)}<em>${esc(c.areas[r.category].title)}</em></button>`).join('')}</div>`)}
 case 'i-finance':return tiles([[m.rate+'%','Savings rate'],[money(m.nw.net),'Net worth'],[money(m.nw.debt),'Debt','bad'],[m.cover?m.cover.toFixed(1)+' months':'—','Emergency cover',m.cover>=3?'good':'bad']])+card('Cash flow, last 12 months',cols(m.fin,['Income','Spending']))+netWorthView(m.nw)
 case 'i-goals':{const g=ofKind(all,'goal'),avg=g.length?Math.round(sum(g,r=>pct(num(d(r,'current')),num(d(r,'target'))))/g.length):0,strat=cat(0).filter(r=>r.m===12)
  return `<div class="wsplit">${ring(avg)}<div>${tiles([[String(g.length),'Measured goals'],[String(g.filter(r=>pct(num(d(r,'current')),num(d(r,'target')))>=100).length),'Reached','good'],[String(strat.length?Math.round(100*strat.filter(r=>r.status==='Complete').length/strat.length):0)+'%','Strategic plan complete']])}</div></div>`+card('All goals',bars(g.map(r=>[r.title,pct(num(d(r,'current')),num(d(r,'target')))]),x=>x+'%'))}
 case 'i-ops':{const h=cat(3),tk=h.filter(r=>specOf(r).kind==='task'||specOf(r).xkind==='task')
  return tiles([[String(m.done),'Tasks completed'],[String(tk.filter(open).length),'Open'],[String(tk.filter(r=>open(r)&&r.date<t).length),'Overdue',tk.some(r=>open(r)&&r.date<t)?'bad':'good'],[String(ofKind(all,'stock').filter(r=>d(r,'min')!==''&&num(d(r,'qty'))<=num(d(r,'min'))).length),'Items to restock']])+card('Open tasks by person',bars([...groupBy(m.tasks.filter(open),r=>d(r,'assignee')||r.owner)].map(([k,a])=>[k,a.length]),x=>x+' open'))}
 case 'i-relationship':{const j=cat(1).filter(r=>r.data?.sat).map(r=>({...r,rating:r.data.sat})),ms=monthsBack(12,t).map(x=>{const a=j.filter(r=>monthKey(r.date)===x.k);return {l:x.l,a:a.length?sum(a,r=>num(r.rating))/a.length:0}})
  return tiles([[String(cat(1).length),'Entries this portal holds'],[j.length?(sum(j,r=>num(r.rating))/j.length).toFixed(1):'—','Average rating (1-5)'],[String(cat(1).filter(r=>monthKey(r.date)===monthKey(t)).length),'Entries this month']])+card('Average rating by month',cols(ms,['Rating'],x=>x.toFixed(1)))+'<p class="wnote">Only counts and ratings are used. Private notes are never read here.</p>'}
 case 'i-spiritual':{const p=ofKind(cat(5),'prayer'),mins=cat(5).filter(r=>specOf(r).o.sum==='hours')
  return tiles([[String(p.filter(r=>!d(r,'answered')&&!specOf(r).o.ans&&r.status!=='Complete').length),'Open prayer requests'],[String(p.filter(r=>d(r,'answered')||specOf(r).o.ans||r.status==='Complete').length),'Answered','good'],[String(Math.round(sum(mins,r=>num(d(r,'hours'))))),'Service hours per month'],[String(cat(5).filter(r=>specOf(r).kind==='event'&&r.date>=t&&open(r)).length),'Upcoming prayer and fasting dates']])+card('Where the family serves',bars(mins.map(r=>[r.title,num(d(r,'hours'))]),x=>x+' h'))}
 case 'i-time':return VIEWS.timebalance({kind:'event',o:{},fields:[],def:{}},cat(8).filter(r=>specOf(r).kind==='event'),c)
 case 'i-projects':{const pr=ofKind(all,'project'),b=sum(pr,r=>num(d(r,'budget'))),s=sum(pr,r=>num(d(r,'spent')))
  return tiles([[String(pr.length),'Projects'],[String(pr.filter(open).length),'Active'],[money(s)+' / '+money(b),'Spent / budget',s>b?'bad':''],[String(pr.filter(r=>open(r)&&r.date&&r.date<t).length),'Behind schedule']])+card('Progress',bars(pr.map(r=>[r.title,num(d(r,'progress'))]),x=>x+'%'))}
 case 'i-risk':{const r=risks(m);return tiles([[String(r.filter(x=>x.sev>=3).length),'High',r.some(x=>x.sev>=3)?'bad':'good'],[String(r.filter(x=>x.sev===2).length),'Medium'],[String(r.filter(x=>x.sev===1).length),'Low']])+card('Vulnerabilities found',r.length?`<div class="wagenda">${r.map(riskRow).join('')}</div>`:empty('No gaps found.'))+note}
 case 'i-obligations':{const to=addDays(t,45),o=all.filter(r=>open(r)&&specOf(r)?.dated&&r.date&&r.date>=t&&r.date<=to&&r.category!==99&&specOf(r).kind!=='event').sort((a,b)=>a.date.localeCompare(b.date))
  return tiles([[String(o.length),'Obligations in 45 days'],[money(sum(o.filter(r=>['bill','entry'].includes(specOf(r).kind)),r=>num(d(r,'amount'))||num(d(r,'fee'))||num(d(r,'cost'))||0)),'With a known cost']])+card('Everything due',o.length?`<div class="wagenda">${o.slice(0,25).map(r=>`<button data-act="record" data-id="${r.id}" data-cat="${r.category}"><time>${fd(r.date)}</time>${esc(r.title)}<em>${esc(c.areas[r.category].title)} · ${rel(r.date,t)}</em></button>`).join('')}</div>`:empty('Nothing due.'))}
 case 'i-resources':{const sp=new Map();ofKind(all,'money').filter(r=>!isInc(r)&&r.date>=addMonths(t,-12)).forEach(r=>{const k=c.areas[r.category].title;sp.set(k,(sp.get(k)||0)+num(d(r,'amount')))})
  const pay=sum(all.filter(r=>specOf(r)?.o.sum==='wage'),r=>num(d(r,'wage')))
  return tiles([[money(m.out),'Spent in 12 months'],[money(pay),'Household staff per month'],[money(sum(ofKind(all,'bill').filter(open),r=>num(d(r,'amount'))*(FACT[d(r,'cad')||'Monthly']||1))),'Recurring bills per month']])+card('Spending by category',bars([...sp].sort((a,b)=>b[1]-a[1]),money))}
 case 'i-insights':return card('What the records say',`<ul class="winsights">${insights(m).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`)+note
 case 'i-recs':{const r=risks(m).slice(0,8);return card('Do these next',`<ol class="worder">${r.map(x=>`<li>${riskRow(x)}</li>`).join('')||'<li>Nothing urgent. Keep recording.</li>'}</ol>`)+note}
 case 'i-annual':return `<button class="wcopy" data-act="print">Print or save as PDF</button><div class="wreport"><h4>${esc(c.household||'Family')} · Annual report ${t.slice(0,4)}</h4>`+tiles([[money(m.nw.net),'Net worth'],[m.rate+'%','Savings rate'],[String(m.overdue.length),'Items past due'],[String(m.expired.length+m.soon.length),'Documents to renew']])+card('What happened',`<ul class="winsights">${insights(m).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`)+card('Cash flow',cols(m.fin,['Income','Spending']))+card('To address',`<div class="wagenda">${risks(m).slice(0,6).map(riskRow).join('')}</div>`)+scorecards(c)+'</div>'
 }
 return ''
}

// ---------- extension points for Family Governance ----------
export const hooks={}
export {esc,tiles,card,bars,meter,ring,empty,badge,fd,rel,addDays,pct,cols,spark,groupBy,uniq,sum,open,monthKey,wd,monthsBack}
