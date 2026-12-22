// Hospitality and Social Administration: views for the 16 modules.
import {hooks,esc,tiles,card,bars,meter,empty,fd,groupBy,sum,open,diff,num,specOf,d,FM,money,byDate,btn,sameN,note,V,privacyNote} from './finlib.js'
import {steps} from './workbench.js'
import './xviews.js'

const A=c=>c.everything.filter(r=>r.category===15)
const fm=r=>FM(r).replace(/^q_/,'')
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
const guest=r=>d(r,'guest')||r.title
const monthOf=r=>(r.date||'').slice(0,7)
const PAYF=['ac_spend','dn_spend','gf_buy','sc_spend','cy_fees','cy_contrib','hx_accom','hx_food','hx_event','hx_gift','hx_entertain','hx_transport','hx_community','hx_member','hx_vendor','vl_spend']
const K2C={'Dining':'Food and beverage','Gift purchase':'Gift','Social expenditure':'Entertainment','Membership fee':'Social membership','Volunteer expenses':'Community contribution','Guest accommodation':'Guest accommodation','Food and beverage':'Food and beverage','Event hosting':'Event hosting','Gift':'Gift','Entertainment':'Entertainment','Hospitality transport':'Hospitality transport','Community contribution':'Community contribution','Social membership':'Social membership','Vendor payment':'Vendor payment'}
const catOf=r=>K2C[specOf(r).o.fkind]||specOf(r).o.fkind
const paid=(all,mo)=>X(all,...PAYF).filter(r=>d(r,'stage')==='Paid'&&(!mo||monthOf(r)===mo))
const PRIV='Guest preferences marked sensitive (allergies, diet, accessibility, religion) are kept only with the guest’s agreement and shown to parents only. Spending is visible to parents.'
const mod=(m,c,extra,body,priv=PRIV)=>{const all=A(c),t=c.today,mr=all.filter(r=>r.m===m);return tiles([[String(mr.length),'Records'],[String(upcoming(mr,t,60).length),'Due in 60 days'],[String(mr.filter(r=>att(r,t)).length),'Need attention',mr.some(r=>att(r,t))?'warn':'good'],...(extra?extra(all,t):[])])+sec('Needs attention',mr.filter(r=>att(r,t)).sort(byDate),t,6,'Nothing needs attention.')+body(all,t)+privacyNote(priv)}
const progress=(r)=>{const s=steps(d(r,'steps')||'');return s.length?pct(s.filter(x=>x.done).length,s.length):0}
const VIS=['vs_register','vs_scheduled']
const CEL=['cb_birthday','cb_anniv','cb_naming','cb_grad','cb_prof','cb_relig','cb_holiday','cb_milestone','cb_cultural','cb_retire']
const GIFTF=['gf_birthday','gf_wedding','gf_holiday','gf_appreciation','gf_housewarm','gf_corporate','gf_cultural']
const SOC=['sc_events','sc_relig','sc_visit']
const INV=['in_linen','in_toiletries','in_tableware','in_glass','in_serving','in_decor','in_furniture','in_entertain','in_wrap','in_consume']
const VOL=['vl_activity','vl_sched']
const COMM=['cy_meet','nb_meet','nb_events']

// 1 guests
V['q-guests']=(s,rs,c)=>mod(0,c,(all,t)=>[[String(X(all,'gd_profile').length),'Guests'],[String(X(all,'gd_dates').filter(open).length),'Dates tracked']],(all,t)=>{const p=X(all,'gd_profile'),h=X(all,'gd_history')
 const line=r=>btn(r,`${esc(r.title)}<em>${esc([d(r,'relation'),d(r,'city'),(X(all,'gd_channel').find(x=>same(guest(x),r.title))||{}).data?.channel].filter(Boolean).join(' · '))}</em>`)
 return card('Guests',p.length?`<div class="wagenda">${p.map(line).join('')}</div>`:empty('No guests yet.'))
 +card('Most welcomed',`<div class="wbvr">${h.sort((a,b)=>num(d(b,'visits'))-num(d(a,'visits'))).slice(0,6).map(r=>`<div><span>${esc(guest(r))}</span><b>${num(d(r,'visits'))} visits${d(r,'last')?' · last '+fd(d(r,'last')):''}</b></div>`).join('')||empty('No history yet.')}</div>`)
 +sec('Upcoming birthdays and anniversaries',upcoming(X(all,'gd_dates'),t,90),t,6,'None in 90 days.')
 +g(all,t,'Friends and associates',['gd_friends'],6)+g(all,t,'Professional and social contacts',['gd_pro'],5)+g(all,t,'Religious and community contacts',['gd_relig'],5)+g(all,t,'Classifications and categories',['gd_class','gd_cat'],6)+g(all,t,'Preferences',['gd_pref'],5)
 +linksCard([link('Guest preferences',15,11),link('Visitors',15,1),link('Extended family',14,0)])})

