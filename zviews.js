// Property and Asset Management: bespoke module views.
// Property cards, plot cards, vehicle value bars, room inventories, a valuables vault, an ownership-paper matrix,
// a valuation trail, a maintenance board, a renovation pipeline, warranty countdowns, a tax calendar,
// an acquisition and disposal board, an equity ring, a rent roll and an insurance coverage map.
// Values, ownership papers, mortgage, tax and insurance records are visible to parents only.
import {hooks,esc,tiles,card,meter,ring,empty,fd,groupBy,sum,open,diff,num,specOf,d,FM,money,byDate,btn,sameN,note,V,privacyNote} from './finlib.js'
import {steps} from './workbench.js'
import './wviews.js'

const A=c=>c.everything.filter(r=>r.category===4)
const fm=r=>FM(r).replace(/^z_/,'')
const X=(all,...k)=>all.filter(r=>k.includes(fm(r)))
const st=(r,t)=>hooks.status(specOf(r),r,t)||['','']
const att=(r,t)=>open(r)&&['warn','bad'].includes(st(r,t)[1])
const row=(r,t)=>{const s=st(r,t);return btn(r,`<time>${r.date?fd(r.date):'—'}</time>${esc(r.title)}<em>${esc([hooks.meta(specOf(r),r,t),s[0]].filter(Boolean).join(' · '))}</em>`,s[1]==='bad'?'bad':s[1]==='warn'?'warn':'')}
const ol=(items,t,n=8)=>items.length?`<div class="wagenda">${items.slice(0,n).map(r=>row(r,t)).join('')}</div>`:''
const sec=(title,items,t,n,none)=>card(title,ol(items,t,n)||empty(none||'Nothing here yet.'))
const link=(label,id,m)=>`<button data-act="go" data-id="${id}"${m!==undefined?` data-m="${m}"`:''}>${esc(label)}</button>`
const linksCard=items=>card('Connected modules',`<div class="wreports">${items.join('')}</div>`)
const pct=(a,b)=>b?Math.round(100*a/b):0
const upcoming=(rs,t,days=90)=>rs.filter(r=>open(r)&&r.date&&r.date>=t&&diff(r.date,t)<=days).sort(byDate)
const isParent=c=>c.people.some(p=>/parent|head/i.test(p.role)&&sameN(p.name,c.viewer))
const progress=r=>{const s=steps(d(r,'steps')||'');return s.length?pct(s.filter(x=>x.done).length,s.length):0}
const printBar='<div class="pc-print"><button data-act="print">Print this page</button></div>'
const mod=(m,c,extra,body,priv)=>{const all=A(c),t=c.today,mr=all.filter(r=>r.m===m),ex=extra?extra(all,t):[],at=[String(mr.filter(r=>att(r,t)).length),'Need attention',mr.some(r=>att(r,t))?'warn':'good'];return printBar+tiles(ex.length?[at,...ex]:[[String(mr.length),'Records'],at])+body(all,t)+(priv?privacyNote(priv):'')}
const N=(r,k)=>num(d(r,k))
const left=(r,t)=>r.date?diff(r.date,t):null
const pill=(r,t)=>{const n=left(r,t);if(n===null)return '';const cls=n<0?'bad':n<=30?'warn':'ok';return `<span class="pc-pill ${cls}">${n<0?(-n)+' days past':n===0?'today':n+' days left'}</span>`}
const bars=(items)=>`<div class="wbvr">${items.map(([a,p,b,k])=>`<div><span>${esc(a)}</span>${meter(Math.max(0,Math.min(100,p)),k||'')}<b>${b}</b></div>`).join('')||empty('Nothing recorded yet.')}</div>`
const HOME='Maple Street house'
// Read-through from Family Financial Management: nothing here is typed in twice.
const FIN=c=>isParent(c)?c.everything.filter(r=>r.category===2):[]
const loans=c=>FIN(c).filter(r=>d(r,'dtype')==='Mortgage'&&d(r,'balance')!=='')
const polOf=(c,name)=>FIN(c).find(r=>d(r,'ptype')&&d(r,'premium')!==''&&String(r.title).toLowerCase()===String(name||'').toLowerCase())
const loanOf=(c,name)=>loans(c).find(r=>String(r.title).toLowerCase()===String(name||'').toLowerCase())||loans(c)[0]
const fromFin='<small class="pa-src">Live from Family Finance</small>'
const PRIV='Values, ownership papers, mortgage, tax and insurance records are visible to parents only.'
const reg=(all,keys,fields)=>`<div class="pa-grid">${X(all,...keys).map(r=>`<article>${btn(r,`<strong>${esc(r.title)}</strong>`)}<div class="chips">${fields.map(([k,l])=>d(r,k)?`<span>${esc(l?l+': ':'')}${esc(d(r,k))}</span>`:'').join('')}</div></article>`).join('')||empty('Nothing recorded yet.')}</div>`
const val=r=>N(r,'value')||N(r,'amount')||N(r,'price')

