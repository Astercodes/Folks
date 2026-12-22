// Travel and Mobility: bespoke module views. Each module draws what its subject needs:
// trip countdowns, a day strip, budget bars, a booking pipeline, document runways, cover checks,
// packing rings, vehicle cards, service gauges, a transport timeline with conflict detection,
// a school-run grid, emergency cards and a travel map of the past.
import {hooks,esc,tiles,card,bars,meter,ring,empty,fd,groupBy,sum,open,diff,num,specOf,d,FM,money,byDate,btn,sameN,note,V,privacyNote} from './finlib.js'
import {steps} from './workbench.js'
import './qviews.js'

const A=c=>c.everything.filter(r=>r.category===16)
const fm=r=>FM(r).replace(/^t_/,'')
const X=(all,...k)=>all.filter(r=>k.includes(fm(r)))
const st=(r,t)=>hooks.status(specOf(r),r,t)||['','']
const att=(r,t)=>open(r)&&['warn','bad'].includes(st(r,t)[1])
const row=(r,t)=>{const s=st(r,t);return btn(r,`<time>${r.date?fd(r.date):'—'}</time>${esc(r.title)}<em>${esc([hooks.meta(specOf(r),r,t),s[0]].filter(Boolean).join(' · '))}</em>`,s[1]==='bad'?'bad':s[1]==='warn'?'warn':'')}
const ol=(items,t,n=8)=>items.length?`<div class="wagenda">${items.slice(0,n).map(r=>row(r,t)).join('')}</div>`:''
const sec=(title,items,t,n,none)=>card(title,ol(items,t,n)||empty(none||'Nothing here yet.'))
const link=(label,id,m)=>`<button data-act="go" data-id="${id}"${m!==undefined?` data-m="${m}"`:''}>${esc(label)}</button>`
const linksCard=items=>card('Connected modules',`<div class="wreports">${items.join('')}</div>`)
const same=(a,b)=>(a||'').trim().toLowerCase()===(b||'').trim().toLowerCase()
const pct=(a,b)=>b?Math.round(100*a/b):0
const upcoming=(rs,t,days=90)=>rs.filter(r=>open(r)&&r.date&&r.date>=t&&diff(r.date,t)<=days).sort(byDate)
const isParent=c=>c.people.some(p=>/parent|head/i.test(p.role)&&sameN(p.name,c.viewer))
const progress=r=>{const s=steps(d(r,'steps')||'');return s.length?pct(s.filter(x=>x.done).length,s.length):0}
const monthOf=r=>(r.date||'').slice(0,7)
const mod=(m,c,extra,body,priv)=>{const all=A(c),t=c.today,mr=all.filter(r=>r.m===m),ex=extra?extra(all,t):[],at=[String(mr.filter(r=>att(r,t)).length),'Need attention',mr.some(r=>att(r,t))?'warn':'good'];return tiles(ex.length?[at,...ex]:[[String(mr.length),'Records'],at])+body(all,t)+(priv?privacyNote(priv):'')}
const PRIV='Passport numbers, visas, consent forms, booking references, location sharing, medical details and spending are shown to parents and to the person they belong to. Everyone sees trips, itineraries and schedules.'
const long=(date,t)=>{const n=diff(date,t);return n===0?'today':n===1?'tomorrow':n>0?`in ${n} days`:`${-n} days ago`}
const dayName=s=>new Date(s+'T12:00:00').toLocaleDateString('en',{weekday:'short',day:'numeric',month:'short'})
const stars=n=>'★★★★★'.slice(0,Math.max(0,Math.min(5,Math.round(num(n)))))+'☆☆☆☆☆'.slice(0,5-Math.max(0,Math.min(5,Math.round(num(n)))))
const tone=days=>days<0?'bad':days<=183?'bad':days<=365?'warn':'good'
const runway=(items,t,cap=1100)=>items.length?`<div class="tv-run">${items.map(({label,sub,date,r})=>{const n=diff(date,t),w=Math.max(3,Math.min(100,Math.round(100*Math.max(0,n)/cap)));return `<div class="tv-rw">${btn(r,`<span>${esc(label)}<em>${esc(sub||'')}</em></span>`)}<div class="tv-rail"><i class="${tone(n)}" style="width:${w}%"></i></div><b class="${tone(n)}">${n<0?'expired':n<=60?n+' days':n<=730?Math.round(n/30)+' months':(n/365).toFixed(1)+' years'}</b></div>`}).join('')}</div>`:''
const TRIPS=(all)=>X(all,'tv_plan').filter(r=>!['Cancelled'].includes(d(r,'stage'))).sort(byDate)
const tripOf=(all,name)=>TRIPS(all).find(r=>same(d(r,'trip')||r.title,name))
const PAYF=['tb_flight','tb_accom','tb_transport','tb_food','tb_visa','tb_insure','tb_fun','tb_shop','tk_pay','tvh_opex','tmt_repair','tmt_spend','tc_tax','th_ride','tsc_spend']
const paid=(all,...f)=>X(all,...(f.length?f:PAYF)).filter(r=>d(r,'stage')==='Paid')
const TRAVELP=['tb_flight','tb_accom','tb_transport','tb_food','tb_visa','tb_insure','tb_fun','tb_shop','tk_pay']
const VEHP=['tvh_opex','tmt_repair','tmt_spend','tc_tax']

