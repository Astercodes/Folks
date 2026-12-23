import {relationshipTools,nextDate} from './relationship.js'
import './marviews.js'
import './finviews.js'
import './finviews2.js'
import './opsviews.js'
import './spiviews.js'
import './hviews.js'
import './nviews.js'
import './cviews.js'
import './hrviews.js'
import './dviews.js'
import './sfviews.js'
import './lviews.js'
import './pviews.js'
import './xviews.js'
import './qviews.js'
import './tviews.js'
import './uviews.js'
import './wviews.js'
import './zviews.js'
import './bviews.js'
import {workspace} from './lens.js'
import {GOV,govCatalog,govFeatureSpec,MAR_ACCESS,FIN_ACCESS,SPI_ACCESS,HEALTH_ACCESS,FOOD_ACCESS,CAL_ACCESS,HR_ACCESS,DOC_ACCESS,SAFE_ACCESS,LEGAL_ACCESS,PROJ_ACCESS,EXT_ACCESS,HOSP_ACCESS,TRAV_ACCESS,CULT_ACCESS,PCW_ACCESS,PROP_ACCESS,BIRTH_ACCESS} from './govdefs.js'
const ACCESS=[null,MAR_ACCESS,FIN_ACCESS,null,PROP_ACCESS,SPI_ACCESS,HEALTH_ACCESS,FOOD_ACCESS,CAL_ACCESS,HR_ACCESS,DOC_ACCESS,SAFE_ACCESS,LEGAL_ACCESS,PROJ_ACCESS,EXT_ACCESS,HOSP_ACCESS,TRAV_ACCESS,CULT_ACCESS,PCW_ACCESS,BIRTH_ACCESS]
import {TEMPLATES,lines as glines} from './govviews.js'
import {hooks,specOf,specFor,fieldInputs,readData,steps,stepsText,metaLine,badgeFor,actionsFor,applyAction,moduleView,categoryView,num,dv} from './workbench.js'
import {rateTable} from './currency.js'
import {ICON,HUE,ART} from './icons.js'
export function portal(vault,{artwork,num,ids,lock,demoHousehold}){

const catalog=areas.map((area,index)=>index<4||index===5||index===6||index===7||index===8||index===9||index===10||index===11||index===12||index===13||index===14||index===15||index===16||index===17||index===18||index===19||index===4?govCatalog(index).map((m,k)=>({...m,spec:{...m.spec,m:k}})):area.features.map((title,m)=>({title,prompt:title,features:[title],spec:specFor(index,m)})))
if(demoHousehold)vault=demoHousehold(catalog)
const demo=vault.demo===true
let year=''
let modules=catalog[0],expanded=-1
const panel=document.createElement('section')
panel.id='governance'
panel.setAttribute('aria-label','Family administration categories')
panel.tabIndex=-1
const inside=s=>panel.querySelector(s)
const safe=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const day=offset=>{
 const d=new Date()
 d.setDate(d.getDate()+offset)
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
let category=0, section=-1, role='Admin'
let view={status:'',who:'',sort:'auto'},weekOffset=0,reviewYear=''
const everything=()=>records.map((h,id)=>({...h.at(-1),id,date:recDate(h)})).filter(allowed)
const memberNames=()=>{if(PC(category))return [...pset(),...(FAM(category)?[]:['Both'])];const n=new Set(people().map(p=>p.name));records.forEach(h=>{const r=h.at(-1);if(r.owner&&r.owner!=='Unassigned')n.add(r.owner);const s=specOf({...r,id:0});s?.fields.forEach(f=>{if(f.t==='member'&&r.data?.[f.k])n.add(r.data[f.k])})});return [...n].slice(0,16)}
const DEFAULT_PEOPLE=[{name:'Kemi',role:'Parent',vote:true},{name:'Dami',role:'Parent',vote:true},{name:'Amara',role:'Teen',vote:true},{name:'Tobi',role:'Child',vote:false},{name:'Grandma Sade',role:'Elder',vote:true},{name:'Grandpa Femi',role:'Elder',vote:true},{name:'Kunle',role:'Child',vote:false},{name:'Ife',role:'Child',vote:false}]
const pset=()=>FAM(category)?familyPeople().map(p=>p.name):partners()
const partners=()=>vault.data.partners?.length===2?vault.data.partners:demo?['Kemi','Dami']:['Me','My spouse']
const familyPeople=()=>vault.data.members?.length?vault.data.members:demo?DEFAULT_PEOPLE:[{name:'Me',role:'Head of household',vote:true}]
const people=()=>FAM(category)?familyPeople():PC(category)?partners().map(name=>({name,role:'Spouse',vote:true})):familyPeople()
let viewer=''
const who=()=>vault.me&&pset().includes(vault.me)?vault.me:viewer&&pset().includes(viewer)?viewer:pset()[0]
const FAM=n=>n===4||n===19||n===18||n===17||n===16||n===5||n===6||n===7||n===8||n===9||n===10||n===11||n===12||n===13||n===14||n===15
const GC=n=>n<4||FAM(n)
const PC=n=>n===1||n===2||FAM(n)
const WB=n=>n>3&&!FAM(n)
const dashIndex=()=>Math.max(0,modules.findIndex(m=>/dashboard$/.test(m.spec.view||'')))
const sameN=(a,b)=>String(a||'').toLowerCase()===String(b||'').toLowerCase()
const ctx=()=>{const p=people();hooks.setPeople(p);return {people:p,viewer:who(),cat:category,reviewYear,today:day(0),everything:everything(),members:memberNames(),areas,household:vault.data.household,pregPause:!!vault.data.settings?.pregPause,weekOffset,titleOf:(c,m)=>catalog[c]?.[m]?.title||''}}
const records=vault.data.records
const couple=relationshipTools({safe,rows,day,vault})
const mineR=r=>!r.owner||['Both','Unassigned'].includes(r.owner)||sameN(r.owner,who())
const guardianCan=r=>{if(r.category!==6&&r.category!==7&&r.category!==8&&r.category!==10&&r.category!==11&&r.category!==12&&r.category!==13&&r.category!==14&&r.category!==15&&r.category!==16&&r.category!==17&&r.category!==18&&r.category!==19&&r.category!==4)return false;const P=familyPeople(),v=P.find(p=>sameN(p.name,who()));if(!v||!/parent|head/i.test(v.role))return false;const o=P.find(p=>sameN(p.name,r.owner));if(!o)return false;if(/child/i.test(o.role))return true;if(/teen/i.test(o.role))return !specOf({...r,id:0})?.o?.sens;return false}
const calHidden=r=>{if(r.category!==8)return false;const v=r.data?.visible;if(!v||v==='Whole family'||mineR(r))return false;const P=familyPeople(),me=P.find(p=>sameN(p.name,who())),par=me&&/parent|head/i.test(me.role);if(v==='Parents only')return !par;const raw=[r.data.who,r.data.with,r.data.child,r.data.driver].join(',');return !(par||new RegExp('\\b'+who().replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b','i').test(raw))}
const hrParent=()=>{const me=familyPeople().find(p=>sameN(p.name,who()));return me?/parent|head/i.test(me.role):role==='Admin'}
const hrConf=r=>r.category===9&&govFeatureSpec(r.m,r.feature,9)?.o?.conf==='1'
const prjConf=r=>(r.category===4||(r.category>=13&&r.category<=19))&&govFeatureSpec(r.m,r.feature,r.category)?.o?.conf==='1'
const legConf=r=>r.category===12&&govFeatureSpec(r.m,r.feature,12)?.o?.conf==='1'
const secConf=r=>r.category===11&&govFeatureSpec(r.m,r.feature,11)?.o?.conf==='1'
function allowed(r){if(r.category===4||(r.category>=13&&r.category<=19)){if(prjConf(r)&&!hrParent()&&!mineR(r))return false;return r.access==='Together'||mineR(r)||guardianCan(r)}
if(r.category===12){if(legConf(r)&&!hrParent()&&!mineR(r))return false;return r.access==='Together'||mineR(r)||guardianCan(r)||(hrParent()&&!mineR(r)&&legConf(r)&&r.access==='Private'&&!/Grandpa|Grandma/.test(r.owner||''))}if(r.category===11){if(secConf(r)&&!hrParent())return false;return r.access==='Together'||mineR(r)||guardianCan(r)}if(r.category===9)return hrParent()||!hrConf(r);if(calHidden(r))return false;return PC(r.category)?r.access==='Together'||mineR(r)||guardianCan(r):role==='Admin'||r.access!=='Private'}
function editable(r){if(r.category===4||(r.category>=13&&r.category<=19))return mineR(r)||guardianCan(r)||hrParent();
if(r.category===9)return hrParent();if(r.category===11)return mineR(r)||guardianCan(r)||(hrParent()&&r.access==='Together');if(r.category===12)return mineR(r)||guardianCan(r)||(hrParent()&&legConf(r)&&!/Grandpa|Grandma/.test(r.owner||''));return PC(r.category)?mineR(r)||guardianCan(r):role==='Admin'||r.access==='Can edit'}
const REC=['k_sched','d_sched','ms_anniv','ms_remind','p_remind','cm_remind']
const recDate=h=>{const r=h.at(-1);if(r.category!==1||r.status==='Complete'||!r.data?.freq)return r.date;const f=specOf({...r,id:0})?.form;return REC.includes(f)?nextDate(r.date,({Annual:'Yearly',Yearly:'Yearly',Monthly:'Monthly',Weekly:'Weekly',Daily:'Daily'})[r.data.freq]||'Once',day(0)):r.date}
const visibleRecords=()=>records.map((h,id)=>({...h.at(-1),id,date:recDate(h)})).filter(r=>(r.category??0)===category&&allowed(r)&&(!year||r.date?.startsWith(year))).sort((a,b)=>b.time-a.time)
const openRecords=()=>visibleRecords().filter(r=>r.status!=='Complete')
const lead=()=>[3,7,14,30].includes(Number(vault.data.settings?.lead))?Number(vault.data.settings.lead):7
const reminders=()=>openRecords().filter(r=>!(r.category===19&&vault.data.settings?.pregPause)).filter(r=>r.remind&&r.date&&r.date<=day(lead())).sort((a,b)=>a.date.localeCompare(b.date))
function route(n,i){
 return '#area-'+(n+1)+(i>=0?'/feature-'+(i+1):'')
}
function enterArea(n,i=-1,mode='push'){
 const landing=i===-1;if(landing&&catalog[n]?.length)i=0
 if(saving||changed&&inside('#gedit')&&!confirm('Discard unsaved record changes?'))return false
 changed=false
 if(n!==category)year=""
 if(n!==category||i!==section){view={status:'',who:'',sort:'auto'};weekOffset=0}
 category=n
 if(n===1)role='Admin'
 modules=catalog[n]
 section=i
 expanded=mode==='initial'&&landing?-1:n
 if(drawer.open)drawer.close()
 sidebar.querySelector('#setLink')?.removeAttribute('aria-current')
 sidebar.querySelector('#dirLink')?.removeAttribute('aria-current')
 search.value=''
 filter()
 paint()
 const current=rail.querySelector('[aria-current]')||rail.querySelector('[data-category="'+n+'"]')
 if(!mobile.matches)current?.scrollIntoView({block:'nearest'})
 panel.focus({preventScroll:true})
 document.title=(modules[i]?.title||areas[n].title)+' · Clanor'
 const path=route(n,i)
 if(mode==='initial')history.replaceState(null,'',path)
 else if(location.hash!==path)history.pushState(null,'',path)
 return true
}
function followLocation(mode){
 if(location.hash==='#directory'){showDirectory();return}
 if(location.hash==='#settings'){showSettings();return}
 const match=location.hash.match(/^#area-(\d+)(?:\/feature-(\d+))?$/)
 const n=Number(match?.[1])-1,i=Number(match?.[2])-1
 if(mode!=='initial'&&!catalog[n]){lock();return}
 const target=catalog[n]?n:0
 if(!enterArea(target,catalog[target][i]?i:-1,mode))history.replaceState(null,'',route(category,section))
}
const options=(values,current)=>values.map(x=>`<option ${x===current?'selected':''}>${safe(x)}</option>`).join('')
const icon=(d)=>`<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`
const searchIcon=icon('M19 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6')
const bell=icon('M4 17h16l-2-4V9a6 6 0 1 0-12 0v4ZM10 20q2 3 4 0')
const report=icon('M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5')
function paint(){
 const area=areas[category]
 panel.style.setProperty("--h",HUE[category]??270);panel.innerHTML=`<div class="gscroll"><div class="gbanner" style="--h:${HUE[category]??270}"><div><small>${PC(category)?`Family portal · ${modules.length} sections · private by default`:category?'Family administration':'Family portal · 14 sections'}</small><h2>${area.title}</h2><p>${area.description}</p></div>${bannerArt(ART[category]?`images/${ART[category]}.svg`:'')}</div>
 <div class="gtools">
 <div class="gsearch">${searchIcon}<input type="search" placeholder="Search this category" aria-label="Search this category" id="gquery"></div>
 ${category===0?'<button data-act="members" class="pairBtn">Family members</button>':''}${PC(category)?`<label class="gviewer">Viewing as <select id="gviewer" aria-label="Viewing as"${vault.me?' disabled':''}>${options(pset(),who())}</select></label>${FAM(category)?'':'<button data-act="partners" class="pairBtn">Partners</button>'}${category===1?'<button data-act="together" class="pairBtn">View together</button>':''}`:` <select id="grole" title="Simulate a member’s view" aria-label="Preview role">${options(['Admin','Member'],role)}</select>`}
 ${demo?`<select id="demoYear" aria-label="Filter by year"><option value="">All years</option>${Array.from(new Set(records.filter(h=>h.at(-1).category===category).map(h=>h.at(-1).date.slice(0,4)).filter(Boolean))).sort().reverse().map(y=>`<option ${year===y?'selected':''}>${y}</option>`).join('')}</select>`:''}
 <button data-act="alerts" aria-label="Reminders" title="Reminders">${bell}<b>${reminders().length}</b></button>
 <button data-act="export" aria-label="Export report" title="Export report">${report}</button></div>
 <div class="gbody"><div id="gcontent"></div><p class="gnote">${demo?'Fictional household · Changes reset on refresh. Use sample information only.':PC(category)?'Private by default. Each person sees their own entries and anything others have chosen to share. Saved on this device. Reminders appear here only.':'Saved on this device. Member view simulates permissions. Reminders appear here only.'}</p></div></div>`
 show(section)
}
const KL={money:'ledger',budget:'budget',account:'balances',debt:'debt planner',holding:'portfolio',bill:'bills',goal:'goals',task:'tasks',event:'calendar',contact:'directory',document:'documents',asset:'register',stock:'inventory',journal:'journal',prayer:'prayer list',project:'projects',mealplan:'week planner',trip:'trips',kin:'relatives',entry:'tracker',report:'live report'}
const kindLabel=sp=>sp?KL[sp.kind]||'':''
function card(i){
 const m=modules[i]
 return `<button class="gcard" data-act="module" data-id="${i}"><span>${num(i+1)}</span><div>${m.title}<em>${WB(category)?visibleRecords().filter(r=>r.m===i).length+' records · '+kindLabel(m.spec):category<4?m.features.length+' features · '+visibleRecords().filter(r=>r.m===i).length+' records':m.features.length+' features'}</em></div><b>↗</b></button>`
}
function rows(entries){
 const t=day(0),cx=ctx()
 return entries.map(r=>{
 const sp=specOf(r)
 const meta=sp?safe(metaLine(sp,r,t)):safe(r.owner||'Unassigned')+' · '+(r.date||'No date')
 const acts=sp?actionsFor(sp,r,t,cx).filter(a=>editable(r)||a.any).map(a=>`<button class="gq ${a.tone||''}" data-act="quick" data-id="${r.id}" data-q="${safe(a.a)}">${safe(a.label)}</button>`).join(''):''
 return `<div class="grow"><button class="gmain" data-act="record" data-id="${r.id}" data-cat="${r.category??0}"><div>${safe(r.title)}<em>${meta}</em></div>${sp?badgeFor(sp,r,t):`<span>${r.status}</span>`}</button>${acts?`<div class="gqs">${acts}</div>`:''}</div>`}).join('')||'<p>No records here yet.</p>'
}
function sortRows(sp,list){
 const a=list.slice(),by=view.sort==='auto'?(sp?.dated?'date':'recent'):view.sort
 if(by==='title')return a.sort((x,y)=>x.title.localeCompare(y.title))
 if(by==='date')return a.sort((x,y)=>(x.status==='Complete')-(y.status==='Complete')||(x.date||'9').localeCompare(y.date||'9'))
 if(by==='newest')return a.sort((x,y)=>(y.date||'').localeCompare(x.date||''))
 return a.sort((x,y)=>y.time-x.time)
}
function toolbar(sp,list){
 const who=[...new Set(list.map(r=>sp.fields.filter(f=>f.t==='member').map(f=>r.data?.[f.k]).find(Boolean)||r.owner).filter(x=>x&&x!=='Unassigned'))]
 return `<div class="gfilters"><select id="vstatus" aria-label="Status"><option value="">All records</option><option ${view.status==='open'?'selected':''} value="open">Open</option><option ${view.status==='done'?'selected':''} value="done">Complete</option></select>${who.length>1?`<select id="vwho" aria-label="Person"><option value="">Everyone</option>${who.map(w=>`<option ${view.who===w?'selected':''}>${safe(w)}</option>`).join('')}</select>`:''}<select id="vsort" aria-label="Sort"><option value="auto">Smart order</option>${[['date','Date, soonest first'],['newest','Date, newest first'],['recent','Recently edited'],['title','Title A–Z']].map(([k,l])=>`<option value="${k}" ${view.sort===k?'selected':''}>${l}</option>`).join('')}</select></div>`
}
function filtered(sp,list){
 return sortRows(sp,list.filter(r=>(!view.status||(view.status==='open')===(r.status!=='Complete'))&&(!view.who||[r.owner,...sp.fields.filter(f=>f.t==='member').map(f=>r.data?.[f.k])].includes(view.who))))
}
function familyHistory(){
 const all=visibleRecords(),pending=openRecords()
 const due=pending.slice().sort((a,b)=>a.date.localeCompare(b.date))
 const historic=all.filter(r=>r.status==='Complete')
 const chapter=year?vault.years[Number(year)-vault.base]:vault.highlights[category]
 return `<div class="familyStory"><small>${year||vault.base+' – '+(vault.base+4)} · Fictional family</small>
 <h3>${chapter?.[0]||'Looking ahead'}</h3>
 <p>${chapter?.[1]||'New commitments the family is preparing for.'}</p>
 <div><strong>${all.length} records</strong><span>${historic.length} complete</span><span>${pending.length} open</span></div></div>
 ${due.length?'<h4>Needs attention</h4>'+rows(due.slice(0,3)):''}
 ${historic.length?'<h4>From the archive</h4>'+rows(historic.slice(0,3)):''}`
}
function show(i){
 section=i
 const main=inside('#gcontent')
 if(i===-1)main.innerHTML=(GC(category)?moduleView(modules[dashIndex()].spec,[],ctx()):`<div class="wb">${categoryView(category,visibleRecords(),ctx())}</div>`)+(demo&&WB(category)?familyHistory():'')+`<div class="gtitle"><h3>${WB(category)?"Features":category===2?"Financial modules":category?"Marriage modules":"Governance modules"}</h3><small>01 — ${num(modules.length)}</small></div><div class="ggrid">${modules.map((_,j)=>card(j)).join('')}</div>`
 else if(i===-2)main.innerHTML=back()+`<h3>Reminders</h3><p>Overdue or due within seven days</p>`+rows(reminders())
 else{
 const m=modules[i]
 const extras=GC(category)?moduleView(m.spec,visibleRecords().filter(r=>r.m===i),ctx()):''
 main.innerHTML=`<small>${areas[category].title}</small><h3>${m.title}</h3>${extras}
 ${GC(category)?featureSections(i,m):''}<div class="gtitle" ${GC(category)?'hidden':''}><h4>${WB(category)?(m.spec.v?.startsWith('i-')?'Notes':'Entries'):'Records'}</h4>${role==='Admin'&&!(category>1&&m.spec.v?.startsWith('i-'))?`<button class="gprimary" data-act="new">＋ ${category>1?'Add':'New'} ${category>1?'entry':'record'}</button>`:''}</div>
 ${WB(category)?`<div class="wb">${moduleView(m.spec,visibleRecords().filter(r=>r.m===i),ctx())}</div>${m.spec.v?.startsWith('i-')?'':toolbar(m.spec,visibleRecords().filter(r=>r.m===i))}`:''}${GC(category)?'':rows(filtered(m.spec,visibleRecords().filter(r=>r.m===i)))}
 <button class="gnext" data-act="module" data-id="${(i+1)%modules.length}">Next · ${modules[(i+1)%modules.length].title} →</button>`
 }
 inside('.gscroll').scrollTop=0
}
function featureSections(i,m){
 if(/dashboard$/.test(m.spec.view||''))return `<div class="gtitle"><h4>Recent activity</h4></div>${rows(visibleRecords().sort((a,b)=>b.time-a.time).slice(0,12))}`
 const recs=visibleRecords().filter(r=>r.m===i)
 const t=day(0),cx=ctx()
 const deps={status:r=>{const sp=specOf(r);return sp?hooks.status(sp,r,t):null},meta:r=>{const sp=specOf(r);return sp?metaLine(sp,r,t):(r.owner||'')},acts:r=>{const sp=specOf(r);const ac=sp?actionsFor(sp,r,t,cx).filter(a=>editable(r)||a.any):[];return ac.length?`<div class="gqs">${ac.map(a=>`<button class="gq ${a.tone||''}" data-act="quick" data-id="${r.id}" data-q="${safe(a.a)}">${safe(a.label)}</button>`).join('')}</div>`:''}}
 return `<div class="gtitle"><h4>Feature workspaces</h4><small>${m.features.length} features</small></div>`+m.features.map((f,k)=>{const a=recs.filter(r=>r.feature===f).sort((x,y)=>y.time-x.time)
  const L=workspace({spec:govFeatureSpec(i,f,category),recs:a,t,deps})
  return `<details class="wfeat lx lx-${L.kind}" ${a.length?'open':''}><summary><i class="lx-ic">${L.svg}</i><span>${num(k+1)}</span><strong>${f}</strong><small>${L.head||''}</small>${role==='Admin'||category===1?`<button class="gq go" data-act="new" data-id="${k}">＋ ${L.add}</button>`:''}</summary><div class="lx-body">${L.body}</div></details>`}).join('')
}
function back(){return '<button class="gback" data-act="back">← Back to the module</button>'}
function record(id,featureIndex=0){
 const h=records[id]||[]
 const sp0=WB(category)?modules[section]?.spec:GC(category)?govFeatureSpec(section,modules[section]?.features[featureIndex],category):null
 const r=h.at(-1)||{m:section,title:'',notes:'',owner:PC(category)?who():'',access:category===0||category===3?'Can view':PC(category)?(vault.data.settings?.privateFirst?'Private':(sp0?.o?.access||ACCESS[category][section]||'Private')):'Private',status:sp0&&WB(category)?(sp0.o.ans?'Complete':'Active'):'Draft',remind:sp0?!!sp0.dated:true,files:[],data:{},__new:true,date:'',feature:GC(category)?modules[section]?.features[featureIndex]:undefined}
 if(r.__new&&window.cklanPrefill&&window.cklanPrefill.m===section){const p=window.cklanPrefill;window.cklanPrefill=null;r.title=p.title||'';r.data={...(r.data||{}),...p.data}}
 if(!allowed(r)||(!h.length&&role!=='Admin'))return
 const m=modules[r.m],edit=editable(r)
 let sp=WB(category)?m.spec:GC(category)?govFeatureSpec(r.m,r.feature||m.features[featureIndex],category):null
 inside('#gcontent').innerHTML=back()+`<small>${m.title}</small><h3>${h.length?'Record details':'New record'}</h3>
 ${demo?'<p class="demoTag">Demo only · Use fictional details. Refresh to reset.</p>':""}<form id="gedit"><fieldset ${edit?'':'disabled'}>
 ${sp&&WB(category)?`<input type="hidden" name="feature" value="${safe(r.feature||m.features[0])}">`:`<label>Feature<select name="feature">${options(m.features,r.feature||m.features[featureIndex])}</select></label>`}
 <label>Title<input name="title" maxlength="120" required pattern=".*\\S.*" placeholder="${m.prompt}" value="${safe(r.title)}"></label>
 ${sp?`<div class="wfields">${fieldInputs(sp,r,memberNames())}</div>`:''}${GC(category)&&sp?.sg&&h.length?`<div class="wsigs">${glines(r,'_sigs').map(x=>`<div class="wsig ok"><span>${safe(x[0])}</span><b>${safe(x[1])}</b><small>${x[2]}</small></div>`).join('')}</div>`:''}<label>Notes<textarea name="notes" rows="6" placeholder="Add details">${safe(r.notes)}</textarea></label>
 <div class="ggrid">${PC(category)?`<label>Whose entry<select name="owner" ${r.__new||editable(r)?'':'disabled'}>${options(memberNames(),r.owner||who())}</select></label>`:`<label>Responsible member<input name="owner" value="${safe(r.owner)}"></label>`}
 <label>${sp?safe(sp.dl):'Due or review date'}<input type="date" name="date" value="${r.date||''}"></label>
 <label>Status<select name="status">${options(['Draft','In review','Active','Complete'],r.status)}</select></label>
${PC(category)?`<label>Visibility<select name="access">${[['Private','Private · only me'],['Together',FAM(category)?'Shared with the family':'Shared with my spouse']].map(([v,l])=>`<option value="${v}" ${r.access===v?'selected':''}>${l}</option>`).join('')}</select></label>`:` <label>Member access<select name="access" ${role==='Admin'?'':'disabled'}>${options(['Private','Can view','Can edit'],r.access)}</select></label>`}</div>
 ${PC(category)?`<div class="privacyBox"><strong>${r.access==='Together'?'Shared with '+(FAM(category)?'the family':'your spouse')+'':'Private by default'}</strong><p>${r.access==='Together'?(FAM(category)?'The family can read this entry.':'Your spouse can read this entry.')+' Change visibility to Private and save to withdraw it.':'Only you can see this entry. Choose '+(FAM(category)?'Shared with the family':'Shared with my spouse')+' when you want them to read it. Attachments and revision history stay with you.'}</p></div>`:''}
 ${!sp||sp.dated?`<label class="gtick"><input type="checkbox" name="remind" ${r.remind?'checked':''}> Remind me ${lead()} days before the date</label>`:''}
 ${edit?'<label>Attach documents · 5 MB per save<input type="file" name="files" multiple></label>':''}
 </fieldset>${r.files.map((f,j)=>`<button type="button" data-act="download" data-id="${j}">↓ ${safe(f.name)}</button>`).join('')}
 <div class="gtitle">${edit?'<button class="gprimary">Save record</button>':''}<button type="button" data-act="module" data-id="${r.m}">Return to section</button></div></form>
 ${h.length?'<h4>Revision history</h4>':''}${h.map((v,j)=>role!=='Admin'&&v.access==='Private'?'':`<details><summary>Version ${j+1} · ${new Date(v.time).toLocaleString()}</summary><p>${safe(v.title)} · ${v.status} · ${safe(v.owner)} · ${v.date||'Undated'} · ${v.access}</p><pre>${safe([v.questions,v.notes,v.rating?`Rating: ${v.rating}/5`:"",v.repeat].filter(Boolean).join("\n"))}</pre></details>`).reverse().join('')}`
 inside('.gscroll').scrollTop=inside('.gbanner').offsetHeight
 const form=inside('#gedit')
 wireChecks(form)
 const sel=form.querySelector('select[name=feature]')
 if(sel&&GC(category))sel.onchange=()=>{sp=govFeatureSpec(r.m,sel.value,category);const box=form.querySelector('.wfields');box.innerHTML=fieldInputs(sp,{...r,data:{},__new:true},memberNames());wireChecks(form);form.querySelector('[name=date]').closest('label').firstChild.textContent=sp.dl;changed=true}
 form.querySelectorAll('[data-act="download"]').forEach(btn=>btn.onclick=()=>{const f=r.files[Number(btn.dataset.id)];download(new Blob([Uint8Array.from(atob(f.bytes),c=>c.charCodeAt(0))]),f.name)})
 form.onsubmit=async e=>{
 e.preventDefault();e.stopPropagation()
 if(!edit)return
 const data=new FormData(form)
 const v={...r,category,...Object.fromEntries([...data].filter(([k])=>!k.startsWith('d.'))),access:data.get('access')||r.access,time:Date.now(),remind:data.has('remind'),files:r.files.concat(data.getAll('files').filter(f=>f.name))}
 delete v.__new
 if(sp)v.data={...Object.fromEntries(Object.entries(r.data||{}).filter(([k])=>k.startsWith('_'))),...readData(sp,data)}
 const button=form.querySelector('.gprimary')
 if(saving)return
 saving=true;button.disabled=true;button.textContent='Saving…'
 try{
 const added=data.getAll('files').filter(f=>f.name)
 if(added.reduce((sum,f)=>sum+f.size,0)>5242880)throw Error('Use up to 5 MB of attachments per save.')
 v.files=r.files.concat(await Promise.all(added.map(async f=>{
 const bytes=new Uint8Array(await f.arrayBuffer())
 let str=''
 for(let j=0;j<bytes.length;j+=8192)str+=String.fromCharCode(...bytes.subarray(j,j+8192))
 return {name:f.name,bytes:btoa(str)}
 })))
 const fresh=!h.length
 if(fresh)records.push(h)
 h.push(v)
 try{await vault.save();changed=false}catch(err){h.pop();if(fresh)records.pop();throw err}
 if(year&&!v.date.startsWith(year))year=''
 section=r.m;expanded=category;filter();history.replaceState(null,'',route(category,section));paint()
 }catch(err){alert(err.message);button.disabled=false;button.textContent='Save record'}
 finally{saving=false}
 }
}
function wireChecks(form){
 form.querySelectorAll('.wcheck').forEach(box=>{
 const area=box.querySelector('textarea'),list=box.querySelector('.wcitems'),input=box.querySelector('input')
 let items=steps(area.value)
 const draw=()=>{
 area.value=stepsText(items)
 list.innerHTML=items.map((s,i)=>`<label class="wcrow"><input type="checkbox" data-i="${i}" ${s.done?'checked':''}> <span>${safe(s.text)}</span><button type="button" data-check="del" data-i="${i}" aria-label="Remove item">×</button></label>`).join('')
 }
 draw()
 const add=()=>{const v=input.value.trim();if(!v)return;items.push({done:false,text:v});input.value='';draw();changed=true}
 box.onclick=e=>{const b=e.target.closest('[data-check]');if(!b)return;e.preventDefault();if(b.dataset.check==='add')add();else{items.splice(Number(b.dataset.i),1);draw();changed=true}}
 box.onchange=e=>{if(e.target.dataset.i!==undefined&&e.target.type==='checkbox'){items[Number(e.target.dataset.i)].done=e.target.checked;area.value=stepsText(items);changed=true}}
 input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();add()}}
 })
}
const askForm=(title,fields)=>new Promise(res=>{
 const dlg=document.createElement('dialog');dlg.className='wask'
 const input=f=>f.type==='select'?`<select name="${f.k}">${f.options.map(o=>`<option>${safe(o)}</option>`).join('')}</select>`:`<input name="${f.k}" type="${f.type}" step="any" value="${safe(f.value??'')}" required>`
 dlg.innerHTML=`<form method="dialog"><h4>${safe(title)}</h4>${fields.map(f=>`<label>${safe(f.label)}${input(f)}</label>`).join('')}<div><button class="gprimary" value="ok">Confirm</button><button value="no" formnovalidate>Cancel</button></div></form>`
 panel.append(dlg);dlg.showModal()
 dlg.onclose=()=>{const ok=dlg.returnValue==='ok',v=Object.fromEntries([...dlg.querySelectorAll('[name]')].map(e=>[e.name,e.value]));dlg.remove();res(ok?v:null)}
})
const askBox=async(label,type,value)=>{const v=await askForm(label,[{k:'v',label,type,value}]);return v?v.v:null}
async function commitPatch(id,patch){
 if(saving)return
 const h=records[id],r=h.at(-1),v={...r,...patch,data:{...(r.data||{}),...(patch.data||{})},time:Date.now()}
 saving=true;h.push(v)
 try{await vault.save()}catch(err){h.pop();alert(err.message)}finally{saving=false}
 const top=inside('.gscroll').scrollTop;filter();paint();inside('.gscroll').scrollTop=top
}
async function quick(id,act){
 const r={...records[id].at(-1),id},sp=specOf(r)
 if(!sp)return
 const cx=ctx(),def=actionsFor(sp,r,day(0),cx).find(a=>a.a===act)
 let arg
 if(def?.ask){arg=await askBox(def.ask.label,def.ask.type,def.ask.value);if(arg===null)return}
 if(def?.form){arg=await askForm(def.form.title,def.form.fields);if(arg===null)return}
 const patch=applyAction(sp,r,act,arg,day(0),cx)
 if(patch.error){alert(patch.error);return}
 await commitPatch(id,patch)
}
async function manageMembers(){
 const list=people().map(p=>({...p}))
 const dlg=document.createElement('dialog');dlg.className='wask wmembers'
 const draw=()=>{dlg.innerHTML=`<form method="dialog"><h4>Family members</h4><p class="wnote">Members take part in votes, approvals, signatures and attendance. Only voting members count towards quorum and approval thresholds.</p>${list.map((p,i)=>`<div class="wmrow"><input data-i="${i}" data-k="name" value="${safe(p.name)}" aria-label="Name"><select data-i="${i}" data-k="role">${['Head of household','Parent','Teen','Child','Elder','Adviser'].map(r=>`<option ${r===p.role?'selected':''}>${r}</option>`).join('')}</select><label class="gtick"><input type="checkbox" data-i="${i}" data-k="vote" ${p.vote?'checked':''}> Votes</label><button type="button" data-rm="${i}" aria-label="Remove">×</button></div>`).join('')}<button type="button" id="addm" class="gq">＋ Add member</button><div><button class="gprimary" value="ok">Save</button><button value="no" formnovalidate>Cancel</button></div></form>`
  dlg.querySelectorAll('[data-k]').forEach(e=>e.oninput=e.onchange=()=>{list[e.dataset.i][e.dataset.k]=e.type==='checkbox'?e.checked:e.value})
  dlg.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{list.splice(Number(b.dataset.rm),1);draw()})
  dlg.querySelector('#addm').onclick=()=>{list.push({name:'',role:'Parent',vote:true});draw()}
 }
 draw();panel.append(dlg);dlg.showModal()
 dlg.onclose=async()=>{const ok=dlg.returnValue==='ok';dlg.remove();if(!ok)return;vault.data.members=list.filter(p=>p.name.trim()).map(p=>({...p,name:p.name.trim()}));try{await vault.save()}catch(e){alert(e.message)}paint()}
}
const AGE=dob=>{if(!dob)return null;const b=new Date(dob+'T12:00:00'),t=new Date();let a=t.getFullYear()-b.getFullYear();if(t<new Date(t.getFullYear(),b.getMonth(),b.getDate()))a--;return a}
const nextBday=dob=>{if(!dob)return null;const b=new Date(dob+'T12:00:00'),t=new Date(),T=new Date(t.getFullYear(),t.getMonth(),t.getDate(),12),n=new Date(t.getFullYear(),b.getMonth(),b.getDate(),12);if(n<T)n.setFullYear(t.getFullYear()+1);return Math.round((n-T)/864e5)}
const HUES=[300,85,140,330,200,45]
const initials=n=>String(n||'?').split(/\s+/).map(x=>x[0]).slice(0,2).join('').toUpperCase()
const avatar=(p,i,big)=>p.photo?`<img class="dpic ${big?'big':''}" src="${safe(p.photo)}" alt="${safe(p.name)}">`:`<span class="dpic ${big?'big':''}" style="background:linear-gradient(135deg,hsl(${HUES[i%HUES.length]},60%,30%),hsl(${HUES[(i+2)%HUES.length]},70%,45%))" aria-hidden="true">${safe(initials(p.name))}</span>`
const fmtDate=d=>d?new Date(d+'T12:00:00').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'}):''
function showDirectory(){
 category=-1;section=-1
 if(!rail.children.length)filter()
 document.title='Family directory · Clanor'
 sidebar.querySelector('#setLink')?.removeAttribute('aria-current')
 sidebar.querySelector('#dirLink')?.setAttribute('aria-current','page')
 rail.querySelectorAll('[aria-current]').forEach(e=>e.removeAttribute('aria-current'));rail.querySelectorAll('.active').forEach(e=>e.classList.remove('active'))
 if(drawer.open)drawer.close()
 const list=familyPeople(),q=(panel.querySelector('#dq')?.value||'').toLowerCase()
 const shown=list.map((p,i)=>({p,i})).filter(({p})=>!q||JSON.stringify({...p,photo:''}).toLowerCase().includes(q))
 const soon=list.map((p,i)=>({p,i,n:nextBday(p.dob)})).filter(x=>x.n!==null).sort((a,b)=>a.n-b.n).slice(0,3)
 const row=(l,v)=>v?`<div><dt>${l}</dt><dd>${safe(v)}</dd></div>`:''
 panel.innerHTML=`<div class="gscroll"><div class="gbanner"><div><small>Family portal · ${list.length} members</small><h2>Family directory</h2><p>Everyone in ${safe(vault.data.household||'the household')}, with the details the family needs close at hand.</p></div>${bannerArt('')}</div>
 <div class="gtools"><div class="gsearch">${searchIcon}<input type="search" placeholder="Search the directory" aria-label="Search the directory" id="dq" value="${safe(q)}"></div><button class="pairBtn" id="dadd">＋ Add member</button></div>
 <div class="gbody">${soon.length?`<div class="dbday"><b>Coming up</b>${soon.map(x=>`<span>${avatar(x.p,x.i)}${safe(x.p.name.split(' ')[0])} · ${x.n===0?'birthday today':x.n===1?'tomorrow':'in '+x.n+' days'} (turns ${AGE(x.p.dob)+(x.n===0?0:1)})</span>`).join('')}</div>`:''}
 <div class="dgrid">${shown.map(({p,i})=>{const a=AGE(p.dob);return `<article class="dcard">${avatar(p,i,1)}<div class="dtop"><h3>${safe(p.full||p.name)}</h3><span class="dtag">${safe(p.role||'Member')}</span>${p.relation?`<em>${safe(p.relation)}</em>`:''}</div>
 <dl>${row('Born',p.dob?fmtDate(p.dob)+(a!==null?' · age '+a:''):'')}${row('Phone',p.phone)}${row('Email',p.email)}${row('Address',p.address)}${row('School or work',p.work)}${row('Blood group',p.blood)}${row('Allergies and health',p.health)}${row('Emergency contact',p.emergency)}${row('Notes',p.notes)}</dl>
 <div class="dfoot">${p.vote?'<span class="dtag ok">Votes in family decisions</span>':'<span class="dtag">Does not vote</span>'}<button class="gq" data-edit="${i}">Edit</button></div></article>`}).join('')||'<p>No one matches that search.</p>'}</div>
 <p class="gnote">${demo?'Fictional household · Changes reset on refresh.':'Saved encrypted on this device. Photos are shrunk before saving.'}</p></div></div>`
 const dq=panel.querySelector('#dq')
 dq.oninput=()=>{const v=dq.value;showDirectory();const e=panel.querySelector('#dq');e.focus();e.setSelectionRange(v.length,v.length)}
 panel.querySelector('#dadd').onclick=()=>editMember(-1)
 panel.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>editMember(Number(b.dataset.edit)))
 if(location.hash!=='#directory')history.pushState(null,'','#directory')
}
function editMember(i){
 const list=familyPeople().map(p=>({...p})),p=i>=0?list[i]:{name:'',role:'Child',vote:false}
 const dlg=document.createElement('dialog');dlg.className='wask wmembers dedit'
 const f=(k,l,t='text')=>`<label>${l}<input name="${k}" type="${t}" value="${safe(p[k]||'')}"></label>`
 dlg.innerHTML=`<form method="dialog"><h4>${i>=0?'Edit '+safe(p.name):'Add a family member'}</h4>
 <div class="dphoto">${avatar(p,Math.max(i,0),1)}<label>Photo<input type="file" name="photo" accept="image/*"></label></div>
 <div class="dform">${f('name','Name used in the portal')}${f('full','Full name')}<label>Role<select name="role">${['Head of household','Parent','Teen','Child','Elder','Adviser'].map(r=>`<option ${r===p.role?'selected':''}>${r}</option>`).join('')}</select></label>${f('relation','Relationship (for example Mother)')}${f('dob','Date of birth','date')}${f('phone','Phone','tel')}${f('email','Email','email')}${f('address','Address')}${f('work','School or work')}${f('blood','Blood group')}${f('health','Allergies and health notes')}${f('emergency','Emergency contact')}<label>Notes<textarea name="notes" rows="2">${safe(p.notes||'')}</textarea></label><label class="gtick"><input type="checkbox" name="vote" ${p.vote?'checked':''}> Votes in family decisions</label></div>
 <div><button class="gprimary" value="ok">Save</button>${i>=0?'<button value="rm" formnovalidate class="gq">Remove</button>':''}<button value="no" formnovalidate>Cancel</button></div></form>`
 panel.append(dlg);dlg.showModal()
 dlg.onclose=async()=>{
  const act=dlg.returnValue,fd=new FormData(dlg.querySelector('form'));dlg.remove()
  if(act!=='ok'&&act!=='rm')return
  let next=list
  if(act==='rm'){if(!confirm('Remove '+p.name+' from the directory?'))return;next=list.filter((_,j)=>j!==i)}
  else{
   const name=String(fd.get('name')||'').trim();if(!name)return
   const m={...p,vote:fd.has('vote')};['name','full','role','relation','dob','phone','email','address','work','blood','health','emergency','notes'].forEach(k=>m[k]=String(fd.get(k)||'').trim())
   const file=fd.get('photo');if(file&&file.size){const ph=await shrink(file);if(ph)m.photo=ph}
   if(i>=0)next[i]=m;else next.push(m)
  }
  vault.data.members=next;try{await vault.save()}catch(e){alert(e.message)}
  dirCount();showDirectory()
 }
}

const CUR={USD:'$',NGN:'₦',GBP:'£',EUR:'€',CAD:'CA$'}
function applySettings(){
 const st=vault.data.settings||{}
 window.cklanCurrency=CUR[st.currency]||'$';window.cklanBase=st.currency||'USD';window.cklanRates=st.rates||{}
 document.documentElement.classList.toggle('bigtext',!!st.bigText)
 document.documentElement.classList.toggle('calm',!!st.calm)
}
function showSettings(){
 category=-1;section=-1
 if(!rail.children.length)filter()
 document.title='Settings · Clanor'
 sidebar.querySelector('#setLink')?.setAttribute('aria-current','page')
 sidebar.querySelector('#dirLink')?.removeAttribute('aria-current')
 rail.querySelectorAll('[aria-current]').forEach(e=>e.removeAttribute('aria-current'));rail.querySelectorAll('.active').forEach(e=>e.classList.remove('active'))
 if(drawer.open)drawer.close()
 const st=vault.data.settings||{},n=familyPeople().length,rc=records.length
 const sel=(k,opts,cur)=>`<select name="${k}">${opts.map(([v,l])=>`<option value="${v}" ${String(cur)===String(v)?'selected':''}>${l}</option>`).join('')}</select>`
 panel.innerHTML=`<div class="gscroll"><div class="gbanner"><div><small>Family portal</small><h2>Settings</h2><p>How ${safe(vault.data.household||'the household')} uses Clanor. Changes save as you make them.</p></div></div>
 <div class="gbody"><form id="sform" class="sgrid">
 <section class="scard"><h3>Household</h3><label>Household name<input name="household" maxlength="60" placeholder="Household name" value="${safe(vault.data.household||'')}"></label>
 <label>Household currency${sel('currency',Object.keys(CUR).map(k=>[k,k+' · '+CUR[k]]),st.currency||'USD')}</label><p class="gnote">Amounts show in this currency. Changing it relabels amounts already saved; it does not convert them.</p>
 <h4 class="srate">Exchange rates</h4><p class="gnote">Value of one unit in US dollars. When you enter an amount in another currency, it is converted into the household currency at these rates, and the original is kept on the record.</p>
 <div class="srates">${Object.keys(CUR).filter(k=>k!=='USD').map(k=>`<label>1 ${k}<input name="rate_${k}" type="number" step="any" min="0" value="${rateTable()[k]}"> USD</label>`).join('')}</div>
 </section>
 <section class="scard"><h3>Reminders</h3><label>Remind me before a due date${sel('lead',[[3,'3 days before'],[7,'7 days before'],[14,'14 days before'],[30,'30 days before']],st.lead||7)}</label><p class="gnote">Sets the notification bell window and the default wording on every dated record.</p></section>
 <section class="scard"><h3>Privacy</h3><label class="stick"><input type="checkbox" name="privateFirst" ${st.privateFirst?'checked':''}> Start every new personal record as Private</label><label class="stick"><input type="checkbox" name="pregPause" ${st.pregPause?'checked':''}> Pause pregnancy reminders, updates and calendar notices</label><p class="gnote">Overrides category defaults, so nothing is shared until you choose to share it. Records you already saved keep their visibility.</p>
 <p class="gnote">${n} family member${n===1?'':'s'} · <a href="#directory">Manage members and roles</a></p></section>
 <section class="scard"><h3>Display</h3><label class="stick"><input type="checkbox" name="bigText" ${st.bigText?'checked':''}> Larger text</label><label class="stick"><input type="checkbox" name="calm" ${st.calm?'checked':''}> Reduce motion and animation</label></section>
 <section class="scard"><h3>Your data</h3><p class="gnote">${rc} record${rc===1?'':'s'} · ${demo?'Fictional household. Everything resets when you refresh.':'Saved encrypted on this device only.'}</p>
 <div class="srow"><button type="button" class="gq" id="sexp">Download everything (JSON)</button><button type="button" class="gq" id="sprint">Print this page</button>${demo?'':'<button type="button" class="gq sdanger" id="swipe">Delete all records…</button>'}</div></section>
 <section class="scard"><h3>About</h3><p class="gnote">Clanor · ${areas.length} categories · profiles are encrypted in your browser with your password. Nothing is sent to a server.</p></section>
 </form></div></div>`
 const f=panel.querySelector('#sform')
 f.onchange=async()=>{const d=new FormData(f);vault.data.household=String(d.get('household')||'').trim()||vault.data.household
  vault.data.settings={rates:Object.fromEntries(Object.keys(CUR).filter(k=>k!=='USD').map(k=>[k,Number(d.get('rate_'+k))||rateTable()[k]])),currency:d.get('currency'),lead:Number(d.get('lead')),privateFirst:d.has('privateFirst'),pregPause:d.has('pregPause'),bigText:d.has('bigText'),calm:d.has('calm')}
  applySettings();drawHouse();const hs=sidebar.querySelector('.house strong');if(hs)hs.textContent=vault.data.household||'';try{await vault.save()}catch(e){alert(e.message)}}
 f.onsubmit=e=>e.preventDefault()
 panel.querySelector('#sexp').onclick=()=>download(new Blob([JSON.stringify(vault.data,null,1)],{type:'application/json'}),'Clanor-backup.json')
 panel.querySelector('#sprint').onclick=()=>window.print()
 const w=panel.querySelector('#swipe');if(w)w.onclick=async()=>{if(prompt('This deletes every record on this device but keeps family members. Type DELETE to confirm.')!=='DELETE')return;records.length=0;try{await vault.save()}catch(e){alert(e.message)};showSettings()}
 if(location.hash!=='#settings')history.pushState(null,'','#settings')
}
const shrink=(file,max=240)=>new Promise(res=>{const img=new Image(),u=URL.createObjectURL(file);img.onload=()=>{const s=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);res(c.toDataURL('image/jpeg',.82))};img.onerror=()=>res('');img.src=u})
const dirCount=()=>{const e=sidebar.querySelector('#dirCount');if(e)e.textContent=familyPeople().length+' members'}
function csvTable(button){
 const box=button.closest('details'),rows=[...box.querySelectorAll('tr')].map(tr=>[...tr.children].map(c=>'"'+c.textContent.replace(/"/g,'""')+'"').join(','))
 const name=(button.dataset.title||'report').toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.csv'
 download(new Blob([rows.join('\n')],{type:'text/csv'}),name)
}
async function managePartners(){
 const v=await askForm('Partners',[{k:'a',label:'First partner',type:'text',value:partners()[0]},{k:'b',label:'Second partner',type:'text',value:partners()[1]}])
 if(!v)return
 const a=v.a.trim(),b=v.b.trim()
 if(!a||!b||sameN(a,b)){alert('Enter two different names.');return}
 const oldA=partners()[0],oldB=partners()[1]
 vault.data.partners=[a,b]
 records.forEach(h=>h.forEach(r=>{if(PC(r.category)){if(sameN(r.owner,oldA))r.owner=a;else if(sameN(r.owner,oldB))r.owner=b;for(const k in r.data||{}){if(typeof r.data[k]==='string'&&!k.startsWith('_')){if(r.data[k]===oldA)r.data[k]=a;else if(r.data[k]===oldB)r.data[k]=b}}}}))
 viewer=a
 try{await vault.save()}catch(e){alert(e.message)}
 filter();paint()
}
async function addRecord(rec){
 const h=[rec];records.push(h)
 try{await vault.save()}catch(e){records.pop();throw e}
}
async function useTemplate(i){
 const t=TEMPLATES[i],now=Date.now(),date=day(0)
 try{
 await addRecord({category:0,m:0,title:t.name,notes:'Adopted as the starting point for the family constitution.',feature:'Constitution creation and customisable templates',time:now,date,files:[],owner:'',access:'Can view',remind:false,status:'Complete',data:{tname:i===0?'Faith-centred':i===1?'Secular':'Concise'}})
 for(const [k,[ref,type,heading,text]] of t.articles.entries())await addRecord({category:0,m:0,title:(type==='Preamble'?'Preamble':(type==='Provision'?'Provision ':'Article ')+ref)+' · '+heading,notes:text,feature:'Articles, clauses and provisions',time:now+k,date,files:[],owner:'',access:'Can view',remind:false,status:'Draft',data:{ref,atype:type,heading}})
 }catch(e){alert(e.message)}
 filter();paint()
}
const SHEETS={'Family Constitution':[0,'Digital acknowledgement and signatures'],'Family Core Values':[2,'Family values acknowledgement'],'Family Code of Conduct':[11,'Code acknowledgement and review']}
async function signDoc(doc){
 const [m,feature]=SHEETS[doc]||SHEETS['Family Constitution'],ppl=people()
 const v=await askForm('Sign the '+doc,[{k:'who',label:'Signing as',type:'select',options:ppl.map(p=>p.name)},{k:'typed',label:'Type your full name to sign',type:'text'}])
 if(!v)return
 if(v.typed.trim().length<3){alert('Type your full name to sign.');return}
 let id=records.findIndex(h=>{const r=h.at(-1);return r.category===0&&r.m===m&&r.feature===feature&&r.title===doc+' signature sheet'})
 if(id<0){await addRecord({category:0,m,title:doc+' signature sheet',notes:'Typed signatures recorded with the date and time.',feature,time:Date.now(),date:day(0),files:[],owner:'',access:'Can view',remind:false,status:'Active',data:{doc}});id=records.length-1}
 const r=records[id].at(-1),rest=glines(r,'_sigs').filter(x=>x[0]!==v.who)
 await commitPatch(id,{data:{_sigs:[...rest,[v.who,v.typed.trim(),day(0)]].map(x=>x.join('|')).join('\n')}})
}
function exportDoc(){
 const arts=visibleRecords().length?records.map((h,id)=>h.at(-1)).filter(r=>r.category===0&&r.m===0&&['Articles, clauses and provisions','Family rights and obligations'].includes(r.feature)).sort((a,b)=>(parseFloat(a.data?.ref)||99)-(parseFloat(b.data?.ref)||99)):[]
 const text=safe(vault.data.household).replaceAll('&amp;','&')+' Family Constitution\n\n'+arts.map(r=>(r.data?.atype==='Preamble'?'Preamble':(r.data?.atype||'Article')+' '+(r.data?.ref||''))+' · '+(r.data?.heading||r.title)+(r.status==='Complete'?' (ratified)':' (draft)')+'\n'+r.notes).join('\n\n')
 download(new Blob([text],{type:'text/plain;charset=utf-8'}),'Clanor-Family-Constitution.txt')
}
function download(blob,name){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(blob);a.download=name
 panel.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),20000)
}
function exportReport(){
 if(PC(category)&&!confirm('Export private titles, notes and record details as an unencrypted CSV on this device?'))return
 const det=r=>{const sp=specOf(r);return sp?sp.fields.filter(f=>r.data?.[f.k]).map(f=>f.l+': '+r.data[f.k]).join('; '):''}
 const lines=visibleRecords().filter(r=>section<0||(GC(category)&&section===dashIndex())||r.m===section).map(r=>[modules[r.m].title,r.feature,r.title,r.status,r.owner,r.date,r.notes,r.questions||'',r.repeat||'',r.rating||'',r.access,r.files.map(f=>f.name).join(', '),det(r),new Date(r.time).toISOString()])
 lines.unshift(['Section','Feature','Title','Status','Owner','Date','Notes','Prompts','Repeat','Rating','Access','Attachments','Details','Updated'])
 const csv=lines.map(row=>row.map(x=>'"'+String(x||'').replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(',')).join('\r\n')
 download(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}),'Clanor-'+areas[category].title+'.csv')
}
panel.oninput=e=>{
 if(e.target.id!=='gquery')return
 if(inside('#gedit')&&changed&&!confirm('Discard unsaved record changes?')){e.target.value='';return}
 changed=false
 const q=e.target.value.trim().toLowerCase()
 if(!q){show(section);return}
 inside(".gscroll").scrollTop=inside(".gbanner").offsetHeight
 const matches=modules.map((m,i)=>[m,i]).filter(([m])=>[m.title,...m.features].some(s=>s.toLowerCase().includes(q)))
 const found=visibleRecords().filter(r=>[r.title,r.notes,r.questions||'',r.owner,r.feature,...Object.values(r.data||{}),...r.files.map(f=>f.name)].join(' ').toLowerCase().includes(q))
 inside('#gcontent').innerHTML=`<h3>Search results</h3><h4>Sections · ${matches.length}</h4><div class="ggrid">${matches.map(([,i])=>card(i)).join('')}</div><h4>Records · ${found.length}</h4>${rows(found)}`
}
panel.onchange=e=>{
 if(['vstatus','vwho','vsort'].includes(e.target.id)){view={...view,[{vstatus:'status',vwho:'who',vsort:'sort'}[e.target.id]]:e.target.value};const top=inside('.gscroll').scrollTop;show(section);inside('.gscroll').scrollTop=top;return}
 if(e.target.id==='demoYear'){
 if(saving||changed&&inside('#gedit')&&!confirm('Discard unsaved changes?')){e.target.value=year;return}
 changed=false;year=e.target.value;paint()
 }

 if(e.target.id==='grole'){role=e.target.value;paint()}
 if(e.target.id==='gviewer'){viewer=e.target.value;filter();paint()}
}
panel.onclick=e=>{
 if(saving)return
 const button=e.target.closest('[data-act]')
 if(!button)return
 const id=Number(button.dataset.id)
 switch(button.dataset.act){
 case 'module':enterArea(category,id);break
 case 'back':enterArea(category,section>=0?section:0);break
 case 'pregpause':{vault.data.settings={...(vault.data.settings||{}),pregPause:!vault.data.settings?.pregPause};vault.save().catch(e=>alert(e.message));{const top=inside('.gscroll').scrollTop;show(section);inside('.gscroll').scrollTop=top};break}
 case 'alerts':inside('#gquery').value='';show(-2);break
 case 'record':{const c=button.dataset.cat!==undefined?Number(button.dataset.cat):category;if(enterArea(c,records[id].at(-1).m))record(id);break}
 case 'quick':quick(id,button.dataset.q);break
 case 'copy':navigator.clipboard?.writeText(button.dataset.text).then(()=>{button.textContent='Copied ✓'});break
 case 'go':enterArea(id,button.dataset.m!==undefined?Number(button.dataset.m):-1);break
 case 'year':hooks.setYear(button.dataset.id);reviewYear=button.dataset.id;{const top=inside('.gscroll').scrollTop;show(section);inside('.gscroll').scrollTop=top};break
 case 'members':manageMembers();break
 case 'partners':managePartners();break
 case 'template':useTemplate(id);break
 case 'signdoc':signDoc(button.dataset.doc);break
 case 'exportdoc':exportDoc();break
 case 'wk':weekOffset+=id;{const top=inside('.gscroll').scrollTop;show(section);inside('.gscroll').scrollTop=top};break
 case 'print':window.print();break
 case 'csvtable':csvTable(button);break
 case 'printsec':window.print();break
 case 'noop':break
 case 'together':couple.together(visibleRecords(),modules.map(m=>m.title));break
 case 'new':record(-1,id||0);break
 case 'export':exportReport();break
 }
}

let saving=false,changed=false
panel.addEventListener("input",e=>{if(e.target.closest("#gedit"))changed=true})
window.onhashchange=()=>followLocation('history')
window.addEventListener('beforeunload',e=>{if(saving){e.preventDefault();e.returnValue=''}})
document.querySelector('#session').innerHTML=demo?'':'<button id="logout">Sign out ↗</button>'
{const ss=document.querySelector('#session'),b=document.createElement('button');b.id='themeToggle';b.type='button'
 const paint=()=>{const d=document.documentElement.classList.contains('dark');b.innerHTML=d?'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg><span>Light</span>':'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/></svg><span>Dark</span>';b.setAttribute('aria-label',d?'Switch to light background':'Switch to dark background')}
 b.onclick=()=>{const d=document.documentElement.classList.toggle('dark');try{localStorage.setItem('cklanTheme',d?'dark':'light')}catch(e){};paint()}
 paint();ss.prepend(b)}
{const lo=document.querySelector('#logout');if(lo)lo.onclick=async()=>{if(vault.cloud){const {signOut}=await import('./cloud.js');await signOut()}lock()}}
const main=document.querySelector('main')
main.className='workspace'
main.innerHTML=`<button id="openCategories" aria-controls="drawer" aria-haspopup="dialog">☰ &nbsp; Categories</button><dialog id="drawer" aria-label="Categories"></dialog>`
const sidebar=document.createElement('aside')
sidebar.className='categories'
sidebar.innerHTML=`<div class="house"><strong>${safe(vault.data.household)}</strong><button aria-label="Close categories">×</button></div>
<a class="dirLink" href="#directory" id="dirLink"><span class="dirAv" aria-hidden="true"></span><b>Family directory</b><em id="dirCount"></em></a>
<div class="railTitle">Categories <span>${areas.length}</span></div>
<div class="rail" role="navigation" aria-label="Family administration"></div>
<div class="sbFoot"><a href="#settings" id="setLink"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg><b>Settings</b><span>Household, reminders, privacy</span></a></div>`
dirCount()
const hdr=document.querySelector('header'),sess=document.querySelector('#session')
const topFind=document.createElement('label');topFind.className='find topFind'
topFind.innerHTML=`${searchIcon}<input type="search" id="filter" placeholder="Find a category or feature" aria-label="Search categories and features">`
hdr.insertBefore(topFind,sess)
const search=topFind.querySelector('input')
search.addEventListener('keydown',e=>{if(e.key==='Enter'&&mobile.matches&&!drawer.open)drawer.showModal()})

// Banner picture: the family portrait in a circle (shared by every banner), with the category's own illustration as a badge
function bannerArt(art){
 const ph=vault.data.photo,nm=safe(vault.data.household||'Family')
 const cat=art?`<img class="cat" src="${art}" alt="" width="300" height="300">`:''
 if(!ph)return art?`<div class="bart solo" data-art="${art}">${cat}</div>`:`<div class="bart" data-art=""></div>`
 return `<div class="bart" data-art="${art}"><img class="fam" src="${safe(ph)}" alt="${nm} family picture"></div>`
}
function drawDirAv(){const e=(typeof sidebar!=='undefined'?sidebar:document).querySelector('#dirLink .dirAv');if(!e)return;const ph=vault.data.photo;e.innerHTML=ph?`<img src="${safe(ph)}" alt="">`:'👪'}
function refreshBanners(){drawDirAv();document.querySelectorAll('.gbanner .bart').forEach(el=>{el.outerHTML=bannerArt(el.dataset.art||'')})}
// Household chip: family photo, name and a menu to upload, replace or remove the picture
const hh=document.createElement('div');hh.className='hh';sess.append(hh)
const HOUSEICON='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M9 20v-6h6v6"/></svg>'
function drawHouse(){
 const ph=vault.data.photo,nm=safe(vault.data.household||'Household')
 hh.innerHTML=`<button class="hhBtn" id="hhBtn" aria-haspopup="menu" aria-expanded="false" aria-label="${nm} family picture and options"><span class="hhAv">${ph?`<img src="${safe(ph)}" alt="">`:HOUSEICON}</span><b>${nm}</b><i aria-hidden="true"></i></button>
 <div class="hhMenu" id="hhMenu" role="menu" hidden><div class="hhHead"><span class="hhAv big">${ph?`<img src="${safe(ph)}" alt="">`:HOUSEICON}</span><div><strong>${nm}</strong><small>${ph?'Family picture':'No family picture yet'}</small></div></div>
 <button role="menuitem" data-hh="up">${ph?'Replace picture':'Upload a family picture'}</button>${ph?'<button role="menuitem" data-hh="rm" class="danger">Remove picture</button>':''}<button role="menuitem" data-hh="set">Settings</button><button role="menuitem" data-hh="out" class="onlyM">${demo?'Exit demo':'Sign out'}</button>
 <input type="file" id="hhFile" accept="image/*" hidden></div>`
 const btn=hh.querySelector('#hhBtn'),menu=hh.querySelector('#hhMenu'),file=hh.querySelector('#hhFile')
 const close=()=>{menu.hidden=true;btn.setAttribute('aria-expanded','false')}
 btn.onclick=e=>{e.stopPropagation();const o=menu.hidden;menu.hidden=!o;btn.setAttribute('aria-expanded',String(o));if(o)menu.querySelector('button').focus()}
 menu.onkeydown=e=>{if(e.key==='Escape'){close();btn.focus()}}
 menu.onclick=async e=>{const b=e.target.closest('[data-hh]');if(!b)return;const k=b.dataset.hh;close()
  if(k==='up')file.click()
  else if(k==='set')location.hash='#settings'
  else if(k==='out')lock()
  else if(k==='rm'){if(!confirm('Remove the family picture?'))return;delete vault.data.photo;try{await vault.save()}catch(x){alert(x.message)};drawHouse();refreshBanners()}}
 file.onchange=async()=>{const f=file.files[0];if(!f)return;const p=await shrink(f,360);if(!p){alert('That file could not be read as a picture.');return};vault.data.photo=p;try{await vault.save()}catch(x){alert(x.message)};drawHouse();refreshBanners()}
}
document.addEventListener('click',e=>{if(!e.target.closest('.hh')){const m=hh.querySelector('#hhMenu');if(m&&!m.hidden){m.hidden=true;hh.querySelector('#hhBtn').setAttribute('aria-expanded','false')}}})
drawHouse();drawDirAv()
const rail=sidebar.querySelector('.rail')
const drawer=main.querySelector('#drawer')
const mobile=matchMedia('(max-width:760px)')
const toggle=main.querySelector('#openCategories')
main.append(panel)
function layout(){
 if(drawer.open)drawer.close()
 if(mobile.matches)drawer.append(sidebar)
 else main.insertBefore(sidebar,panel)
}
mobile.addEventListener('change',layout)
layout()
function filter(){
 const query=search.value.trim().toLowerCase()
 rail.innerHTML=areas.map((a,i)=>{
 const byTitle=a.title.toLowerCase().includes(query)
 const children=catalog[i].map((m,j)=>byTitle||m.title.toLowerCase().includes(query)?
 `<a href="${route(i,j)}" data-feature="${j}" data-parent="${i}" ${category===i&&section===j?'aria-current="page"':''}>${m.title}</a>`:'').join('')
 if(!children)return ''
 const open=query?true:expanded===i
 return `<button data-category="${i}" aria-controls="features-${i}" aria-expanded="${open}" ${i===category?'class="active"':''}><span class="ci" style="--h:${HUE[i]??270}">${ICON[i]||''}</span><b>${a.title}</b><i aria-hidden="true"></i></button>
 <div id="features-${i}" class="subrail" ${open?'':'hidden'}>
 ${children}</div>`
 }).join('')||'<p>No matching categories or features.</p>'
}
search.oninput=filter
sidebar.querySelector('button').onclick=()=>drawer.close()
toggle.onclick=()=>{
 drawer.showModal()
 const active=rail.querySelector('[aria-current]')
 const target=active?.offsetHeight?active:rail.querySelector('.active')
 target?.scrollIntoView({block:'nearest'})
}
rail.onclick=e=>{
 const link=e.target.closest('[data-feature]')
 if(link){
 if(e.ctrlKey||e.metaKey||e.shiftKey)return
 e.preventDefault()
 enterArea(Number(link.dataset.parent),Number(link.dataset.feature))
 return
 }
 const button=e.target.closest('[data-category]')
 if(!button)return
 const n=Number(button.dataset.category)
 if(n!==category&&!mobile.matches){enterArea(n);return}
 const open=button.getAttribute('aria-expanded')==='true'
 search.value=''
 expanded=open?-1:n
 filter()
 const current=rail.querySelector('[data-category="'+n+'"]')
 current.focus({preventScroll:true})
 current.scrollIntoView({block:open?'nearest':'start'})
}
applySettings()
followLocation('initial')
}








