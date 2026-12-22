// Family Culture, Recreation and Experiences: bespoke module views.
// A year wheel for traditions, a rhythm board for rituals, a dream board for the bucket list,
// a game shelf, outing cards, a holiday ribbon, reading shelves, hobby tiles, a heritage wall,
// language cards, a gentle bonding map, a journal stream and album covers.
// Taking part is voluntary: nothing here scores or ranks people.
import {hooks,esc,tiles,card,bars,meter,ring,empty,fd,groupBy,sum,open,diff,num,specOf,d,FM,money,byDate,btn,sameN,note,V,privacyNote} from './finlib.js'
import {steps} from './workbench.js'
import './tviews.js'

const A=c=>c.everything.filter(r=>r.category===17)
const fm=r=>FM(r).replace(/^u_/,'')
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
const initials=n=>String(n||'?').split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase()
const hue=n=>{let h=0;for(const ch of String(n))h=(h*31+ch.charCodeAt(0))%360;return h}
const av=n=>`<i class="lx-av" style="--h:${hue(n)}">${esc(initials(n))}</i>`
const MIME={svg:'image/svg+xml',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',gif:'image/gif',mp3:'audio/mpeg',wav:'audio/wav',m4a:'audio/mp4',ogg:'audio/ogg',mp4:'video/mp4',webm:'video/webm',mov:'video/quicktime'}
const mimeOf=f=>MIME[(f.name.split('.').pop()||'').toLowerCase()]||''
const uri=f=>`data:${mimeOf(f)};base64,${f.bytes}`
const cover=r=>{const f=(r.files||[]).find(x=>mimeOf(x).startsWith('image/'));return f?uri(f):''}
const players=r=>(r.files||[]).map(f=>{const m=mimeOf(f);return m.startsWith('audio/')?`<audio controls src="${uri(f)}"></audio>`:m.startsWith('video/')?`<video controls src="${uri(f)}"></video>`:''}).join('')
const printBar='<div class="cu-print"><button data-act="print">Print this page</button></div>'
const mod=(m,c,extra,body,priv)=>{const all=A(c),t=c.today,mr=all.filter(r=>r.m===m),ex=extra?extra(all,t):[],at=[String(mr.filter(r=>att(r,t)).length),'Need attention',mr.some(r=>att(r,t))?'warn':'good'];return printBar+tiles(ex.length?[at,...ex]:[[String(mr.length),'Records'],at])+body(all,t)+(priv?privacyNote(priv):'')}
const long=(date,t)=>{const n=diff(date,t);return n===0?'today':n===1?'tomorrow':n>0?`in ${n} days`:`${-n} days ago`}
const stars=n=>{const k=Math.max(0,Math.min(5,Math.round(num(n))));return '★'.repeat(k)+'☆'.repeat(5-k)}
const MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
const VOL='Taking part is always voluntary. Nothing here scores, ranks or compares family members.'
const EVENTS=['ut_annual','ut_celebr','ut_observ','ur_weekend','ur_story','ur_reflect','uc_movie','uc_adv','uc_camp','uc_sched','ug_chal','ug_sched','uh_cal','uh_xmas','uh_newyear','uh_nat','uh_season','uh_gather','ud_club','ud_session','ud_discuss','ud_share','uy_creative','ui_ceremony','ui_visit','ul_activity','ul_practice','ul_immerse','uq_parent','uq_sibling','uq_couple','uq_grand','uq_one','uq_tech','uq_retreat','uq_sched','ue_bday','ue_achieve','ue_edu','ue_spirit','ue_family','ue_project','ue_break','ue_thanks']
const OUT=['uo_weekend','uo_museum','uo_park','uo_theatre','uo_sport','uo_edu','uo_festival','uo_amuse','uo_dining','uo_adv']
const BKT=['ub_family','ub_travel','ub_edu','ub_culture','ub_rec']
const HOL=['uh_cal','uh_xmas','uh_newyear','uh_nat']
const CEL=['ue_bday','ue_achieve','ue_edu','ue_spirit','ue_family','ue_project','ue_break','ue_thanks']
const BOND=['uq_parent','uq_sibling','uq_couple','uq_grand','uq_one','uq_tech','uq_retreat','uq_sched','uq_activity']
const PAYF=['uc_member','uc_subs','uc_spend','uh_spend','uy_spend']
const paid=(all,...f)=>X(all,...(f.length?f:PAYF)).filter(r=>d(r,'stage')==='Paid')

// 1 traditions
V['u-traditions']=(s,rs,c)=>mod(0,c,(all,t)=>[[String(X(all,'ut_dir').length),'Traditions we keep'],[String(upcoming(X(all,'ut_annual','ut_celebr','ut_observ'),t,120).length),'Coming up in 120 days'],[String(X(all,'ut_transmit').filter(r=>['Learning','Practising'].includes(d(r,'stage'))).length),'Being passed on']],(all,t)=>{
 const id=X(all,'ut_identity')[0],ev=X(all,'ut_annual','ut_celebr','ut_observ')
 return (id?card('Who we are',`<blockquote class="cu-quote">${esc(d(id,'identity'))}<cite>${esc(d(id,'motto'))}</cite></blockquote>`):'')
 +card('The year wheel',`<div class="cu-wheel">${MONTHS.map((m,i)=>{const l=ev.filter(r=>r.date&&new Date(r.date+'T12:00:00').getMonth()===i);return `<div class="${i===new Date(t+'T12:00:00').getMonth()?'now':''}"><h6>${m}</h6>${l.map(r=>btn(r,esc(d(r,'tradition')||d(r,'celebration')||d(r,'observance')||r.title))).join('')||'<small>—</small>'}</div>`}).join('')}</div>`)
 +card('Passing it on',`<div class="cu-chain">${X(all,'ut_transmit').map(r=>`<div>${av(d(r,'teacher'))}<span>${esc(d(r,'teacher'))}</span><b>→</b>${av(d(r,'learner'))}<span>${esc(d(r,'learner'))}</span>${btn(r,`<strong>${esc(d(r,'tradition'))}</strong><em>${esc(d(r,'stage'))}</em>`)}</div>`).join('')||empty('Nothing being passed on yet.')}</div>`)
 +card('Handed down through the generations',`<div class="cu-gen">${X(all,'ut_gen').map(r=>`<div>${btn(r,`<strong>${esc(d(r,'tradition'))}</strong><em>${esc(d(r,'from'))} → ${esc(d(r,'to'))} · ${esc(d(r,'generation'))} generation</em>`)}</div>`).join('')||empty('None recorded.')}</div>`)
 +sec('New traditions we are trying',X(all,'ut_new'),t,5,'None.')+sec('Stories behind them',X(all,'ut_origin'),t,4)
 +note(VOL)+linksCard([link('Governance: identity and values',0),link('Spiritual',5),link('Extended family',14),link('Calendar',8)])})

// 2 rituals
V['u-rituals']=(s,rs,c)=>mod(1,c,(all,t)=>[[String(X(all,'ur_daily','ur_weekly','ur_monthly','ur_meal','ur_grat').length),'Rituals we keep'],[String(upcoming(X(all,'ur_weekend','ur_story','ur_reflect'),t,14).length),'In the next two weeks']],(all,t)=>{
 const days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],wk=X(all,'ur_weekly')
 return card('Our rhythm',`<div class="cu-rhythm"><div class="lane"><b>Every day</b><div>${X(all,'ur_daily','ur_meal','ur_grat').map(r=>btn(r,esc(d(r,'ritual')||r.title))).join('')||'—'}</div></div><div class="lane"><b>Each week</b><div class="week">${days.map(x=>`<div><h6>${x.slice(0,3)}</h6>${wk.filter(r=>d(r,'day')===x).map(r=>btn(r,esc(d(r,'ritual')))).join('')}</div>`).join('')}</div></div><div class="lane"><b>Each month and year</b><div>${X(all,'ur_monthly','ur_bday').map(r=>btn(r,esc(d(r,'ritual')||r.title))).join('')||'—'}</div></div></div>`)
 +card('Morning and evening',`<div class="cu-two">${X(all,'ur_routine').map(r=>`<div class="${d(r,'part')==='Morning'?'am':'pm'}">${btn(r,`<strong>${esc(d(r,'part'))}</strong><em>${esc(d(r,'steps'))}</em>`)}</div>`).join('')||empty('No routines yet.')}</div>`)
 +sec('Coming up',upcoming(X(all,'ur_weekend','ur_story','ur_reflect'),t,60),t,6,'Nothing scheduled.')+sec('Reminders',X(all,'ur_remind'),t,4)
 +note('Spiritual rituals are kept in Family Spiritual Administration. '+VOL)+linksCard([link('Spiritual',5),link('Food and Nutrition',7),link('Calendar',8)])})