// 1 residential
V['z-residential']=(s,rs,c)=>mod(0,c,(all,t)=>[[String(X(all,'zr_dir').length),'Properties'],[String(X(all,'zr_keys').filter(r=>d(r,'stage')==='Lent').length),'Keys lent out'],[String(X(all,'zr_wish').filter(open).length),'Improvement ideas']],(all,t)=>{
 const props=X(all,'zr_dir')
 return card('Properties',`<div class="pa-houses">${props.map(r=>`<article class="pa-house"><svg viewBox="0 0 48 40" aria-hidden="true"><path d="M4 20 24 4l20 16v18H4z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M19 38V26h10v12" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>${btn(r,`<strong>${esc(r.title)}</strong>`)}<em>${esc(d(r,'address'))}</em><div class="chips"><span>${esc(d(r,'tenure'))}</span><span>${N(r,'bedrooms')} bedrooms</span><span>${N(r,'area')} m²</span></div></article>`).join('')||empty('No properties yet.')}</div>`)
 +sec('Rooms, fixtures and occupancy',X(all,'zr_occ','zr_rooms','zr_fix'),t,8)+sec('Keys and access',X(all,'zr_keys','zr_safe'),t,6)+sec('Utility accounts',X(all,'zr_util'),t,4)
 +sec('Inspections',upcoming(X(all,'zr_insp'),t,180),t,3,'No inspection planned.')+sec('Improvement wish list',X(all,'zr_wish').filter(open),t,5)+sec('Energy, plans and history',X(all,'zr_energy','zr_plans','zr_hist'),t,6)
 +linksCard([link('Household Maintenance',3,15),link('Mortgage tracking',4,13),link('Insurance',2,11),link('Calendar',8)])},'Keys, safes and utility accounts are visible to parents only.')

// 2 land
V['z-land']=(s,rs,c)=>mod(1,c,(all,t)=>[[String(X(all,'zl_dir').length),'Plots'],[String(X(all,'zl_dispute').filter(open).length),'Open disputes'],[money(sum(X(all,'zl_inv'),r=>N(r,'value'))),'Estimated value']],(all,t)=>{
 const inv=X(all,'zl_inv')
 return card('Plots',reg(all,['zl_dir'],[['location',''],['size',''],['unit',''],['use',''],['tenure','']]))
 +card('Portfolio performance',bars(inv.map(r=>[d(r,'plot'),pct(N(r,'value')-N(r,'cost'),N(r,'cost')||1)*2,`${money(N(r,'cost'))} → ${money(N(r,'value'))}`,'good'])))
 +sec('Surveys, zoning and boundaries',X(all,'zl_surv','zl_zone','zl_bound','zl_ease'),t,8)+sec('Plans and development',X(all,'zl_use','zl_dev'),t,5)+sec('Leases and caretakers',X(all,'zl_lease','zl_care'),t,5)
 +sec('Visits',upcoming(X(all,'zl_visit','zl_bound'),t,120),t,4,'No visit planned.')+sec('Disputes and costs',X(all,'zl_dispute','zl_cost'),t,5)
 +linksCard([link('Ownership papers',4,6),link('Property taxes',4,11),link('Legal',12),link('Projects',13)])},PRIV)

// 3 vehicles
V['z-vehicles']=(s,rs,c)=>mod(2,c,(all,t)=>{const v=X(all,'zv_val');return [[money(sum(v,r=>N(r,'value'))),'Fleet market value'],[String(X(all,'zv_replace').filter(open).length),'Replacements planned']]},(all,t)=>{
 const v=X(all,'zv_val'),dep=X(all,'zv_dep')
 return card('What each vehicle is worth',bars(v.map(r=>{const o=dep.find(x=>d(x,'vehicle')===d(r,'vehicle'));return [d(r,'vehicle'),pct(N(r,'value'),N(o||{},'cost')||N(r,'value')),`${money(N(r,'value'))}${o?` of ${money(N(o,'cost'))}`:''}`,'good']})))
 +card('Replacement savings',bars(X(all,'zv_replace').map(r=>[d(r,'vehicle'),pct(N(r,'saved'),N(r,'budget')||1),`${money(N(r,'saved'))} of ${money(N(r,'budget'))}`,''])))
 +card('Cost of ownership',bars(X(all,'zv_tco').map(r=>{const tot=N(r,'bought')+N(r,'running')+N(r,'insurance')-N(r,'resale');return [d(r,'vehicle'),Math.min(100,pct(tot,N(r,'bought')||1)),`${money(tot)} net over ownership`,'warn']})))
 +sec('Expected life and depreciation',X(all,'zv_life','zv_dep'),t,4)+sec('Sale and trade-in',X(all,'zv_sale'),t,3)+sec('Damage history',X(all,'zv_damage'),t,4)
 +note('Registration, insurance, servicing and the daily running of vehicles are in Travel and Mobility. This module only follows what a vehicle is worth.')
 +linksCard([link('Vehicle management',16,0),link('Vehicle servicing',16,1),link('Valuations',4,7),link('Finance',2)])},PRIV)