// 1 vacation planning
V['t-vacation']=(s,rs,c)=>mod(0,c,(all,t)=>{const tr=TRIPS(all).filter(r=>r.date>=t),g=X(all,'tv_goals')[0];return [[tr[0]?String(Math.max(0,diff(tr[0].date,t))):'—','Days to next trip'],[String(tr.length),'Trips ahead'],[g?d(g,'done')+' of '+d(g,'target'):'—','Trips this year']]},(all,t)=>{
 const trips=TRIPS(all).filter(r=>r.date>=t||d(r,'stage')==='Booked').slice(0,6)
 const prep=name=>{const l=X(all,'tv_prep','tp_list','tp_docs','tp_home').filter(r=>same(d(r,'trip'),name));return l.length?Math.round(l.reduce((a,r)=>a+progress(r),0)/l.length):0}
 return card('Trip countdown',trips.length?`<div class="tv-trips">${trips.map(r=>{const n=diff(r.date,t),p=prep(d(r,'trip')||r.title),end=d(r,'to');return btn(r,`<span class="tv-big"><b>${Math.max(0,n)}</b><small>days</small></span><span class="tv-tt"><strong>${esc(d(r,'dest')||r.title)}</strong><em>${esc(r.title)} · ${esc(fd(r.date))}${end?' to '+esc(fd(end)):''}</em><em>${esc(d(r,'kind'))} · ${esc(d(r,'stage'))} · ${esc(d(r,'travellers')||'')}</em></span><span class="tv-pr"><small>Ready</small>${meter(p,p>=80?'good':p>=40?'warn':'bad')}<b>${p}%</b></span>`)}).join('')}</div>`:empty('No trips on the horizon. Add a trip to start planning.'))
 +card('Where we want to go',`<div class="tv-wish">${[...new Set(X(all,'tv_dest','tv_wish').map(r=>d(r,'dest')||r.title))].map(x=>`<span>${esc(x)}</span>`).join('')||empty('No wish list yet.')}</div>`)
 +card('Annual vacation goals',(()=>{const g=X(all,'tv_goals');return g.length?`<div class="wbvr">${g.map(r=>`<div><span>${esc(r.title)}</span>${meter(pct(num(d(r,'done')),num(d(r,'target'))||1))}<b>${num(d(r,'done'))} of ${num(d(r,'target'))} trips</b></div>`).join('')}</div>`:''})())
 +sec('Waiting for approval',X(all,'tv_approve').filter(r=>d(r,'stage')==='Requested'),t,4,'Nothing waiting.')
 +linksCard([link('Travel Budget',16,2),link('Itineraries',16,1),link('Calendar',8)])})

// 2 itinerary
V['t-itinerary']=(s,rs,c)=>mod(1,c,(all,t)=>{const ev=X(all,'ti_depart','ti_flight','ti_stay','ti_ground','ti_daily','ti_tours','ti_dining').filter(open);const nx=ev.filter(r=>r.date>=t).sort(byDate)[0];return [[nx?long(nx.date,t):'—','Next movement'],[String(ev.filter(r=>r.date>=t).length),'Legs and bookings ahead'],[String(X(all,'ti_updates').filter(r=>d(r,'stage')==='Pending').length),'Updates to share']]},(all,t)=>{
 const ev=X(all,'ti_depart','ti_flight','ti_stay','ti_ground','ti_daily','ti_tours','ti_dining').filter(r=>r.date).sort((a,b)=>(a.date+(d(a,'time')||'')).localeCompare(b.date+(d(b,'time')||'')))
 const days=[...groupBy(ev.filter(r=>r.date>=t),r=>r.date)].slice(0,6)
 const kind=r=>({ti_depart:'Journey',ti_flight:'Flight',ti_stay:'Stay',ti_ground:'Ground',ti_daily:'Day plan',ti_tours:'Tour',ti_dining:'Dining'})[fm(r)]
 return card('Day by day',days.length?`<div class="tv-days">${days.map(([k,a])=>`<div class="tv-day"><h6>${esc(dayName(k))}<small>${esc(long(k,t))}</small></h6>${a.map(r=>btn(r,`<b>${esc(d(r,'time')||'')}</b><span>${esc(r.title)}<em>${esc(kind(r))}${d(r,'place')?' · '+esc(d(r,'place')):''}</em></span>`)).join('')}</div>`).join('')}</div>`:empty('No movements scheduled.'))
 +sec('Updates and notifications',X(all,'ti_updates'),t,4,'No changes.')
 +card('Offline and sharing',`<div class="wbvr">${X(all,'ti_offline').map(r=>`<div><span>${esc(d(r,'trip'))} saved on ${esc(d(r,'device'))}</span><b>${esc(d(r,'saved')==='Yes'?'Available offline':'Not saved')}</b></div>`).join('')}${X(all,'ti_share').map(r=>`<div><span>Shared with ${esc(d(r,'with'))}</span><b>${esc(d(r,'access'))} until ${d(r,'expires')?esc(fd(d(r,'expires'))):'—'}</b></div>`).join('')||''}</div>`||empty('Nothing saved or shared.'))
 +note('Booking references are shown only to parents and the person who booked.')
 +linksCard([link('Bookings',16,3),link('Calendar',8),link('Packing',16,6)])})

// 3 budget
V['t-budget']=(s,rs,c)=>{const all=A(c),t=c.today;if(!isParent(c))return privacyNote('Travel budgets and spending are visible to parents.')
 const yr=t.slice(0,4),ann=X(all,'tb_annual')[0],bud=ann?num(d(ann,'budget')):0,sp=sum(paid(all,...TRAVELP).filter(r=>(r.date||'').slice(0,4)===yr),r=>num(d(r,'amount'))),trips=X(all,'tb_trip'),cat=[...groupBy(paid(all,...TRAVELP),r=>specOf(r).o.fkind)].map(([k,a])=>[k,sum(a,r=>num(d(r,'amount')))]).sort((a,b)=>b[1]-a[1])
 return tiles([[money(bud),'Annual travel budget'],[money(sp),'Spent this year'],[money(Math.max(0,bud-sp)),'Left to spend',bud-sp<0?'bad':'good'],[money(sum(X(all,'tb_emerg'),r=>num(d(r,'amount')))),'Emergency fund']])
 +card('Trip budgets: plan against actual',trips.length?`<div class="wbvr">${trips.map(r=>{const b=num(d(r,'budget')),a=num(d(r,'actual'));return `<div><span>${esc(d(r,'trip')||r.title)}</span>${meter(pct(a,b||1),a>b?'bad':a>b*.85?'warn':'good')}<b>${money(a)} of ${money(b)}</b></div>`}).join('')}</div>`:empty('No trip budgets yet.'))
 +card('Where the money goes',cat.length?bars(cat,x=>money(x)):empty('No payments yet.'))
 +card('Foreign currency to arrange',`<div class="tv-fx">${X(all,'tb_fx').map(r=>`<div class="${d(r,'exchanged')==='Yes'?'ok':'warn'}"><b>${num(d(r,'needed')).toLocaleString('en-US')}</b><span>${esc(d(r,'currency'))}</span><small>${esc(d(r,'exchanged')==='Yes'?'Exchanged':'Still to exchange')} · worth ${money(num(d(r,'needed'))*num(d(r,'rate')))}</small></div>`).join('')||empty('No currency needs.')}</div>`)
 +sec('Still to pay',X(all,...TRAVELP).filter(r=>d(r,'stage')==='Planned'),t,6,'Everything is paid.')+sec('Recent payments',paid(all,...TRAVELP).sort((a,b)=>b.date.localeCompare(a.date)),t,8)
 +sec('Past trips: budget against actual',X(all,'tb_bva','tz_spend'),t,6)
 +note('Payments marked Paid are added to Family Financial Management. Record each payment once, in the place that fits best.')+linksCard([link('Family Finance',2),link('Bookings',16,3),link('Insurance',16,5)])}