// 3 bucket
V['u-bucket']=(s,rs,c)=>mod(2,c,(all,t)=>{const l=X(all,...BKT);return [[String(l.filter(r=>d(r,'stage')!=='Done').length),'Still to do'],[String(l.filter(r=>d(r,'stage')==='Done').length),'Done'],[String(X(all,'ub_chal').length),'Challenges']]},(all,t)=>{
 const l=X(all,...BKT),done=l.filter(r=>d(r,'stage')==='Done').length,cost=X(all,'ub_cost')
 return card('Our dream board',`<div class="cu-dream"><div>${ring(pct(done,l.length||1),pct(done,l.length||1)+'%')}<small>${done} of ${l.length} lived</small></div>${['High','Medium','Low'].map(p=>`<div class="col"><h6>${p} priority</h6>${l.filter(r=>d(r,'priority')===p&&d(r,'stage')!=='Done').map(r=>btn(r,`<strong>${esc(d(r,'experience')||r.title)}</strong><em>${esc(d(r,'kind'))}${r.date?' · by '+esc(fd(r.date)):''}</em>`)).join('')||'<small>—</small>'}</div>`).join('')}</div>`)
 +(isParent(c)||true?card('Saving for the big ones',cost.length?`<div class="wbvr">${cost.map(r=>{const k=num(d(r,'cost')),sv=num(d(r,'saved'));return `<div><span>${esc(d(r,'experience'))}</span>${meter(pct(sv,k||1),sv>=k?'good':'')}<b>${money(sv)} of ${money(k)}</b></div>`}).join('')}</div>`:empty('Nothing being saved for.')):'')
 +card('Challenges',`<div class="wbvr">${X(all,'ub_chal').map(r=>`<div><span>${esc(d(r,'challenge'))}</span>${meter(pct(num(d(r,'done')),num(d(r,'target'))||1))}<b>${num(d(r,'done'))} of ${num(d(r,'target'))}</b></div>`).join('')||''}</div>`||'')
 +sec('Suggestions from the family',X(all,'ub_suggest'),t,5,'No suggestions yet.')+sec('Before life milestones',X(all,'ub_milestone'),t,4)+sec('Memories of what we have done',X(all,'ub_memory'),t,4)
 +linksCard([link('Travel',16,0),link('Family Finance',2),link('Journal',17,12)])})