// 4 furniture
V['z-furniture']=(s,rs,c)=>mod(3,c,(all,t)=>[[String(X(all,'zf_furn','zf_app','zf_elec','zf_out').length),'Items registered'],[money(sum(X(all,'zf_value'),r=>N(r,'replacement'))),'Replacement value']],(all,t)=>{
 const items=X(all,'zf_furn','zf_app','zf_elec','zf_out'),rooms=[...groupBy(items,r=>d(r,'room')||d(r,'place')||'Elsewhere')]
 return card('Room by room',`<div class="pa-rooms">${rooms.map(([n,a])=>`<article><h6>${esc(n)}<small>${a.length} · ${money(sum(a,r=>N(r,'price')))}</small></h6>${a.map(r=>btn(r,esc(d(r,'item')||r.title)+`<em>${esc(d(r,'condition'))}</em>`,d(r,'condition')==='Poor'?'bad':d(r,'condition')==='Fair'?'warn':'')).join('')}</article>`).join('')||empty('Nothing registered.')}</div>`)
 +sec('Condition and replacement',X(all,'zf_cond','zf_repl').filter(open),t,6)+sec('Manuals, serials and sets',X(all,'zf_manual','zf_serial','zf_set','zf_room','zf_move'),t,8)
 +note('Kitchen utensils, cookware and cooking appliances are tracked in Food and Nutrition under Kitchen Management, so they are not repeated here.')
 +linksCard([link('Kitchen Management',7,15),link('Warranties',4,10),link('Valuations',4,7),link('Procurement',3,16)])},PRIV)