// 4 bookings
V['t-bookings']=(s,rs,c)=>mod(3,c,(all,t)=>{const bk=X(all,'tk_flight','tk_hotel','tk_rental','tk_train','tk_car');const miles=sum(X(all,'tk_miles'),r=>num(d(r,'balance')));return [[String(bk.filter(r=>['Reserved','Booked'].includes(d(r,'stage'))).length),'Waiting to confirm'],[String(bk.filter(r=>r.date>=t).length),'Bookings ahead'],[miles.toLocaleString('en-US'),'Miles and points']]},(all,t)=>{
 const kinds=[['Flights',['tk_flight']],['Stays',['tk_hotel','tk_rental']],['Trains and buses',['tk_train']],['Car hire',['tk_car']]],stages=['Reserved','Booked','Confirmed','Ticketed','Collected']
 return card('Booking pipeline',`<div class="tv-pipe">${kinds.map(([n,f])=>{const l=X(all,...f),by=cnt=>l.filter(r=>cnt.includes(d(r,'stage'))).length;return `<div><h6>${esc(n)}<b>${l.length}</b></h6><p><i class="a"></i>Reserved or booked <b>${by(['Reserved','Booked'])}</b></p><p><i class="b"></i>Confirmed or ticketed <b>${by(['Confirmed','Ticketed','Collected'])}</b></p><p><i class="c"></i>Done <b>${by(['Flown','Stayed','Travelled','Returned'])}</b></p></div>`}).join('')}</div>`)
 +card('Cancellation deadlines',`<div class="wagenda">${X(all,'tk_cancel').sort((a,b)=>d(a,'deadline').localeCompare(d(b,'deadline'))).map(r=>{const n=diff(d(r,'deadline'),t);return btn(r,`<time>${esc(fd(d(r,'deadline')))}</time>${esc(d(r,'booking')||r.title)}<em>${esc(d(r,'refund'))} refund · ${n<0?'passed':n+' days left'}</em>`,n<=14&&n>=0?'warn':'')}).join('')||empty('No cancellation terms recorded.')}</div>`)
 +card('Loyalty and miles',`<div class="tv-miles">${X(all,'tk_miles').map(r=>`<div><b>${num(d(r,'balance')).toLocaleString('en-US')}</b><span>${esc(d(r,'programme'))} · ${esc(d(r,'holder'))}</span><small>+${num(d(r,'earned')).toLocaleString('en-US')} this year</small></div>`).join('')||empty('No programmes yet.')}</div>`)
 +card('Baggage allowances',`<div class="wbvr">${X(all,'tk_bag').map(r=>`<div><span>${esc(d(r,'airline'))}</span><b>${num(d(r,'bags'))} bags × ${num(d(r,'kg'))} kg + ${num(d(r,'carry'))} kg carry-on</b></div>`).join('')||''}</div>`||'')
 +sec('Amendments',X(all,'tk_amend'),t,4,'No changes.')
 +linksCard([link('Itineraries',16,1),link('Travel Budget',16,2),link('Records',10)])},PRIV)

// 5 documents
V['t-documents']=(s,rs,c)=>mod(4,c,(all,t)=>{const pp=X(all,'td_passport').filter(r=>d(r,'expires')),soon=pp.filter(r=>diff(d(r,'expires'),t)<=183);return [[String(soon.length),'Passports within 6 months',soon.length?'warn':'good'],[String(X(all,'td_visaapp').filter(r=>!['Approved','Refused'].includes(d(r,'stage'))).length),'Visa applications open'],[String(X(all,'td_consent').filter(r=>d(r,'stage')==='Needed').length),'Consent forms needed']]},(all,t)=>{
 const pp=X(all,'td_passport').filter(r=>d(r,'expires')).sort((a,b)=>d(a,'expires').localeCompare(d(b,'expires')))
 return card('Passport runway',pp.length?runway(pp.map(r=>({label:d(r,'person')||r.title,sub:`${d(r,'country')} · expires ${fd(d(r,'expires'))}`,date:d(r,'expires'),r})),t,3650):empty('No passports visible to you.'))
 +card('Visas',runway(X(all,'td_visaval').map(r=>({label:`${d(r,'person')} · ${d(r,'dest')}`,sub:`${d(r,'entries')} entry · until ${fd(d(r,'to'))}`,date:d(r,'to'),r})),t,730)||empty('No visas on file.'))
 +card('Days of stay used',`<div class="wbvr">${X(all,'td_stay').map(r=>`<div><span>${esc(d(r,'dest'))} · ${esc(d(r,'person'))}</span>${meter(pct(num(d(r,'done')),num(d(r,'target'))||1))}<b>${num(d(r,'done'))} of ${num(d(r,'target'))} days</b></div>`).join('')}</div>`)
 +sec('Visa applications',X(all,'td_visaapp'),t,5,'No applications.')+sec('Children’s consent',X(all,'td_consent'),t,5,'None needed.')+sec('Entry requirements and vaccinations',X(all,'td_entry','td_vacc','td_auth'),t,8)+sec('Passport renewals',X(all,'td_renew'),t,4,'No renewals planned.')
 +card('Requirements by destination',`<div class="tv-req">${X(all,'td_visareq').map(r=>`<div><strong>${esc(d(r,'dest'))}</strong><span>${esc(d(r,'need'))}</span><small>${d(r,'cost')?money(num(d(r,'cost')))+' · ':''}${esc(d(r,'source'))}</small></div>`).join('')||empty('No destination requirements yet.')}</div>`)
 +note('Destination rules change. Check each requirement against the current official source before you travel. Passports and licences are kept in Family Records and Documentation, and statutory duties in Family Legal and Compliance.')
 +linksCard([link('Records and Documentation',10),link('Legal and Compliance',12),link('Health and Wellness',6)])},PRIV)