// 4 recreation
V['u-recreation']=(s,rs,c)=>mod(3,c,(all,t)=>{const mo=paid(all).filter(r=>(r.date||'').slice(0,7)===t.slice(0,7));return [[String(upcoming(X(all,'uc_movie','uc_adv','uc_camp','uc_sched'),t,30).length),'Activities in 30 days'],[isParent(c)?money(sum(mo,r=>num(d(r,'amount')))):'—','Spent this month'],[String(X(all,'uc_equip').filter(r=>num(d(r,'qty'))<num(d(r,'min'))).length),'Gear running low']]},(all,t)=>{
 return card('This week and next',`<div class="cu-cal">${upcoming(X(all,'uc_movie','uc_adv','uc_camp','uc_sched'),t,21).map(r=>`<div>${btn(r,`<time>${esc(fd(r.date))}</time><strong>${esc(d(r,'film')||d(r,'adventure')||d(r,'trip')||d(r,'activity')||r.title)}</strong><em>${esc(d(r,'time')||'')} ${esc(d(r,'place')||'')}</em>`)}</div>`).join('')||empty('Nothing planned.')}</div>`)
 +card('What we like doing',`<div class="cu-likes">${X(all,'uc_pref').map(r=>`<div>${av(d(r,'person'))}<span><b>${esc(d(r,'person'))}</b>Likes ${esc(d(r,'likes'))}</span></div>`).join('')||empty('No preferences yet.')}</div>`)
 +(isParent(c)?card('Memberships and subscriptions',`<div class="wbvr">${X(all,'uc_member','uc_subs').map(r=>`<div><span>${esc(r.title)}</span><b>${money(num(d(r,'amount')))} · ${esc(d(r,'stage'))}</b></div>`).join('')||''}</div>`||''):'')
 +sec('Mix of activities',X(all,'uc_indoor','uc_sport','uc_music','uc_arts'),t,6)+sec('Equipment',X(all,'uc_equip'),t,5)
 +(isParent(c)?sec('Recreation spending',paid(all,'uc_spend','uc_member','uc_subs'),t,5):'')
 +note('Spending marked Paid is added to Family Financial Management.')+linksCard([link('Health and Wellness',6),link('Marriage',1),link('Family Finance',2),link('Calendar',8)])})

// 5 games
V['u-games']=(s,rs,c)=>mod(4,c,(all,t)=>{const nx=upcoming(X(all,'ug_sched','ug_chal'),t,60)[0];return [[String(X(all,'ug_lib','ug_board','ug_card','ug_edu','ug_trad').length),'Games on the shelf'],[nx?long(nx.date,t):'—','Next game night']]},(all,t)=>{
 const shelf=X(all,'ug_lib','ug_board','ug_card','ug_edu','ug_trad'),nx=upcoming(X(all,'ug_sched'),t,120)[0]
 return (nx?card('Next game night',`<div class="cu-hero">${btn(nx,`<b>${esc(fd(nx.date))}</b><span><strong>${esc(d(nx,'theme')||nx.title)}</strong><em>${esc(long(nx.date,t))} · hosted by ${esc(d(nx,'host')||'—')}</em></span>`)}</div>`):'')
 +card('The game shelf',`<div class="cu-shelf">${shelf.map(r=>`<div class="k-${esc((d(r,'kind')||fm(r).replace('ug_','')).split(' ')[0].toLowerCase())}">${btn(r,`<strong>${esc(d(r,'game')||r.title)}</strong><em>${esc([d(r,'players')&&d(r,'players')+' players',d(r,'ages')||d(r,'minutes')&&d(r,'minutes')+' min'].filter(Boolean).join(' · '))}</em>`)}</div>`).join('')||empty('No games yet.')}</div>`)
 +card('Favourites',`<div class="cu-favs">${X(all,'ug_fav').map(r=>`<span>${esc(d(r,'game'))}<small>${esc(d(r,'fan'))}</small></span>`).join('')||empty('No favourites yet.')}</div>`)
 +card('Moments to remember',`<div class="cu-wins">${X(all,'ug_award').map(r=>`<div>${btn(r,`<strong>${esc(d(r,'game'))}: ${esc(d(r,'winner'))} won</strong><em>${esc(d(r,'moment'))}</em>`)}</div>`).join('')||empty('Nothing yet.')}</div>`)
 +sec('Themes and quizzes',X(all,'ug_theme','ug_trivia','ug_age'),t,6)+sec('Challenges',upcoming(X(all,'ug_chal'),t,60),t,3)
 +note('Winning is just a story to tell. '+VOL)+linksCard([link('Hospitality: guests',15,0),link('Calendar',8)])})

