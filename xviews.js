// Extended Family and Kinship Management: views for the 15 modules.
import {hooks,esc,tiles,card,bars,meter,empty,fd,groupBy,sum,open,diff,num,specOf,d,FM,money,byDate,btn,sameN,note,V,privacyNote} from './finlib.js'
import './pviews.js'

const A=c=>c.everything.filter(r=>r.category===14)
const fm=r=>FM(r).replace(/^x_/,'')
const X=(all,...k)=>all.filter(r=>k.includes(fm(r)))
const st=(r,t)=>hooks.status(specOf(r),r,t)||['','']
const stat=(r,t)=>st(r,t)[0]
const att=(r,t)=>open(r)&&['warn','bad'].includes(st(r,t)[1])
const row=(r,t)=>{const s=st(r,t);return btn(r,`<time>${r.date?fd(r.date):'—'}</time>${esc(r.title)}<em>${esc([hooks.meta(specOf(r),r,t),s[0]].filter(Boolean).join(' · '))}</em>`,s[1]==='bad'?'bad':s[1]==='warn'?'warn':'')}
const ol=(items,t,n=8)=>items.length?`<div class="wagenda">${items.slice(0,n).map(r=>row(r,t)).join('')}</div>`:''
const sec=(title,items,t,n,none)=>card(title,ol(items,t,n)||empty(none||'Nothing here yet.'))
const g=(all,t,title,forms,n=8,none)=>sec(title,X(all,...forms),t,n,none)
const link=(label,id,m)=>`<button data-act="go" data-id="${id}"${m!==undefined?` data-m="${m}"`:''}>${esc(label)}</button>`
const linksCard=items=>card('Connected modules',`<div class="wreports">${items.join('')}</div>`)
const same=(a,b)=>(a||'').trim().toLowerCase()===(b||'').trim().toLowerCase()
const pct=(a,b)=>b?Math.round(100*a/b):0
const upcoming=(rs,t,days=90)=>rs.filter(r=>open(r)&&r.date&&r.date>=t&&diff(r.date,t)<=days).sort(byDate)
const parents=c=>c.people.filter(p=>/parent|head/i.test(p.role))
const isParent=c=>parents(c).some(p=>sameN(p.name,c.viewer))
const cnt=(rs,f)=>[...groupBy(rs,f)].map(([k,a])=>[k||'Unspecified',a.length]).sort((a,b)=>b[1]-a[1])
const PRIV='Support, welfare and family-concern details are visible to parents only, handled with dignity and kept out of reach of those they are about. Everyone sees the family directory, tree, events, meetings and gatherings.'
const SUP=['fs_regular','fs_allow','fs_edu','fs_med','fs_housing','fs_emerg','fs_biz','fs_contrib','el_allow','wf_contrib','em_fin']
const monthOf=r=>(r.date||'').slice(0,7)
const paidIn=(all,t)=>sum(X(all,...SUP).filter(r=>d(r,'stage')==='Paid'&&monthOf(r)===t.slice(0,7)),r=>num(d(r,'amount')))
const mod=(m,c,extra,body,priv=PRIV)=>{const all=A(c),t=c.today,mr=all.filter(r=>r.m===m);return tiles([[String(mr.length),'Records'],[String(upcoming(mr,t,60).length),'Due in 60 days'],[String(mr.filter(r=>att(r,t)).length),'Need attention',mr.some(r=>att(r,t))?'warn':'good'],...(extra?extra(all,t):[])])+sec('Needs attention',mr.filter(r=>att(r,t)).sort(byDate),t,6,'Nothing needs attention.')+body(all,t)+privacyNote(priv)}
const person=r=>d(r,'person')||r.title