// 6 insurance
V['t-insurance']=(s,rs,c)=>mod(5,c,(all,t)=>{const p=X(all,'ts_policy');return [[String(p.filter(r=>d(r,'to')>=t).length),'Policies in force'],[String(X(all,'ts_claims').filter(r=>!['Paid','Rejected'].includes(d(r,'stage'))).length),'Claims open'],[String(upcoming(X(all,'ts_renew'),t,120).length),'Renewals in 120 days']]},(all,t)=>{
 const pol=X(all,'ts_policy'),trips=TRIPS(all).filter(r=>r.date>=t)
 return card('Is every trip covered?',trips.length?`<div class="tv-cover">${trips.map(r=>{const end=d(r,'to')||r.date,p=pol.find(x=>d(x,'from')<=r.date&&d(x,'to')>=end);return `<div class="${p?'ok':'bad'}"><b>${p?'Covered':'No cover'}</b><span>${esc(d(r,'dest')||r.title)}<em>${esc(fd(r.date))} to ${esc(fd(end))}</em></span><small>${p?esc(p.title):'Buy a policy before departure'}</small></div>`}).join('')}</div>`:empty('No trips to check.'))
 +card('What each policy covers',pol.length?`<div class="tv-matrix"><table><thead><tr><th>Policy</th><th>Medical</th><th>Cancellation</th><th>Baggage</th><th>Evacuation</th><th>Excess</th></tr></thead><tbody>${pol.map(p=>{const by=f=>{const x=X(all,f).find(y=>same(d(y,'policy'),p.title));return x?money(num(d(x,'limit'))):'—'};const cv=X(all,'ts_cover').find(y=>same(d(y,'policy'),p.title));return `<tr><td>${esc(p.title)}</td><td>${by('ts_med')}</td><td>${by('ts_cancel')}</td><td>${by('ts_bag')}</td><td>${by('ts_evac')}</td><td>${cv?money(num(d(cv,'excess'))):'—'}</td></tr>`}).join('')}</tbody></table></div>`:empty('No policies yet.'))
 +card('Policy validity',runway(pol.map(r=>({label:r.title,sub:`${d(r,'insurer')} · until ${fd(d(r,'to'))}`,date:d(r,'to'),r})),t,400))
 +sec('Claims',X(all,'ts_claims'),t,5,'No claims.')+sec('Emergency assistance',X(all,'ts_assist','ts_contact'),t,4)
 +linksCard([link('Family Finance',2),link('Emergency information',16,12),link('Records',10)])},PRIV)

// 7 packing
V['t-packing']=(s,rs,c)=>mod(6,c,(all,t)=>{const need=X(all,'tp_kids','tp_meds','tp_care','tp_tech').filter(r=>d(r,'stage')==='Needed'),over=X(all,'tp_weight').filter(r=>num(d(r,'done'))>num(d(r,'target')));return [[String(need.length),'Items still to buy or pack'],[String(over.length),'Bags over the limit',over.length?'warn':'good']]},(all,t)=>{
 const lists=X(all,'tp_list','tp_person','tp_docs','tp_home','tp_security','tp_return'),by=[...groupBy(lists,r=>d(r,'who')||'Household')]
 return card('Who is ready',`<div class="tv-rings">${by.map(([k,a])=>{const p=Math.round(a.reduce((x,r)=>x+progress(r),0)/a.length);return `<div>${ring(p,p+'%')}<b>${esc(k)}</b><small>${a.length} list${a.length===1?'':'s'}</small></div>`}).join('')||empty('No packing lists yet.')}</div>`)
 +card('Baggage against allowance',`<div class="wbvr">${X(all,'tp_weight').map(r=>{const w=num(d(r,'done')),a=num(d(r,'target'));return `<div><span>${esc(d(r,'bag')||r.title)}</span>${meter(pct(w,a||1),w>a?'bad':w>a-3?'warn':'good')}<b>${w} of ${a} kg${w>a?' · over by '+(w-a):''}</b></div>`}).join('')||empty('No bags weighed.')}</div>`)
 +card('Still to pack',`<div class="tv-chips">${X(all,'tp_kids','tp_meds','tp_care','tp_tech').filter(r=>d(r,'stage')==='Needed').map(r=>`<span>${esc(d(r,'item')||d(r,'medication')||d(r,'device')||r.title)}<small>${esc(d(r,'child')||d(r,'person')||d(r,'who')||'')}</small></span>`).join('')||empty('Everything is packed.')}</div>`)
 +sec('Pet care',X(all,'tp_pet'),t,3)+sec('Reusable templates',X(all,'tp_template'),t,4)
 +linksCard([link('Household Operations',3),link('Safety and Security',11),link('Health and Wellness',6)])})

