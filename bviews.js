// Conception, Pregnancy and Childbirth Administration: bespoke module views.
// A journey hero with gestational age, trimester bar and weekly development, fertile-window estimates, a prayer wall,
// antenatal charts, a nutrition and wellness board, a birth-plan board, labour and postpartum timelines, a leave Gantt,
// a registration pipeline, a memory book and the hand-over to ORCHARD. Sensitive records are private by default,
// predictions are estimates, and nothing here diagnoses or replaces a clinician.
import {hooks,esc,tiles,card,bars,meter,ring,empty,fd,rel,addDays,groupBy,sum,open,diff,num,specOf,d,FM,money,byDate,btn,sameN,note,V,privacyNote} from './finlib.js'
import {steps} from './workbench.js'
import './pviews.js'
import './wviews.js'

const A=c=>c.everything.filter(r=>r.category===19)
const fm=r=>FM(r).replace(/^b_/,'')
const X=(all,...k)=>all.filter(r=>k.includes(fm(r)))
const st=(r,t)=>hooks.status(specOf(r),r,t)||['','']
const att=(r,t)=>open(r)&&['warn','bad'].includes(st(r,t)[1])
const row=(r,t)=>{const s=st(r,t);return btn(r,`<time>${r.date?fd(r.date):'—'}</time>${esc(r.title)}<em>${esc([hooks.meta(specOf(r),r,t),s[0]].filter(Boolean).join(' · '))}</em>`,s[1]==='bad'?'bad':s[1]==='warn'?'warn':'')}
const ol=(items,t,n=8)=>items.length?`<div class="wagenda">${items.slice(0,n).map(r=>row(r,t)).join('')}</div>`:''
const sec=(title,items,t,n,none)=>card(title,ol(items,t,n)||empty(none||'Nothing here yet.'))
const link=(label,id,m)=>`<button data-act="go" data-id="${id}"${m!==undefined?` data-m="${m}"`:''}>${esc(label)}</button>`
const linksCard=items=>card('Connected modules',`<div class="wreports">${items.join('')}</div>`)
const pct=(a,b)=>b?Math.max(0,Math.min(100,Math.round(100*a/b))):0
const upcoming=(rs,t,days=120)=>rs.filter(r=>open(r)&&r.date&&r.date>=t&&diff(r.date,t)<=days).sort(byDate)
const progress=r=>{const s=steps(d(r,'steps')||'');return s.length?pct(s.filter(x=>x.done).length,s.length):0}
const hue=n=>{let h=0;for(const ch of String(n))h=(h*31+ch.charCodeAt(0))%360;return h}
const av=n=>`<i class="lx-av" style="--h:${hue(n)}">${esc(String(n||'?').split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase())}</i>`
const who=r=>d(r,'who')||r.owner
const isParent=c=>c.people.some(p=>/parent|head/i.test(p.role)&&sameN(p.name,c.viewer))
const MIME={svg:'image/svg+xml',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',gif:'image/gif'}
const thumb=r=>{const f=(r.files||[]).find(x=>MIME[(x.name.split('.').pop()||'').toLowerCase()]);return f?`<img class="bp-ph" alt="" src="data:${MIME[f.name.split('.').pop().toLowerCase()]};base64,${f.bytes}">`:''}
const printBar='<div class="pc-print"><button data-act="print">Print this page</button></div>'
const URGENT='<div class="bp-urgent"><b>When to call for help</b><span>Heavy bleeding, severe or constant pain, fluid leaking, a severe headache or changes in vision, a fever, or your baby moving much less than usual: contact your maternity unit or emergency services straight away. Clanor records things for you. It cannot assess an emergency.</span></div>'
const EST='Fertile-window dates are estimates drawn from your own entries. They are not a guarantee of conception and they are not contraception.'
const PAUSED=c=>c.pregPause?`<div class="bp-pause"><b>Pregnancy notifications are paused</b><span>Reminders, development updates, milestone notices and calendar entries are hidden. Nothing was deleted.</span><button data-act="pregpause">Resume</button></div>`:''

// ---------- pregnancy journey ----------
const WEEKS=[[4,'a poppy seed','The embryo implants and the placenta begins to form.'],[5,'a sesame seed','The heart tube starts to beat and the nervous system takes shape.'],[6,'a lentil','Tiny buds that will become arms and legs appear.'],[7,'a blueberry','Facial features begin to form and the brain grows quickly.'],[8,'a raspberry','Fingers and toes are forming and the baby starts to move, though it cannot yet be felt.'],[9,'a cherry','Vital organs are in place and the embryo is now called a foetus.'],[10,'a kumquat','Tiny nails and teeth buds appear and the bones start to harden.'],[11,'a fig','The baby can open and close its fists and the head is about half its length.'],[12,'a lime','Reflexes develop and the kidneys begin to work.'],[13,'a lemon','Vocal cords form and fingerprints begin to appear.'],[14,'a peach','The neck lengthens and the baby can make facial expressions.'],[15,'an apple','The skeleton keeps hardening and the baby may sense light.'],[16,'an avocado','The baby can hear sounds and makes small, jerky movements.'],[17,'a pomegranate','Fat begins to form under the skin and the baby can hiccup.'],[18,'a bell pepper','The ears stand out and movements may begin to be felt as flutters.'],[19,'a mango','A protective coating called vernix covers the skin.'],[20,'a banana','Halfway there. The baby swallows and a detailed anatomy scan is usually offered.'],[21,'a carrot','Movements are stronger and the baby has sleep and wake patterns.'],[22,'a papaya','The senses develop and the eyebrows and lashes are visible.'],[23,'a grapefruit','The baby responds to sound and the lungs prepare to breathe.'],[24,'an ear of corn','The face is fully formed and the baby may respond to a familiar voice.'],[25,'a cauliflower','The baby gains weight and the hands become more coordinated.'],[26,'a head of lettuce','The eyes begin to open and the lungs keep developing.'],[27,'a rutabaga','The baby sleeps and wakes regularly and the brain is very active.'],[28,'an aubergine','The third trimester begins and the eyes can blink.'],[29,'a butternut squash','The muscles and lungs mature and the baby kicks often.'],[30,'a cabbage','The brain grows quickly and the baby gains weight steadily.'],[31,'a coconut','The baby turns its head and all five senses are working.'],[32,'a squash','Toenails are formed and the baby practises breathing movements.'],[33,'a pineapple','The bones harden, apart from the skull which stays soft for birth.'],[34,'a cantaloupe','The central nervous system and lungs are maturing.'],[35,'a honeydew melon','The kidneys are fully developed and weight gain continues.'],[36,'a head of romaine','The baby may drop lower and the head may move into the pelvis.'],[37,'a bunch of chard','The baby is considered early term and practises sucking and gripping.'],[38,'a leek','The organs are ready for life outside the womb.'],[39,'a mini watermelon','The brain and lungs keep maturing until birth.'],[40,'a small pumpkin','Your due date. Only a small share of babies arrive on this day.']]
const weekInfo=w=>WEEKS.filter(x=>x[0]<=w).pop()||WEEKS[0]
const journey=(all,t)=>{
 const prof=X(all,'pt_profile').filter(r=>d(r,'stage')==='Active'||!d(r,'stage')).sort(byDate).at(-1)
 const name=prof?d(prof,'pregnancy'):'',pick=k=>X(all,k).filter(r=>!name||!d(r,'preg')||d(r,'preg')===name).sort(byDate).at(-1)
 const eddR=pick('pt_edd'),born=X(all,'lc_born').filter(r=>r.date&&r.date<=t&&(!name||d(r,'preg')===name)).sort(byDate).at(-1)
 if(born)return {phase:'born',name,born,weeksSince:Math.floor(diff(t,born.date)/7),daysSince:diff(t,born.date)}
 if(eddR&&eddR.date){const left=diff(eddR.date,t),gest=280-left,w=Math.floor(gest/7),dd=((gest%7)+7)%7;if(gest>=0&&gest<=300)return {phase:'pregnant',name,edd:eddR.date,left,gest,w,dd,tri:w<14?1:w<28?2:3,prof,mult:d(prof||{},'kind')}}
 const prep=X(all,'pp_expand','pp_ready','fc_cycle','fc_attempt','fc_treat')
 return {phase:prep.length?'preparing':'start',name}
}
const stageText=j=>j.phase==='pregnant'?`Pregnant · week ${j.w}${j.dd?` + ${j.dd} day${j.dd>1?'s':''}`:''}`:j.phase==='born'?`Welcome to the world · ${j.daysSince<14?j.daysSince+' days':j.weeksSince+' weeks'} old`:j.phase==='preparing'?'Preparing for conception':'Getting started'
const triBar=j=>{const w=Math.max(0,Math.min(40,j.gest/7));return `<div class="bp-tri"><div class="bp-trk"><span style="flex:13"><i>First</i></span><span style="flex:14"><i>Second</i></span><span style="flex:13"><i>Third</i></span><u style="left:${pct(w,40)}%"></u></div><small>Week 1 <b>Week 14</b> <b>Week 28</b> Week 40</small></div>`}
const hero=(c,all,t)=>{
 const j=journey(all,t);if(c.pregPause)return PAUSED(c)
 if(j.phase==='pregnant'){const wi=weekInfo(j.w);return `<section class="bp-hero"><div>${ring(pct(j.gest,280),pct(j.gest,280)+'%')}</div><div><small>${esc(j.name||'Current pregnancy')}${j.mult&&j.mult!=='Singleton'?' · '+esc(j.mult):''}</small><h3>${stageText(j)}</h3><p>${['','First','Second','Third'][j.tri]} trimester · ${j.left>0?j.left+' days to go':'due now'} · estimated delivery ${fd(j.edd,true)}</p>${triBar(j)}<p class="bp-size">This week your baby is about the size of <b>${wi[1]}</b>. ${esc(wi[2])}</p></div></section>`}
 if(j.phase==='born')return `<section class="bp-hero born"><div class="bp-bt"><b>${j.daysSince<14?j.daysSince:j.weeksSince}</b><span>${j.daysSince<14?'days':'weeks'}</span></div><div><small>${esc(j.name||'Birth')}</small><h3>${stageText(j)}</h3><p>Born ${fd(j.born.date,true)}. Postpartum recovery, feeding, registration and the move to ORCHARD continue below.</p></div></section>`
 return `<section class="bp-hero calm"><div class="bp-bt"><b>✦</b></div><div><small>No current pregnancy</small><h3>${stageText(j)}</h3><p>Plans, health notes and prayers you add will appear here. When a pregnancy is confirmed, add a pregnancy profile and the estimated delivery date in Pregnancy Tracking.</p></div></section>`
}
const mod=(m,c,extra,body,priv)=>{const all=A(c),t=c.today,mr=all.filter(r=>r.m===m),ex=extra?extra(all,t,c):[],at=[String(mr.filter(r=>att(r,t)).length),'Need attention',mr.some(r=>att(r,t))?'warn':'good']
 return printBar+(c.pregPause&&m!==15?PAUSED(c):'')+tiles(ex.length?[at,...ex]:[[String(mr.length),'Records'],at])+body(all,t,c)+(priv?privacyNote(priv):'')}
const PRIV='Pregnancy and medical records are private to the person they belong to. Sharing is a choice you make record by record.'
const col=(title,items,t,none='—')=>`<div class="col"><h6>${esc(title)}</h6>${items.map(r=>btn(r,`<strong>${esc(r.title)}</strong><em>${esc(hooks.meta(specOf(r),r,t))}</em>`)).join('')||`<small>${none}</small>`}</div>`
const done=r=>progress(r)
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0
const stageCols=(rs,vals,t)=>`<div class="pc-board">${vals.map(v=>col(v,rs.filter(r=>(d(r,'stage')||vals[0])===v),t)).join('')}</div>`
const tasksCard=(title,rs,t)=>card(title,rs.length?`<div class="bp-tasks">${rs.map(r=>btn(r,`<strong>${esc(r.title)}</strong><em>${esc(hooks.meta(specOf(r),r,t))}</em>${meter(progress(r),progress(r)>=80?'good':'')}<b>${progress(r)}%</b>`)).join('')}</div>`:'')
const lowStock=r=>d(r,'min')!==''&&num(d(r,'qty'))<num(d(r,'min'))
const daysTo=(r,t)=>r.date?diff(r.date,t):null
const usePill=(r,t)=>{const n=daysTo(r,t);if(n===null)return '';return `<span class="pc-pill ${n<0?'bad':n<=14?'warn':'ok'}">${n<0?'past use-by':n+' days left'}</span>`}

// 1 planning
V['b-plan']=(s,rs,c)=>mod(0,c,(all,t)=>{const rd=X(all,'pp_ready');return [[rd.length?(avg(rd.map(r=>num(d(r,'score')))).toFixed(1)+' / 5'):'—','Average readiness'],[String(X(all,'pp_check','pp_nutri','pp_life','pp_house').filter(r=>progress(r)<100).length),'Checklists in progress']]},(all,t)=>{
 const sz=X(all,'pp_size').at(-1),ex=X(all,'pp_expand').at(-1)
 return card('Where we are heading',sz||ex?`<div class="bp-heading">${sz?`${ring(pct(num(d(sz,'have')),num(d(sz,'desired'))||1),num(d(sz,'have'))+' of '+num(d(sz,'desired')))}<span><strong>${num(d(sz,'desired'))} children in our hearts</strong><em>${esc(d(sz,'reason'))}</em></span>`:''}${ex?btn(ex,`<strong>${esc(ex.title)}</strong><em>${esc(d(ex,'horizon'))} · ${esc(d(ex,'hopes')).slice(0,140)}</em>`):''}</div>`:'')
 +card('Readiness by area',`<div class="wbvr">${X(all,'pp_ready').map(r=>`<div><span>${esc(d(r,'area'))}</span>${meter(pct(num(d(r,'score')),5),num(d(r,'score'))>=4?'good':num(d(r,'score'))<=2?'bad':'')}<b>${esc(d(r,'score'))} / 5 · ${esc(d(r,'stage'))}</b></div>`).join('')||empty('No assessments yet.')}</div>`)
 +card('Shared expectations',`<div class="bp-two">${X(all,'pp_expect').map(r=>btn(r,`<h6>${esc(d(r,'topic'))}</h6><span>One partner<em>${esc(d(r,'one'))}</em></span><span>The other<em>${esc(d(r,'other'))}</em></span><b class="ok">Agreed: ${esc(d(r,'agreed'))||'still talking'}</b>`)).join('')||empty('No conversations recorded yet.')}</div>`)
 +tasksCard('Preparation checklists',X(all,'pp_check','pp_nutri','pp_life','pp_house'),t)
 +sec('Preconception health, genetic and reproductive appointments',X(all,'pp_health','pp_repro','pp_genetic').sort(byDate),t,6)
 +sec('Emotional preparation',X(all,'pp_emotion'),t,3)+card('Financial readiness',X(all,'pp_finance').map(r=>`<div class="wbvr"><div><span>${esc(d(r,'item'))}</span>${meter(pct(num(d(r,'spent')),num(d(r,'budget'))||1))}<b>${money(num(d(r,'spent')))} of ${money(num(d(r,'budget')))}</b></div></div>`).join(''))
 +note('Readiness is a conversation, not a test. Nobody has to reach a score before they are ready.')
 +linksCard([link('Family Governance',0,0),link('Marriage and Relationship',1),link('Family Finance',2),link('Health and Wellness',6),link('Food and Nutrition',7)])},PRIV)

// 2 fertility
V['b-fertility']=(s,rs,c)=>mod(1,c,(all,t)=>{const cy=X(all,'fc_cycle').sort(byDate),lens=cy.map(r=>num(d(r,'length'))).filter(Boolean),ov=X(all,'fc_ovul').sort(byDate).at(-1);return [[lens.length?Math.round(avg(lens))+' days':'—','Average cycle (your entries)'],[ov&&ov.date?fd(ov.date):'—','Latest estimated ovulation'],[String(X(all,'fc_treat').filter(r=>['Planned','Under way'].includes(d(r,'stage'))).length),'Treatments active']]},(all,t)=>{
 const cy=X(all,'fc_cycle').sort(byDate).slice(-8),ov=X(all,'fc_ovul').sort(byDate).at(-1)
 return `<div class="bp-private"><b>🔒 Only you</b><span>Cycle, fertility and test records stay private to the person they belong to, even from your partner and children, until you choose to share one.</span></div>`
 +card('Cycles',cy.length?`<div class="bp-cycles">${cy.map(r=>`<button data-act="record" data-id="${r.id}" data-cat="19"><i style="height:${pct(num(d(r,'length')),40)}%"></i><b>${num(d(r,'length'))}</b><small>${fd(r.date)}</small></button>`).join('')}</div>`:empty('No cycles recorded yet.'))
 +card('Estimated fertile window',ov?`<div class="bp-window"><span><b>${fd(d(ov,'open'))}</b> opens</span><i></i><span><b>${fd(d(ov,'ovulation'))}</b> estimated ovulation</span><i></i><span><b>${fd(d(ov,'close'))}</b> closes</span></div><p class="bp-est">${EST}</p>`:`<p class="bp-est">${EST}</p>`)
 +card('Conception attempts and outcomes',`<div class="bp-trail">${X(all,'fc_attempt','fc_test2').sort(byDate).map(r=>btn(r,`<time>${fd(r.date)}</time><strong>${esc(r.title)}</strong><em>${esc(d(r,'outcome')||d(r,'result')||d(r,'attempt'))}</em>`,d(r,'outcome')==='Pregnant'||d(r,'result')==='Positive'?'ok':'')).join('')||empty('Nothing recorded.')}</div>`)
 +card('Treatment',stageCols(X(all,'fc_treat'),['Planned','Under way','Completed','Paused'],t))
 +sec('IVF, IUI and clinic schedule',upcoming(X(all,'fc_ivf','fc_appt','fc_assess'),t,365),t,6,'Nothing scheduled.')
 +sec('Medication reminders',X(all,'fc_meds').filter(open),t,5,'No medication reminders.')+sec('Test results',X(all,'fc_test','fc_assess'),t,5)
 +card('Specialists',`<div class="pc-shelf">${X(all,'fc_special').map(r=>`<div>${btn(r,`<strong>${esc(d(r,'name'))}</strong><em>${esc(d(r,'field'))} · ${esc(d(r,'clinic'))}</em>`)}<span class="pc-pill ok">${esc(d(r,'phone'))}</span></div>`).join('')||empty('No specialists saved.')}</div>`)
 +sec('How you are feeling',X(all,'fc_feel'),t,4)+card('Treatment spending',`<div class="wbvr"><div><span>Paid so far</span><b>${money(sum(X(all,'fc_spend').filter(r=>d(r,'stage')==='Paid'),r=>num(d(r,'amount'))))}</b></div></div>`)
 +linksCard([link('Marriage and Relationship',1),link('Health and Wellness',6),link('Family Finance',2),link('Spiritual',5)])},PRIV)

// 3 spirit
V['b-spirit']=(s,rs,c)=>mod(2,c,(all,t)=>[[String(X(all,'sp_pray').filter(r=>d(r,'stage')==='Answered').length),'Prayers answered'],[String(X(all,'sp_pray').filter(r=>d(r,'stage')!=='Answered').length),'Still praying'],[String(X(all,'sp_thanks').length),'Testimonies']],(all,t)=>{
 const dc=X(all,'sp_decl'),pick=dc.length?dc[(Math.floor(diff(t,'2020-01-01'))%dc.length+dc.length)%dc.length]:null
 return (pick?card('Declaration for today',btn(pick,`<blockquote class="bp-decl">${esc(d(pick,'declaration')||d(pick,'verse'))}<cite>${esc(d(pick,'ref'))}</cite></blockquote>`)):'')
 +card('Prayer wall',stageCols(X(all,'sp_pray'),['Praying','Waiting','Answered'],t))
 +sec('Prayer schedule',upcoming(X(all,'sp_sched'),t,60),t,6,'No prayer times scheduled.')+sec('Prayers for the child',X(all,'sp_unborn','sp_birth','sp_cover'),t,6)
 +sec('Prayer journal',X(all,'sp_journal').sort((a,b)=>b.time-a.time),t,5)+tasksCard('Spiritual preparation for parenthood',X(all,'sp_prep','sp_birth'),t)
 +sec('Child dedication',X(all,'sp_dedic'),t,3)+sec('Scriptures and resources',X(all,'sp_decl','sp_res'),t,6)
 +sec('Thanksgiving and testimonies',X(all,'sp_thanks'),t,5)+sec('Convictions and words received',X(all,'sp_conv','sp_word'),t,5)
 +note('Prophetic words and personal convictions are best weighed with trusted spiritual leaders. Clanor only keeps them safe.')
 +linksCard([link('Spiritual Administration',5),link('Marriage and Relationship',1),link('Hospitality: dedication',15)])},'Prayer records are shared with the family by default. Personal convictions and words received are private.')

// 4 tracking
V['b-tracking']=(s,rs,c)=>mod(3,c,(all,t,c)=>{const j=journey(all,t);return j.phase==='pregnant'?[[`${j.w}w ${j.dd}d`,'Gestational age'],[['','First','Second','Third'][j.tri],'Trimester'],[fd(j.edd,true),'Estimated delivery']]:[[stageText(j),'Stage']]},(all,t,c)=>{
 const j=journey(all,t),wk=j.phase==='pregnant'?j.w:0
 const mv=X(all,'pt_move').sort(byDate).slice(-7),sym=X(all,'pt_symptom','pt_phys').sort((a,b)=>b.time-a.time)
 return hero(c,all,t)+URGENT
 +(c.pregPause?'':card('This week',j.phase==='pregnant'?(()=>{const wi=weekInfo(wk);return `<div class="bp-week"><b>${wk}</b><span>weeks<br><em>${esc(wi[1])}</em></span><p>${esc(wi[2])}</p></div><p class="wnote">General information, not advice for your pregnancy. Your clinician’s guidance always comes first.</p>`})():''))
 +(c.pregPause?'':card('Weekly development',`<div class="bp-weeks">${WEEKS.filter((x,i)=>i%2===0||x[0]===wk).map(x=>`<span class="${x[0]===wk?'now':x[0]<wk?'past':''}"><b>${x[0]}</b>${esc(x[1])}</span>`).join('')}</div>`))
 +card('Pregnancy profiles',`<div class="pc-people">${X(all,'pt_profile').map(r=>`<article>${av(d(r,'carrier')||who(r))}<h5>${esc(d(r,'pregnancy')||r.title)}</h5>${btn(r,`<small>${esc(d(r,'carrier'))} · pregnancy ${esc(d(r,'number'))} · ${esc(d(r,'kind'))}</small><em>${esc(d(r,'stage'))}</em>`)}</article>`).join('')||empty('No pregnancy profile yet.')}</div>`)
 +card('Key dates',`<div class="bp-keys">${[['Confirmed','pt_confirm'],['Estimated conception','pt_conc'],['Estimated delivery','pt_edd']].map(([l,k])=>{const r=X(all,k).sort(byDate).at(-1);return r?btn(r,`<small>${l}</small><strong>${fd(r.date,true)}</strong><em>${esc(d(r,'method')||d(r,'basis'))}</em>`):`<div><small>${l}</small><strong>—</strong></div>`}).join('')}</div>`)
 +card('Milestones',`<div class="pc-ladder">${[['First trimester',0,13],['Second trimester',14,27],['Third trimester',28,42]].map(([l,a,b])=>`<div><h6>${l}</h6>${X(all,'pt_fetal','pt_tri').filter(r=>num(d(r,'week'))>=a&&num(d(r,'week'))<=b||(fm(r)==='pt_tri'&&d(r,'trimester')===l.split(' ')[0])).map(r=>btn(r,`<span>${esc(d(r,'milestone')||r.title)}<em>${d(r,'week')?'Week '+esc(d(r,'week'))+' · ':''}${esc(d(r,'stage')||'')}</em></span>`)).join('')||'<small>—</small>'}</div>`).join('')}</div>`)
 +card('Baby movements',mv.length?`<div class="bp-cycles">${mv.map(r=>`<button data-act="record" data-id="${r.id}" data-cat="19"><i style="height:${pct(num(d(r,'count')),20)}%"></i><b>${num(d(r,'count'))}</b><small>${fd(r.date)}</small></button>`).join('')}</div><p class="wnote">If movements feel less than usual, contact your maternity unit the same day. Do not wait until the next appointment.</p>`:'')
 +sec('Symptom journal',sym,t,6)+card('Ultrasound photographs',`<div class="bp-gallery">${X(all,'pt_scan').map(r=>btn(r,`${thumb(r)||'<span class="bp-scan">scan</span>'}<em>${esc(d(r,'scan'))} · week ${esc(d(r,'week'))}</em>`)).join('')||empty('No scans saved.')}</div>`)
 +sec('Pregnancy journey timeline',X(all,'pt_timeline').sort((a,b)=>num(d(a,'week'))-num(d(b,'week'))),t,10)+sec('Multiple pregnancy',X(all,'pt_multi'),t,2,'Not applicable.')
 +card('Milestone notifications',stageCols(X(all,'pt_notify'),['Scheduled','Sent','Paused'],t)+`<p class="wnote">${c.pregPause?'All pregnancy notifications are paused.':'You can pause pregnancy notices at any time in Pregnancy Loss, Complications and Bereavement Support or in Settings. Your history stays.'}</p>`)
 +linksCard([link('Health and Wellness',6),link('Family Calendar',8),link('Antenatal care',19,4)])},PRIV)

// 5 antenatal
V['b-antenatal']=(s,rs,c)=>mod(4,c,(all,t)=>{const bp=X(all,'an_bp').sort(byDate).at(-1);return [[String(upcoming(X(all,'an_appt','an_scan'),t,60).length),'Visits in 60 days'],[bp?`${num(d(bp,'systolic'))}/${num(d(bp,'diastolic'))}`:'—','Latest blood pressure'],[String(X(all,'an_ref').filter(open).length),'Referrals open']]},(all,t,c)=>{
 const bps=X(all,'an_bp').sort(byDate).slice(-8),gl=X(all,'an_glu').sort(byDate).slice(-8),wt=X(all,'an_weight').sort(byDate)
 const flag=r=>num(d(r,'systolic'))>=140||num(d(r,'diastolic'))>=90
 return URGENT+card('Next visits',ol(upcoming(X(all,'an_appt','an_scan'),t,200),t,6)||empty('No visits booked.'))
 +card('Blood pressure',bps.length?`<div class="bp-cycles">${bps.map(r=>`<button data-act="record" data-id="${r.id}" data-cat="19" class="${flag(r)?'flag':''}"><i style="height:${pct(num(d(r,'systolic')),180)}%"></i><b>${num(d(r,'systolic'))}/${num(d(r,'diastolic'))}</b><small>${fd(r.date)}</small></button>`).join('')}</div><p class="wnote">Readings of 140/90 or above are marked so you can tell your clinician. Only they can say what a reading means.</p>`:'')
 +card('Blood glucose',gl.length?`<div class="bp-cycles">${gl.map(r=>`<button data-act="record" data-id="${r.id}" data-cat="19"><i style="height:${pct(num(d(r,'reading')),12)}%"></i><b>${num(d(r,'reading'))}</b><small>${esc(d(r,'when'))}</small></button>`).join('')}</div>`:'')
 +card('Weight',wt.length?`<div class="wbvr">${wt.map(r=>`<div><span>Week ${esc(d(r,'week'))}</span>${meter(pct(num(d(r,'weight')),110))}<b>${num(d(r,'weight'))} kg</b></div>`).join('')}</div>`:'')
 +sec('Laboratory and screening results',X(all,'an_lab','an_screen').sort((a,b)=>b.time-a.time),t,8)
 +card('Medication and supplements',stageCols(X(all,'an_meds'),['Due','Taken','Skipped'],t))
 +sec('Conditions and care coordination',[...X(all,'an_cond','an_risk','an_instr')],t,8)+card('Referrals',stageCols(X(all,'an_ref'),['Requested','Booked','Seen'],t))
 +card('Vaccinations',stageCols(X(all,'an_vacc'),['Due','Given','Declined'],t))
 +card('Care team',`<div class="pc-shelf">${X(all,'an_dir').map(r=>`<div>${btn(r,`<strong>${esc(d(r,'name'))}</strong><em>${esc(d(r,'role'))} · ${esc(d(r,'facility'))}</em>`)}<span class="pc-pill ok">${esc(d(r,'phone'))}</span></div>`).join('')||empty('No contacts yet.')}</div>`)
 +sec('Hospitals and maternity facilities',X(all,'an_facility'),t,4)+card('Antenatal spending',`<div class="wbvr"><div><span>Paid so far</span><b>${money(sum(X(all,'an_spend').filter(r=>d(r,'stage')==='Paid'),r=>num(d(r,'amount'))))}</b></div></div>`)
 +linksCard([link('Health and Wellness',6),link('Family Finance',2),link('Family Records',10),link('Family Calendar',8)])},PRIV)

// 6 nutrition
V['b-nutrition']=(s,rs,c)=>mod(5,c,(all,t)=>{const w=X(all,'mn_water').sort(byDate).at(-1);return [[w?num(d(w,'glasses'))+' / '+num(d(w,'target')):'—','Glasses of water today'],[String(X(all,'mn_vits').filter(r=>d(r,'stage')==='Due').length),'Supplements due']]},(all,t,c)=>{
 const j=journey(all,t),tri=j.phase==='pregnant'?['','First','Second','Third'][j.tri]:''
 const slp=X(all,'mn_sleep'),mood=X(all,'mn_mood').sort(byDate).slice(-6)
 return card('Eating well this trimester',`<div class="bp-trigrid">${['First','Second','Third'].map(x=>`<div class="${x===tri?'now':''}"><h6>${x} trimester${x===tri?' · now':''}</h6>${X(all,'mn_tri').filter(r=>d(r,'trimester')===x).map(r=>btn(r,`<strong>${esc(d(r,'need'))}</strong><em>${esc(d(r,'sources'))}</em>`)).join('')||'<small>—</small>'}</div>`).join('')}</div><p class="wnote">General guidance. Your midwife or dietitian knows your needs.</p>`)
 +card('Water and supplements',stageCols(X(all,'mn_vits'),['Due','Taken','Skipped'],t)+(X(all,'mn_water').length?`<div class="wbvr">${X(all,'mn_water').sort(byDate).slice(-5).map(r=>`<div><span>${fd(r.date)}</span>${meter(pct(num(d(r,'glasses')),num(d(r,'target'))||8),num(d(r,'glasses'))>=num(d(r,'target'))?'good':'')}<b>${num(d(r,'glasses'))} of ${num(d(r,'target'))} glasses</b></div>`).join('')}</div>`:''))
 +tasksCard('Nutrition plan and exercise',X(all,'mn_plan','mn_exercise'),t)
 +card('Food safety and diet',`<div class="chips">${X(all,'mn_safe').map(r=>btn(r,'⚠ '+esc(d(r,'topic')),'warn')).join('')}${X(all,'mn_diet').map(r=>btn(r,esc(d(r,'kind'))+': '+esc(d(r,'food')),d(r,'kind')==='Allergy'?'bad':'')).join('')}</div>`)
 +card('Sleep and rest',slp.length?`<div class="wbvr">${slp.sort(byDate).slice(-5).map(r=>`<div><span>${fd(r.date)}</span>${meter(pct(num(d(r,'hours')),9),num(d(r,'hours'))>=7?'good':'')}<b>${num(d(r,'hours'))} h · ${esc(d(r,'quality'))}</b></div>`).join('')}</div>`:'')
 +card('How you have been feeling',mood.length?`<div class="bp-moods">${mood.map(r=>btn(r,`<b>${esc(d(r,'mood'))}</b><small>${fd(r.date)}</small>`,['Low','Overwhelmed','Anxious'].includes(d(r,'mood'))?'warn':'')).join('')}</div><p class="wnote">Feeling low or anxious for more than a couple of weeks is common and worth telling your midwife or doctor. You deserve support.</p>`:'')
 +sec('Discomforts',X(all,'mn_discomfort'),t,4)+sec('Relaxation and stress',upcoming(X(all,'mn_relax'),t,60),t,4)+sec('Safe personal care',X(all,'mn_care'),t,3)
 +card('Wellness goals',`<div class="wbvr">${X(all,'mn_goal').map(r=>`<div><span>${esc(d(r,'goal'))}</span>${meter(pct(num(d(r,'done')),num(d(r,'target'))||1),'good')}<b>${num(d(r,'done'))} of ${num(d(r,'target'))} ${esc(d(r,'unit'))}</b></div>`).join('')||empty('No goals yet.')}</div>`)
 +linksCard([link('Food and Nutrition: meal planning',7),link('Health and Wellness',6),link('Personal Care: maternity clothing',18)])},'Mood, sleep and discomfort notes are private. Nutrition plans are shared with the household cook.')

// 7 education
V['b-education']=(s,rs,c)=>mod(6,c,(all,t)=>{const cl=X(all,'ed_class','ed_course','ed_bf','ed_infant','ed_cpr');return [[String(cl.filter(r=>!open(r)).length)+' of '+cl.length,'Classes attended'],[String(X(all,'ed_train').filter(r=>d(r,'stage')==='Completed').length),'Courses completed']]},(all,t)=>{
 const cl=X(all,'ed_class','ed_course','ed_bf','ed_infant','ed_cpr').sort(byDate)
 return card('Learning path',`<div class="bp-trail">${cl.map(r=>btn(r,`<time>${r.date?fd(r.date):'—'}</time><strong>${esc(r.title)}</strong><em>${esc(d(r,'provider')||d(r,'teacher')||'')} · ${esc(d(r,'stage'))}</em>`,d(r,'stage')==='Attended'?'ok':'')).join('')||empty('Nothing booked yet.')}</div>`)
 +card('Newborn first aid and CPR',X(all,'ed_cpr').map(r=>btn(r,`<strong>${esc(r.title)}</strong><em>${esc(d(r,'provider'))} · certificate ${esc(d(r,'certificate')||'pending').toLowerCase()}${d(r,'valid')?' · valid until '+fd(d(r,'valid')):''}</em>`)).join(''))
 +`<div class="bp-split">${tasksCard('Fatherhood preparation',X(all,'ed_father'),t)}${tasksCard('Motherhood preparation',X(all,'ed_mother'),t)}</div>`
 +card('Who does what',`<div class="bp-roles">${X(all,'ed_share').map(r=>btn(r,`<strong>${esc(d(r,'duty'))}</strong><span>${av(d(r,'lead'))}${esc(d(r,'lead'))}</span><em>with ${esc(d(r,'support'))} · ${esc(d(r,'when'))}</em>`)).join('')||empty('No responsibilities shared yet.')}</div>`)
 +card('Parenting conversations',`<div class="bp-two">${X(all,'ed_philosophy').map(r=>btn(r,`<h6>${esc(d(r,'topic'))}</h6><span>One partner<em>${esc(d(r,'one'))}</em></span><span>The other<em>${esc(d(r,'other'))}</em></span><b class="ok">${esc(d(r,'agreed'))}</b>`)).join('')||empty('No conversations recorded yet.')}</div>`)
 +card('Reading and learning shelf',`<div class="pc-shelf">${X(all,'ed_resource','ed_learn').map(r=>`<div>${btn(r,`<strong>${esc(d(r,'resource'))}</strong><em>${esc(d(r,'kind'))} · ${esc(d(r,'by')||d(r,'why'))}</em>`)}${d(r,'reviewed')==='Yes'?'<span class="pc-pill ok">clinically reviewed</span>':''}</div>`).join('')||empty('Nothing saved.')}</div>`)
 +sec('Safety and recovery lessons',X(all,'ed_safety','ed_postpartum'),t,6)+sec('Training and completion',X(all,'ed_train'),t,5)
 +linksCard([link('Marriage and Relationship',1),link('Health and Wellness',6),link('Family Safety and Security',11)])},'Education plans are shared with both parents.')

// 8 finance (parents)
const pay=(all,...k)=>X(all,...k).filter(r=>d(r,'stage')==='Paid')
V['b-finance']=(s,rs,c)=>mod(7,c,(all,t)=>{const bd=X(all,'fn_fert','fn_ante','fn_baby','fn_nursery','fn_post'),b=sum(bd,r=>num(d(r,'budget'))),sp=sum(bd,r=>num(d(r,'spent')));return [[money(b),'Budgeted'],[money(sp),'Spent so far'],[money(b-sp),'Remaining',b-sp<0?'bad':'good']]},(all,t)=>{
 const bd=X(all,'fn_fert','fn_ante','fn_baby','fn_nursery','fn_post'),owed=X(all,'fn_owed').filter(open)
 return card('Budgets',`<div class="wbvr">${bd.map(r=>{const b=num(d(r,'budget')),a=num(d(r,'spent'));return `<div><span>${esc(r.title)}</span>${meter(pct(a,b||1),a>b?'bad':'good')}<b>${money(a)} of ${money(b)}</b></div>`}).join('')||empty('No budgets yet.')}</div>`)
 +card('Hospital and delivery estimates',X(all,'fn_hosp').map(r=>btn(r,`<strong>${esc(d(r,'item'))}</strong><em>${money(num(d(r,'estimate')))} · ${esc(d(r,'source'))}</em>`)).join('')||'')
 +card('Insurance cover',X(all,'fn_ins').map(r=>btn(r,`<strong>${esc(d(r,'insurer'))} · ${esc(d(r,'plan'))}</strong><em>covers ${esc(d(r,'covers'))} · limit ${money(num(d(r,'limit')))} · excess ${money(num(d(r,'excess')))} · ${esc(d(r,'waiting'))}</em>`)).join(''))
 +card('Leave income plan',X(all,'fn_leave').map(r=>btn(r,`<strong>${esc(who(r))}</strong><em>${esc(d(r,'weeks'))} weeks · ${money(num(d(r,'pay')))} a month · shortfall ${money(num(d(r,'gap')))}</em>`)).join(''))
 +card('Emergency and savings funds',`<div class="wbvr">${X(all,'fn_emerg','fn_save').map(r=>`<div><span>${esc(d(r,'fund')||d(r,'plan'))}</span>${meter(pct(num(d(r,'saved')),num(d(r,'target'))||1),'good')}<b>${money(num(d(r,'saved')))} of ${money(num(d(r,'target')))}</b></div>`).join('')||empty('No funds yet.')}</div>`)
 +card('Childcare estimates',X(all,'fn_childcare').map(r=>btn(r,`<strong>${esc(d(r,'care'))}</strong><em>${money(num(d(r,'rate')))} per ${esc(d(r,'per')).toLowerCase()} from ${d(r,'from')?fd(d(r,'from')):'—'}</em>`)).join(''))
 +card('Budget against actual',`<div class="wbvr">${X(all,'fn_bva').map(r=>{const b=num(d(r,'budget')),a=num(d(r,'actual'));return `<div><span>${esc(d(r,'item'))}</span>${meter(pct(a,b||1),a>b?'bad':'good')}<b>${money(a)} against ${money(b)}</b></div>`}).join('')||empty('Nothing compared yet.')}</div>`)
 +sec('Outstanding medical payments',owed.sort(byDate),t,6,'Nothing outstanding.')+sec('Recent pregnancy spending',[...pay(all,'fn_medical','an_spend','fc_spend','bb_track','lc_spend','bf_spend')].sort((a,b)=>(b.date||'').localeCompare(a.date||'')),t,6,'No payments recorded yet.')
 +note('Anything marked Paid in Antenatal care, Baby preparation, Labour or Feeding is added to Family Financial Management automatically.')
 +linksCard([link('Family Financial Management',2),link('Parental leave',19,14),link('Property and Assets',4)])},'Money records are visible to parents only.')

// 9 baby
const GROUPS=[['Clothing','bb_clothes'],['Sleep','bb_cot'],['Feeding','bb_feed'],['Nappies','bb_diaper'],['Bathing','bb_bath'],['Travel','bb_move','bb_seat'],['Health','bb_health']]
V['b-baby']=(s,rs,c)=>mod(8,c,(all,t)=>{const chk=X(all,'bb_check','bb_nursery','bb_seat','bb_proof'),p=Math.round(avg(chk.map(progress)));return [[p+'%','Checklists complete'],[String(X(all,'bb_clothes','bb_feed','bb_diaper','bb_bath','bb_health','bb_resupply').filter(lowStock).length),'Items running low']]},(all,t)=>{
 const chk=X(all,'bb_check','bb_nursery','bb_seat','bb_proof'),reg=X(all,'bb_registry').at(-1)
 return card('Getting the home ready',`<div class="bp-heading">${ring(Math.round(avg(chk.map(progress))),Math.round(avg(chk.map(progress)))+'%')}<span><strong>${chk.filter(r=>progress(r)>=100).length} of ${chk.length} checklists finished</strong><em>${esc(X(all,'bb_ready').map(r=>d(r,'area')).slice(0,3).join(' · '))}</em></span></div>`)
 +tasksCard('Essentials, nursery, car seat and babyproofing',chk,t)
 +card('Around the nursery',`<div class="bp-trigrid">${GROUPS.map(([l,...k])=>{const it=X(all,...k);return `<div><h6>${l} <small>${it.length}</small></h6>${it.slice(0,4).map(r=>btn(r,`<strong>${esc(r.title)}</strong><em>${esc(d(r,'stage')||('on hand '+num(d(r,'qty'))))}</em>`,lowStock(r)?'warn':'')).join('')||'<small>—</small>'}</div>`}).join('')}</div>`)
 +card('Wish list',stageCols(X(all,'bb_wish'),['Wanted','Gifted','Bought'],t))
 +(reg?card('Baby registry',`<div class="bp-heading">${ring(pct(num(d(reg,'bought')),num(d(reg,'items'))||1),num(d(reg,'bought'))+' of '+num(d(reg,'items')))}<span><strong>${esc(d(reg,'registry'))}</strong><em>${esc(d(reg,'store'))}</em></span></div>`):'')
 +card('Household readiness',`<div class="wbvr">${X(all,'bb_ready').map(r=>`<div><span>${esc(d(r,'area'))}</span>${meter(pct(num(d(r,'score')),5),num(d(r,'score'))>=4?'good':'')}<b>${esc(d(r,'score'))} / 5${d(r,'gap')?' · '+esc(d(r,'gap')):''}</b></div>`).join('')||empty('No assessments yet.')}</div>`)
 +sec('Supplies to replenish',X(all,'bb_resupply','bb_diaper','bb_clothes','bb_feed','bb_bath','bb_health').filter(lowStock),t,6,'Everything is stocked.')
 +sec('Purchases',X(all,'bb_track').sort((a,b)=>(b.date||'').localeCompare(a.date||'')),t,5)
 +linksCard([link('Household Operations',3),link('Family Safety and Security',11),link('Family Finance',2),link('Personal Care: newborn clothing',18,6)])},'Baby preparation is shared with the whole household.')

// 10 naming
V['b-naming']=(s,rs,c)=>mod(9,c,(all,t)=>[[String(X(all,'nm_ideas','nm_pref').length),'Names considered'],[String(X(all,'nm_register').filter(r=>progress(r)<100).length),'Registration steps open']],(all,t)=>{
 const ch=X(all,'nm_chosen').at(-1),pr=X(all,'nm_pref').sort((a,b)=>num(d(a,'rank'))-num(d(b,'rank')))
 return (ch?card('The name',btn(ch,`<div class="bp-name"><small>${esc(d(ch,'stage'))}</small><b>${esc(d(ch,'first'))} ${esc(d(ch,'middle'))} ${esc(d(ch,'family'))}</b><em>${esc(X(all,'nm_pref').find(r=>sameN(d(r,'name'),d(ch,'first')))?d(X(all,'nm_pref').find(r=>sameN(d(r,'name'),d(ch,'first'))),'meaning'):'')}</em></div>`)):'')
 +card('Name shortlist',`<div class="bp-names">${pr.map(r=>btn(r,`<b>${esc(d(r,'rank'))}</b><strong>${esc(d(r,'name'))}</strong><em>${esc(d(r,'meaning'))}</em><small>${esc(d(r,'language'))}</small>`)).join('')||empty('No preferred names yet.')}</div>`)
 +card('Suggestions from the family',`<div class="chips">${X(all,'nm_ideas').map(r=>btn(r,esc(d(r,'name'))+' · '+esc(d(r,'by')))).join('')||''}</div>`)
 +sec('Traditions, origins and meanings',X(all,'nm_trad','nm_family','nm_origin'),t,6)+sec('Prayers and declarations',X(all,'nm_prayer'),t,3)
 +sec('Name conversations',X(all,'nm_talk'),t,3)+card('Ceremonies',ol(upcoming(X(all,'nm_ceremony','nm_dedic'),t,400),t,4)||empty('No ceremonies planned.'))
 +tasksCard('Registration requirements',X(all,'nm_register'),t)+sec('Child identity record',X(all,'nm_identity'),t,2)
 +linksCard([link('Spiritual: child dedication',5),link('Hospitality: naming ceremony',15),link('Legal: birth registration',12),link('Family History and Culture',17)])},'The chosen name stays private until you decide to announce it.')

// 11 birth plan
V['b-birthplan']=(s,rs,c)=>mod(10,c,(all,t)=>{const chk=X(all,'bp_bag','bp_ready','bp_register','bp_emerg');return [[Math.round(avg(chk.map(progress)))+'%','Preparation complete'],[String(X(all,'bp_plan').filter(r=>d(r,'stage')==='Final').length)+' of '+X(all,'bp_plan').length,'Birth plan sections final']]},(all,t)=>{
 const tp=X(all,'bp_transport').at(-1),fac=X(all,'bp_facility').at(-1)
 return card('Birth plan',`<div class="pc-board">${['Labour','Delivery','After the birth','Feeding','Newborn care'].map(sec_=>`<div class="col"><h6>${sec_}</h6>${X(all,'bp_plan').filter(r=>d(r,'section')===sec_).map(r=>btn(r,`<strong>${esc(d(r,'wishes')).slice(0,90)}</strong><em>${esc(d(r,'stage'))}</em>`,d(r,'stage')==='Final'?'ok':'')).join('')||'<small>—</small>'}</div>`).join('')}</div>`)
 +note('A birth plan records wishes. It can change with how labour goes, with informed consent and with your clinicians’ advice. Flexibility is part of a good plan.')
 +`<div class="bp-split">${fac?card('Where',btn(fac,`<strong>${esc(d(fac,'facility'))}</strong><em>${esc(d(fac,'why'))} · ${num(d(fac,'distance'))} km · back-up ${esc(d(fac,'backup'))}`)):''}${tp?card('Getting there',btn(tp,`<strong>${num(d(tp,'minutes'))} minutes</strong><em>${esc(d(tp,'route'))} · driver ${esc(d(tp,'driver'))} · back-up ${esc(d(tp,'backup'))}</em>`)):''}</div>`
 +card('Preferences',`<div class="bp-prefs">${X(all,'bp_pref','bp_pain','bp_intervene').map(r=>btn(r,`<strong>${esc(d(r,'preference')&&fm(r)==='bp_pref'?d(r,'preference'):d(r,'option')||d(r,'intervention'))}</strong><em>${esc(fm(r)==='bp_pref'?d(r,'flex'):d(r,'preference'))}</em>${d(r,'discussed')?`<small class="${d(r,'discussed')==='Yes'?'ok':''}">discussed: ${esc(d(r,'discussed')).toLowerCase()}</small>`:''}`)).join('')||empty('No preferences recorded yet.')}</div>`)
 +card('Who will be with you',X(all,'bp_companion','bp_provider').map(r=>btn(r,`<strong>${esc(r.title)}</strong><em>${esc(hooks.meta(specOf(r),r,t))}</em>`)).join(''))
 +tasksCard('Hospital bags, registration and readiness',X(all,'bp_bag','bp_register','bp_ready'),t)
 +card('If something happens suddenly',`<div class="bp-prefs">${X(all,'bp_emerg').map(r=>btn(r,`<strong>${esc(d(r,'scenario'))}</strong><em>${esc(d(r,'action'))}</em>${meter(progress(r),progress(r)>=80?'good':'')}`)).join('')||empty('No scenarios planned.')}</div>`)
 +card('Call in this order',`<ol class="bp-calls">${X(all,'bp_contacts').sort((a,b)=>num(d(a,'order'))-num(d(b,'order'))).map(r=>`<li>${btn(r,`<strong>${esc(d(r,'contact'))}</strong><em>${esc(d(r,'role'))} · ${esc(d(r,'phone'))}</em>`)}</li>`).join('')||'<li>No contacts yet.</li>'}</ol>`)
 +sec('Looking after the children and the home',X(all,'bp_children','bp_home'),t,6)
 +linksCard([link('Family Safety and Security',11),link('Health and Wellness',6),link('Extended Family',14),link('Household Operations',3)])},'Birth preferences are shared with your birth companion and care team only when you choose.')

// 12 labour
V['b-labour']=(s,rs,c)=>mod(11,c,(all,t)=>{const b=X(all,'lc_born').sort(byDate);return [[String(b.length),'Births recorded'],[b.at(-1)?fd(b.at(-1).date,true):'—','Most recent birth']]},(all,t)=>{
 const born=X(all,'lc_born').sort(byDate),cn=X(all,'lc_contract').sort(byDate)
 const hist=born.map(b=>{const p=d(b,'preg'),g=k=>X(all,k).find(r=>d(r,'preg')===p),m=g('lc_method'),ms=g('lc_measure'),as=g('lc_assess'),st_=g('lc_story');return `<article class="bp-birth"><header><b>${esc(p||'Birth')}</b><small>${fd(b.date,true)}${d(b,'time')?' · '+esc(d(b,'time')):''}</small></header>${btn(b,`<strong>${esc(d(b,'place'))}</strong><em>${d(b,'weeks')?esc(d(b,'weeks'))+' weeks':''}</em>`)}<div class="chips">${m?btn(m,esc(d(m,'method'))):''}${ms?btn(ms,`${num(d(ms,'weight'))} kg · ${num(d(ms,'length'))} cm`):''}${as?btn(as,`Apgar ${num(d(as,'apgar1'))}/${num(d(as,'apgar5'))}`):''}</div>${st_?`<p>${esc(d(st_,'circumstances')).slice(0,170)}</p>`:''}</article>`}).join('')
 return card('Births',hist?`<div class="bp-births">${hist}</div>`:empty('No birth recorded yet. When labour begins, start with Labour commencement records.'))
 +card('Contractions',cn.length?`<div class="bp-cycles">${cn.slice(-8).map(r=>`<button data-act="record" data-id="${r.id}" data-cat="19"><i style="height:${pct(num(d(r,'seconds')),90)}%"></i><b>${num(d(r,'seconds'))}s</b><small>${num(d(r,'apart'))} min apart</small></button>`).join('')}</div><p class="wnote">Follow your maternity unit’s advice on when to call or come in. Contractions closer than that guidance, waters breaking, bleeding or less baby movement mean you should call straight away.</p>`:URGENT)
 +sec('Labour and admission',X(all,'lc_start','lc_admit','lc_staff'),t,6,'Nothing yet.')+sec('Delivery and newborn assessment',X(all,'lc_method','lc_maternal','lc_measure','lc_assess'),t,6,'Nothing yet.')
 +sec('Complications and follow-up',X(all,'lc_compl'),t,4,'None recorded.')+sec('Discharge',X(all,'lc_discharge'),t,3,'Nothing yet.')
 +sec('Childbirth journal',X(all,'lc_journal','lc_story'),t,4)+card('Birth photographs',`<div class="bp-gallery">${X(all,'lc_photos').map(r=>btn(r,`${thumb(r)||'<span class="bp-scan">photo</span>'}<em>${esc(d(r,'caption'))}</em>`)).join('')||empty('No photographs saved.')}</div>`)
 +card('Final cost',`<div class="wbvr"><div><span>Paid so far</span><b>${money(sum(X(all,'lc_spend').filter(r=>d(r,'stage')==='Paid'),r=>num(d(r,'amount'))))}</b></div></div>`)
 +linksCard([link('Health and Wellness',6),link('Family Records',10),link('Family Finance',2),link('Newborn registration',19,16)])},PRIV)

// 13 postpartum
V['b-postpartum']=(s,rs,c)=>mod(12,c,(all,t)=>{const j=journey(all,t);return [[j.phase==='born'?(j.daysSince<14?j.daysSince+' days':j.weeksSince+' weeks'):'—','Since the birth'],[String(upcoming(X(all,'pr_appt','pr_physio','pr_pelvic'),t,120).length),'Appointments ahead']]},(all,t)=>{
 const ph=X(all,'pr_phys').sort(byDate).slice(-6),mood=X(all,'pr_mood').sort(byDate).slice(-6),scr=X(all,'pr_screen').sort(byDate).at(-1)
 return tasksCard('Recovery plan',X(all,'pr_plan'),t)+card('Appointments',ol(upcoming(X(all,'pr_appt','pr_physio','pr_pelvic'),t,365),t,6)||empty('No appointments booked yet.'))
 +card('Physical recovery',ph.length?`<div class="bp-cycles">${ph.map(r=>`<button data-act="record" data-id="${r.id}" data-cat="19"><i style="height:${pct(num(d(r,'pain')),10)}%"></i><b>${num(d(r,'pain'))}</b><small>${esc(d(r,'area'))}</small></button>`).join('')}</div><p class="wnote">Heavier bleeding, a fever, severe pain, a swollen painful calf or a wound that is red or leaking needs prompt medical attention.</p>`:empty('Nothing recorded yet. Recovery tracking begins after the birth.'))
 +card('How are you feeling?',mood.length?`<div class="bp-moods">${mood.map(r=>btn(r,`<b>${esc(d(r,'mood'))}</b><small>${fd(r.date)}</small>`,['Low','Overwhelmed','Anxious'].includes(d(r,'mood'))?'warn':'')).join('')}</div>`:empty('Check-ins will appear here.'))
 +(scr?card('Screening',btn(scr,`<strong>${esc(d(scr,'tool'))}: ${num(d(scr,'score'))}</strong><em>${esc(d(scr,'followup'))} · a screening conversation, not a diagnosis</em>`)):'')
 +'<div class="bp-care"><b>You are not meant to do this alone.</b><span>Baby blues are common in the first two weeks. If low mood, worry or thoughts of harming yourself or the baby continue or get worse, speak to your doctor, midwife or an emergency service today.</span></div>'
 +card('Returning to normal activity',`<div class="pc-ladder">${['Not yet','With care','Resumed'].map(v=>`<div><h6>${v}</h6>${X(all,'pr_return').filter(r=>d(r,'stage')===v).map(r=>btn(r,`<span>${esc(d(r,'activity'))}<em>${esc(d(r,'clearedby'))}</em></span>`)).join('')||'<small>—</small>'}</div>`).join('')}</div>`)
 +sec('Medication and nutrition',[...X(all,'pr_meds'),...X(all,'pr_nutri')],t,5)+sec('Rest, care and support',X(all,'pr_rest','pr_care','pr_support'),t,6)
 +sec('Household help',X(all,'pr_house'),t,6)+tasksCard('Return to work',X(all,'pr_work'),t)
 +linksCard([link('Health and Wellness',6),link('Parental leave and support',19,14),link('Food and Nutrition',7),link('Human Resources',9)])},PRIV)

// 14 feeding
V['b-feeding']=(s,rs,c)=>mod(13,c,(all,t)=>[[String(X(all,'bf_store').reduce((a,r)=>a+num(d(r,'ml')),0))+' ml','Milk in store'],[String(X(all,'bf_concern').filter(open).length),'Concerns being supported']],(all,t)=>{
 const pl=X(all,'bf_plan').at(-1),lg=X(all,'bf_sched').sort(byDate).slice(-8)
 return (pl?card('Our feeding plan',btn(pl,`<strong>${esc(d(pl,'plan'))}</strong><em>${esc(d(pl,'reason'))}</em>`)):'')
 +note('Every family feeds a baby differently. Whatever you choose, nobody here will judge it. Fed and loved is what matters.')
 +card('Recent feeds',lg.length?`<div class="bp-trail">${lg.map(r=>btn(r,`<time>${esc(d(r,'time'))||fd(r.date)}</time><strong>${esc(d(r,'kind'))}</strong><em>${d(r,'minutes')?num(d(r,'minutes'))+' min':''}${d(r,'ml')?' · '+num(d(r,'ml'))+' ml':''}</em>`)).join('')}</div>`:empty('Feeds will appear here once the baby arrives.'))
 +card('Milk storage',`<div class="pc-shelf">${X(all,'bf_store').sort(byDate).map(r=>`<div>${btn(r,`<strong>${esc(d(r,'batch'))}</strong><em>${num(d(r,'ml'))} ml · ${esc(d(r,'place'))}</em>`)}${usePill(r,t)}</div>`).join('')||empty('Nothing stored.')}</div>`)
 +card('Formula and equipment',`<div class="pc-shelf">${X(all,'bf_formula','bf_equip').map(r=>`<div>${btn(r,`<strong>${esc(r.title)}</strong><em>on hand ${num(d(r,'qty'))} · ${esc(d(r,'place'))}</em>`)}${lowStock(r)?'<span class="pc-pill warn">restock</span>':''}</div>`).join('')||empty('No supplies yet.')}</div>`)
 +card('Concerns',stageCols(X(all,'bf_concern'),['Raised','Being supported','Resolved'],t))
 +sec('Support and consultants',X(all,'bf_support','bf_consult','bf_nutri'),t,6)+card('Consultations',ol(upcoming(X(all,'bf_appt'),t,365),t,4)||empty('No consultations booked.'))
 +sec('Expression and mixed feeding',X(all,'bf_express','bf_mixed'),t,4)+card('Feeding spending',`<div class="wbvr"><div><span>Paid so far</span><b>${money(sum(X(all,'bf_spend').filter(r=>d(r,'stage')==='Paid'),r=>num(d(r,'amount'))))}</b></div></div>`)
 +linksCard([link('Food and Nutrition',7),link('Health and Wellness',6),link('Family Finance',2)])},'Feeding plans are shared with the household. Concerns are private to the parents.')

// 15 leave
V['b-leave']=(s,rs,c)=>mod(14,c,(all,t)=>{const lv=X(all,'pl_mat','pl_pat').filter(r=>d(r,'start')),first=lv.map(r=>d(r,'start')).sort()[0];return [[first?diff(first,t)+' days':'—','Until first leave starts'],[String(X(all,'pl_notify').filter(r=>d(r,'stage')==='To notify').length),'Employers to notify']]},(all,t)=>{
 const lv=X(all,'pl_mat','pl_pat').filter(r=>d(r,'start')&&d(r,'end')),lo=lv.length?lv.map(r=>d(r,'start')).sort()[0]:t,hi=lv.length?lv.map(r=>d(r,'end')).sort().at(-1):addDays(t,120),span=Math.max(1,diff(hi,lo))
 return card('Leave timeline',lv.length?`<div class="bp-gantt">${lv.map(r=>`<div>${btn(r,`<span>${esc(who(r))}</span><u style="margin-left:${pct(diff(d(r,'start'),lo),span)}%;width:${Math.max(4,pct(diff(d(r,'end'),d(r,'start')),span))}%">${num(d(r,'weeks'))} wk</u>`)}</div>`).join('')}<small>${fd(lo,true)} → ${fd(hi,true)}</small></div>`:empty('No leave planned yet.'))
 +card('Entitlements',X(all,'pl_rights').map(r=>btn(r,`<strong>${esc(d(r,'entitlement'))}</strong><em>${esc(who(r))} · ${num(d(r,'weeks'))} weeks · ${esc(d(r,'paid'))}</em>`)).join(''))
 +card('Employer notifications',stageCols(X(all,'pl_notify'),['To notify','Notified','Acknowledged'],t))
 +sec('Leave start and return dates',upcoming(X(all,'pl_dates'),t,500),t,4)+card('Income during leave',X(all,'pl_income').map(r=>btn(r,`<strong>${esc(d(r,'source'))}</strong><em>${money(num(d(r,'monthly')))} a month</em>`)).join(''))
 +card('Nights',`<div class="bp-roles">${X(all,'pl_night').map(r=>btn(r,`<strong>${esc(d(r,'night'))}</strong><span>${av(d(r,'lead'))}${esc(d(r,'lead'))}</span><em>back-up ${esc(d(r,'backup'))} · ${esc(d(r,'pattern'))}</em>`)).join('')||empty('No night rota yet.')}</div>`)
 +card('Who does what now',`<div class="bp-swap">${X(all,'pl_house','pl_share').map(r=>btn(r,`<strong>${esc(d(r,'duty'))}</strong><em>${d(r,'from')?esc(d(r,'from'))+' → '+esc(d(r,'to')):esc(d(r,'lead'))+' · '+esc(d(r,'support'))}</em>`)).join('')||empty('Nothing redistributed yet.')}</div>`)
 +card('Help from family',stageCols(X(all,'pl_grand'),['Asked','Agreed','Declined','Done'],t))
 +card('Caregivers',stageCols(X(all,'pl_postcare','pl_nanny'),['Looking','Searching','Interviewing','Offered','Booked','Hired','Started'],t))
 +sec('Meal support',X(all,'pl_meals'),t,6)+card('Visitors',ol(upcoming(X(all,'pl_visit'),t,200),t,6)||empty('No visits planned.'))+tasksCard('Adjustment plan',X(all,'pl_adjust'),t)
 +linksCard([link('Human Resources: nannies',9),link('Extended Family',14),link('Hospitality',15),link('Family Finance',2),link('Legal: leave entitlements',12)])},'Leave amounts are visible to parents only.')

// 16 loss
V['b-loss']=(s,rs,c)=>`<section class="bp-gentle"><h3>This space is yours</h3><p>Everything here is private to you unless you choose to share it. You can pause every pregnancy reminder, update and notice with one tap, and your history stays untouched.</p><div class="bp-pausebox"><div><b>${c.pregPause?'Pregnancy notifications are paused':'Pregnancy notifications are on'}</b><span>${c.pregPause?'Reminders, weekly development updates, milestone notices and calendar entries are hidden everywhere in Clanor.':'Pause reminders, weekly updates, milestone notices and calendar entries immediately. You will not need to delete anything.'}</span></div><button data-act="pregpause" class="${c.pregPause?'':'primary'}">${c.pregPause?'Resume notifications':'Pause all pregnancy notifications'}</button></div></section>`
 +mod(15,c,(all,t)=>[[String(X(all,'ls_record','ls_doc','ls_ectopic').length),'Private records'],[String(upcoming(X(all,'ls_appt','ls_future'),t,365).length),'Follow-up appointments']],(all,t)=>
 sec('Records',X(all,'ls_record','ls_doc','ls_ectopic'),t,6,'No records. Only you would ever see them.')+sec('Medical follow-up',[...upcoming(X(all,'ls_appt','ls_future'),t,365)],t,5,'No appointments.')
 +sec('Recovering',X(all,'ls_recover'),t,4)+sec('Emotional and spiritual support',X(all,'ls_emotion','ls_spirit','ls_resource'),t,6)
 +sec('Us as a couple',X(all,'ls_couple'),t,3)+sec('Remembering',X(all,'ls_memorial'),t,4)+sec('Family and what they should know',X(all,'ls_family'),t,4)
 +linksCard([link('Marriage and Relationship',1),link('Health and Wellness',6),link('Spiritual',5),link('Extended Family',14)]),'These records are visible only to the person they belong to. Even a spouse sees them only after an explicit share.')

// 17 registration
V['b-register']=(s,rs,c)=>mod(16,c,(all,t)=>{const j=journey(all,t),steps_=X(all,'rg_cert','rg_reg','rg_passport','rg_insure','rg_provider','rg_benefit','rg_benef','rg_tree','rg_house');return [[String(steps_.filter(r=>!open(r)).length)+' of '+steps_.length,'Steps complete'],[j.phase==='pregnant'?'After birth':j.phase==='born'?'Now':'—','Registration window']]},(all,t)=>{
 const P=[['Birth certificate','rg_cert'],['Birth registration','rg_reg'],['Passport','rg_passport'],['Health insurance','rg_insure'],['Healthcare provider','rg_provider'],['Government benefits','rg_benefit'],['Beneficiaries','rg_benef'],['Family tree','rg_tree'],['Household','rg_house']]
 return card('Registration pipeline',`<div class="bp-pipe">${P.map(([l,k])=>{const r=X(all,k).at(-1),v=r?d(r,'stage'):'Not started';return `<div class="${!r||open(r)?'':'ok'}">${r?btn(r,`<strong>${l}</strong><em>${esc(v)}</em>`):`<strong>${l}</strong><em>Not started</em>`}</div>`}).join('')}</div>`)
 +card('Newborn screening and vaccination',`<div class="pc-ladder"><div><h6>Screening</h6>${X(all,'rg_screen').map(r=>btn(r,`<span>${esc(d(r,'screening'))}<em>${esc(d(r,'result'))}</em></span>`)).join('')||'<small>After birth</small>'}</div><div><h6>Vaccinations</h6>${X(all,'rg_vacc').map(r=>btn(r,`<span>${esc(d(r,'vaccine'))}<em>${esc(d(r,'stage'))}</em></span>`)).join('')||'<small>After birth</small>'}</div></div>`)
 +card('Documents',`<div class="pc-shelf">${X(all,'rg_id','rg_citizen').map(r=>`<div>${btn(r,`<strong>${esc(d(r,'document')||d(r,'nationality'))}</strong><em>${esc(d(r,'number')||d(r,'basis'))}</em>`)}</div>`).join('')||empty('Documents will appear once issued.')}</div>`)
 +sec('Guardianship',X(all,'rg_guardian'),t,2)
 +linksCard([link('Legal and Compliance',12),link('Family Records',10),link('Family Finance',2),link('Extended Family: family tree',14)])},'Identity and legal records are shared with parents and guardians only.')

// 18 memories
V['b-memories']=(s,rs,c)=>mod(17,c,(all,t)=>[[String(X(all,'mm_photo','mm_scan','mm_newborn').length),'Photographs'],[String(X(all,'mm_letter','mm_family').length),'Letters and messages']],(all,t)=>{
 const bk=X(all,'mm_book').at(-1),letters=X(all,'mm_letter','mm_family')
 return (bk?card('Memory book',btn(bk,`<strong>${esc(d(bk,'chapter'))}</strong><em>${num(d(bk,'pages'))} pages · ${esc(d(bk,'stage'))}</em>`)):'')
 +card('Photographs',`<div class="bp-gallery">${X(all,'mm_photo','mm_scan','mm_newborn').map(r=>btn(r,`${thumb(r)||'<span class="bp-scan">photo</span>'}<em>${esc(d(r,'caption')||d(r,'scan'))}</em>`)).join('')||empty('No photographs yet.')}</div>`)
 +card('Letters',`<div class="bp-letters">${letters.map(r=>btn(r,`<small>${esc(d(r,'from')||who(r))} · ${fd(r.date)}</small><p>${esc(d(r,'letter')||d(r,'message')).slice(0,260)}</p>`)).join('')||empty('Letters to the baby will live here.')}</div>`)
 +sec('Milestone memories',X(all,'mm_mile','mm_announce').sort(byDate),t,6)+sec('Journey journal and reflections',X(all,'mm_journey','mm_reflect'),t,5)
 +sec('Baby shower, naming and dedication',X(all,'mm_shower','mm_naming','mm_dedic'),t,5)+sec('Birth story',X(all,'mm_story'),t,2,'The birth story is written after the day.')+sec('Prayers and testimonies',X(all,'mm_pray'),t,4)
 +linksCard([link('Family Culture: memory albums',17),link('Family History and Legacy',17),link('Hospitality',15)])},'Letters and reflections marked Private stay private. Everything else is shared with the family.')

// 19 transition
const TR=['tr_name','tr_birth','tr_measure','tr_parents','tr_history','tr_screen','tr_vacc','tr_feed','tr_family','tr_photos','tr_prayers']
V['b-transition']=(s,rs,c)=>mod(18,c,(all,t)=>{const a=TR.map(k=>X(all,k).at(-1)),ok=a.filter(r=>r&&d(r,'stage')==='Authorised').length;return [[ok+' of 11','Sections authorised'],[ok===11?'Ready':ok?'In progress':'Not started','ORCHARD profile']]},(all,t)=>{
 const a=TR.map(k=>[k,X(all,k).at(-1)]),ok=a.filter(([k,r])=>r&&d(r,'stage')==='Authorised').length
 return card('The hand-over',`<div class="bp-bridge"><div><h6>Clanor keeps</h6><p>Household parenting, childcare arrangements, maternal recovery, family finances and administration.</p></div><span>${ring(pct(ok,11),ok+'/11')}</span><div><h6>ORCHARD receives</h6><p>The child’s own growth, health, development, education, spiritual formation and life journey.</p></div></div>`)
 +card('The first ORCHARD profile',`<div class="bp-profile">${a.map(([k,r],i)=>r?btn(r,`<small>${esc(r.feature||'')}</small><strong>${esc(r.title)}</strong><em>${esc(hooks.meta(specOf(r),r,t))}</em><b class="${d(r,'stage')==='Authorised'?'ok':d(r,'stage')==='Ready for review'?'warn':''}">${esc(d(r,'stage'))}</b>`):`<div><small>Not started</small></div>`).join('')}</div>`)
 +note('Only a parent or guardian can authorise a section. Nothing moves to ORCHARD until every section you choose has been authorised, and you decide when.')
 +linksCard([link('Newborn registration',19,16),link('Labour and childbirth records',19,11),link('Family Records',10),link('Family Governance',0)])},'The child’s profile is built from records you authorise, one section at a time.')

// 20 dashboard
V['b-dashboard']=(s,rs,c)=>{const all=A(c),t=c.today,j=journey(all,t)
 const apps=upcoming(X(all,'an_appt','an_scan','fc_appt','fc_ivf','pr_appt','pr_physio','ls_appt','bf_appt'),t,60)
 const meds=X(all,'an_meds','mn_vits','fc_meds','pr_meds').filter(r=>open(r)&&d(r,'stage')==='Due')
 const chk=X(all,'bp_bag','bp_register','bp_ready','bp_emerg'),bch=X(all,'bb_check','bb_nursery','bb_seat','bb_proof'),cls=X(all,'ed_class','ed_course','ed_bf','ed_infant','ed_cpr')
 const outs=[...X(all,'an_ref','an_vacc','an_cond','lc_compl').filter(r=>att(r,t)),...X(all,'fn_owed').filter(open)]
 const trn=TR.map(k=>X(all,k).at(-1)),ok=trn.filter(r=>r&&d(r,'stage')==='Authorised').length
 const spent=sum(pay(all,'fc_spend','an_spend','fn_medical','bb_track','lc_spend','bf_spend'),r=>num(d(r,'amount')))
 const reg=X(all,'rg_cert','rg_reg','rg_passport','rg_insure','rg_provider','rg_benefit')
 return printBar+hero(c,all,t)+(j.phase==='pregnant'&&!c.pregPause?URGENT:'')
 +tiles([[stageText(j),'Stage'],[j.phase==='pregnant'?fd(j.edd,true):'—','Estimated delivery'],[j.phase==='pregnant'?`${j.w}w ${j.dd}d · T${j.tri}`:'—','Gestational age'],[String(apps.length),'Appointments in 60 days']])
 +(c.pregPause?'':sec('Upcoming medical appointments',apps,t,6,'No appointments in the next 60 days.'))
 +(c.pregPause?'':sec('Pregnancy development milestones',X(all,'pt_fetal').filter(open).sort(byDate),t,5,'No milestones are due.'))
 +sec('Outstanding medical requirements',outs,t,6,'Nothing outstanding.')+(c.pregPause?'':sec('Medication and supplement reminders',meds,t,6,'Nothing due.'))
 +card('Preparation progress',`<div class="wbvr"><div><span>Childbirth preparation</span>${meter(Math.round(avg(chk.map(progress))),'good')}<b>${Math.round(avg(chk.map(progress)))}%</b></div><div><span>Baby essentials checklist</span>${meter(Math.round(avg(bch.map(progress))),'good')}<b>${Math.round(avg(bch.map(progress)))}%</b></div><div><span>Classes attended</span>${meter(pct(cls.filter(r=>!open(r)).length,cls.length||1),'good')}<b>${cls.filter(r=>!open(r)).length} of ${cls.length}</b></div><div><span>Hospital preparation</span>${meter(Math.round(avg(X(all,'bp_register','bp_bag').map(progress))),'good')}<b>${Math.round(avg(X(all,'bp_register','bp_bag').map(progress)))}%</b></div></div>`)
 +(isParent(c)?card('Pregnancy and childbirth expenditure',`<div class="wbvr"><div><span>Paid so far across all modules</span><b>${money(spent)}</b></div><div><span>Budgeted</span><b>${money(sum(X(all,'fn_fert','fn_ante','fn_baby','fn_nursery','fn_post'),r=>num(d(r,'budget'))))}</b></div></div>`):'')
 +sec('Parental leave arrangements',X(all,'pl_mat','pl_pat').sort(byDate),t,3,'No leave planned yet.')+sec('Postpartum recovery requirements',X(all,'pr_plan','pr_support','pr_return').filter(open),t,4,'Nothing planned yet.')
 +card('Newborn registration',`<div class="wbvr"><div><span>Registration steps outstanding</span>${meter(pct(reg.filter(r=>!open(r)).length,reg.length||1),'good')}<b>${reg.filter(open).length} outstanding</b></div></div>`)
 +card('ORCHARD profile',`<div class="bp-heading">${ring(pct(ok,11),ok+'/11')}<span><strong>${ok===11?'Ready for ORCHARD':ok?'Profile in progress':'Profile not started'}</strong><em>${ok} of 11 sections authorised by a parent</em></span></div>`)
 +linksCard([link('Family Governance',0),link('Marriage and Relationship',1),link('Family Finance',2),link('Spiritual',5),link('Health and Wellness',6),link('Food and Nutrition',7),link('Calendar',8),link('Human Resources',9),link('Records',10),link('Safety',11),link('Legal',12),link('Extended Family',14),link('Hospitality',15),link('Personal Care',18),link('Family Culture and Legacy',17)])}

const prevModule=hooks.module
hooks.module=(spec,rs,c)=>spec.cat===19?`<div class="wb">${(V[spec.view]||(()=>''))(spec,rs,c)}</div>`:prevModule(spec,rs,c)