// 6 outings
V['u-outings']=(s,rs,c)=>mod(5,c,(all,t)=>{const o=X(all,...OUT).filter(open);return [[String(upcoming(o,t,45).length),'Outings in 45 days'],[String(o.filter(r=>d(r,'stage')==='Booked').length),'Booked'],[isParent(c)?money(sum(upcoming(o,t,90),r=>num(d(r,'cost')))):'—','Planned cost']]},(all,t)=>{
 const o=X(all,...OUT).sort(byDate)
 return card('Where we are headed',`<div class="cu-outs">${upcoming(o,t,365).slice(0,6).map(r=>btn(r,`<span class="d">${esc(fd(r.date))}</span><strong>${esc(d(r,'outing')||d(r,'venue')||d(r,'place')||d(r,'show')||d(r,'match')||d(r,'excursion')||d(r,'festival')||d(r,'park')||d(r,'restaurant')||d(r,'activity')||r.title)}</strong><em>${esc(long(r.date,t))} · ${esc(d(r,'stage'))}${isParent(c)&&d(r,'cost')?' · '+money(num(d(r,'cost'))):''}</em>`)).join('')||empty('No outings planned.')}</div>`)
 +(isParent(c)?card('Budget against actual',`<div class="wbvr">${X(all,'uo_budget').map(r=>{const b=num(d(r,'budget')),a=num(d(r,'actual'));return `<div><span>${esc(d(r,'outing'))}</span>${meter(pct(a,b||1),a>b?'bad':'good')}<b>${money(a)} of ${money(b)}</b></div>`}).join('')||''}</div>`||''):'')
 +card('How outings went',`<div class="tv-stars">${X(all,'uo_review').map(r=>`<div>${btn(r,`<span>${esc(d(r,'outing'))}<em>${esc(d(r,'review'))}</em></span>`)}<b>${stars(d(r,'rating'))}</b></div>`).join('')||empty('No reviews yet.')}</div>`)
 +sec('Lifts',X(all,'uo_trans'),t,4)+sec('Tickets and reservations',X(all,'uo_tickets'),t,4)+sec('Done recently',o.filter(r=>d(r,'stage')==='Done'),t,4)
 +linksCard([link('Travel: transport',16,10),link('Calendar',8),link('Family Finance',2)])})

// 7 holidays
V['u-holidays']=(s,rs,c)=>mod(6,c,(all,t)=>{const h=upcoming(X(all,...HOL),t,365)[0];return [[h?String(diff(h.date,t)):'—',h?'Days to '+(d(h,'holiday')||d(h,'tradition')||d(h,'celebration')||'next holiday'):'Next holiday'],[String(X(all,'uh_prep').filter(open).length),'Preparations open']]},(all,t)=>{
 const hs=upcoming(X(all,...HOL),t,365)
 return card('The holiday ribbon',`<div class="cu-rib">${hs.map(r=>btn(r,`<b>${esc(fd(r.date))}</b><strong>${esc(d(r,'holiday')||d(r,'tradition')||d(r,'celebration')||r.title)}</strong><em>${esc(long(r.date,t))}</em>`)).join('')||empty('No holidays recorded.')}</div>`)
 +card('Getting ready',`<div class="wbvr">${X(all,'uh_prep').map(r=>`<div><span>${esc(d(r,'holiday')||r.title)}</span>${meter(progress(r),progress(r)>=80?'good':'warn')}<b>${progress(r)}%</b></div>`).join('')||empty('No checklists.')}</div>`)
 +card('Decorations',`<div class="cu-chipsy">${X(all,'uh_decor').map(r=>`<span class="${d(r,'stage')==='Up'?'ok':''}">${esc(d(r,'item'))}<small>${esc(d(r,'stage'))}</small></span>`).join('')||empty('None planned.')}</div>`)
 +sec('Food and gifts',X(all,'uh_meal','uh_gift'),t,5)+sec('Gatherings and giving back',[...X(all,'uh_gather'),...X(all,'uh_service')],t,5)
 +(isParent(c)?sec('Holiday spending',X(all,'uh_spend'),t,4):'')+sec('Past holidays',X(all,'uh_memory'),t,4)
 +linksCard([link('Spiritual',5),link('Hospitality',15,3),link('Calendar',8),link('Family Finance',2)])})