// ---------- 1 directory ----------
V['x-directory']=(s,rs,c)=>mod(0,c,(all,t)=>{const p=X(all,'dr_profile');return [[String(p.length),'Relatives'],[String(new Set(X(all,'dr_loc').map(r=>d(r,'country'))).size),'Countries']]},(all,t)=>{const p=X(all,'dr_profile'),loc=X(all,'dr_loc'),ch=X(all,'dr_channel')
 const line=r=>{const l=loc.find(x=>same(person(x),person(r))),h=ch.find(x=>same(person(x),person(r)));return btn(r,`${esc(r.title)}<em>${esc([d(r,'relation'),d(r,'status')==='Deceased'?'Deceased':[l&&d(l,'city'),l&&d(l,'country')].filter(Boolean).join(', '),h&&d(h,'channel')].filter(Boolean).join(' · '))}</em>`)}
 return card('By branch',bars(cnt(p,r=>d(r,'branch')),x=>String(x)))+card('Where relatives live',bars(cnt(loc,r=>d(r,'country')),x=>String(x)))
 +card('In your household',`<div class="wagenda">${c.people.map(x=>`<p class="wnote"><b>${esc(x.name)}</b> · ${esc(x.relation||x.role||'')}</p>`).join('')}</div>`+`<p>${link('Open the household directory',0)}</p>`)
 +['Maternal','Paternal','In-law','Both'].map(b=>{const l=p.filter(r=>d(r,'branch')===b);return l.length?card(b==='Both'?'Both sides':b==='In-law'?'In-laws and relatives by marriage':b+' side',`<div class="wagenda">${l.map(line).join('')}</div>`):''}).join('')
 +sec('Birthdays and anniversaries',upcoming(X(all,'dr_dates'),t,90),t,6,'No dates in the next 90 days.')
 +g(all,t,'Emergency contacts',['dr_emerg'],6)+g(all,t,'Grandparents and elders',['dr_grand'],5)+g(all,t,'Uncles, aunts and cousins',['dr_kin'],6)+g(all,t,'In-laws',['dr_inlaw'],5)+g(all,t,'Branches',['dr_branch'],4)+g(all,t,'Occupations',['dr_occ'],6)+g(all,t,'Contact details',['dr_contact'],6)
 +g(all,t,'Custom relationship classifications',['dr_class'],5)+note('Relatives are added with their agreement, and each can ask for their details to be changed or removed.')
 +linksCard([link('Family tree',14,1),link('Family Records',10),link('Safety contacts',11),link('Family History and Legacy',18)])},'Contact details are shared only within the household.')

// ---------- 2 tree ----------
const BR={Maternal:'#6a1257',Paternal:'#2f9e44',Household:'#b8f000','In-law':'#d6007a'}
V['x-tree']=(s,rs,c)=>mod(1,c,(all,t)=>{const n=X(all,'tr_multi');return [[String(n.length),'People in the tree'],[String(n.filter(r=>d(r,'status')==='Deceased').length),'Remembered']]},(all,t)=>{
 const nodes=X(all,'tr_multi').map(r=>({r,name:r.title,parents:(d(r,'parents')||'').split(/\s*(?:&|,| and )\s*/).filter(Boolean),spouse:d(r,'spouse'),br:d(r,'branch')||'Household'}))
 c.people.forEach(p=>{if(!nodes.some(n=>same(n.name,p.name)))nodes.push({r:null,name:p.name,parents:[],spouse:'',br:'Household'})})
 const byName=new Map(nodes.map(n=>[n.name.toLowerCase(),n]));let gen=new Map(nodes.map(n=>[n,n.parents.length?null:0]))
 for(let i=0;i<8;i++){nodes.forEach(n=>{if(n.parents.length){const ps=n.parents.map(p=>byName.get(p.toLowerCase())).filter(Boolean).map(p=>gen.get(p));if(ps.length&&ps.every(x=>x!==null))gen.set(n,Math.max(...ps)+1);else if(!ps.length)gen.set(n,0)}});nodes.forEach(n=>{const sp=byName.get((n.spouse||'').toLowerCase());if(sp&&gen.get(n)===0&&gen.get(sp)>0)gen.set(n,gen.get(sp))})}
 nodes.forEach(n=>{if(gen.get(n)===null)gen.set(n,0)})
 const maxg=Math.max(0,...gen.values()),label=['Founders and great-grandparents','Grandparents’ generation','Parents’ generation','Children and cousins','Next generation']
 const chip=n=>{const born=n.r?d(n.r,'born'):'',died=n.r?d(n.r,'died'):'',cls=`style="border-left:6px solid ${BR[n.br]||'#6a1257'}"`,inner=`<b>${esc(n.name)}</b>${n.spouse?`<span> · m. ${esc(n.spouse)}</span>`:''}<p>${esc([born?born.slice(0,4)+(died?'–'+died.slice(0,4):''):'',n.parents.length?'child of '+n.parents.join(' & '):''].filter(Boolean).join(' · '))}${n.r&&d(n.r,'status')==='Deceased'?' · remembered':''}</p>`
  return n.r?btn(n.r,inner,'').replace('<button','<button '+cls):`<button ${cls} data-act="go" data-id="0">${inner}</button>`}
 const rows=Array.from({length:maxg+1},(_,i)=>{const l=nodes.filter(n=>gen.get(n)===i);return l.length?`<div class="wcol" style="margin-bottom:10px"><h6>${esc(label[i]||'Generation '+(i+1))} <b>${l.length}</b></h6><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px">${l.sort((a,b)=>(a.parents.join()+a.name).localeCompare(b.parents.join()+b.name)).map(chip).join('')}</div></div>`:''}).join('')
 const branches=[...new Set(nodes.map(n=>n.br))]
 return card('Family tree',`<p class="wnote">${Object.entries(BR).map(([k,v])=>`<span style="border-left:6px solid ${v};padding-left:6px;margin-right:12px">${k}</span>`).join('')}Select a person to open or edit their record.</p>${rows||empty('Add people to grow the tree.')}`)
 +card('Branches',branches.map(b=>`<details><summary>${esc(b)} branch · ${nodes.filter(n=>n.br===b).length} people</summary><p class="wnote">${esc(nodes.filter(n=>n.br===b).map(n=>n.name).join(', '))}</p></details>`).join(''))
 +sec('Relationships',X(all,'tr_rel','tr_map'),t,8)+g(all,t,'Pending tree updates',['tr_update'],6)+g(all,t,'Deceased family members',['tr_deceased'],6)+g(all,t,'Ancestors and lineage',['tr_ancestor','tr_lineage','tr_branch'],8)
 +g(all,t,'Family history',['tr_history'],4)+g(all,t,'Photographs and documents',['tr_media'],5)+g(all,t,'Sharing and export',['tr_share','tr_tree'],5)
 +linksCard([link('Directory',14,0),link('Family History and Legacy',18),link('Family Records',10)])},'Living relatives appear in the tree only with their agreement. Historical records are shared with Family History and Legacy.')