// 8 vehicles
V['t-vehicles']=(s,rs,c)=>mod(7,c,(all,t)=>{const v=X(all,'tvh_dir');return [[String(v.filter(r=>d(r,'status')==='Active').length),'Vehicles in use'],[String(sum(X(all,'tvh_mile').filter((r,i,a)=>a.findIndex(x=>same(d(x,'vehicle'),d(r,'vehicle')))===i),r=>num(d(r,'since')))),'km since last reading']]},(all,t)=>{
 const veh=X(all,'tvh_dir'),last=(f,n)=>X(all,f).filter(r=>same(d(r,'vehicle'),n)).sort((a,b)=>b.time-a.time)[0]
 return card('Our vehicles',veh.length?`<div class="tv-cars">${veh.map(r=>{const n=r.title,mi=last('tvh_mile',n),cond=last('tvh_cond',n),ins=last('tvh_ins',n),rg=last('tc_reg',n),us=last('tvh_users',n),fin=last('tvh_fin',n),sc=cond?num(d(cond,'score')):0;return `<div class="tv-car">${btn(r,`<strong>${esc(n)}</strong><em>${esc([d(r,'year'),d(r,'plate'),d(r,'status')].filter(Boolean).join(' · '))}</em>`)}<dl><div><dt>Odometer</dt><dd>${mi?num(d(mi,'odo')).toLocaleString('en-US')+' km':'—'}</dd></div><div><dt>Assigned to</dt><dd>${esc(us?d(us,'user'):'—')}</dd></div><div><dt>Insurance until</dt><dd class="${ins?tone(diff(d(ins,'to'),t)):''}">${ins?esc(fd(d(ins,'to'))):'—'}</dd></div><div><dt>Registration until</dt><dd class="${rg?tone(diff(d(rg,'expires'),t)):''}">${rg?esc(fd(d(rg,'expires'))):'—'}</dd></div>${fin?`<div><dt>Still owed</dt><dd>${money(num(d(fin,'balance')))}</dd></div>`:''}</dl><div class="tv-cond"><small>Condition</small>${meter(sc*10,sc>=7?'good':sc>=5?'warn':'bad')}<b>${sc||'—'}/10</b></div></div>`}).join('')}</div>`:empty('No vehicles yet.'))
 +card('Running costs',(()=>{const l=paid(all,...VEHP).concat(X(all,'tvh_fuel'));const by=veh.map(v=>[v.title,sum(paid(all,...VEHP).filter(r=>same(d(r,'vehicle'),v.title)),r=>num(d(r,'amount')))+sum(X(all,'tvh_fuel').filter(r=>same(d(r,'vehicle'),v.title)),r=>num(d(r,'cost')))]);return l.length&&isParent(c)?bars(by,x=>money(x)):''})())
 +sec('Replacement plans',X(all,'tvh_replace'),t,3)+sec('Recent journeys',X(all,'tvh_usage').sort((a,b)=>b.time-a.time),t,4)
 +note('Vehicle ownership and valuation sit in Property and Asset Management. Operating costs marked Paid flow into Family Financial Management.')
 +linksCard([link('Property and Asset Management',4),link('Servicing',16,8),link('Compliance',16,9)])})

// 9 servicing
V['t-servicing']=(s,rs,c)=>mod(8,c,(all,t)=>{const ap=X(all,'tmt_service','tmt_appt','tmt_plan','tmt_inspect').filter(open);return [[String(upcoming(ap,t,45).length),'Appointments in 45 days'],[String(X(all,'tmt_tyre','tmt_battery').filter(r=>['Watch','Weak','Replace'].includes(d(r,'stage'))).length),'Parts to watch']]},(all,t)=>{
 const veh=X(all,'tvh_dir'),odo=n=>{const m=X(all,'tvh_mile').filter(r=>same(d(r,'vehicle'),n)).sort((a,b)=>b.time-a.time)[0];return m?num(d(m,'odo')):0}
 return card('Kilometres to the next oil change',`<div class="tv-km">${X(all,'tmt_oil').map(r=>{const o=odo(d(r,'vehicle')),nx=num(d(r,'nextkm')),ls=num(d(r,'lastkm')),left=nx-o;return `<div><span>${esc(d(r,'vehicle'))}<em>${left<=0?'Overdue by '+(-left)+' km':left+' km left'}${r.date?' · or by '+esc(fd(r.date)):''}</em></span><div class="tv-rail"><i class="${left<=500?'bad':left<=1500?'warn':'good'}" style="width:${Math.max(3,Math.min(100,pct(o-ls,nx-ls||1)))}%"></i></div></div>`}).join('')||empty('No schedules yet.')}</div>`)
 +card('Wear and condition',`<div class="tv-wear">${veh.map(v=>{const br=X(all,'tmt_brake').find(r=>same(d(r,'vehicle'),v.title)),ty=X(all,'tmt_tyre').find(r=>same(d(r,'vehicle'),v.title)),ba=X(all,'tmt_battery').find(r=>same(d(r,'vehicle'),v.title));const chip=(l,val,t2)=>`<span class="${t2}">${l}<b>${esc(val)}</b></span>`;return `<div><h6>${esc(v.title)}</h6>${br?chip('Brake pads',num(d(br,'percent'))+'% left',num(d(br,'percent'))<30?'bad':'good'):''}${ty?chip('Tyre tread',num(d(ty,'tread'))+' mm',num(d(ty,'tread'))<3?'bad':'good'):''}${ba?chip('Battery',d(ba,'stage'),d(ba,'stage')==='Healthy'?'good':'warn'):''}</div>`}).join('')||''}</div>`)
 +sec('Coming up',upcoming(X(all,'tmt_service','tmt_appt','tmt_plan','tmt_inspect','tmt_remind'),t,120),t,8,'Nothing booked.')+sec('Breakdowns',X(all,'tmt_breakdown'),t,3,'No breakdowns.')+sec('Service history',X(all,'tmt_history').sort((a,b)=>b.time-a.time),t,5)
 +(isParent(c)?card('Maintenance spending',bars([...groupBy(paid(all,'tmt_repair','tmt_spend'),r=>d(r,'vehicle'))].map(([k,a])=>[k,sum(a,r=>num(d(r,'amount')))]),x=>money(x))||empty('None yet.')):'')
 +linksCard([link('Vehicles',16,7),link('Compliance',16,9),link('Calendar',8)])})