// 2 visitors
V['q-visitors']=(s,rs,c)=>mod(1,c,(all,t)=>{const v=X(all,'vs_register');return [[String(v.filter(r=>['Expected','Confirmed'].includes(d(r,'stage'))&&r.date>=t).length),'Expected visits'],[String(v.filter(r=>d(r,'stage')==='Arrived').length),'Here now'],[String(v.filter(r=>d(r,'overnight')==='Yes'&&['Expected','Confirmed','Arrived'].includes(d(r,'stage'))).length),'Overnight guests']]},(all,t)=>
 sec('Visits',X(all,'vs_register').sort(byDate),t,10)+sec('Scheduled visits',upcoming(X(all,'vs_scheduled'),t,120),t,6)+g(all,t,'Preparation checklists',['vs_prep'],5)+g(all,t,'Responsibilities',['vs_resp'],6)+g(all,t,'Confirmations',['vs_confirm'],5)+g(all,t,'Recurring visits',['vs_recur'],4)+g(all,t,'Purpose, host and dates',['vs_purpose','vs_host','vs_dates'],6)+g(all,t,'Reminders',['vs_remind'],4)+g(all,t,'Visit history',['vs_history'],5)
 +note('Visitors are registered so the household knows who is coming. Visitor access and security arrangements are handled in Family Safety and Security.')+linksCard([link('Safety and Security',11),link('Calendar',8),link('Accommodation',15,2)]))

// 3 accommodation
V['q-accommodation']=(s,rs,c)=>mod(2,c,(all,t)=>{const rooms=X(all,'ac_avail'),occ=X(all,'ac_alloc').filter(r=>['Reserved','In room'].includes(d(r,'stage'))&&d(r,'from')<=t&&d(r,'to')>=t);return [[String(rooms.filter(r=>d(r,'state')!=='Maintenance').length-occ.length),'Rooms free today'],[String(rooms.length),'Guest rooms']]},(all,t)=>{const rooms=X(all,'ac_avail'),al=X(all,'ac_alloc').filter(r=>['Reserved','In room'].includes(d(r,'stage')))
 return card('Guest rooms',rooms.length?`<div class="wbvr">${rooms.map(r=>{const rn=d(r,'room')||r.title,now=al.find(a=>same(d(a,'room'),rn)&&d(a,'from')<=t&&d(a,'to')>=t),nx=al.filter(a=>same(d(a,'room'),rn)&&d(a,'from')>t).sort((a,b)=>d(a,'from').localeCompare(d(b,'from')))[0];return `<div><span>${esc(rn)} · ${num(d(r,'beds'))} bed${num(d(r,'beds'))===1?'':'s'}${d(r,'accessible')==='Yes'?' · step-free':''}</span><b>${d(r,'state')==='Maintenance'?'Under maintenance':now?esc(guest(now))+' until '+fd(d(now,'to')):nx?'Free · next '+esc(guest(nx))+' '+fd(d(nx,'from')):'Free'}</b></div>`}).join('')}</div>`:empty('No rooms recorded.'))
 +sec('Allocations',al.sort((a,b)=>d(a,'from').localeCompare(d(b,'from'))),t,8)+g(all,t,'Preparation checklists',['ac_prep','ac_arrdep'],6)+g(all,t,'Linen and supplies',['ac_linen','ac_supplies'],8)+g(all,t,'Housekeeping',['ac_house'],5)+g(all,t,'Meals and transport',['ac_meals','ac_transport'],6)+g(all,t,'Accessibility',['ac_access'],4)+g(all,t,'External accommodation',['ac_external'],5)+g(all,t,'Stays',['ac_stay'],4)
 +(isParent(c)?g(all,t,'Accommodation spending',['ac_spend'],5):'')+linksCard([link('Household Management',3),link('Human Resources',9),link('Visitors',15,1)])})