// ---------- 3 commitments ----------
const CMF=['cm_ind','cm_coll','cm_recur','cm_fin','cm_nonfin','cm_parents','cm_sib','cm_edu','cm_health','cm_event','cm_house']
V['x-commitments']=(s,rs,c)=>mod(2,c,(all,t)=>{const cm=X(all,...CMF);return [[String(cm.filter(r=>d(r,'stage')==='Active').length),'Active'],[String(cm.filter(r=>stat(r,t)==='Overdue').length),'Overdue',cm.some(r=>stat(r,t)==='Overdue')?'bad':'good'],[String(cm.filter(r=>d(r,'stage')==='Fulfilled').length),'Fulfilled']]},(all,t)=>{const cm=X(all,...CMF),mine=cm.filter(r=>sameN(d(r,'who'),c.viewer)&&d(r,'stage')==='Active')
 return card('Your commitments',mine.length?ol(mine.sort(byDate),t,8):empty('Nothing assigned to you.'))
 +card('By person responsible',`<div class="wbvr">${c.people.map(p=>{const o=cm.filter(r=>same(d(r,'who'),p.name)&&d(r,'stage')==='Active');return o.length?`<div><span>${esc(p.name)}</span>${meter(Math.min(100,o.length*20))}<b>${o.length} active</b></div>`:''}).join('')}</div>`)
 +card('Fulfilment',meter(pct(cm.filter(r=>d(r,'stage')==='Fulfilled').length,cm.length))+`<p class="wnote">${cm.filter(r=>d(r,'stage')==='Fulfilled').length} of ${cm.length} commitments fulfilled.</p>`)
 +sec('Overdue',cm.filter(r=>stat(r,t)==='Overdue'),t,6,'Nothing is overdue.')+sec('Coming up',upcoming(cm,t,60),t,6,'Nothing due in 60 days.')
 +g(all,t,'To parents and grandparents',['cm_parents'],5)+g(all,t,'To siblings and relatives',['cm_sib'],5)+g(all,t,'Financial and recurring',['cm_fin','cm_recur'],6)+g(all,t,'Education and healthcare',['cm_edu','cm_health'],6)+g(all,t,'Events and household',['cm_event','cm_house','cm_ind','cm_coll','cm_nonfin'],8)
 +g(all,t,'Deadlines and fulfilment',['cm_deadline','cm_fulfil'],5)+g(all,t,'Reviews',['cm_review'],4)+linksCard([link('Family Governance',0),link('Financial support',14,3),link('Calendar',8)])},'Commitments are visible to the family. Amounts are visible to parents.')