// 10 compliance
V['t-compliance']=(s,rs,c)=>mod(9,c,(all,t)=>{const dl=[...X(all,'tc_reg').map(r=>d(r,'expires')),...X(all,'tvh_ins').map(r=>d(r,'to')),...X(all,'tc_road').map(r=>d(r,'to')),...X(all,'tc_licence').map(r=>d(r,'expires'))].filter(Boolean);return [[String(dl.filter(x=>diff(x,t)<=60&&diff(x,t)>=0).length),'Expiring in 60 days',dl.some(x=>diff(x,t)<=60)?'warn':'good'],[String(X(all,'tc_fines').filter(r=>['Open','Contested'].includes(d(r,'stage'))).length),'Fines open'],[String(X(all,'tc_oblig').filter(open).length),'Obligations open']]},(all,t)=>{
 const items=[...X(all,'tc_reg').map(r=>({label:`${d(r,'vehicle')} · registration`,sub:`Plate ${d(r,'plate')}`,date:d(r,'expires'),r})),...X(all,'tvh_ins').map(r=>({label:`${d(r,'vehicle')} · insurance`,sub:d(r,'insurer'),date:d(r,'to'),r})),...X(all,'tc_road').map(r=>({label:`${d(r,'vehicle')} · roadworthiness`,sub:`Certificate ${d(r,'cert')}`,date:d(r,'to'),r})),...X(all,'tc_licence').map(r=>({label:`${d(r,'person')} · driving licence`,sub:`Class ${d(r,'class')}`,date:d(r,'expires'),r})),...X(all,'tc_parking').map(r=>({label:d(r,'permit'),sub:d(r,'place'),date:d(r,'to'),r}))].filter(x=>x.date).sort((a,b)=>a.date.localeCompare(b.date))
 return card('What expires and when',runway(items,t,400)||empty('Nothing recorded.'))
 +card('Toll accounts',`<div class="wbvr">${X(all,'tc_toll').map(r=>{const b=num(d(r,'balance')),m=num(d(r,'topup'));return `<div><span>${esc(r.title)}</span>${meter(pct(b,m*3||1),b<m?'bad':'good')}<b>${money(b)}${b<m?' · top up':''}</b></div>`}).join('')||empty('No toll accounts.')}</div>`)
 +sec('Traffic violations',X(all,'tc_fines'),t,4,'No violations.')+sec('Outstanding obligations',X(all,'tc_oblig').filter(open),t,5,'All clear.')+sec('Renewals and tests',[...X(all,'tc_exp','tc_renew','tc_insren','tc_emis')].filter(open),t,6)
 +note('Statutory vehicle duties are mirrored in Family Legal and Compliance Management so nothing lapses unnoticed.')
 +linksCard([link('Legal and Compliance',12),link('Vehicles',16,7),link('Calendar',8)])})

// 11 household transport
const MOVES=['th_daily','th_medical','th_errands','th_social','th_airport','th_guest','tsc_sched','tsc_extra']
const slot=r=>(d(r,'time')||'')
const dest=r=>(d(r,'school')||d(r,'to')||d(r,'place')||d(r,'clinic')||d(r,'activity')||r.title).trim().toLowerCase()
const clashes=(rs)=>{const out=[];const key=r=>r.date+'|'+slot(r);const g=[...groupBy(rs.filter(r=>r.date&&slot(r)),key)];g.forEach(([k,a])=>{const byD=[...groupBy(a,r=>d(r,'driver')||d(r,'who')||'')];byD.forEach(([dr,b])=>{if(dr&&new Set(b.map(dest)).size>1)out.push([k,dr,b])})});return out}
V['t-transport']=(s,rs,c)=>mod(10,c,(all,t)=>{const mv=X(all,...MOVES).filter(open),cl=clashes(mv);return [[String(mv.filter(r=>r.date===t).length),'Moves today'],[String(cl.length),'Clashes detected',cl.length?'bad':'good'],[String(mv.filter(r=>r.date>=t&&!(d(r,'driver')||d(r,'who'))).length),'Without a driver']]},(all,t)=>{
 const mv=X(all,...MOVES).filter(open).filter(r=>r.date>=t).sort((a,b)=>(a.date+slot(a)).localeCompare(b.date+slot(b))),cl=clashes(mv)
 const who=r=>d(r,'driver')||d(r,'who')||'Unassigned'
 return card('Scheduling conflicts',cl.length?`<div class="tv-clash">${cl.map(([k,dr,b])=>`<div><b>${esc(dr)} is needed twice</b><small>${esc(fd(k.split('|')[0]))} at ${esc(k.split('|')[1])}</small>${b.map(r=>btn(r,esc(r.title))).join('')}</div>`).join('')}</div>`:`<p class="wnote">No two journeys need the same driver at the same time.</p>`)
 +card('Next movements',mv.length?`<div class="tv-line">${mv.slice(0,10).map(r=>`<div>${btn(r,`<time>${esc(slot(r)||'—')}</time><span>${esc(r.title)}<em>${esc(dayName(r.date))} · driver ${esc(who(r))}${d(r,'vehicle')?' · '+esc(d(r,'vehicle')):''}</em></span>`)}</div>`).join('')}</div>`:empty('Nothing scheduled.'))
 +card('Driver load this fortnight',bars([...groupBy(mv.filter(r=>diff(r.date,t)<=14),who)].map(([k,a])=>[k,a.length]).sort((a,b)=>b[1]-a[1]),x=>x+' trips')||empty('No trips.'))
 +card('Vehicles this week',`<div class="wbvr">${X(all,'th_alloc').map(r=>`<div><span>${esc(d(r,'vehicle'))}</span><b>${esc(d(r,'user'))} · ${esc(fd(d(r,'from')))} to ${esc(fd(d(r,'to')))}</b></div>`).join('')||''}</div>`||'')
 +sec('Conflicts logged',X(all,'th_conflict','th_alt').filter(open),t,4,'None logged.')+sec('Airport and guest transfers',X(all,'th_airport','th_guest'),t,5)
 +linksCard([link('Calendar',8),link('School runs',16,11),link('Hospitality',15,1),link('Human Resources',9)])})