// 8 reading
V['u-reading']=(s,rs,c)=>mod(7,c,(all,t)=>{const l=X(all,'ud_list'),ch=X(all,'ud_chal')[0];return [[String(l.filter(r=>d(r,'stage')==='Reading').length),'Being read now'],[ch?num(d(ch,'done'))+' of '+num(d(ch,'target')):'—','Family challenge'],[String(l.filter(r=>d(r,'stage')==='Finished').length),'Finished']]},(all,t)=>{
 const l=X(all,'ud_list'),by=[...groupBy(l,r=>d(r,'reader')||r.owner)],ch=X(all,'ud_chal')[0]
 return card('On everyone’s nightstand',`<div class="cu-reads">${by.map(([k,a])=>`<div>${av(k)}<h6>${esc(k)}</h6>${a.map(r=>btn(r,`<span class="bk ${esc(d(r,'stage').replace(/\s/g,'').toLowerCase())}"><strong>${esc(d(r,'title'))}</strong><em>${esc(d(r,'author'))} · ${esc(d(r,'stage'))}</em></span>`)).join('')}</div>`).join('')||empty('No reading lists.')}</div>`)
 +(ch?card('The family reading challenge',`<div class="cu-chal">${ring(pct(num(d(ch,'done')),num(d(ch,'target'))||1),pct(num(d(ch,'done')),num(d(ch,'target'))||1)+'%')}<span><strong>${esc(d(ch,'challenge'))}</strong><em>${num(d(ch,'done'))} of ${num(d(ch,'target'))} books</em></span></div>`):'')
 +sec('Book club and reading together',upcoming(X(all,'ud_club','ud_session','ud_discuss','ud_share'),t,45),t,6,'Nothing scheduled.')+sec('Recommendations',X(all,'ud_rec','ud_age'),t,5)+sec('Documentaries and discussion topics',X(all,'ud_doc','ud_topics','ud_theme'),t,5)+sec('Achievements',X(all,'ud_achieve'),t,3)
 +card('Children and ORCHARD',`<p class="wnote">Each child’s own reading progress and learning lives in ORCHARD. The family’s shared reading culture lives here.</p><p><a class="wlink" href="https://orchard-iota-blue.vercel.app" target="_blank" rel="noopener">Open ORCHARD ↗</a></p>`)
 +linksCard([link('Calendar',8),link('Projects',13)])})

// 9 hobbies
V['u-hobbies']=(s,rs,c)=>mod(8,c,(all,t)=>[[String(X(all,'uy_dir').length),'Family hobbies'],[String(X(all,'uy_proj','uy_tech').filter(open).length),'Projects underway'],[String(X(all,'uy_explore').filter(r=>d(r,'stage')==='Trying').length),'New things we are trying']],(all,t)=>{
 return card('What we love',`<div class="cu-hob">${X(all,'uy_dir').map(r=>`<div class="k-${esc((d(r,'kind')||'x').toLowerCase())}">${btn(r,`<strong>${esc(d(r,'hobby'))}</strong><em>${esc(d(r,'members'))}</em>`)}</div>`).join('')||empty('No hobbies yet.')}</div>`)
 +card('Individual interests',`<div class="cu-likes">${X(all,'uy_indiv').map(r=>`<div>${av(d(r,'person'))}<span><b>${esc(d(r,'person'))}</b>${esc(d(r,'interest'))} · since ${esc(d(r,'since'))}</span></div>`).join('')||''}</div>`||'')
 +card('The garden',`<div class="cu-grow">${['Planned','Planted','Growing','Harvested'].map(k=>`<div><h6>${k}</h6>${X(all,'uy_garden').filter(r=>d(r,'stage')===k).map(r=>btn(r,esc(d(r,'task')))).join('')||'<small>—</small>'}</div>`).join('')}</div>`)
 +sec('Projects',X(all,'uy_proj','uy_tech'),t,6)+sec('In the kitchen',X(all,'uy_cook'),t,4)+sec('Coming up',upcoming(X(all,'uy_creative'),t,60),t,3)+sec('Equipment and materials',X(all,'uy_equip'),t,5)
 +(isParent(c)?sec('Hobby spending',X(all,'uy_spend'),t,4):'')+linksCard([link('Food and Nutrition',7),link('Projects',13),link('Marriage: couple hobbies',1)])})

// 10 heritage
V['u-heritage']=(s,rs,c)=>mod(9,c,(all,t)=>[[String(X(all,'ui_proverb').length),'Proverbs kept'],[String(X(all,'ui_cuisine').length),'Family recipes'],[String(X(all,'ui_visit').filter(open).length),'Heritage visits ahead']],(all,t)=>{
 const pv=X(all,'ui_proverb'),pick=pv[new Date(t+'T12:00:00').getDate()%Math.max(1,pv.length)],bg=X(all,'ui_bg')[0]
 return (bg?card('Where we come from',`<p class="cu-prose">${esc(d(bg,'background'))}</p>`):'')
 +(pick?card('Proverb of the day',`<blockquote class="cu-quote big">${esc(d(pick,'proverb'))}<cite>${esc(d(pick,'language'))} · ${esc(d(pick,'meaning'))}</cite></blockquote>`):'')
 +card('The family table',`<div class="cu-recipes">${X(all,'ui_cuisine').map(r=>`<div>${btn(r,`<strong>${esc(d(r,'dish'))}</strong><em>${esc(d(r,'origin'))} · cooked by ${esc(d(r,'cook'))}</em>`)}<p>${esc(d(r,'recipe'))}</p></div>`).join('')||empty('No recipes yet.')}</div>`)
 +sec('Customs and attire',X(all,'ui_custom','ui_attire'),t,6)+sec('Stories, music and folklore',X(all,'ui_folk','ui_music','ui_indig'),t,6)+sec('Ceremonies and visits',upcoming(X(all,'ui_ceremony','ui_visit'),t,365),t,5,'None planned.')+sec('Teaching and preservation',X(all,'ui_educ','ui_preserve','ui_resource'),t,6)
 +note('Historical and ancestral records are kept in Family Records and Documentation. '+VOL)+linksCard([link('Records',10),link('Traditions',17,0),link('Language',17,10),link('Extended family',14)])})