// ---------- 4 financial support ----------
V['x-support']=(s,rs,c)=>{const all=A(c),t=c.today
 if(!isParent(c))return privacyNote('Financial support records are visible to parents.')
 const paid=paidIn(all,t),sch=X(all,'fs_schedule').filter(r=>d(r,'stage')==='Active'),norm=r=>{const a=num(d(r,'amount'));return d(r,'freq')==='Quarterly'?a/3:d(r,'freq')==='Yearly'?a/12:a}
 const bud=X(all,'fs_budget'),up=upcoming(X(all,...SUP).filter(r=>['Planned','Approved'].includes(d(r,'stage'))),t,60)
 return tiles([[money(paid),'Paid this month'],[money(Math.round(sum(sch,norm))),'Regular support each month'],[money(sum(X(all,'fs_outstanding').filter(open),r=>num(d(r,'amount')))),'Outstanding'],[String(X(all,'fs_approval').filter(r=>d(r,'stage')==='Requested').length),'Awaiting approval']])
 +card('Budget this month',bud.length?`<div class="wbvr">${bud.map(b=>{const spent=sum(X(all,...SUP).filter(r=>d(r,'stage')==='Paid'&&monthOf(r)===t.slice(0,7)&&(specOf(r).o.fincat||'').toLowerCase()===(d(b,'category')||'').toLowerCase()),r=>num(d(r,'amount')));return `<div><span>${esc(d(b,'category'))}</span>${meter(pct(spent,num(d(b,'monthly'))||1))}<b>${money(spent)} of ${money(num(d(b,'monthly')))}</b></div>`}).join('')}</div>`:empty('No budgets yet.'))
 +sec('Upcoming payments',up,t,8,'Nothing scheduled in 60 days.')+sec('Payment schedules',X(all,'fs_schedule'),t,8)+sec('Approvals',X(all,'fs_approval'),t,6)+sec('Outstanding',X(all,'fs_outstanding'),t,5)
 +g(all,t,'Regular support and allowances',['fs_regular','fs_allow'],6)+g(all,t,'Education, medical and housing',['fs_edu','fs_med','fs_housing'],8)+g(all,t,'Emergency, business and contributions',['fs_emerg','fs_biz','fs_contrib'],8)+g(all,t,'Beneficiaries',['fs_benef'],6)+g(all,t,'Support history',['fs_history'],5)
 +note('Payments marked Paid are added to Family Financial Management so household budgets and forecasts include extended family obligations. Support is given with the beneficiary’s knowledge.')+linksCard([link('Family Finance',2),link('Elderly support',14,4),link('Welfare',14,5)])+privacyNote(PRIV)}

// ---------- 5 elderly ----------
V['x-elderly']=(s,rs,c)=>mod(4,c,(all,t)=>{const el=X(all,'el_profile');return [[String(el.length),'Elders supported'],[String(X(all,'el_visit').filter(r=>upcoming([r],t,30).length).length),'Visits in 30 days']]},(all,t)=>{const el=X(all,'el_profile')
 return card('Each elder at a glance',el.length?el.map(e=>{const n=person(e),mine=k=>X(all,k).filter(r=>same(person(r),n)),ci=mine('el_checkin').filter(r=>d(r,'stage')==='Done').sort(byDate).pop(),days=ci?diff(t,ci.date):null,q=mine('el_quality').pop(),cg=mine('el_caregiver')[0],vs=upcoming(mine('el_visit'),t,60)[0]
  return `<div class="wcol" style="margin-bottom:8px"><h6>${esc(n)} <b>${esc(d(e,'independence')||'')}</b></h6><p>${esc(d(e,'lives')||'')} · ${esc(d(e,'conditions')||'No conditions recorded')}</p><p>Caregiver: ${esc(cg?d(cg,'caregiver'):'none recorded')} · Last check-in: ${days===null?'none':days+' days ago'}${days!==null&&days>14?' · overdue':''} · Next visit: ${vs?fd(vs.date):'none planned'} · Quality of life: ${q?d(q,'score')+'/10':'not assessed'}</p>${btn(e,'Open profile')}</div>`}).join(''):empty('No elders recorded.'))
 +sec('Visitation schedule',upcoming(X(all,'el_visit'),t,90),t,6,'No visits planned.')+sec('Check-ins',X(all,'el_checkin').sort((a,b)=>b.date.localeCompare(a.date)),t,6)+sec('Healthcare appointments',upcoming(X(all,'el_health'),t,90),t,6,'No appointments.')
 +g(all,t,'Support needs',['el_needs'],6)+g(all,t,'Caregivers and responsibility sharing',['el_caregiver','el_share'],6)+g(all,t,'Allowances',['el_allow'],5)+g(all,t,'Accommodation, food and transport',['el_accom','el_food','el_transport'],8)+g(all,t,'Emergency and long-term care',['el_emerg','el_longterm'],5)+g(all,t,'Quality of life',['el_quality'],4)
 +linksCard([link('Health and Wellness',6),link('Financial support',14,3),link('Emergency support',14,9),link('Legal guardianship',12,3)])})