// 12 school
V['t-school']=(s,rs,c)=>mod(11,c,(all,t)=>{const run=X(all,'tsc_sched'),td=run.filter(r=>r.date===t);return [[String(td.length),'School runs today'],[String(X(all,'tsc_confirm').filter(r=>d(r,'stage')==='Pending').length),'Awaiting confirmation'],[String(X(all,'tsc_delay').filter(r=>diff(t,r.date)<=30).length),'Delays this month']]},(all,t)=>{
 const kids=[...new Set(X(all,'tsc_sched','tsc_times').map(r=>d(r,'child')))].filter(Boolean),run=X(all,'tsc_sched')
 return card('The school week at a glance',kids.length?`<div class="tv-grid"><div class="h"></div><div class="h">Drop-off</div><div class="h">Pick-up</div>${kids.map(k=>{const dn=run.find(r=>d(r,'child')===k&&d(r,'dir')==='Drop-off'),pk=run.find(r=>d(r,'child')===k&&d(r,'dir')==='Pick-up'),tm=X(all,'tsc_times').find(r=>d(r,'child')===k);const cell=r=>r?btn(r,`<b>${esc(d(r,'time'))}</b><span>${esc(d(r,'who'))}</span><small>${esc(d(r,'school'))}</small>`):'<span class="none">—</span>';return `<div class="k"><strong>${esc(k)}</strong><small>${esc(tm?d(tm,'school'):'')}</small></div><div>${cell(dn)}</div><div>${cell(pk)}</div>`}).join('')}</div>`:empty('No school runs yet.'))
 +card('Who may collect a child',`<div class="tv-auth">${X(all,'tsc_auth').map(r=>`<div>${btn(r,`<strong>${esc(d(r,'person'))}</strong><em>${esc(d(r,'relation'))} · for ${esc(d(r,'child'))} · ${d(r,'idchecked')==='Yes'?'ID checked':'ID not checked'}</em>`)}<small>${esc(d(r,'phone'))}</small></div>`).join('')||empty('No authorised persons recorded, or not visible to you.')}</div>`)
 +card('Routes',`<div class="wbvr">${X(all,'tsc_routes').map(r=>`<div><span>${esc(d(r,'route'))}</span><b>${num(d(r,'km'))} km · ${num(d(r,'mins'))} min</b></div>`).join('')||''}</div>`||'')
 +sec('Confirmations',X(all,'tsc_confirm'),t,5,'None yet.')+sec('Delays and alternatives',X(all,'tsc_delay','tsc_alt'),t,5,'None.')+sec('After-school activities',upcoming(X(all,'tsc_extra'),t,30),t,5,'None.')
 +(isParent(c)?sec('School transport spending',X(all,'tsc_spend'),t,4):'')
 +card('Children and ORCHARD',`<p class="wnote">Each child’s own school timetable lives in ORCHARD. EDEN holds the household’s plan for getting them there and back.</p><p><a class="wlink" href="https://orchard-iota-blue.vercel.app" target="_blank" rel="noopener">Open ORCHARD ↗</a></p>`)
 +linksCard([link('Household transport',16,10),link('Calendar',8),link('Safety and Security',11)])},PRIV)

// 13 emergency
V['t-emergency']=(s,rs,c)=>mod(12,c,(all,t)=>[[String(X(all,'te_checkin').filter(r=>d(r,'stage')==='Due').length),'Check-ins due'],[String(X(all,'te_incident','te_lostbag','te_disrupt').filter(open).length),'Incidents open'],[String(X(all,'te_advisory').filter(r=>d(r,'level')!=='Normal').length),'Advisories to read']],(all,t)=>{
 const trips=TRIPS(all).filter(r=>r.date>=t).slice(0,2)
 return card('Emergency card for the next trip',trips.length?trips.map(r=>{const dest=d(r,'dest')||r.title,nm=d(r,'trip')||r.title,rows=[['Embassy',X(all,'te_embassy').filter(x=>true)[0]],['Hospital',X(all,'te_hosp').find(x=>same(d(x,'dest'),dest))],['Local contact',X(all,'te_contacts').find(x=>same(d(x,'dest'),dest))],['Insurer',X(all,'te_insure')[0]]];return `<div class="tv-sos"><h6>${esc(dest)} · ${esc(fd(r.date))}</h6>${rows.map(([l,x])=>x?`<div><span>${l}</span><b>${esc(d(x,'name')||d(x,'facility')||d(x,'insurer')||x.title)}</b><a href="tel:${esc((d(x,'phone')||'').replace(/[^\d+]/g,''))}">${esc(d(x,'phone')||'')}</a></div>`:'').join('')}<p class="wnote">Check-ins: ${X(all,'te_checkin').filter(x=>same(d(x,'trip'),nm)).map(x=>esc(d(x,'stage'))).join(', ')||'none planned'} · Location sharing: ${X(all,'te_loc').filter(x=>same(d(x,'trip'),nm)).map(x=>esc(d(x,'with'))+(d(x,'consent')==='Yes'?' (agreed)':' (not agreed)')).join(', ')||'off'}</p></div>`}).join(''):empty('No upcoming trip.'))
 +card('Medical information',`<div class="tv-med">${X(all,'te_medinfo').map(r=>`<div>${btn(r,`<strong>${esc(d(r,'person'))}</strong><em>Blood ${esc(d(r,'blood'))} · allergies ${esc(d(r,'allergies')||'none')} · ${esc(d(r,'conditions')||'no conditions')}</em>`)}</div>`).join('')||empty('Medical details are shown to parents and the person concerned.')}</div>`)
 +card('Travel advisories',`<div class="tv-adv">${X(all,'te_advisory').map(r=>`<div class="${d(r,'level')==='Normal'?'ok':d(r,'level')==='Exercise caution'?'warn':'bad'}"><b>${esc(d(r,'dest'))}</b><span>${esc(d(r,'level'))}</span><small>${esc(d(r,'source'))}</small></div>`).join('')||empty('No advisories.')}</div>`)
 +sec('Check-ins',X(all,'te_checkin'),t,4,'None planned.')+sec('Incidents and disruption',X(all,'te_incident','te_lostbag','te_disrupt'),t,6,'None.')+sec('Procedures',X(all,'te_lostpp','te_return','te_accom','te_trans'),t,6)
 +note('Location sharing and check-ins only work with the traveller’s agreement and can be stopped at any time.')
 +linksCard([link('Safety and Security',11),link('Health and Wellness',6),link('Insurance',16,5)])},PRIV)