// 4 events
V['q-events']=(s,rs,c)=>mod(3,c,(all,t)=>[[String(upcoming(X(all,'ep_create'),t,365).length),'Events coming up']],(all,t)=>{const evs=upcoming(X(all,'ep_create'),t,365)
 return card('Event readiness',evs.length?`<div class="wbvr">${evs.map(e=>{const nm=e.title,chk=X(all,'ep_prep').filter(r=>same(d(r,'event'),nm)),pr=chk.length?Math.round(chk.reduce((a,r)=>a+progress(r),0)/chk.length):0,gl=X(all,'ep_guests').find(r=>same(d(r,'event'),nm)),res=X(all,'ep_resp').filter(r=>same(d(r,'event'),nm)&&open(r)).length;return `<div><span>${esc(nm)} · ${fd(e.date)}</span>${meter(pr)}<b>${pr}% prepared · ${gl?num(d(gl,'count'))+' invited':'no list yet'} · ${res} open task${res===1?'':'s'}</b></div>`}).join('')}</div>`:empty('No events planned.'))
 +sec('Events',X(all,'ep_create').sort(byDate),t,8)+g(all,t,'Venues and guests',['ep_venue','ep_guests','ep_objective'],8)+g(all,t,'Programme and event day',['ep_programme','ep_day'],8)+g(all,t,'Catering, decoration and entertainment',['ep_catering','ep_decor','ep_entertain'],8)+g(all,t,'Vendors',['ep_vendor'],5)+g(all,t,'Checklists and responsibilities',['ep_prep','ep_resp'],8)
 +(isParent(c)?g(all,t,'Budgets',['ep_budget'],5):'')+g(all,t,'Evaluations',['ep_eval'],4)+g(all,t,'Photographs',['ep_photos'],4)+linksCard([link('Calendar',8),link('Invitations',15,5),link('Records',10),link('Projects',13)])})

// 5 dining
V['q-dining']=(s,rs,c)=>mod(4,c,(all,t)=>[[String(upcoming(X(all,'dn_meal'),t,30).length),'Meals in 30 days'],[String(X(all,'dn_grocery').filter(r=>d(r,'stage')==='Needed').length),'Groceries to buy']],(all,t)=>{const meals=upcoming(X(all,'dn_meal'),t,120),nxt=meals[0],alg=nxt&&X(all,'dn_allergy').filter(r=>same(d(r,'event'),nxt.title))
 return card('Next meal',nxt?`${row(nxt,t)}${alg&&alg.length?`<p class="wnote"><b>Allergy to remember:</b> ${alg.map(r=>esc(d(r,'allergy')+' ('+guest(r)+') · '+d(r,'action'))).join('; ')}</p>`:''}${X(all,'dn_menu').filter(r=>same(d(r,'event'),nxt.title)).map(r=>`<p class="wnote">Menu: ${esc([d(r,'starter'),d(r,'main'),d(r,'dessert')].filter(Boolean).join(' · '))}</p>`).join('')}`:empty('No meals planned.'))
 +sec('Meals',X(all,'dn_meal').sort(byDate),t,6)+sec('Groceries and ingredients',X(all,'dn_grocery').filter(open),t,8,'Nothing to buy.')+g(all,t,'Menus and table settings',['dn_menu','dn_table','dn_style'],8)+g(all,t,'Guest lists and seating',['dn_guests'],4)+g(all,t,'Preparation schedule',['dn_prep'],6)+g(all,t,'Caterers',['dn_catering'],4)+g(all,t,'Responsibilities and entertainment',['dn_resp','dn_entertain'],6)
 +g(all,t,'Dietary needs and allergies',['dn_diet','dn_allergy'],6,'None recorded, or not visible to you.')+g(all,t,'Follow-up',['dn_follow'],4)+(isParent(c)?g(all,t,'Dining spending',['dn_spend'],4):'')
 +linksCard([link('Food and Nutrition',7),link('Household Management',3),link('Guest preferences',15,11)])})