// ---------- 6 welfare ----------
const WF=['wf_edu','wf_health','wf_career','wf_housing','wf_food','wf_widow','wf_orphan','wf_disab','wf_bereave']
V['x-welfare']=(s,rs,c)=>{const all=A(c),t=c.today
 if(!isParent(c))return privacyNote('Welfare information is confidential. Parents manage it with dignity and respect for the people concerned.')
 return mod(5,c,(all,t)=>[[String(X(all,'wf_prog').length),'Programmes'],[String(X(all,'wf_request').filter(r=>['Received','Considering'].includes(d(r,'stage'))).length),'Requests open'],[money(sum(X(all,'wf_contrib').filter(r=>d(r,'stage')==='Paid'),r=>num(d(r,'amount')))),'Contributed']],(all,t)=>
 g(all,t,'Programmes',['wf_prog'],5)+sec('Requests awaiting a decision',X(all,'wf_request').filter(open),t,6,'No open requests.')+g(all,t,'Relatives who may need help',['wf_identify'],5)+g(all,t,'Support being given',WF,10)+g(all,t,'Contributions',['wf_contrib'],5)+g(all,t,'Who is responsible',['wf_alloc'],5)+g(all,t,'Reviews',['wf_review'],4)
 +note('Beneficiaries are treated with dignity. Records are kept short, are never shown to anyone outside the parents, and support is offered rather than imposed.')
 +linksCard([link('Financial support',14,3),link('Projects: philanthropy',13,6),link('Health and Wellness',6),link('Spiritual',5)]))}

// ---------- 7 reunions ----------
const REVT=['ru_annual','ru_gather','ru_retreat','ru_holiday']
V['x-reunions']=(s,rs,c)=>mod(6,c,(all,t)=>{const e=X(all,...REVT);return [[String(upcoming(e,t,365).length),'Upcoming gatherings'],[String(sum(X(all,'ru_invite').filter(r=>d(r,'stage')==='Confirmed'),r=>num(d(r,'guests')))),'Guests confirmed']]},(all,t)=>{const ev=upcoming(X(all,...REVT),t,400),inv=X(all,'ru_invite'),isP=isParent(c)
 return sec('Next gatherings',ev,t,6,'Nothing planned.')+card('Attendance',`<div class="wbvr">${['Confirmed','Invited','Declined'].map(k=>`<div><span>${k}</span><b>${sum(inv.filter(r=>d(r,'stage')===k),r=>num(d(r,'guests')))} guests</b></div>`).join('')}</div>`)
 +(isP?card('Event money',`<div class="wbvr"><div><span>Contributions</span><b>${money(sum(X(all,'ru_budget').filter(r=>d(r,'stage')==='Paid'),r=>num(d(r,'amount'))))}</b></div><div><span>Spent</span><b>${money(sum(X(all,'ru_report').filter(r=>d(r,'stage')==='Paid'),r=>num(d(r,'amount'))))}</b></div></div>`):'')
 +g(all,t,'Planning committee',['ru_committee'],6)+g(all,t,'Invitations',['ru_invite'],6)+g(all,t,'Venue and accommodation',['ru_venue'],5)+g(all,t,'Transport',['ru_transport'],5)+g(all,t,'Activity schedule',['ru_activity'],6)+g(all,t,'Who does what',['ru_resp'],6)+g(all,t,'Photographs and memories',['ru_photos'],4)+(isP?g(all,t,'Contributions and expenditure',['ru_budget','ru_report'],8):'')
 +linksCard([link('Calendar',8),link('Hospitality',15),link('Family Finance',2),link('Travel',16),link('Family History and Legacy',18)])},'Contribution amounts are visible to parents.')

// ---------- 8 meetings ----------
V['x-meetings']=(s,rs,c)=>mod(7,c,(all,t)=>[[String(upcoming(X(all,'mt_sched'),t,90).length),'Meetings scheduled'],[String(X(all,'mt_action').filter(open).length),'Actions open'],[String(X(all,'mt_outstanding').filter(open).length),'Matters outstanding']],(all,t)=>{const next=upcoming(X(all,'mt_sched'),t,200)[0],ag=next?X(all,'mt_agenda').find(r=>same(d(r,'meeting'),d(next,'topic'))||same(d(r,'meeting'),next.title)):null
 return card('Next meeting',next?`${row(next,t)}${ag?`<p class="wnote">Agenda: ${esc(d(ag,'agenda'))}</p>`:''}${X(all,'mt_link').find(r=>same(d(r,'meeting'),next.title))?`<p class="wnote">Link: ${esc(d(X(all,'mt_link').find(r=>same(d(r,'meeting'),next.title)),'link'))}</p>`:''}`:empty('No meeting scheduled.'))
 +sec('All meetings',X(all,'mt_sched').sort((a,b)=>a.date.localeCompare(b.date)),t,8)+sec('Action items',X(all,'mt_action'),t,8)+sec('Outstanding matters',X(all,'mt_outstanding').filter(open),t,5,'Nothing outstanding.')+g(all,t,'Decisions',['mt_decisions'],6)+g(all,t,'Discussion topics',['mt_topics'],6)
 +g(all,t,'Invitations and attendance',['mt_invite','mt_attend'],6)+g(all,t,'Minutes and agendas',['mt_minutes','mt_agenda'],6)+g(all,t,'Responsibilities',['mt_resp'],5)+g(all,t,'History',['mt_history'],5)
 +linksCard([link('Family Governance',0),link('Calendar',8)])})