// 11 language
V['u-language']=(s,rs,c)=>mod(10,c,(all,t)=>[[String(X(all,'ul_dir','ul_indig').length),'Languages in the family'],[String(upcoming(X(all,'ul_activity','ul_practice','ul_immerse'),t,30).length),'Sessions in 30 days']],(all,t)=>{
 const words=X(all,'ul_vocab'),w=words[new Date(t+'T12:00:00').getDate()%Math.max(1,words.length)]
 return card('Languages at home',`<div class="cu-langs">${X(all,'ul_dir','ul_indig').map(r=>`<div class="${esc((d(r,'level')||'').toLowerCase())}">${btn(r,`<strong>${esc(d(r,'language'))}</strong><em>${esc(d(r,'speakers'))}</em>`)}<b>${esc(d(r,'level')||d(r,'region'))}</b></div>`).join('')||empty('No languages yet.')}</div>`)
 +(w?card('Word of the day',`<div class="cu-word"><b>${esc(d(w,'word'))}</b><span>${esc(d(w,'meaning'))}</span><small>${esc(d(w,'language'))} · say it: ${esc(d(w,'say'))}</small></div>`):'')
 +card('Our goals and challenges',`<div class="wbvr">${X(all,'ul_goal','ul_chal').map(r=>`<div><span>${esc(d(r,'goal')||d(r,'challenge'))}</span>${meter(pct(num(d(r,'done')),num(d(r,'target'))||1))}<b>${num(d(r,'done'))} of ${num(d(r,'target'))}</b></div>`).join('')||''}</div>`||'')
 +card('Who teaches whom',`<div class="cu-chain">${X(all,'ul_mentor').map(r=>`<div>${av(d(r,'mentor'))}<span>${esc(d(r,'mentor'))}</span><b>→</b>${av(d(r,'learner'))}<span>${esc(d(r,'learner'))}</span>${btn(r,`<strong>${esc(d(r,'language'))}</strong><em>${esc(d(r,'often'))}</em>`)}</div>`).join('')||empty('No mentors yet.')}</div>`)
 +sec('Coming up',upcoming(X(all,'ul_activity','ul_practice','ul_immerse'),t,90),t,6,'Nothing scheduled.')+sec('Songs, stories and proverbs',X(all,'ul_songs','ul_proverbs'),t,5)+sec('Resources',X(all,'ul_resources'),t,4)
 +card('Children and ORCHARD',`<p class="wnote">Each child’s own language learning and progress stays in ORCHARD. The family’s shared practice lives here.</p><p><a class="wlink" href="https://orchard-iota-blue.vercel.app" target="_blank" rel="noopener">Open ORCHARD ↗</a></p>`)
 +linksCard([link('Heritage',17,9),link('Calendar',8)])})

// 12 bonding
V['u-bonding']=(s,rs,c)=>mod(11,c,(all,t)=>[[String(upcoming(X(all,...BOND),t,30).length),'Time together in 30 days'],[String(X(all,'uq_feed').filter(r=>['Loved it','Liked it'].includes(d(r,'felt'))).length),'Times we loved']],(all,t)=>{
 const pairs=[['Parent and child','uq_parent'],['Siblings','uq_sibling'],['Couple','uq_couple'],['Grandparent and grandchild','uq_grand'],['One to one','uq_one'],['Screen-free time','uq_tech'],['Retreats','uq_retreat']]
 return card('Time together',`<div class="cu-bond">${pairs.map(([l,f])=>{const a=X(all,f),n=a.filter(r=>r.date&&Math.abs(diff(r.date,t))<=60).length;return `<div class="${n?'has':''}"><h6>${l}</h6><b>${n}</b><small>${n?'in the last and next two months':'a gentle nudge: nothing planned yet'}</small></div>`}).join('')}</div>`)
 +card('How it felt',`<div class="cu-feel">${['Loved it','Liked it','Mixed','Not for me'].map(k=>{const n=X(all,'uq_feed').filter(r=>d(r,'felt')===k).length;return `<span class="f-${k.replace(/\s/g,'').toLowerCase()}"><b>${n}</b>${k}</span>`}).join('')}</div>`)
 +sec('Coming up',upcoming(X(all,...BOND),t,60),t,8,'Nothing planned yet.')+sec('Ideas from the family',X(all,'uq_suggest','uq_activity'),t,5)+sec('Conversation starters',X(all,'uq_talk','uq_goal'),t,4)+sec('Shared projects',X(all,'uq_creative'),t,3)+sec('Feedback',X(all,'uq_feed'),t,3)
 +note('This is about connection, not performance. There are no scores, streaks or targets for how much time anyone spends together. '+VOL)+linksCard([link('Marriage',1),link('Calendar',8),link('Health and Wellness',6)])})