// 6 invitations
V['q-invitations']=(s,rs,c)=>mod(5,c,(all,t)=>{const r=X(all,'iv_rsvp');return [[String(r.filter(x=>d(x,'stage')==='Pending').length),'Awaiting reply',r.some(x=>d(x,'stage')==='Pending')?'warn':'good'],[String(sum(r.filter(x=>d(x,'stage')==='Accepted'),x=>num(d(x,'party')))),'People coming']]},(all,t)=>{const r=X(all,'iv_rsvp'),evs=[...new Set(r.map(x=>d(x,'event')))]
 return card('RSVPs by event',evs.length?`<div class="wbvr">${evs.map(e=>{const l=r.filter(x=>d(x,'event')===e),cap=X(all,'iv_capacity').find(x=>same(d(x,'event'),e)),yes=sum(l.filter(x=>d(x,'stage')==='Accepted'),x=>num(d(x,'party')));return `<div><span>${esc(e)}</span>${cap?meter(pct(yes,num(d(cap,'capacity'))||1)):''}<b>${yes} coming · ${l.filter(x=>d(x,'stage')==='Pending').length} waiting · ${l.filter(x=>d(x,'stage')==='Declined').length} declined${cap?' · room for '+num(d(cap,'capacity')):''}</b></div>`}).join('')}</div>`:empty('No RSVPs yet.'))
 +sec('Waiting for a reply',r.filter(x=>d(x,'stage')==='Pending'),t,8,'Everyone has replied.')+g(all,t,'Invitations',['iv_create','iv_send'],6)+g(all,t,'Templates and messages',['iv_template','iv_message'],5)+g(all,t,'Guest lists',['iv_list','iv_companion'],5)+g(all,t,'Declined',['iv_declined'],5)+g(all,t,'Needs, capacity and reminders',['iv_needs','iv_capacity','iv_remind','iv_confirm'],8)+g(all,t,'Attendance and thank-yous',['iv_attend','iv_thanks'],6)
 +linksCard([link('Events',15,3),link('Guests',15,0),link('Calendar',8)])})

// 7 gifts
V['q-gifts']=(s,rs,c)=>mod(6,c,(all,t)=>{const gf=X(all,...GIFTF);return [[String(gf.filter(r=>d(r,'stage')!=='Given').length),'Gifts to sort'],[String(upcoming(gf,t,30).length),'Occasions in 30 days']]},(all,t)=>{const gf=X(all,...GIFTF),isP=isParent(c)
 return card('Gift pipeline',bars(['Idea','Bought','Wrapped','Given'].map(k=>[k,gf.filter(r=>d(r,'stage')===k).length]),x=>String(x)))+sec('Coming up',upcoming(gf,t,120),t,8,'No occasions ahead.')
 +(isP?card('Gift budget',`<div class="wbvr"><div><span>Planned</span><b>${money(sum(gf.filter(r=>d(r,'stage')!=='Given'),r=>num(d(r,'budget'))))}</b></div><div><span>Spent on gifts</span><b>${money(sum(X(all,'gf_buy').filter(r=>d(r,'stage')==='Paid'),r=>num(d(r,'amount'))))}</b></div></div>`):'')
 +g(all,t,'Wish lists and ideas',['gf_plan'],5)+g(all,t,'Recipient preferences',['gf_prefs'],5)+g(all,t,'Delivery',['gf_delivery'],5)+g(all,t,'Gifts received',['gf_received'],5)+g(all,t,'Thank-yous',['gf_ack'],5)+g(all,t,'History',['gf_history'],5)+g(all,t,'Reminders',['gf_remind'],4)+(isP?g(all,t,'Purchases',['gf_buy','gf_budget'],5):'')
 +linksCard([link('Celebrations',15,12),link('Family Finance',2),link('Extended family events',14,8)])})