// 14 history
V['t-history']=(s,rs,c)=>mod(13,c,(all,t)=>{const tr=X(all,'tz_trips','tz_dates'),cs=new Set(X(all,'tz_places').map(r=>d(r,'country')));return [[String(new Set(tr.map(r=>d(r,'trip'))).size),'Trips remembered'],[String(cs.size),'Countries'],[String(sum(X(all,'tz_dates'),r=>num(d(r,'days')))),'Days away']]},(all,t)=>{
 const rate=X(all,'tz_review','tz_accom').filter(r=>d(r,'rating'))
 return card('Places we have been',`<div class="tv-map">${[...groupBy(X(all,'tz_places'),r=>d(r,'country'))].map(([k,a])=>`<div><b>${esc(k)}</b><span>${a.map(r=>esc(d(r,'city'))).join(', ')}</span><small>${a.length} visit${a.length===1?'':'s'}</small></div>`).join('')||empty('No places yet.')}</div>`)
 +card('How we rated them',rate.length?`<div class="tv-stars">${rate.map(r=>`<div>${btn(r,`<span>${esc(d(r,'dest')||d(r,'place')||r.title)}<em>${esc(d(r,'trip')||'')}</em></span>`)}<b>${stars(d(r,'rating'))}</b></div>`).join('')}</div>`:empty('No ratings yet.'))
 +card('Journey timeline',`<div class="tv-tl">${X(all,'tz_trips').sort((a,b)=>b.date.localeCompare(a.date)).map(r=>`<div>${btn(r,`<time>${esc(fd(r.date))}</time><span>${esc(r.title)}<em>${esc(d(r,'kind'))}</em></span>`)}</div>`).join('')||empty('No past trips.')}</div>`)
 +(isParent(c)?card('Budget against actual, past trips',`<div class="wbvr">${X(all,'tz_spend').map(r=>{const b=num(d(r,'budget')),a=num(d(r,'total'));return `<div><span>${esc(d(r,'trip'))}</span>${meter(pct(a,b||1),a>b?'warn':'good')}<b>${money(a)} of ${money(b)}</b></div>`}).join('')||empty('No figures.')}</div>`):'')
 +sec('Favourites',X(all,'tz_fav'),t,4)+sec('Lessons learned',X(all,'tz_lessons'),t,4)+sec('Where next',X(all,'tz_recs','tz_wish'),t,4)+sec('Memories and journals',X(all,'tz_memories','tz_journal','tz_acts','tz_media'),t,6)
 +note('Photographs and journals stay with the family.')
 +linksCard([link('Records',10),link('Vacation planning',16,0),link('Calendar',8)])})

// 15 dashboard
V['t-dashboard']=(s,rs,c)=>{const all=A(c),t=c.today,isP=isParent(c),trips=TRIPS(all).filter(r=>r.date>=t),flights=X(all,'tk_flight','ti_flight').filter(open).filter(r=>r.date>=t).sort(byDate),pp=X(all,'td_passport').filter(r=>d(r,'expires')&&diff(d(r,'expires'),t)<=183),visa=X(all,'td_visaapp').filter(r=>!['Approved','Refused'].includes(d(r,'stage'))),polOk=X(all,'ts_policy').filter(r=>d(r,'to')>=t)
 const regs=X(all,'tc_reg').filter(r=>diff(d(r,'expires'),t)<=90),svc=upcoming(X(all,'tmt_service','tmt_appt','tmt_plan','tmt_inspect'),t,60),mv=X(all,...MOVES).filter(open).filter(r=>r.date===t),prep=X(all,'tv_prep','tp_list','tp_docs','tp_home','tp_security').filter(r=>open(r)&&progress(r)<100)
 const yr=t.slice(0,4),ann=X(all,'tb_annual')[0],bud=ann?num(d(ann,'budget')):0,sp=sum(paid(all,...TRAVELP).filter(r=>(r.date||'').slice(0,4)===yr),r=>num(d(r,'amount')))
 return tiles([[String(trips.length),'Trips ahead'],[flights[0]?long(flights[0].date,t):'—','Next flight'],[String(pp.length),'Passports within 6 months',pp.length?'warn':'good'],[String(visa.length),'Visas pending'],[String(polOk.length),'Policies in force'],[String(regs.length),'Registrations due',regs.length?'warn':'good']])
 +(isP?tiles([[money(sp),'Spent on travel this year'],[money(Math.max(0,bud-sp)),'Travel budget left']]):'')
 +sec('Upcoming family trips',trips,t,5,'No trips planned.')+sec('Upcoming flight departures',flights,t,5,'No flights booked.')+sec('Pending reservations',X(all,'tk_flight','tk_hotel','tk_rental','tk_train','tk_car').filter(r=>['Reserved','Booked'].includes(d(r,'stage'))),t,5,'All confirmed.')
 +card('Travel preparation progress',prep.length?ol(prep,t,6):empty('All prepared.'))
 +card('Expiring passports and visas',runway([...pp.map(r=>({label:d(r,'person')+' · passport',sub:'Expires '+fd(d(r,'expires')),date:d(r,'expires'),r})),...X(all,'td_visaval').filter(r=>diff(d(r,'to'),t)<=183).map(r=>({label:d(r,'person')+' · '+d(r,'dest')+' visa',sub:'Until '+fd(d(r,'to')),date:d(r,'to'),r}))],t,365)||empty('Nothing expiring soon.'))
 +sec('Pending visa applications',visa,t,4,'None pending.')
 +card('Household vehicles',`<div class="wbvr">${X(all,'tvh_dir').map(v=>{const al=X(all,'th_alloc').find(r=>same(d(r,'vehicle'),v.title)&&d(r,'from')<=t&&d(r,'to')>=t);return `<div><span>${esc(v.title)}</span><b>${al?'With '+esc(d(al,'user')):'Available'}</b></div>`}).join('')||''}</div>`||'')
 +sec('Upcoming vehicle servicing',svc,t,4,'None booked.')+sec('Expiring vehicle registrations',regs.map(r=>({...r,date:d(r,'expires')})),t,4,'None soon.')
 +sec('Daily transportation',mv,t,6,'No moves today.')+sec('School pickup and drop-off today',X(all,'tsc_sched').filter(r=>r.date===t),t,6,'No school runs today.')
 +sec('Outstanding transportation responsibilities',[...X(all,'tc_oblig','th_conflict','th_alt','tmt_remind')].filter(open),t,5,'All clear.')+sec('Upcoming travel safety requirements',[...X(all,'te_checkin','td_vacc','td_entry')].filter(open),t,5,'Nothing outstanding.')
 +linksCard([link('Family Governance',0),link('Family Finance',2),link('Household Management',3),link('Health and Wellness',6),link('Calendar',8),link('Human Resources',9),link('Records',10),link('Safety and Security',11),link('Legal and Compliance',12),link('Extended Family',14),link('Hospitality',15)])}

const prevModule=hooks.module
hooks.module=(spec,rs,c)=>spec.cat===16?`<div class="wb">${(V[spec.view]||(()=>''))(spec,rs,c)}</div>`:prevModule(spec,rs,c)
