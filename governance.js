export function portal(vault,{artwork,num,ids,lock}){
// Each module has a title, a sample record prompt and its feature catalogue.
const modules = [
["Family Constitution","Article 1 · Our purpose","Constitution creation and customisable templates|Articles, clauses and provisions|Family rights and obligations|Member review and approval|Digital acknowledgement and signatures|Amendments and version history"],
["Family Vision and Mission Statements","The home we want to build","Family vision statement|Family mission statement|Family purpose statement|Short-term and long-term aspirations|Member contributions and approval|Periodic review and updates"],
["Family Core Values","How we practise generosity","Core values selection and definition|Supporting beliefs and convictions|Practical expressions of each value|Scriptural foundations|Family values acknowledgement|Values reflection and review"],
["Family Identity and Culture","Our family traditions","Family name and motto|Family crest, emblem and symbols|Family anthem or declaration|Family language and expressions|Family traditions and customs|Cultural practices|Family history and origin|Family celebrations and rituals"],
["Family Policies and Principles","Our technology agreement","Financial policies|Communication policies|Parenting principles|Education policies|Household policies|Technology and social media policies|Hospitality policies|Extended family support policies|Privacy and confidentiality policies|Policy approval and revision"],
["Family Leadership Structure","Who leads our family council","Family organisational chart|Leadership positions|Leadership appointments|Areas of oversight|Delegated authority|Leadership accountability|Leadership succession|Leadership terms and transitions"],
["Roles and Responsibilities","Weekly meal planning","Family member profiles|Individual and shared responsibilities|Responsibility assignment|Recurring responsibilities|Delegation and reassignment|Completion tracking|Reminders and notifications|Responsibility review"],
["Family Decision-Making Framework","Choosing our next family project","Decision submission|Decision categorisation|Supporting information and documents|Member consultation|Voting and consensus|Approval requirements|Decision authority levels|Disagreement resolution|Decision register and history"],
["Family Meetings and Minutes","Sunday family council","Family meeting calendar|Meeting types and frequency|Agenda creation|Meeting invitations|Attendance tracking|Supporting documents|Meeting notes and minutes|Decisions and action items|Minutes approval|Meeting archives"],
["Family Resolutions and Action Tracking","Set up our education fund","Family resolution register|Resolution descriptions|Responsible members|Implementation plans|Action items and deadlines|Priority levels|Progress tracking|Supporting evidence|Completion and closure|Outstanding action reminders"],
["Annual Family Performance Review","Our year in review","Annual family review templates|Family vision and goal assessment|Spiritual life review|Financial performance review|Marriage and relationship review|Household administration review|Health and wellbeing review|Family project review|Achievements and milestones|Challenges and lessons learned|Areas for improvement|Next year's priorities|Annual family report"],
["Family Code of Conduct","Our commitment to respectful speech","Standards of behaviour|Communication and mutual respect|Personal integrity and accountability|Conflict management|Respect for individual boundaries|Responsible use of family resources|Public and digital conduct|Family member commitments|Concerns and grievance resolution|Code acknowledgement and review"],
["Family Strategic Planning","A five-year plan for our home","Generational vision|Lifetime family plan|10-year strategic plan|5-year strategic plan|Annual family plan|Quarterly objectives|Strategic priorities|Goals across all dimensions of family life|Key performance indicators|Resource and budget allocation|Milestones and timelines|Risk and opportunity assessment|Implementation tracking|Strategic plan review and adjustment"],
["Family Governance Dashboard","Quarterly governance summary","Family vision and mission overview|Active strategic goals|Upcoming family meetings|Pending decisions and approvals|Outstanding resolutions|Assigned responsibilities|Policies due for review|Strategic plan progress|Family achievements|Governance reports|Recent governance activities|Reminders and notifications"]
].map(([title,prompt,features])=>({title,prompt,features:features.split('|')}))

const panel=document.createElement('dialog')
panel.id='governance'
panel.setAttribute('aria-label','Family administration categories')
document.body.append(panel)
const inside=s=>panel.querySelector(s)
const safe=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const day=offset=>{
 const d=new Date()
 d.setDate(d.getDate()+offset)
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
let category=0, section=-1, role='Admin', origin='', position=0
const records=vault.data.records
function allowed(r){return role==='Admin'||r.access!=='Private'}
function editable(r){return role==='Admin'||r.access==='Can edit'}
const visibleRecords=()=>records.map((h,id)=>({...h.at(-1),id})).filter(allowed).sort((a,b)=>b.time-a.time)
const openRecords=()=>visibleRecords().filter(r=>r.status!=='Complete')
const reminders=()=>openRecords().filter(r=>r.remind&&r.date&&r.date<=day(7)).sort((a,b)=>a.date.localeCompare(b.date))
function enterArea(n){
 if(!panel.open){
   origin=location.hash;position=scrollY
   panel.showModal()
 }
 category=n;section=-1
 panel.classList.remove('slide')
 void panel.offsetWidth
 panel.classList.add('slide')
 paint()
}
function exitArea(){
 if(!panel.open||saving)return
 panel.close();panel.replaceChildren();home()
 history.replaceState(null,"",location.pathname)
 window.scrollTo(0,position)
}
panel.oncancel=e=>{e.preventDefault();exitArea()}
const options=(values,current)=>values.map(x=>`<option ${x===current?'selected':''}>${safe(x)}</option>`).join('')
const icon=(d)=>`<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`
const searchIcon=icon('M19 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6')
const bell=icon('M4 17h16l-2-4V9a6 6 0 1 0-12 0v4ZM10 20q2 3 4 0')
const report=icon('M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5')
function paint(){
 const area=areas[category]
 panel.innerHTML=`<div class="gbar">
 <button data-act="prev" aria-label="Previous category">←</button>
 <span>${num(category+1)} / 20</span>
 <button data-act="next" aria-label="Next category">→</button>
 <select aria-label="Select category" id="gcategory">${areas.map((a,i)=>`<option value="${i}" ${category===i?'selected':''}>${a.title}</option>`).join('')}</select>
 <button data-act="exit" aria-label="Close panel">×</button></div>
 <div class="gscroll"><div class="gbanner"><div><small>${category?'Family administration':'Family portal · 14 sections'}</small><h2>${area.title}</h2><p>${area.description}</p></div>${artwork(category===19?11:Math.max(0,ids.findIndex(a=>a.includes(category+1))))}</div>
 ${category?`<div class="gbody"><small>Category overview</small><ul>${area.features.map(f=>`<li>${f}</li>`).join('')}</ul></div>`:`<div class="gtools">
 <div class="gsearch">${searchIcon}<input type="search" placeholder="Search governance" aria-label="Search governance" id="gquery"></div>
 <select id="grole" title="Simulate a member’s view" aria-label="Preview role">${options(['Admin','Member'],role)}</select>
 <button data-act="alerts" aria-label="Reminders" title="Reminders">${bell}<b>${reminders().length}</b></button>
 <button data-act="export" aria-label="Export report" title="Export report">${report}</button></div>
 <div class="gbody"><div id="gcontent"></div><p class="gnote">Saved on this device. Member view simulates permissions. Reminders appear here only.</p></div>`}</div>`
 if(!category)show(section)
}
function card(i){
 const m=modules[i]
 return `<button class="gcard" data-act="module" data-id="${i}"><span>${num(i+1)}</span><div>${m.title}<em>${m.features.length} features</em></div><b>↗</b></button>`
}
function rows(entries){
 return entries.map(r=>`<button class="grow" data-act="record" data-id="${r.id}"><div>${safe(r.title)}<em>${safe(r.owner||'Unassigned')} · ${r.date||'No date'}</em></div><span>${r.status}</span></button>`).join('')||'<p>No records here yet.</p>'
}
function dashboard(){
 const all=visibleRecords(),open=openRecords(),goals=all.filter(r=>r.m===12)
 const progress=goals.length?Math.round(100*goals.filter(r=>r.status==='Complete').length/goals.length):0
 return `<div class="gtitle"><h3>Governance dashboard</h3><button data-act="module" data-id="13">View details ↗</button></div>
 <div class="gstats">${[[8,'Meetings'],[7,'Decisions'],[9,'Resolutions'],[12,'Strategic goals']].map(([m,label])=>`<button data-act="module" data-id="${m}"><strong>${num(open.filter(r=>r.m===m).length)}</strong>${label}</button>`).join('')}</div>
 <div class="gvision"><div><small>Family vision</small>${safe(all.find(r=>r.m===1)?.notes||'Add a vision statement to begin.')}</div><div class="gring" style="--value:${progress}%"><b>${progress}%</b></div><em>Strategic plan</em></div>`
}
function show(i){
 section=i
 const main=inside('#gcontent')
 if(i===-1)main.innerHTML=dashboard()+`<div class="gtitle"><h3>Explore governance</h3><small>01 — 14</small></div><div class="ggrid">${modules.map((_,j)=>card(j)).join('')}</div>`
 else if(i===-2)main.innerHTML=back()+`<h3>Reminders</h3><p>Overdue or due within seven days</p>`+rows(reminders())
 else{
 const m=modules[i]
 const extras=i===13?dashboard()+`<h4>Recent activity</h4>`+rows(visibleRecords()):''
 main.innerHTML=back()+`<small>Section ${num(i+1)} / 14</small><h3>${m.title}</h3>${extras}
 <div class="gtitle"><h4>${i===13?'Reports':'Records'}</h4>${role==='Admin'?'<button class="gprimary" data-act="new">＋ New record</button>':''}</div>
 ${rows(visibleRecords().filter(r=>r.m===i))}<h4>Feature overview</h4><ul>${m.features.map(f=>`<li>${f}</li>`).join('')}</ul>
 <button class="gnext" data-act="module" data-id="${(i+1)%14}">Next · ${modules[(i+1)%14].title} →</button>`
 }
 if(i!==-1)inside('.gscroll').scrollTop=inside('.gbanner').offsetHeight
}
function back(){return '<button class="gback" data-act="back">← Governance overview</button>'}
const templates={
 0:'Article 1 · Purpose\n\nArticle 2 · Rights and obligations\n\nArticle 3 · Decisions and amendments\n\nAcknowledgements and date\n',
 1:'Vision\n\nMission\n\nPurpose\n\nAspirations\n',
 7:'Proposal\n\nOptions\n\nVotes and consensus\n\nDecision and rationale\n',
 8:'Attendees\n\nAgenda\n\nMinutes\n\nDecisions\n\nActions and owners\n',
 10:'Achievements\n\nChallenges\n\nLessons\n\nPriorities for next year\n',
 12:'Time horizon\n\nMilestones\n\nIndicators\n\nBudget\n\nRisks\n'
}
function record(id){
 const h=records[id]||[]
 const r=h.at(-1)||{m:section,title:'',notes:templates[section]||'',owner:'',access:'Private',status:'Draft',remind:true,files:[]}
 if(!allowed(r)||(!h.length&&role!=='Admin'))return
 const m=modules[r.m],edit=editable(r)
 inside('#gcontent').innerHTML=back()+`<small>${m.title}</small><h3>${h.length?'Record details':'New record'}</h3>
 <form id="gedit"><fieldset ${edit?'':'disabled'}>
 <label>Feature<select name="feature">${options(m.features,r.feature)}</select></label>
 <label>Title<input name="title" maxlength="120" required pattern=".*\\S.*" placeholder="${m.prompt}" value="${safe(r.title)}"></label>
 <label>Notes<textarea name="notes" rows="6" placeholder="Add details">${safe(r.notes)}</textarea></label>
 <div class="ggrid"><label>Responsible member<input name="owner" value="${safe(r.owner)}"></label>
 <label>Due or review date<input type="date" name="date" value="${r.date||''}"></label>
 <label>Status<select name="status">${options(['Draft','In review','Active','Complete'],r.status)}</select></label>
 <label>Member access<select name="access" ${role==='Admin'?'':'disabled'}>${options(['Private','Can view','Can edit'],r.access)}</select></label></div>
 <label class="gtick"><input type="checkbox" name="remind" ${r.remind?'checked':''}> Remind me 7 days before the date</label>
 ${edit?'<label>Attach documents · 5 MB per save<input type="file" name="files" multiple></label>':''}
 </fieldset>${r.files.map((f,j)=>`<button type="button" data-act="download" data-id="${j}">↓ ${safe(f.name)}</button>`).join('')}
 <div class="gtitle">${edit?'<button class="gprimary">Save record</button>':''}<button type="button" data-act="module" data-id="${r.m}">Return to section</button></div></form>
 ${h.length?'<h4>Revision history</h4>':''}${h.map((v,j)=>role!=='Admin'&&v.access==='Private'?'':`<details><summary>Version ${j+1} · ${new Date(v.time).toLocaleString()}</summary><p>${safe(v.title)} · ${v.status} · ${safe(v.owner)} · ${v.date||'Undated'} · ${v.access}</p><pre>${safe(v.notes)}</pre></details>`).reverse().join('')}`
 inside('.gscroll').scrollTop=inside('.gbanner').offsetHeight
 const form=inside('#gedit')
 form.querySelectorAll('[data-act="download"]').forEach(btn=>btn.onclick=()=>{const f=r.files[Number(btn.dataset.id)];download(new Blob([Uint8Array.from(atob(f.bytes),c=>c.charCodeAt(0))]),f.name)})
 form.onsubmit=async e=>{
 e.preventDefault();e.stopPropagation()
 if(!edit)return
 const data=new FormData(form)
 const v={...r,...Object.fromEntries(data),access:data.get('access')||r.access,time:Date.now(),remind:data.has('remind'),files:r.files.concat(data.getAll('files').filter(f=>f.name))}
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
 try{await vault.save()}catch(err){h.pop();if(fresh)records.pop();throw err}
 section=r.m;paint()
 }catch(err){alert(err.message);button.disabled=false;button.textContent='Save record'}
 finally{saving=false}
 }
}
function download(blob,name){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(blob);a.download=name
 panel.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),20000)
}
function exportReport(){
 const lines=visibleRecords().filter(r=>section<0||section===13||r.m===section).map(r=>[modules[r.m].title,r.feature,r.title,r.status,r.owner,r.date,r.notes,r.access,r.files.map(f=>f.name).join(', '),new Date(r.time).toISOString()])
 lines.unshift(['Section','Feature','Title','Status','Owner','Date','Notes','Access','Attachments','Updated'])
 const csv=lines.map(row=>row.map(x=>'"'+String(x||'').replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(',')).join('\r\n')
 download(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}),'FOLKS-governance.csv')
}
panel.oninput=e=>{
 if(e.target.id!=='gquery')return
 const q=e.target.value.trim().toLowerCase()
 if(!q){show(-1);return}
 inside(".gscroll").scrollTop=inside(".gbanner").offsetHeight
 section=-1
 const matches=modules.map((m,i)=>[m,i]).filter(([m])=>[m.title,...m.features].some(s=>s.toLowerCase().includes(q)))
 const found=visibleRecords().filter(r=>[r.title,r.notes,r.owner,r.feature,...r.files.map(f=>f.name)].join(' ').toLowerCase().includes(q))
 inside('#gcontent').innerHTML=`<h3>Search results</h3><h4>Sections · ${matches.length}</h4><div class="ggrid">${matches.map(([,i])=>card(i)).join('')}</div><h4>Records · ${found.length}</h4>${rows(found)}`
}
panel.onchange=e=>{
 if(e.target.id==='gcategory')enterArea(Number(e.target.value))
 if(e.target.id==='grole'){role=e.target.value;paint()}
}
panel.onclick=e=>{
 if(saving)return
 const button=e.target.closest('[data-act]')
 if(!button){if(e.target===panel&&e.clientX<panel.getBoundingClientRect().left)exitArea();return}
 const id=Number(button.dataset.id)
 switch(button.dataset.act){
 case 'exit':exitArea();break
 case 'next':enterArea((category+1)%20);break
 case 'prev':enterArea((category+19)%20);break
 case 'module':inside('#gquery').value='';show(id);break
 case 'back':section=-1;paint();break
 case 'alerts':inside('#gquery').value='';show(-2);break
 case 'record':record(id);break
 case 'new':record(-1);break
 case 'export':exportReport();break
 }
}