// 8 social
V['q-social']=(s,rs,c)=>mod(7,c,(all,t)=>[[String(X(all,'sc_received').filter(r=>['Received','Considering'].includes(d(r,'stage'))).length),'Invitations to answer'],[String(X(all,'sc_checkin').filter(r=>d(r,'stage')==='Due').length),'Check-ins due']],(all,t)=>
 sec('Invitations awaiting a reply',X(all,'sc_received','sc_decision').filter(r=>['Received','Considering'].includes(d(r,'stage'))),t,6,'Nothing waiting.')+sec('Coming up',upcoming(X(all,...SOC),t,120),t,8,'Nothing planned.')+g(all,t,'Commitments',['sc_commit','sc_recur'],8)+g(all,t,'Relationship check-ins',['sc_checkin'],6)+g(all,t,'Who goes',['sc_family'],5)+g(all,t,'Friends and networking',['sc_friends','sc_network'],6)+sec('Outstanding obligations',X(all,'sc_outstanding').filter(open),t,5,'None outstanding.')
 +(isParent(c)?g(all,t,'Social spending',['sc_spend'],4):'')+linksCard([link('Calendar',8),link('Community',15,8),link('Extended family',14,7)]))

// 9 community
V['q-community']=(s,rs,c)=>mod(8,c,(all,t)=>[[String(X(all,'cy_member').length),'Memberships'],[String(sum(X(all,'cy_family'),r=>num(d(r,'hours')))),'Family hours']],(all,t)=>
 sec('Coming up',upcoming(X(all,'cy_meet'),t,120),t,5,'Nothing scheduled.')+g(all,t,'Organisations and memberships',['cy_org','cy_member','cy_relig'],8)+g(all,t,'Initiatives and programmes',['cy_local','cy_dev','cy_edu'],8)+g(all,t,'Fundraising',['cy_fund'],5)+g(all,t,'Leadership',['cy_lead'],4)+g(all,t,'Family participation',['cy_family'],6)+g(all,t,'Impact',['cy_impact'],5)
 +(isParent(c)?g(all,t,'Fees and contributions',['cy_fees','cy_contrib'],6):'')+linksCard([link('Spiritual',5),link('Projects: philanthropy',13,6),link('Volunteering',15,13)]))

// 10 neighbours
V['q-neighbours']=(s,rs,c)=>mod(9,c,(all,t)=>[[String(X(all,'nb_dir').length),'Neighbours'],[String(X(all,'nb_concern').filter(open).length),'Concerns open']],(all,t)=>
 sec('Coming up',upcoming(X(all,'nb_meet','nb_events'),t,120),t,6,'Nothing scheduled.')+g(all,t,'Directory',['nb_dir'],8)+g(all,t,'Associations',['nb_assoc'],4)+g(all,t,'Welcoming new neighbours',['nb_welcome'],4)+g(all,t,'Concerns',['nb_concern'],5)+g(all,t,'Support and improvement',['nb_support','nb_improve','nb_assist'],8)+g(all,t,'Shared responsibilities',['nb_shared'],4)+g(all,t,'Emergency plan',['nb_emerg'],3)+g(all,t,'Communication',['nb_comm'],4)
 +linksCard([link('Safety and Security',11),link('Community',15,8)]))