// ---------- 9 events ----------
const EVF=['ev_birth','ev_anniv','ev_wedding','ev_naming','ev_grad','ev_prof','ev_relig','ev_retire','ev_funeral','ev_cultural']
V['x-events']=(s,rs,c)=>mod(8,c,(all,t)=>[[String(upcoming(X(all,...EVF,'dr_dates'),t,30).length),'In the next 30 days'],[String(X(all,'ev_gift').filter(r=>d(r,'stage')==='Planned').length),'Gifts to sort']],(all,t)=>{const up=upcoming(X(all,...EVF,'dr_dates'),t,365),months=[...new Set(up.map(r=>r.date.slice(0,7)))].sort()
 return card('Coming up',months.length?months.slice(0,6).map(m=>`<h6>${new Date(m+'-15T12:00:00').toLocaleDateString('en',{month:'long',year:'numeric'})}</h6>${ol(up.filter(r=>r.date.startsWith(m)),t,8)}`).join(''):empty('Nothing coming up.'))
 +g(all,t,'Gifts and contributions',['ev_gift'],6)+g(all,t,'Attendance and travel',['ev_attend'],6)+g(all,t,'Reminders',['ev_remind'],4)+g(all,t,'Funerals and memorials',['ev_funeral'],4)+g(all,t,'Weddings, births and graduations',['ev_wedding','ev_naming','ev_grad'],6)+g(all,t,'Achievements, milestones and ceremonies',['ev_prof','ev_relig','ev_retire','ev_cultural'],6)
 +linksCard([link('Calendar',8),link('Spiritual',5),link('Family History and Legacy',18)])})

// ---------- 10 emergency ----------
V['x-emergency']=(s,rs,c)=>mod(9,c,(all,t)=>{const o=X(all,'em_request','em_medical','em_bereave').filter(r=>d(r,'stage')!=='Resolved');return [[String(o.length),'Open requests',o.length?'warn':'good'],[String(X(all,'em_network').length),'In the network']]},(all,t)=>{const fr=X(all,'em_fundraise')
 return g(all,t,'Emergency contact network',['em_network'],8)+sec('Open requests',X(all,'em_request','em_medical','em_bereave').filter(r=>d(r,'stage')!=='Resolved'),t,6,'No open requests.')
 +card('Fundraising',fr.length?`<div class="wbvr">${fr.map(r=>`<div><span>${esc(r.title)}</span>${meter(pct(num(d(r,'raised')),num(d(r,'target'))||1))}<b>${money(num(d(r,'raised')))} of ${money(num(d(r,'target')))}</b></div>`).join('')}</div>`:empty('No fundraisers.'))
 +g(all,t,'Accommodation and transport',['em_accom','em_transport'],6)+g(all,t,'Temporary caregiving',['em_caregiving'],4)+g(all,t,'Who does what',['em_resp'],5)+g(all,t,'Communication',['em_comm'],4)+g(all,t,'Support delivered',['em_delivery'],5)+g(all,t,'Follow-up',['em_followup'],5)+(isParent(c)?g(all,t,'Contributions',['em_fin'],5):'')
 +linksCard([link('Safety and Security',11),link('Health and Wellness',6),link('Financial support',14,3)])},'Requests for help are visible to parents. The contact network is visible to everyone.')