let saving=false
window.onhashchange=lock
window.addEventListener('beforeunload',e=>{if(saving){e.preventDefault();e.returnValue=''}})
document.querySelector('#session').innerHTML='<span>Local profile</span><button id="logout">Sign out ↗</button>'
document.querySelector('#logout').onclick=lock
const main=document.querySelector('main')
function home(){
 role='Admin'
 const name=safe(vault.data.household)
 main.innerHTML=`<div class="workspace"><div class="welcome"><div><small>Family portal</small><h1>${name}</h1>
 <p>${records.length} governance records &nbsp; · &nbsp; ${reminders().length} upcoming reminders</p>
 <button id="resume">Family Governance <span>→</span></button></div>${artwork(0)}</div>
 <div class="browse"><h2>Family administration</h2><input type="search" id="filter" placeholder="Search 20 categories" aria-label="Search categories"></div>
 <div class="tiles"></div></div>`
 function filter(){
 const query=main.querySelector('#filter').value.toLowerCase().trim()
 main.querySelector('.tiles').innerHTML=areas.map((a,i)=>a.title.toLowerCase().includes(query)?`<button data-category="${i}"><span>${num(i+1)} <b>↗</b></span><strong>${a.title}</strong><em>${i?'Overview':'14 sections · Dashboard'}</em></button>`:'').join('')||'<p>No matching categories.</p>'
 }
 main.querySelector('#filter').oninput=filter
 main.querySelector('#resume').onclick=()=>enterArea(0)
 main.querySelector('.tiles').onclick=e=>{
 const button=e.target.closest('[data-category]')
 if(button)enterArea(Number(button.dataset.category))
 }
 filter()
}
const target=Number(location.hash.match(/^#area-(\d+)$/)?.[1])
history.replaceState(null,'',location.pathname)
home()
if(target>=1&&target<=20)enterArea(target-1)
}