// 11 spending
V['q-spending']=(s,rs,c)=>{const all=A(c),t=c.today
 if(!isParent(c))return privacyNote('Hospitality spending is visible to parents.')
 const mo=t.slice(0,7),month=paid(all,mo),year=paid(all,'').filter(r=>r.date.slice(0,4)===t.slice(0,4)),bud=X(all,'hx_budget').filter(r=>d(r,'period')==='Monthly'),totalBud=sum(bud,r=>num(d(r,'amount')))
 return tiles([[money(sum(month,r=>num(d(r,'amount')))),'Spent this month'],[money(totalBud),'Monthly budget'],[money(Math.max(0,totalBud-sum(month,r=>num(d(r,'amount'))))),'Left this month'],[money(sum(year,r=>num(d(r,'amount')))),'Spent this year']])
 +card('Budget against actual (this month)',bud.length?`<div class="wbvr">${bud.map(b=>{const sp=sum(month.filter(r=>same(catOf(r),d(b,'category'))),r=>num(d(r,'amount')));return `<div><span>${esc(d(b,'category'))}</span>${meter(pct(sp,num(d(b,'amount'))||1))}<b>${money(sp)} of ${money(num(d(b,'amount')))}${sp>num(d(b,'amount'))?' · over':''}</b></div>`}).join('')}</div>`:empty('No budgets yet.'))
 +card('Where it went (this year)',bars(cnt(year,catOf).map(([k])=>[k,sum(year.filter(r=>catOf(r)===k),r=>num(d(r,'amount')))]),x=>money(x)))
 +sec('Outstanding',[...X(all,'hx_outstanding').filter(open),...X(all,...PAYF).filter(r=>d(r,'stage')==='Planned')],t,8,'Nothing outstanding.')
 +sec('Recent payments',paid(all,'').sort((a,b)=>b.date.localeCompare(a.date)),t,10)+g(all,t,'Budget notes',['hx_bva','hx_budget'],5)+g(all,t,'Reports',['hx_report'],4)
 +note('Payments marked Paid are added to Family Financial Management. Record each payment once, in the place that fits best.')+linksCard([link('Family Finance',2),link('Events',15,3),link('Gifts',15,6)])+privacyNote(PRIV)}

// 12 preferences
V['q-preferences']=(s,rs,c)=>mod(11,c,(all,t)=>{const p=X(all,'gp_food','gp_diet','gp_allergy','gp_accom','gp_access','gp_culture','gp_religion','gp_activities','gp_comm','gp_transport','gp_occasion');return [[String(new Set(p.map(guest)).size),'Guests with preferences'],[String(p.filter(r=>['No','Not asked'].includes(d(r,'consent'))).length),'Without consent',p.some(r=>['No','Not asked'].includes(d(r,'consent')))?'warn':'good']]},(all,t)=>{const p=X(all,'gp_food','gp_diet','gp_allergy','gp_accom','gp_access','gp_culture','gp_religion','gp_activities','gp_comm','gp_transport','gp_occasion'),by=groupBy(p,guest)
 return card('By guest',[...by].map(([k,a])=>`<details><summary>${esc(k)} · ${a.length}</summary><div class="wagenda">${a.map(r=>btn(r,esc(r.title)+'<em>'+esc(hooks.meta(specOf(r),r,t))+'</em>')).join('')}</div></details>`).join('')||empty('No preferences recorded.'))
 +sec('Needs consent',p.filter(r=>['No','Not asked'].includes(d(r,'consent'))),t,6,'Everyone has agreed.')+g(all,t,'Previous arrangements',['gp_prev'],5)
 +note('Sensitive information is collected only when it is needed to look after a guest, and only with their agreement. Guests can ask to have it removed.')+linksCard([link('Guests',15,0),link('Dining',15,4),link('Food and Nutrition',7)])},'Allergy, diet, accessibility and religious details are shown to parents only.')

// 13 celebrations
V['q-celebrations']=(s,rs,c)=>mod(12,c,(all,t)=>[[String(upcoming(X(all,...CEL),t,90).length),'Celebrations in 90 days']],(all,t)=>
 sec('Coming up',upcoming(X(all,...CEL),t,365),t,10,'Nothing planned.')+card('Planning checklists',(()=>{const l=X(all,'cb_checklist');return l.length?`<div class="wbvr">${l.map(r=>`<div><span>${esc(r.title)}</span>${meter(progress(r))}<b>${progress(r)}%</b></div>`).join('')}</div>`:empty('No checklists.')})())
 +g(all,t,'Traditions',['cb_tradition'],6)+g(all,t,'Gifts and invitations',['cb_giftinv'],5)+(isParent(c)?g(all,t,'Budgets',['cb_budget'],5):'')+g(all,t,'Memories and archives',['cb_memories'],5)+sec('Past celebrations',X(all,...CEL).filter(r=>d(r,'stage')==='Held').sort((a,b)=>b.date.localeCompare(a.date)),t,5)
 +linksCard([link('Calendar',8),link('Extended family events',14,8),link('Family History and Legacy',18),link('Gifts',15,6)]))