// 4b interiors
const HEX={terracotta:'#b5532f',gold:'#d9a441',cream:'#f1e6c8',sage:'#9db38a','sage green':'#9db38a',brown:'#7a4a24',green:'#2f8f4a',white:'#f4f4f4',grey:'#888',blue:'#2a6fd6',navy:'#1f2d5c',oak:'#c69a62','light oak':'#d8b684',black:'#222',red:'#c42b2b',pink:'#e86aa5',sand:'#cbbf9a'}
const sw=n=>{const k=String(n||'').toLowerCase();return `<i class="pa-sw" style="background:${HEX[k]||`hsl(${[...k].reduce((a,ch)=>(a*31+ch.charCodeAt(0))%360,7)} 45% 55%)`}" title="${esc(n)}"></i>`}
const IMG={svg:'image/svg+xml',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',gif:'image/gif'}
const pic=r=>{const f=(r.files||[]).find(x=>IMG[(x.name.split('.').pop()||'').toLowerCase()]);return f?`<img class="pa-pic" alt="" src="data:${IMG[f.name.split('.').pop().toLowerCase()]};base64,${f.bytes}">`:''}
V['z-interiors']=(s,rs,c)=>mod(4,c,(all,t)=>{const w=X(all,'zh_wish');return [[String(X(all,'zh_plan').filter(open).length),'Rooms in progress'],[String(w.filter(r=>['Wish','Shortlisted','Ordered'].includes(d(r,'stage'))).length),'Pieces still to place'],[money(sum(X(all,'zh_spend').filter(r=>d(r,'stage')==='Paid'),r=>N(r,'amount'))),'Spent on styling']]},(all,t)=>{
 const plans=X(all,'zh_plan'),pals=X(all,'zh_pal'),moods=X(all,'zh_mood'),wish=X(all,'zh_wish'),bud=X(all,'zh_budget')
 const rooms=[...new Set([...plans.map(r=>d(r,'room')),...pals.map(r=>d(r,'room'))])]
 const col=(l,k)=>`<div class="col"><h6>${l}</h6>${wish.filter(r=>d(r,'stage')===k).map(r=>btn(r,`<strong>${esc(d(r,'item'))}</strong><em>${esc(d(r,'room'))} · ${money(N(r,'estimate'))}</em>`,d(r,'priority')==='High'?'warn':'')).join('')||'<small>—</small>'}</div>`
 return card('Room by room',`<div class="pa-rooms pa-design">${rooms.map(n=>{const pl=plans.find(r=>d(r,'room')===n),pa=pals.find(r=>d(r,'room')===n),mb=moods.find(r=>d(r,'room')===n),bg=bud.find(r=>d(r,'room')===n)
  return `<article>${mb&&pic(mb)?pic(mb):''}<h6>${esc(n)}<small>${pl?esc(d(pl,'stage')):''}</small></h6>${pl?btn(pl,`${esc(d(pl,'style'))} · ${money(N(pl,'budget'))}`):''}${pa?`<div class="pa-pal">${sw(d(pa,'main'))}${sw(d(pa,'accent'))}<span>${esc(d(pa,'name'))} · ${esc(d(pa,'finish'))}</span></div>`:''}${bg?meter(pct(N(bg,'spent'),N(bg,'budget')||1),N(bg,'spent')>N(bg,'budget')?'bad':'good')+`<small>${money(N(bg,'spent'))} of ${money(N(bg,'budget'))}</small>`:''}</article>`}).join('')||empty('No rooms planned yet.')}</div>`)
 +card('Wish list board',`<div class="pc-board four">${col('Wish','Wish')}${col('Shortlisted','Shortlisted')}${col('Ordered','Ordered')}${col('Placed','Placed')}</div>`)
 +card('Mood boards',`<div class="pa-moods">${moods.map(r=>`<article>${pic(r)}${btn(r,`<strong>${esc(d(r,'room'))}</strong><em>${esc(d(r,'theme'))}</em>`)}</article>`).join('')||empty('Attach inspiration images to a mood board record.')}</div>`)
 +card('Plant care',`<div class="pa-clock">${X(all,'zh_plant').map(r=>{const n=r.date?diff(t,r.date):null,due=n!==null&&n>=N(r,'water');return btn(r,`<strong>${esc(d(r,'plant'))}</strong><em>${esc(d(r,'room'))} · ${esc(d(r,'light'))} light · every ${N(r,'water')} days · ${esc(d(r,'carer'))}</em><span class="pc-pill ${due?'warn':'ok'}">${due?'water now':n===null?'':`watered ${n}d ago`}</span>`)}).join('')||empty('No plants yet.')}</div>`)
 +sec('Walls, floors and finishes',X(all,'zh_finish'),t,5)+sec('Lighting, soft furnishings and wall art',X(all,'zh_light','zh_soft','zh_art'),t,8)+sec('Garden and exterior',X(all,'zh_garden'),t,4)
 +sec('Seasonal refresh',upcoming(X(all,'zh_season'),t,150),t,3,'No refresh planned.')+sec('Declutter and organisation',X(all,'zh_org'),t,3)+sec('Styling purchases',X(all,'zh_spend'),t,5)
 +card('Before and after',`<div class="pa-moods">${X(all,'zh_photo').map(r=>`<article>${pic(r)}${btn(r,`<strong>${esc(d(r,'view'))} · ${esc(d(r,'room'))}</strong><em>${esc(d(r,'note'))}</em>`)}</article>`).join('')||empty('Attach before and after photographs.')}</div>`)
 +sec('Designers and suppliers',X(all,'zh_pro'),t,4)
 +note('Furniture you already own is in the Furniture and Appliances Register. Contractor-led building work is in Repairs and Renovations, and larger builds sit in Family Projects. This module is the design side: how rooms and grounds should look and feel.')
 +linksCard([link('Furniture and appliances',4,3),link('Repairs and renovations',4,9),link('Valuables',4,5),link('Interior design project',13,1),link('Procurement',3,16)])},'Room budgets are visible to parents only.')

// 5 valuables
V['z-valuables']=(s,rs,c)=>mod(5,c,(all,t)=>{const v=X(all,'zp_art','zp_coll','zp_metal','zp_tools');return [[String(v.length),'Valuables'],[money(sum(v,r=>N(r,'value'))),'Estimated value']]},(all,t)=>{
 const kinds=[['Art and antiques','zp_art'],['Collections','zp_coll'],['Precious metals','zp_metal'],['Heirlooms','zp_heir'],['Instruments','zp_instr'],['Tools','zp_tools'],['Sentimental','zp_sent']]
 return card('The vault',`<div class="pa-vault">${kinds.map(([l,k])=>`<article><h6>${l}</h6>${X(all,k).map(r=>btn(r,`<strong>${esc(d(r,'item')||d(r,'collection'))}</strong>${val(r)?`<em>${money(val(r))}</em>`:''}`)).join('')||'<small>—</small>'}</article>`).join('')}</div>`)
 +sec('Cover status',X(all,'zp_cover'),t,4)+sec('Appraisals due',X(all,'zp_appr'),t,4)+sec('Storage and provenance',X(all,'zp_loc','zp_prov'),t,5)
 +linksCard([link('Valuations',4,7),link('Insurance',4,15),link('Ownership papers',4,6)])},'Valuables, where they are kept and who can reach them are visible to parents only. Sentimental items and heirlooms are shared with the family.')

// 6 ownership
V['z-ownership']=(s,rs,c)=>mod(6,c,(all,t)=>{const r=X(all,'zo_reg');return [[String(r.filter(x=>d(x,'stage')==='Held').length),'Papers held'],[String(r.filter(x=>d(x,'stage')==='Missing').length+X(all,'zo_miss').filter(open).length),'Missing or being recovered']]},(all,t)=>{
 const by=[...groupBy(X(all,'zo_reg'),r=>d(r,'asset')||r.title)]
 return card('Papers by asset',`<div class="pa-papers">${by.map(([a,rs2])=>`<article><h6>${esc(a)}</h6>${rs2.map(r=>btn(r,`${esc(d(r,'doc'))}<em>${esc(d(r,'stage'))}</em>`,['Missing','Expired'].includes(d(r,'stage'))?'bad':d(r,'stage')==='Pending'?'warn':'')).join('')}</article>`).join('')||empty('No papers registered.')}</div>`)
 +sec('Originals, copies and chain of title',X(all,'zo_orig','zo_copy','zo_chain','zo_ver'),t,8)+sec('Missing and expiring',X(all,'zo_miss','zo_exp').filter(open),t,5)+sec('Succession, powers and liens',X(all,'zo_trans','zo_poa','zo_lien'),t,5)
 +sec('Annual ownership audit',X(all,'zo_audit'),t,2)+sec('Sharing log',X(all,'zo_share'),t,4)
 +linksCard([link('Records and Documents',10),link('Legal',12),link('Land portfolio',4,1),link('Asset insurance',4,15)])},PRIV)

// 7 valuations
V['z-valuations']=(s,rs,c)=>mod(7,c,(all,t)=>{const h=X(all,'zq_hist');return [[money(sum(h,r=>N(r,'value'))),'Latest recorded values'],[String(X(all,'zq_sched').filter(open).length),'Revaluations due']]},(all,t)=>{
 const h=X(all,'zq_hist').sort(byDate)
 return card('Valuation trail',`<ol class="pa-trail">${h.map(r=>`<li>${btn(r,`<time>${r.date?fd(r.date):''}</time><strong>${money(N(r,'value'))}</strong><em>${esc(d(r,'method'))} · ${esc(d(r,'valuer'))}</em>`)}</li>`).join('')||empty('No valuations yet.')}</ol>`)
 +card('Gain and loss',bars(X(all,'zq_gain').map(r=>[r.title,50+pct(N(r,'current')-N(r,'cost'),N(r,'cost')||1),`${money(N(r,'cost'))} → ${money(N(r,'current'))}`,N(r,'current')>=N(r,'cost')?'good':'bad'])))
 +sec('Appraisals and revaluation',X(all,'zq_prof','zq_sched').filter(open),t,5)+sec('Comparables and replacement values',X(all,'zq_mkt','zq_ins','zq_dep'),t,6)+sec('Valuers, methods and annual review',X(all,'zq_valuer','zq_method','zq_review'),t,5)
 +linksCard([link('Property register',4,0),link('Valuables',4,5),link('Insurance',4,15),link('Net worth',2,12)])},PRIV)

// 8 maintenance
V['z-maintenance']=(s,rs,c)=>mod(8,c,(all,t)=>[[String(upcoming(X(all,'zm_plan'),t,30).length),'Due in 30 days'],[money(sum(X(all,'zm_fund'),r=>N(r,'setaside'))),'Reserve set aside']],(all,t)=>{
 const plan=X(all,'zm_plan'),cols=[['Overdue',plan.filter(r=>open(r)&&r.date&&r.date<t)],['Next 30 days',upcoming(plan,t,30)],['Later',plan.filter(r=>open(r)&&r.date&&diff(r.date,t)>30)],['Done',plan.filter(r=>!open(r))]]
 return card('Maintenance board',`<div class="pc-board pa-cols">${cols.map(([l,a])=>`<div class="col"><h6>${l}</h6>${a.map(r=>btn(r,`<strong>${esc(r.title)}</strong><em>${esc(d(r,'task'))}${r.date?' · '+fd(r.date):''}</em>`)).join('')||'<small>—</small>'}</div>`).join('')}</div>`)
 +card('Maintenance reserve',bars(X(all,'zm_fund').map(r=>[d(r,'note')||r.title,pct(N(r,'setaside'),N(r,'target')||1),`${money(N(r,'setaside'))} of ${money(N(r,'target'))}`,''])))
 +sec('Seasonal tasks and inspections',X(all,'zm_season','zm_insp'),t,5)+sec('Service history and spending',X(all,'zm_log','zm_spend'),t,6)+sec('Providers, intervals and reminders',X(all,'zm_prov','zm_spec','zm_remind','zm_trend'),t,6)
 +linksCard([link('Household Maintenance',3,15),link('Repairs and renovations',4,9),link('Warranties',4,10),link('Service providers',3,10)])})

// 9 repairs
V['z-renovations']=(s,rs,c)=>mod(9,c,(all,t)=>[[String(X(all,'zx_req').filter(open).length),'Open repairs'],[String(X(all,'zx_reno').filter(open).length),'Renovations underway']],(all,t)=>{
 const req=X(all,'zx_req'),stages=['Reported','Quoted','Approved','In progress','Fixed']
 return card('Repair pipeline',`<div class="pc-board pa-cols">${stages.map(l=>`<div class="col"><h6>${l}</h6>${req.filter(r=>d(r,'stage')===l).map(r=>btn(r,`<strong>${esc(d(r,'issue')||r.title)}</strong><em>${esc(d(r,'urgency'))}</em>`,d(r,'urgency')==='High'?'bad':'')).join('')||'<small>—</small>'}</div>`).join('')}</div>`)
 +card('Budget against actual',bars(X(all,'zx_budget').map(r=>[d(r,'project'),pct(N(r,'actual'),N(r,'budget')||1),`${money(N(r,'actual'))} of ${money(N(r,'budget'))}`,N(r,'actual')>N(r,'budget')?'bad':'good'])))
 +card('Renovation progress',bars(X(all,'zx_reno').map(r=>{const ph=X(all,'zx_phase'),dn=ph.filter(x=>!open(x)).length;return [r.title,pct(dn,ph.length||1),`${dn} of ${ph.length} phases done`,'good']})))
 +sec('Quotes and work orders',X(all,'zx_quote','zx_work'),t,5)+sec('Permits, snags and warranties',X(all,'zx_perm','zx_snag','zx_warr'),t,5)+sec('Decisions, photographs and contractors',X(all,'zx_decide','zx_photo','zx_contr','zx_pay'),t,6)
 +linksCard([link('Maintenance',4,8),link('Projects',13),link('Finance',2),link('Service providers',3,10)])},'Quotes, budgets and payments are visible to parents only.')

// 10 warranties
V['z-warranties']=(s,rs,c)=>mod(10,c,(all,t)=>{const w=X(all,'zw_reg');return [[String(w.filter(r=>d(r,'stage')==='Active').length),'Active warranties'],[String(w.filter(r=>left(r,t)!==null&&left(r,t)>=0&&left(r,t)<=90).length),'Expiring in 90 days'],[money(sum(X(all,'zw_save'),r=>N(r,'saved'))),'Recovered by warranty']]},(all,t)=>{
 const w=X(all,'zw_reg').sort(byDate)
 return card('Warranty clock',`<div class="pa-clock">${w.map(r=>btn(r,`<strong>${esc(r.title)}</strong><em>${esc(d(r,'provider'))} · ${esc(d(r,'cover'))}</em>${pill(r,t)}`)).join('')||empty('No warranties yet.')}</div>`)
 +sec('Claims',X(all,'zw_claim','zw_hist'),t,5)+sec('Alerts and extended plans',X(all,'zw_exp','zw_ext'),t,5)+sec('Proof, conditions, centres and serials',X(all,'zw_proof','zw_cond','zw_centre','zw_serial'),t,8)
 +linksCard([link('Furniture and appliances',4,3),link('Household Procurement',3,16),link('Maintenance',4,8)])})

// 11 taxes
V['z-taxes']=(s,rs,c)=>mod(11,c,(all,t)=>[[String(X(all,'zt_due','zt_levy','zt_other').filter(open).length),'Charges to pay'],[money(sum(X(all,'zt_due','zt_levy','zt_other').filter(open),r=>N(r,'amount'))),'Amount due']],(all,t)=>{
 const due=X(all,'zt_due','zt_levy','zt_other').filter(open).sort(byDate),hist=X(all,'zt_hist').sort((a,b)=>N(a,'year')-N(b,'year'))
 return card('Tax calendar',`<div class="pa-clock">${due.map(r=>btn(r,`<strong>${esc(r.title)}</strong><em>${esc(d(r,'authority')||d(r,'levy'))} · ${money(N(r,'amount'))}</em>${pill(r,t)}`)).join('')||empty('Nothing due.')}</div>`)
 +card('Tax paid by year',bars(hist.map(r=>[String(N(r,'year')),pct(N(r,'paid'),Math.max(...hist.map(x=>N(x,'paid')))||1),money(N(r,'paid')),''])))
 +sec('Assessments, appeals and reliefs',X(all,'zt_assess','zt_appeal','zt_exempt'),t,6)+sec('Notices and authorities',X(all,'zt_notice','zt_auth'),t,4)+sec('Payments and planning',X(all,'zt_pay','zt_plan'),t,4)
 +note('Income and wider tax filings stay in Family Financial Management. This module holds only taxes on what the family owns.')
 +linksCard([link('Tax administration',2,10),link('Finance',2),link('Land portfolio',4,1)])},PRIV)

// 12 transactions
V['z-transactions']=(s,rs,c)=>mod(12,c,(all,t)=>[[String(X(all,'zd_wish').filter(open).length),'Acquisitions planned'],[String(X(all,'zd_sell','zd_offer').filter(open).length),'Disposals underway']],(all,t)=>{
 const col=(l,rs2)=>`<div class="col"><h6>${l}</h6>${rs2.map(r=>btn(r,`<strong>${esc(r.title)}</strong><em>${esc(d(r,'stage'))}</em>`)).join('')||'<small>—</small>'}</div>`
 const w=X(all,'zd_wish'),s2=X(all,'zd_sell','zd_offer')
 return card('Acquisition board',`<div class="pc-board">${col('Wish list',w.filter(r=>['Wish','Researching'].includes(d(r,'stage'))))}${col('Approved',[...w.filter(r=>d(r,'stage')==='Approved'),...X(all,'zd_approve').filter(r=>d(r,'stage')==='Approved')])}${col('Bought',w.filter(r=>d(r,'stage')==='Bought'))}</div>`)
 +card('Disposal board',`<div class="pc-board">${col('Considering',s2.filter(r=>['Considering','Listed'].includes(d(r,'stage'))))}${col('Offers',s2.filter(r=>['Received','Countered'].includes(d(r,'stage'))))}${col('Done',s2.filter(r=>['Sold','Accepted'].includes(d(r,'stage'))))}</div>`)
 +card('Gain and loss on disposal',bars(X(all,'zd_gainloss').map(r=>[r.title,50+pct(N(r,'proceeds')-N(r,'cost'),N(r,'cost')||1),`${money(N(r,'cost'))} → ${money(N(r,'proceeds'))}`,N(r,'proceeds')>=N(r,'cost')?'good':'bad'])))
 +sec('Evaluations, approvals and funding',X(all,'zd_eval','zd_approve','zd_fund'),t,6)+sec('Due diligence and transfer',X(all,'zd_dd','zd_transfer'),t,4)+sec('Records, gifts and scrapping',X(all,'zd_buy','zd_give','zd_scrap','zd_hist'),t,6)
 +linksCard([link('Procurement',3,16),link('Ownership papers',4,6),link('Finance approvals',2,16),link('Projects',13)])},PRIV)

// 13 mortgage
V['z-mortgage']=(s,rs,c)=>mod(13,c,(all,t)=>{const l=loans(c)[0],e=X(all,'zg_equity')[0];if(!l)return [];const v=e?N(e,'value'):0;return [[money(N(l,'balance')),'Still owed (from Finance)'],[v?pct(v-N(l,'balance'),v)+'%':'—','Owned outright']]},(all,t)=>{
 const e=X(all,'zg_equity')[0],link0=X(all,'zg_loan')[0],loan=loanOf(c,link0&&d(link0,'debt')),val=e?N(e,'value'):0,owed=loan?N(loan,'balance'):0,ow=val?pct(val-owed,val):0
 return (loan&&val?card('Equity position',`<div class="cu-chal">${ring(ow,ow+'%')}<span><strong>${money(val-owed)} owned</strong><em>${money(owed)} still owed on ${money(val)}</em>${fromFin}</span></div>`):card('Equity position',empty(loan?'Add a property value to see equity.':'No mortgage found in Debt Management.')))
 +(loan?card('The loan',`${btn(loan,`<strong>${esc(loan.title)}</strong>`)}<div class="chips"><span>${esc(d(loan,'lender'))}</span><span>${N(loan,'rate')}%</span><span>${money(N(loan,'payment'))} a month</span><span>${Math.round(N(loan,'term')/12)} years</span><span>${money(N(loan,'principal'))} borrowed</span></div>${fromFin}${link0?`<p class="gnote">Property side: ${esc(d(link0,'type'))}. ${esc(d(link0,'purpose'))}</p>`:''}`):'')
 +card('Stress test',bars(X(all,'zg_stress').map(r=>[`At ${N(r,'rate')}%`,pct(N(r,'payment'),2400),`${money(N(r,'payment'))} a month · ${esc(d(r,'verdict'))}`,d(r,'verdict')==='Comfortably'?'good':'warn'])))
 +sec('Rate changes, fixed term and refinancing',X(all,'zg_rate','zg_fixed','zg_refi'),t,6)+sec('Overpayments and payoff plan',X(all,'zg_extra','zg_payoff'),t,4)+sec('Cover, lender and documents',X(all,'zg_cover','zg_lender','zg_doc'),t,5)
 +note('Balance, rate, payment and term are read from Debt Management in Family Financial Management, so they are never typed in twice. Change them there.')
 +linksCard([link('Debt management',2,6),link('Recurring bills',2,9),link('Property register',4,0),link('Insurance',2,11)])},PRIV)

// 14 rentals
V['z-rentals']=(s,rs,c)=>mod(14,c,(all,t)=>{const u=X(all,'zn_unit');return [[money(sum(u.filter(r=>d(r,'status')==='Let'),r=>N(r,'rent'))),'Rent a month'],[String(u.filter(r=>d(r,'status')!=='Let').length+X(all,'zn_vacancy').filter(open).length),'Vacant or advertised']]},(all,t)=>{
 const units=X(all,'zn_unit')
 return card('Rent roll',`<div class="pa-roll">${units.map(r=>{const rent=X(all,'zn_rent').filter(x=>d(x,'unit')===d(r,'unit')).sort(byDate)[0];return btn(r,`<strong>${esc(d(r,'unit'))}</strong><em>${money(N(r,'rent'))} · ${esc(d(r,'status'))}${rent?' · '+esc(d(rent,'stage')):''}</em>`,d(r,'status')==='Let'?'':'warn')}).join('')||empty('No units yet.')}</div>`)
 +card('Yield',bars(X(all,'zn_yield').map(r=>[r.title,pct(N(r,'income')-N(r,'costs'),N(r,'value')||1)*10,`${(100*(N(r,'income')-N(r,'costs'))/(N(r,'value')||1)).toFixed(1)}% net yield`,'good'])))
 +sec('Tenants, agreements and deposits',X(all,'zn_tenant','zn_lease','zn_deposit'),t,6)+sec('Rent due',upcoming(X(all,'zn_rent'),t,60),t,4,'No rent due soon.')+sec('Requests, inspections and notices',X(all,'zn_maint','zn_insp','zn_notice'),t,6)
 +sec('Vacancy and screening',X(all,'zn_vacancy','zn_screen'),t,4)+sec('Arrears, compliance and costs',X(all,'zn_arrears','zn_legal','zn_cost'),t,5)
 +linksCard([link('Finance income',2,0),link('Maintenance',4,8),link('Legal',12),link('Property taxes',4,11)])},'Tenant details, deposits and arrears are visible to parents only.')

// 15 insurance
V['z-insurance']=(s,rs,c)=>mod(15,c,(all,t)=>{const m=X(all,'zi_map');const prem=sum(m,r=>{const p=polOf(c,d(r,'policy'));return p?N(p,'premium')*(d(p,'cad')==='Annual'?1/12:d(p,'cad')==='Quarterly'?1/3:1):0});return [[String(X(all,'zi_gap').filter(open).length),'Coverage gaps'],[money(prem),'Premiums a month (from Finance)']]},(all,t)=>{
 const map=X(all,'zi_map'),sum2=X(all,'zi_sum')
 return card('Coverage map',`<div class="pa-grid">${map.map(r=>{const p=polOf(c,d(r,'policy'));return `<article>${btn(r,`<strong>${esc(r.title)}</strong>`,d(r,'covered')==='No'?'bad':d(r,'covered')==='Partly'?'warn':'')}<div class="chips"><span>${esc(d(r,'policy'))}</span>${p?`<span>${esc(d(p,'insurer'))}</span><span>${money(N(p,'premium'))} ${esc(String(d(p,'cad')).toLowerCase())}</span><span>Cover ${money(N(p,'cover'))}</span><span>Renews ${p.date?fd(p.date):'—'}</span><span>Excess ${money(N(p,'excess'))}</span>`:'<span>Policy not found in Finance</span>'}<span>Covered: ${esc(d(r,'covered'))}</span></div>${p?fromFin:''}</article>`}).join('')||empty('Nothing mapped yet.')}</div>`)
 +card('Sum insured against replacement',bars(sum2.map(r=>{const p=polOf(c,d(r,'policy')),cv=p?N(p,'cover'):0;return [r.title,pct(cv,N(r,'replacement')||1),`${money(cv)} insured · ${money(N(r,'replacement'))} to replace`,cv>=N(r,'replacement')?'good':'bad']})))
 +sec('Gaps and renewals',X(all,'zi_gap','zi_renew'),t,5)+sec('Claims and incidents',X(all,'zi_claim','zi_inc','zi_proof'),t,6)+sec('Premium shares, excess and conditions',X(all,'zi_alloc','zi_excess','zi_terms'),t,5)+sec('Brokers and annual review',X(all,'zi_broker','zi_review'),t,3)
 +note('Insurer, premium, cover, excess and renewal date are read from Insurance Management in Family Financial Management. Edit the policy there and this page follows.')
 +linksCard([link('Insurance management',2,11),link('Valuations',4,7),link('Valuables',4,5),link('Insurance documents',10)])},PRIV)

// 16 dashboard
V['z-dashboard']=(s,rs,c)=>{const all=A(c),t=c.today,isP=isParent(c)
 const props=X(all,'zr_dir'),plots=X(all,'zl_dir'),hist=X(all,'zq_hist'),inv=X(all,'zl_inv'),veh=X(all,'zv_val'),e=X(all,'zg_equity')[0]
 const total=sum(hist,r=>N(r,'value'))+sum(inv,r=>N(r,'value'))+sum(veh,r=>N(r,'value'))
 return tiles([[String(props.length),'Properties'],[String(plots.length),'Plots of land'],[String(veh.length),'Vehicles'],[String(X(all,'zw_reg').filter(r=>left(r,t)!==null&&left(r,t)>=0&&left(r,t)<=90).length),'Warranties expiring']])
 +(isP?tiles([[money(total),'Recorded asset value'],[loans(c)[0]?money(N(loans(c)[0],'balance')):'—','Mortgage owed (from Finance)'],[money(sum(X(all,'zn_unit').filter(r=>d(r,'status')==='Let'),r=>N(r,'rent'))),'Rent a month']]):'')
 +sec('Upcoming maintenance',upcoming(X(all,'zm_plan'),t,60),t,5,'Nothing due soon.')+sec('Open repairs and renovations',X(all,'zx_req','zx_reno','zx_work').filter(open),t,5,'Nothing open.')
 +sec('Warranties expiring',X(all,'zw_reg').filter(r=>left(r,t)!==null&&left(r,t)>=0&&left(r,t)<=120).sort(byDate),t,4,'None soon.')+sec('Property tax due',X(all,'zt_due','zt_levy','zt_other').filter(open).sort(byDate),t,4,'Nothing due.')
 +(isP?sec('Rent and tenancies',[...X(all,'zn_rent').filter(open),...X(all,'zn_vacancy').filter(open)],t,4,'All settled.')+sec('Insurance gaps and renewals',X(all,'zi_gap','zi_renew').filter(open),t,4,'Covered.')+sec('Pending acquisitions and disposals',X(all,'zd_wish','zd_sell','zd_offer').filter(open),t,5,'None pending.')+sec('Documents missing or expiring',X(all,'zo_miss','zo_exp').filter(open),t,4,'All papers in order.')+sec('Recent valuations',hist.sort((a,b)=>b.time-a.time),t,3):'')
 +linksCard([link('Property register',4,0),link('Land',4,1),link('Vehicles',4,2),link('Valuations',4,7),link('Rentals',4,14),link('Insurance',4,15),link('Finance',2),link('Legal',12),link('Travel',16)])}

const prevModule=hooks.module
hooks.module=(spec,rs,c)=>spec.cat===4?`<div class="wb">${(V[spec.view]||(()=>''))(spec,rs,c)}</div>`:prevModule(spec,rs,c)