// 13 journal
const MOOD={Joyful:'😄',Calm:'😌',Funny:'😂',Thoughtful:'🤔'}
V['u-journal']=(s,rs,c)=>mod(12,c,(all,t)=>{const e=X(all,'uj_shared','uj_indiv','uj_daily','uj_adv','uj_reflect','uj_conv','uj_lesson','uj_funny','uj_grat');return [[String(e.length),'Entries'],[String(e.filter(r=>diff(t,r.date)<=30).length),'This month'],[String(X(all,'uj_grat').length),'Thank-yous']]},(all,t)=>{
 const e=X(all,'uj_shared','uj_indiv','uj_daily','uj_adv','uj_reflect','uj_conv','uj_lesson','uj_funny').sort((a,b)=>b.date.localeCompare(a.date))
 const text=r=>d(r,'entry')||d(r,'reflection')||d(r,'quote')||d(r,'lesson')||d(r,'moment')||''
 return card('The family journal',`<div class="cu-stream">${e.slice(0,8).map(r=>`<article>${av(d(r,'writer')||r.owner)}<div>${btn(r,`<strong>${esc(r.title)}</strong><em>${esc(fd(r.date))} · ${esc(d(r,'writer')||r.owner)} ${MOOD[d(r,'mood')]||''}</em>`)}<p>${esc(text(r).slice(0,220))}</p></div></article>`).join('')||empty('No entries yet.')}</div>`)
 +card('Gratitude wall',`<div class="cu-notes">${X(all,'uj_grat').map(r=>`<div>${esc(d(r,'thankful'))}<small>${esc(d(r,'from'))}</small></div>`).join('')||empty('No thank-yous yet.')}</div>`)
 +card('Photographs, video and audio',`<div class="wbvr">${X(all,'uj_media').map(r=>`<div><span>${esc(r.title)} · ${esc(d(r,'kind'))}</span><b>${num(d(r,'count'))} items · ${d(r,'consent')==='Yes'?'everyone agreed':'check with those pictured'}</b></div>`).join('')||''}</div>`||'')
 +sec('Our year in review',X(all,'uj_summary'),t,3)+sec('Dates and people',X(all,'uj_when','uj_people'),t,4)
 +note('Photographs are shared only where everyone pictured has agreed. '+VOL)+linksCard([link('Albums',17,14),link('Bucket list',17,2),link('Calendar',8)])})

// 14 celebrations
V['u-celebrations']=(s,rs,c)=>mod(13,c,(all,t)=>{const l=upcoming(X(all,...CEL),t,365);return [[l[0]?String(diff(l[0].date,t)):'—','Days to the next one'],[String(l.length),'Celebrations ahead']]},(all,t)=>{
 return card('Coming up',`<div class="cu-party">${upcoming(X(all,...CEL),t,365).slice(0,6).map(r=>btn(r,`<b>${esc(fd(r.date))}</b><strong>${esc(r.title)}</strong><em>${esc(long(r.date,t))} · ${esc(d(r,'stage'))}</em>`)).join('')||empty('No celebrations planned.')}</div>`)
 +(isParent(c)?card('Budgets',`<div class="wbvr">${X(all,'ue_budget').map(r=>{const b=num(d(r,'budget')),a=num(d(r,'spent'));return `<div><span>${esc(d(r,'celebration'))}</span>${meter(pct(a,b||1),a>b?'bad':'good')}<b>${money(a)} of ${money(b)}</b></div>`}).join('')||''}</div>`||''):'')
 +sec('Themes and traditions',X(all,'ue_theme'),t,4)+sec('Activities and gifts',X(all,'ue_activity'),t,4)+sec('Photographs and reflections',X(all,'ue_photos'),t,4)+sec('Celebrated',X(all,...CEL).filter(r=>d(r,'stage')==='Held'),t,4)+sec('History',X(all,'ue_history'),t,4)
 +note('Event logistics, invitations and guests are arranged in Hospitality and Social Administration.')+linksCard([link('Hospitality: events',15,3),link('Hospitality: invitations',15,5),link('Calendar',8),link('Spiritual',5)])})