// 14 volunteer
V['q-volunteer']=(s,rs,c)=>mod(13,c,(all,t)=>[[String(sum(X(all,'vl_hours'),r=>num(d(r,'hours')))),'Hours given'],[String(upcoming(X(all,...VOL),t,60).length),'Sessions in 60 days']],(all,t)=>{const hrs=X(all,'vl_hours'),goals=X(all,'vl_goals')
 return card('Hours by person',`<div class="wbvr">${c.people.map(p=>{const h=sum(hrs.filter(r=>same(d(r,'volunteer'),p.name)),r=>num(d(r,'hours')));return h?`<div><span>${esc(p.name)}</span>${meter(Math.min(100,h))}<b>${h} hours</b></div>`:''}).join('')||empty('No hours logged.')}</div>`)
 +card('Family service goals',goals.length?`<div class="wbvr">${goals.map(r=>`<div><span>${esc(r.title)}</span>${meter(pct(num(d(r,'done')),num(d(r,'target'))||1))}<b>${num(d(r,'done'))} of ${num(d(r,'target'))} hours</b></div>`).join('')}</div>`:empty('No goals.'))
 +sec('Coming up',upcoming(X(all,...VOL),t,120),t,8,'Nothing scheduled.')+g(all,t,'Opportunities',['vl_opps','vl_dir'],6)+g(all,t,'Charity, faith and outreach',['vl_charity','vl_relig','vl_outreach'],6)+g(all,t,'Environment and humanitarian',['vl_env','vl_human'],6)+g(all,t,'Skills and responsibilities',['vl_skills','vl_resp'],6)+g(all,t,'Impact',['vl_impact'],5)+(isParent(c)?g(all,t,'Spending',['vl_spend'],4):'')
 +card('Children and ORCHARD',`<p class="wnote">Each child’s own volunteering and character development is kept in ORCHARD. Family activities are listed here.</p><p><a class="wlink" href="https://orchard-iota-blue.vercel.app" target="_blank" rel="noopener">Open ORCHARD ↗</a></p>`)
 +linksCard([link('Spiritual',5),link('Community',15,8),link('Projects',13)])})

// 15 inventory
V['q-inventory']=(s,rs,c)=>mod(14,c,(all,t)=>{const it=X(all,...INV),low=it.filter(r=>num(d(r,'qty'))<num(d(r,'min')));return [[String(it.length),'Items'],[String(low.length),'Running low',low.length?'warn':'good']]},(all,t)=>{const it=X(all,...INV),low=it.filter(r=>num(d(r,'qty'))<num(d(r,'min')))
 return sec('Running low',low,t,8,'Everything is stocked.')+sec('Replenishment',X(all,'in_replenish').filter(open),t,6,'Nothing to order.')+sec('Maintenance',X(all,'in_maint'),t,5)+card('By type',bars(INV.map(k=>[specOf(X(all,k)[0]||{data:{}})?.form?k.replace('in_',''):k,X(all,k).length]).filter(x=>x[1]),x=>String(x)))
 +g(all,t,'Bedding, linen and toiletries',['in_linen','in_toiletries'],6)+g(all,t,'Tableware, glass and serving',['in_tableware','in_glass','in_serving'],8)+g(all,t,'Decorations, furniture and entertainment',['in_decor','in_furniture','in_entertain'],8)+g(all,t,'Wrapping and consumables',['in_wrap','in_consume'],6)+g(all,t,'Availability',['in_avail'],5)+g(all,t,'Preparation checklists',['in_prep'],5)
 +linksCard([link('Household Management',3),link('Property and Asset Management',4),link('Events',15,3)])})