// ---------- 11 conflict ----------
V['x-conflict']=(s,rs,c)=>{const all=A(c),t=c.today
 if(!isParent(c))return privacyNote('Family concerns are confidential and visible to parents only.')
 return mod(10,c,(all,t)=>[[String(X(all,'cf_unresolved').filter(r=>d(r,'stage')==='Open').length),'Unresolved matters'],[String(X(all,'cf_meeting').filter(r=>upcoming([r],t,60).length).length),'Conversations planned']],(all,t)=>{const safety=X(all,'cf_concern').filter(r=>d(r,'safety')==='Yes'),noconsent=X(all,'cf_mediation','cf_meeting').filter(r=>d(r,'agreed')==='No')
 return card('Voluntary and safe',`<p class="wnote">Mediation and reconciliation happen only if every person agrees. Nobody is pressed to stay in or return to a relationship where they feel unsafe.</p>${safety.length?`<p class="wnote"><b>${safety.length}</b> concern${safety.length===1?'':'s'} flagged as a safety matter: no reconciliation steps are suggested for these. Consider a professional referral.</p>`:''}${noconsent.length?`<p class="wnote">${noconsent.length} proposed conversation${noconsent.length===1?'':'s'} not agreed by everyone. These should not go ahead.</p>`:''}`)
 +sec('Unresolved matters',X(all,'cf_unresolved').filter(open),t,6,'No unresolved matters.')+g(all,t,'Concerns',['cf_concern'],6)+g(all,t,'Mediation and meetings',['cf_mediation','cf_meeting'],6)+g(all,t,'Mediators',['cf_mediator'],4)+g(all,t,'Resolutions and reconciliation',['cf_resolution','cf_reconcile'],6)+g(all,t,'Follow-up and restoration',['cf_follow','cf_restore'],6)+g(all,t,'Professional referrals',['cf_referral'],4)+g(all,t,'History',['cf_history'],4)
 +linksCard([link('Marriage',1),link('Family Governance',0),link('Spiritual',5)])})}

// ---------- 12 intergenerational ----------
V['x-generations']=(s,rs,c)=>mod(11,c,(all,t)=>[[String(upcoming(X(all,'ig_activity','ig_story','ig_visit','ig_bond'),t,60).length),'Activities in 60 days'],[String(X(all,'ig_mentor','ig_spirit','ig_career').length),'Mentorships']],(all,t)=>{const goals=X(all,'ig_goal')
 return sec('Coming up',upcoming(X(all,'ig_activity','ig_story','ig_visit','ig_bond'),t,120),t,8,'Nothing planned.')+g(all,t,'Mentorship',['ig_mentor','ig_spirit','ig_career'],8)+g(all,t,'Skills and expertise',['ig_skills'],8)
 +card('Relationship goals',goals.length?`<div class="wbvr">${goals.map(r=>`<div><span>${esc(r.title)}</span>${meter(num(d(r,'progress')))}<b>${num(d(r,'progress'))}%</b></div>`).join('')}</div>`:empty('No goals yet.'))
 +g(all,t,'Knowledge, culture and stories',['ig_share','ig_culture'],6)+g(all,t,'Communication across generations',['ig_comm'],4)
 +card('Children and ORCHARD',`<p class="wnote">A child’s own mentorship and development stays in ORCHARD. Activities here are the family’s shared ones.</p><p><a class="wlink" href="https://orchard-iota-blue.vercel.app" target="_blank" rel="noopener">Open ORCHARD ↗</a></p>`)
 +linksCard([link('Family History and Legacy',18),link('Culture and Heritage',17),link('Spiritual',5)])})

// ---------- 13 communication ----------
V['x-communication']=(s,rs,c)=>mod(12,c,(all,t)=>[[String(upcoming(X(all,'co_checkin'),t,30).length),'Check-ins in 30 days'],[String(X(all,'co_announce','co_update').length),'Announcements']],(all,t)=>
 sec('Scheduled check-ins',X(all,'co_checkin').sort(byDate),t,8)+g(all,t,'Announcements and updates',['co_announce','co_update'],6)+g(all,t,'Newsletters',['co_news'],4)+g(all,t,'Groups',['co_groups'],5)+g(all,t,'Messages of appreciation and celebration',['co_appreciate','co_celebrate'],6)+g(all,t,'Condolence and encouragement',['co_condole'],4)
 +g(all,t,'Communication preferences',['co_pref'],6)+g(all,t,'Directory',['co_dir'],6)+g(all,t,'Reminders and engagement',['co_remind','co_engage'],6)+linksCard([link('Directory',14,0),link('Calendar',8),link('Hospitality',15)]))