// 15 albums
V['u-albums']=(s,rs,c)=>mod(14,c,(all,t)=>[[String(X(all,'um_photo','um_vac','um_celeb','um_child','um_multi').length),'Albums'],[String(sum(X(all,'um_photo','um_video','um_vac','um_celeb','um_multi'),r=>num(d(r,'count')))),'Photos and videos'],[String(X(all,'um_letter').length),'Letters waiting']],(all,t)=>{
 const al=X(all,'um_photo','um_video','um_vac','um_celeb','um_child','um_multi')
 return card('Our albums',`<div class="cu-albums">${al.map(r=>`<div style="--h:${hue(r.title)}${cover(r)?`;background-image:url('${cover(r)}');background-size:cover`:''}">${btn(r,`<strong>${esc(d(r,'album')||d(r,'collection')||r.title)}</strong><em>${d(r,'count')?num(d(r,'count'))+' items':esc(d(r,'period')||'')}</em>`)}</div>`).join('')||empty('No albums yet.')}</div>`)
 +card('Memory timeline',`<div class="tv-tl">${X(all,'um_time').sort((a,b)=>b.date.localeCompare(a.date)).map(r=>`<div>${btn(r,`<time>${esc(fd(r.date))}</time><span>${esc(d(r,'moment'))}<em>${esc(d(r,'album'))}</em></span>`)}</div>`).join('')||empty('No moments yet.')}</div>`)
 +card('Yearbooks and print',`<div class="wbvr">${X(all,'um_year','um_print').map(r=>`<div><span>${esc(r.title)}</span><b>${esc(d(r,'stage'))}</b></div>`).join('')||''}</div>`||'')
 +card('Who can see what',`<div class="wbvr">${X(all,'um_share').map(r=>`<div><span>${esc(d(r,'album'))} → ${esc(d(r,'with'))}</span><b>${esc(d(r,'access'))} · ${d(r,'consent')==='Yes'?'everyone pictured agreed':'asking first'}</b></div>`).join('')||empty('Nothing shared outside the family.')}</div>`)
 +card('Listen and watch',`<div class="cu-media">${X(all,'um_audio','um_video').map(r=>`<div><strong>${esc(d(r,'recording')||d(r,'collection')||r.title)}</strong><em>${esc(d(r,'speaker')||'')}</em>${players(r)||'<small>Attach an audio or video file to play it here.</small>'}</div>`).join('')||empty('No recordings yet.')}</div>`)+sec('Stories, art and scrapbooks',X(all,'um_audio','um_art','um_scrap'),t,6)+sec('Letters for later',X(all,'um_letter'),t,3)
 +note('Attach real photos, videos and audio to any album record with Attach documents, up to 5 MB per save, and they show here. Letters stay sealed until their opening date and are visible only to parents and the writer. Long-term preservation of historical records sits with Family Records and Documentation.')+linksCard([link('Records',10),link('Journal',17,12),link('Travel history',16,13)])})

// 16 dashboard
V['u-dashboard']=(s,rs,c)=>{const all=A(c),t=c.today,isP=isParent(c),act=upcoming(X(all,...EVENTS),t,30),bl=X(all,...BKT),done=bl.filter(r=>d(r,'stage')==='Done').length,mo=paid(all).filter(r=>(r.date||'').slice(0,7)===t.slice(0,7))
 const journal=X(all,'uj_shared','uj_indiv','uj_daily','uj_adv','uj_reflect','uj_conv','uj_funny').sort((a,b)=>b.date.localeCompare(a.date))
 return tiles([[String(act.length),'Activities in 30 days'],[String(pct(done,bl.length||1))+'%','Bucket list lived'],[String(X(all,'ud_list').filter(r=>d(r,'stage')==='Reading').length),'Books being read'],[String(X(all,'uy_proj','uy_tech').filter(open).length),'Hobby projects']])
 +(isP?tiles([[money(sum(mo,r=>num(d(r,'amount')))),'Recreation spent this month']]):'')
 +sec('Upcoming family activities',act,t,6,'Nothing in the next 30 days.')+sec('Traditions and rituals',upcoming(X(all,'ut_annual','ut_celebr','ut_observ','ur_weekend','ur_story','ur_reflect'),t,60),t,5)
 +sec('Game nights and outings',upcoming(X(all,'ug_sched','ug_chal',...OUT),t,60),t,5)+sec('Holiday celebrations',upcoming(X(all,...HOL),t,120),t,4)
 +card('Bucket list progress',`<div class="cu-chal">${ring(pct(done,bl.length||1),pct(done,bl.length||1)+'%')}<span><strong>${done} of ${bl.length} experiences lived</strong><em>${bl.filter(r=>d(r,'stage')==='Booked').length} booked</em></span></div>`)
 +sec('Hobbies and ongoing activities',X(all,'uy_proj','uy_tech','uy_garden').filter(open),t,4)+sec('Current reading',X(all,'ud_list').filter(r=>d(r,'stage')==='Reading'),t,4)
 +sec('Cultural experiences',upcoming(X(all,'ui_ceremony','ui_visit','ul_immerse'),t,200),t,4)+sec('Language activities',upcoming(X(all,'ul_activity','ul_practice'),t,60),t,4)+sec('Bonding and quality time',upcoming(X(all,...BOND),t,45),t,4)
 +sec('Recently completed experiences',X(all,'ub_done','ub_memory').slice(0,4),t,4)
 +card('Recent journal entries',journal.length?`<div class="wagenda">${journal.slice(0,4).map(r=>btn(r,`<time>${esc(fd(r.date))}</time>${esc(r.title)}<em>${esc(d(r,'writer')||r.owner)}</em>`)).join('')}</div>`:empty('No entries yet.'))
 +sec('Recently created albums',X(all,'um_photo','um_vac','um_celeb','um_child','um_multi').sort((a,b)=>b.time-a.time),t,4)+sec('Annual highlights',X(all,'uj_summary'),t,2)
 +linksCard([link('Family Governance',0),link('Marriage',1),link('Family Finance',2),link('Spiritual',5),link('Health and Wellness',6),link('Food and Nutrition',7),link('Calendar',8),link('Projects',13),link('Extended Family',14),link('Hospitality',15),link('Travel',16)])}

const prevModule=hooks.module
hooks.module=(spec,rs,c)=>spec.cat===17?`<div class="wb">${(V[spec.view]||(()=>''))(spec,rs,c)}</div>`:prevModule(spec,rs,c)