// 16 dashboard
V['q-dashboard']=(s,rs,c)=>{const all=A(c),t=c.today,isP=isParent(c),vis=X(all,'vs_register'),rooms=X(all,'ac_avail'),al=X(all,'ac_alloc').filter(r=>['Reserved','In room'].includes(d(r,'stage'))&&d(r,'from')<=t&&d(r,'to')>=t),rsvp=X(all,'iv_rsvp').filter(r=>d(r,'stage')==='Pending')
 const month=paid(all,t.slice(0,7)),bud=sum(X(all,'hx_budget').filter(r=>d(r,'period')==='Monthly'),r=>num(d(r,'amount'))),spent=sum(month,r=>num(d(r,'amount'))),hrs=sum(X(all,'vl_hours'),r=>num(d(r,'hours')))
 const prep=[...X(all,'vs_prep','ac_prep','ep_prep','cb_checklist','in_prep')].filter(r=>open(r)&&progress(r)<100)
 return tiles([[String(upcoming(vis,t,30).length),'Visits in 30 days'],[String(vis.filter(r=>d(r,'overnight')==='Yes'&&['Expected','Confirmed','Arrived'].includes(d(r,'stage'))).length),'Overnight guests'],[rooms.filter(r=>d(r,'state')!=='Maintenance').length-al.length+' of '+rooms.length,'Guest rooms free'],[String(rsvp.length),'RSVPs pending'],[String(hrs),'Volunteer hours']])
 +(isP?tiles([[money(spent),'Spent this month'],[money(Math.max(0,bud-spent)),'Budget left']]):'')
 +sec('Upcoming guest visits',upcoming(vis,t,60),t,5,'No visits expected.')+sec('Upcoming celebrations',upcoming(X(all,...CEL),t,90),t,5,'Nothing planned.')+sec('Upcoming social commitments',upcoming(X(all,...SOC,'sc_commit'),t,60),t,5,'Nothing planned.')
 +sec('Pending invitations and RSVPs',rsvp,t,5,'Everyone has replied.')+sec('Upcoming gifts and occasions',upcoming(X(all,...GIFTF).filter(r=>d(r,'stage')!=='Given'),t,60),t,5,'None soon.')
 +card('Hosting preparations outstanding',prep.length?ol(prep,t,6):empty('All prepared.'))
 +sec('Upcoming community activities',upcoming(X(all,'cy_meet'),t,60),t,4,'None soon.')+sec('Scheduled volunteer activities',upcoming(X(all,...VOL),t,60),t,4,'None soon.')+sec('Outstanding social responsibilities',X(all,'sc_outstanding','sc_checkin').filter(r=>open(r)&&att(r,t)),t,5,'None outstanding.')
 +sec('Upcoming neighbourhood engagements',upcoming(X(all,'nb_meet','nb_events'),t,60),t,4,'None soon.')
 +card('Family community participation',`<div class="wbvr">${c.people.map(p=>{const h=sum(X(all,'vl_hours').filter(r=>same(d(r,'volunteer'),p.name)),r=>num(d(r,'hours')))+sum(X(all,'cy_family').filter(r=>(d(r,'members')||'').includes(p.name)),r=>num(d(r,'hours')));return h?`<div><span>${esc(p.name)}</span>${meter(Math.min(100,h))}<b>${h} hours</b></div>`:''}).join('')||empty('Nothing yet.')}</div>`)
 +linksCard([link('Family Governance',0),link('Family Finance',2),link('Household Management',3),link('Spiritual',5),link('Food and Nutrition',7),link('Calendar',8),link('Human Resources',9),link('Safety',11),link('Records',10),link('Projects',13),link('Extended family',14),link('ORCHARD',0)])+privacyNote(PRIV)}

const prevModule=hooks.module
hooks.module=(spec,rs,c)=>spec.cat===15?`<div class="wb">${(V[spec.view]||(()=>''))(spec,rs,c)}</div>`:prevModule(spec,rs,c)