// ---------- 14 development ----------
const DV=['dv_edu','dv_career','dv_bizmentor','dv_entre','dv_spirit','dv_collective','dv_fin']
V['x-development']=(s,rs,c)=>mod(13,c,(all,t)=>{const dv=X(all,...DV);return [[String(dv.filter(r=>d(r,'stage')==='In progress').length),'In progress'],[String(dv.filter(r=>d(r,'stage')==='Completed').length),'Completed']]},(all,t)=>{const ind=X(all,'dv_indep'),pr=X(all,'dv_progress')
 return card('Progress',pr.length?`<div class="wbvr">${pr.map(r=>`<div><span>${esc(r.title)}</span>${meter(num(d(r,'percent')))}<b>${num(d(r,'percent'))}%</b></div>`).join('')}</div>`:empty('No progress recorded.'))
 +card('Towards independence',ind.length?`<div class="wbvr">${ind.map(r=>`<div><span>${esc(person(r))}</span>${meter(num(d(r,'percent')))}<b>${num(d(r,'percent'))}% independent${d(r,'support')?' · still needs: '+esc(d(r,'support')):''}</b></div>`).join('')}</div>`:empty('None tracked.'))
 +g(all,t,'Education and career',['dv_edu','dv_career'],6)+g(all,t,'Business and entrepreneurship',['dv_bizmentor','dv_entre'],6)+g(all,t,'Job opportunities shared',['dv_jobs'],5)+g(all,t,'Networking and skills exchange',['dv_network','dv_skills'],6)+g(all,t,'Financial literacy and spiritual growth',['dv_fin','dv_spirit'],5)+g(all,t,'Talents',['dv_talent'],4)+g(all,t,'Collective programmes',['dv_collective'],4)
 +note('The aim is to build capacity, so relatives can grow, become self-sustaining and help others, rather than only meet immediate needs.')
 +linksCard([link('Projects: education',13,5),link('Projects: business',13,3),link('Welfare',14,5)])})

// ---------- 15 dashboard ----------
V['x-dashboard']=(s,rs,c)=>{const all=A(c),t=c.today,isP=isParent(c),rel=X(all,'dr_profile'),tree=X(all,'tr_multi'),cm=X(all,...CMF).filter(r=>d(r,'stage')==='Active'),late=cm.filter(r=>stat(r,t)==='Overdue')
 const sch=X(all,'fs_schedule').filter(r=>d(r,'stage')==='Active'),up=upcoming(X(all,...SUP).filter(r=>['Planned','Approved'].includes(d(r,'stage'))),t,60)
 return tiles([[String(rel.length),'Relatives registered'],[String(new Set(rel.map(r=>d(r,'branch'))).size),'Branches'],[String(cm.length),'Active commitments'],[String(late.length),'Overdue',late.length?'bad':'good']])
 +(isP?tiles([[money(paidIn(all,t)),'Support this month'],[money(sum(up,r=>num(d(r,'amount')))),'Contributions coming'],[String(X(all,'wf_prog').length),'Welfare programmes'],[String(X(all,'em_request','em_medical','em_bereave').filter(r=>d(r,'stage')!=='Resolved').length),'Emergency requests open']]):'')
 +card('Branches and generations',bars(cnt(tree,r=>d(r,'branch')),x=>String(x)))
 +sec('Upcoming birthdays and anniversaries',upcoming(X(all,'ev_birth','ev_anniv','dr_dates'),t,45),t,6,'None in 45 days.')+sec('Upcoming events and reunions',upcoming(X(all,...EVF,...REVT),t,120),t,6,'None planned.')+sec('Scheduled meetings',upcoming(X(all,'mt_sched'),t,120),t,4,'No meetings.')
 +sec('Outstanding obligations',late,t,6,'Nothing is overdue.')+(isP?sec('Upcoming financial contributions',up,t,6,'None scheduled.'):'')
 +card('Elders requiring support',`<p>${X(all,'el_profile').filter(r=>d(r,'independence')!=='Independent').length} of ${X(all,'el_profile').length} need some help</p>`)
 +card('Ongoing development initiatives',`<p>${X(all,...DV).filter(r=>d(r,'stage')==='In progress').length} in progress</p>`)
 +card('Assigned responsibilities',`<div class="wbvr">${c.people.map(p=>{const o=[...cm,...X(all,'mt_action','ru_resp','em_resp').filter(open)].filter(r=>same(d(r,'who')||d(r,'owner'),p.name));return o.length?`<div><span>${esc(p.name)}</span><b>${o.length} open</b></div>`:''}).join('')}</div>`)
 +sec('Upcoming intergenerational activities',upcoming(X(all,'ig_activity','ig_story','ig_visit','ig_bond'),t,60),t,5,'None planned.')
 +linksCard([link('Family Governance',0),link('Family Finance',2),link('Spiritual',5),link('Health',6),link('Calendar',8),link('Records',10),link('Safety',11),link('Legal',12),link('Projects',13),link('Legacy',18),link('ORCHARD',0)])+privacyNote(PRIV)}

const prevModule=hooks.module
hooks.module=(spec,rs,c)=>spec.cat===14?`<div class="wb">${(V[spec.view]||(()=>''))(spec,rs,c)}</div>`:prevModule(spec,rs,c)
