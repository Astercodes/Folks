// Personal Care, Grooming and Wardrobe Management: bespoke module views.
// Care cards per person, routine boards, a skincare shelf with expiry countdowns, hair-day strips,
// a calm self-care corner, colour-coded closets, a drag-and-drop outfit builder, measurement sheets,
// a maintenance pipeline, a shopping board, a product shelf, an address book, budget bars and a cost-per-wear ledger.
// Records are private by default; nothing here ranks or judges anyone's appearance.
import {hooks,esc,tiles,card,meter,ring,empty,fd,groupBy,sum,open,diff,num,specOf,d,FM,money,byDate,btn,sameN,note,V,privacyNote} from './finlib.js'
import {steps} from './workbench.js'
import './uviews.js'

const A=c=>c.everything.filter(r=>r.category===18)
const fm=r=>FM(r).replace(/^w_/,'')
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
const initials=n=>String(n||'?').split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase()
const hue=n=>{let h=0;for(const ch of String(n))h=(h*31+ch.charCodeAt(0))%360;return h}
const av=n=>`<i class="lx-av" style="--h:${hue(n)}">${esc(initials(n))}</i>`
const long=(date,t)=>{const n=diff(date,t);return n===0?'today':n===1?'tomorrow':n>0?`in ${n} days`:`${-n} days ago`}
const who=r=>d(r,'who')||r.owner
const COL={white:'#f4f4f4',black:'#222',navy:'#1f2d5c',brown:'#7a4a24',tan:'#c69a62',gold:'#d4a82a',plum:'#95083d',lime:'#9be000',lilac:'#b9a0e0',yellow:'#f2c800',green:'#2f8f4a',red:'#c42b2b',blue:'#2a6fd6',cream:'#f1e6c8',grey:'#888',pink:'#e86aa5',orange:'#f08a1c',assorted:'#c9a0d8'}
const dot=c=>{const k=String(c||'').toLowerCase().split(/[\s,]+/).find(x=>COL[x]);return `<i class="pc-dot" style="background:${k?COL[k]:`hsl(${hue(c)} 50% 55%)`}"></i>`}
const MIME={svg:'image/svg+xml',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',gif:'image/gif'}
const thumb=r=>{const f=(r.files||[]).find(x=>MIME[(x.name.split('.').pop()||'').toLowerCase()]);return f?`<img class="pc-ph" alt="" src="data:${MIME[f.name.split('.').pop().toLowerCase()]};base64,${f.bytes}">`:''}
const printBar='<div class="pc-print"><button data-act="print">Print this page</button></div>'
const mod=(m,c,extra,body,priv)=>{const all=A(c),t=c.today,mr=all.filter(r=>r.m===m),ex=extra?extra(all,t):[],at=[String(mr.filter(r=>att(r,t)).length),'Need attention',mr.some(r=>att(r,t))?'warn':'good'];return printBar+tiles(ex.length?[at,...ex]:[[String(mr.length),'Records'],at])+body(all,t)+(priv?privacyNote(priv):'')}
const WARD=['ww_clothing','ww_foot','ww_bags','ww_jewel','ww_belts','ww_under','ww_sleep','ww_sport','ww_trad','ww_formal','ww_season','ww_occasion']
const PRODS=['wi_skin','wi_hair','wi_body','wi_oral','wi_fem','wi_men','wi_cosm','wi_perf','wi_hyg']
const PROVS=['wv_salon','wv_barber','wv_nails','wv_beauty','wv_makeup','wv_stylist','wv_tailor','wv_dry','wv_shoe','wv_spa']
const APPTS=['ws_derm','wr_cut','wr_salon','wg_nails','wg_pedi','wg_beauty','wl_spa','wv_appt']
const PAYF=['ws_spend','wr_spend','wg_spend','wl_spend','wq_track','wv_price','wx_beauty','wx_hair','wx_skin','wx_service','wx_jewel','wx_laundry','wx_tailor']
const paid=(all,...f)=>X(all,...(f.length?f:PAYF)).filter(r=>d(r,'stage')==='Paid')
const low=r=>num(d(r,'qty'))<num(d(r,'min'))
const daysLeft=(r,t)=>r.date?diff(r.date,t):null
const expPill=(r,t)=>{const n=daysLeft(r,t);if(n===null)return '';const cls=n<0?'bad':n<=30?'warn':'ok';return `<span class="pc-pill ${cls}">${n<0?'expired '+(-n)+'d ago':n===0?'expires today':n+' days left'}</span>`}
const PRIV='Personal care records are private by default. Each person sees their own; parents can see their children’s.'

// 1 profiles
V['w-profiles']=(s,rs,c)=>mod(0,c,(all,t)=>[[String(X(all,'wp_profile').length),'Care profiles'],[String(X(all,'wp_allergy').length),'Sensitivities noted'],[String(X(all,'wp_budget').length),'Budgets']],(all,t)=>{
 const people=[...new Set(X(all,'wp_profile','wp_skinhair').map(who))]
 return card('Care profiles',`<div class="pc-people">${people.map(p=>{const pr=X(all,'wp_profile').find(r=>who(r)===p),sk=X(all,'wp_skinhair').find(r=>who(r)===p),al=X(all,'wp_allergy').filter(r=>who(r)===p),sz=X(all,'wp_size').find(r=>who(r)===p),br=X(all,'wp_brand').filter(r=>who(r)===p),bd=X(all,'wp_budget').find(r=>who(r)===p)
  return `<article>${av(p)}<h5>${esc(p)}</h5>${pr?btn(pr,esc(d(pr,'focus'))):''}<div class="chips">${sk?`<span>Skin: ${esc(d(sk,'skin'))}</span><span>Hair: ${esc(d(sk,'hair'))}</span><span>${esc(d(sk,'texture'))}</span>`:''}</div>${al.length?`<div class="chips al">${al.map(r=>btn(r,'⚠ '+esc(d(r,'substance')),'bad')).join('')}</div>`:''}${sz?`<small>Sizes: top ${esc(d(sz,'top'))} · bottom ${esc(d(sz,'bottom'))} · shoe ${esc(d(sz,'shoe'))}</small>`:''}${br.length?`<small>Likes ${br.map(r=>esc(d(r,'brand'))).join(', ')}</small>`:''}${bd?`<div class="m">${meter(pct(num(d(bd,'spent')),num(d(bd,'budget'))||1),num(d(bd,'spent'))>num(d(bd,'budget'))?'bad':'good')}<small>${money(num(d(bd,'spent')))} of ${money(num(d(bd,'budget')))}</small></div>`:''}</article>`}).join('')||empty('No profiles yet.')}</div>`)
 +sec('Care requirements and preferences',X(all,'wp_req','wp_pref','wp_prod','wp_style'),t,6)+note('Nobody has to meet a standard of appearance. Profiles simply record what each person prefers and needs.')
 +linksCard([link('Health and Wellness',6),link('Family Finance',2),link('Measurements',18,8)])},PRIV)

// 2 hygiene
V['w-hygiene']=(s,rs,c)=>mod(1,c,(all,t)=>[[String(X(all,'wh_supply').filter(low).length),'Supplies running low'],[String(X(all,'wh_child').length),'Children learning']],(all,t)=>{
 const col=(l,k)=>`<div class="col"><h6>${l}</h6>${X(all,'wh_routine').filter(r=>d(r,'kind')===k).map(r=>btn(r,`<strong>${esc(d(r,'routine'))}</strong><em>${esc(who(r))}</em>${meter(progress(r),progress(r)>=80?'good':'')}`)).join('')||'<small>—</small>'}</div>`
 return card('Routine board',`<div class="pc-board">${col('Morning','Morning')}${col('Evening','Evening')}${col('Weekly','Weekly')}</div>`)
 +card('Learning to look after themselves',`<div class="pc-ladder">${['Under 6','6 to 9','10 to 12','13 and over'].map(a=>`<div><h6>${a}</h6>${X(all,'wh_child').filter(r=>d(r,'age')===a).map(r=>btn(r,`${av(who(r))}<span>${esc(d(r,'skill'))}<em>helped by ${esc(d(r,'helper'))}</em></span>`)).join('')||'<small>—</small>'}</div>`).join('')}</div>`)
 +card('Supplies',`<div class="wbvr">${X(all,'wh_supply').map(r=>`<div><span>${esc(d(r,'item'))}</span>${meter(pct(num(d(r,'qty')),(num(d(r,'min'))||1)*2),low(r)?'bad':'good')}<b>${num(d(r,'qty'))} · keep ${num(d(r,'min'))}</b></div>`).join('')||empty('No supplies recorded.')}</div>`)
 +sec('Oral, bath, hand and foot care',X(all,'wh_oral','wh_bath','wh_hand','wh_men','wh_fem'),t,8)+sec('Replenishment reminders',X(all,'wh_remind'),t,4)+sec('Hygiene education',X(all,'wh_edu'),t,4)
 +linksCard([link('Health and Wellness',6),link('Household Operations',3),link('ORCHARD: children’s hygiene education',18,13)])},PRIV)

// 3 skincare
V['w-skin']=(s,rs,c)=>mod(2,c,(all,t)=>{const inv=X(all,'ws_inv','ws_expiry');return [[String(inv.filter(r=>daysLeft(r,t)!==null&&daysLeft(r,t)<=45).length),'Products expiring soon'],[String(upcoming(X(all,'ws_derm'),t,120).length),'Dermatology visits ahead']]},(all,t)=>{
 const rt=p=>X(all,'ws_routine').filter(r=>d(r,'part')===p)
 return card('Morning and evening',`<div class="pc-two">${['Morning','Evening'].map(p=>`<div class="${p==='Morning'?'am':'pm'}"><h6>${p}</h6>${rt(p).map(r=>`${btn(r,`<strong>${esc(who(r))} · ${esc(d(r,'skintype'))} skin</strong>`)}<ul>${steps(d(r,'steps')||'').map(x=>`<li class="${x.done?'on':''}">${esc(x.text||x.label||'')}</li>`).join('')}</ul>`).join('')||'<small>No routine yet.</small>'}</div>`).join('')}</div>`)
 +card('On the shelf',`<div class="pc-shelf">${X(all,'ws_inv','ws_expiry').sort(byDate).map(r=>`<div>${btn(r,`<strong>${esc(d(r,'product'))}</strong><em>${esc(d(r,'brand')||d(r,'kind')||'')} · ${esc(who(r))}</em>`)}${expPill(r,t)}</div>`).join('')||empty('No products yet.')}</div>`)
 +card('What suits my skin',`<div class="pc-verd">${X(all,'ws_suit').map(r=>`<span class="${d(r,'verdict')==='Suits me'?'ok':d(r,'verdict')==='Not for me'?'bad':''}">${esc(d(r,'product'))}<small>${esc(d(r,'verdict'))}</small></span>`).join('')||empty('Nothing rated.')}</div>`)
 +sec('Concerns and sensitivities',X(all,'ws_concern'),t,4)+sec('Usage instructions',X(all,'ws_usage','ws_face'),t,5)+sec('Seasonal routines',X(all,'ws_season'),t,3)+sec('Dermatology appointments',upcoming(X(all,'ws_derm'),t,200),t,3,'None booked.')
 +(isParent(c)?sec('Skincare spending',paid(all,'ws_spend'),t,3):'')+linksCard([link('Health and Wellness',6),link('Family Finance',2),link('Calendar',8)])},PRIV)

// 4 hair
V['w-hair']=(s,rs,c)=>mod(3,c,(all,t)=>[[String(upcoming(X(all,'wr_cut','wr_salon'),t,45).length),'Appointments in 45 days'],[String(X(all,'wr_protect').filter(r=>d(r,'stage')==='Installed').length),'Protective styles in'],[String(X(all,'wr_inv').filter(low).length),'Products to restock']],(all,t)=>{
 const days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']
 return card('Wash days',`<div class="pc-week">${days.map(x=>`<div><h6>${x.slice(0,3)}</h6>${X(all,'wr_wash').filter(r=>d(r,'day')===x).map(r=>btn(r,`${av(who(r))}<small>${esc(d(r,'often'))}</small>`)).join('')}</div>`).join('')}</div>`)
 +card('Protective styles',`<div class="wbvr">${X(all,'wr_protect').map(r=>{const w=num(d(r,'weeks'))||1,start=r.date,done=d(r,'stage')==='Installed'&&start?Math.min(100,pct(diff(t,start),w*7)):0;return `<div><span>${esc(who(r))}: ${esc(d(r,'style'))}</span>${meter(d(r,'stage')==='Installed'?done:0,done>85?'warn':'good')}<b>${esc(d(r,'stage'))}${d(r,'stage')==='Installed'&&start?' · take down '+fd(new Date(+new Date(start+'T12:00:00')+w*7*864e5).toISOString().slice(0,10)):''}</b></div>`}).join('')||empty('None planned.')}</div>`)
 +card('Hair profiles',`<div class="pc-people slim">${X(all,'wr_profile').map(r=>`<article>${av(who(r))}<h5>${esc(who(r))}</h5><div class="chips"><span>${esc(d(r,'type'))}</span><span>${esc(d(r,'texture'))}</span><span>${esc(d(r,'porosity'))} porosity</span></div></article>`).join('')||empty('None yet.')}</div>`)
 +sec('Cuts, salon visits and children’s hair',upcoming(X(all,'wr_cut','wr_salon','wr_child'),t,90),t,6,'Nothing planned.')+sec('Treatments and preferred styles',X(all,'wr_treat','wr_pref'),t,5)+sec('Products and equipment',X(all,'wr_inv','wr_equip'),t,6)
 +(isParent(c)?sec('Haircare spending',paid(all,'wr_spend'),t,3):'')+linksCard([link('Providers',18,12),link('Calendar',8),link('Family Finance',2)])})

// 5 grooming
V['w-grooming']=(s,rs,c)=>mod(4,c,(all,t)=>[[String(upcoming(X(all,'wg_nails','wg_pedi','wg_beauty'),t,45).length),'Treatments in 45 days'],[String(X(all,'wg_makeup','wg_expiry').filter(r=>daysLeft(r,t)!==null&&daysLeft(r,t)<=30).length),'Beauty items to replace']],(all,t)=>{
 return card('Fragrance wardrobe',`<div class="pc-scents">${X(all,'wg_fragrance').map(r=>btn(r,`<b>${esc(d(r,'fragrance'))}</b><em>${esc(d(r,'brand'))} · ${num(d(r,'size'))} ml</em><small>${esc(who(r))} · ${esc(d(r,'occasion'))}</small>`)).join('')||empty('No fragrances.')}</div>`)
 +card('Makeup and beauty shelf',`<div class="pc-shelf">${X(all,'wg_makeup','wg_expiry').sort(byDate).map(r=>`<div>${btn(r,`<strong>${esc(d(r,'product'))}</strong><em>${esc(who(r))}</em>`)}${expPill(r,t)}</div>`).join('')||empty('None.')}</div>`)
 +sec('Nails, feet and beauty treatments',upcoming(X(all,'wg_nails','wg_pedi','wg_beauty'),t,120),t,6,'Nothing booked.')+sec('Beard and facial hair',X(all,'wg_beard'),t,3)+sec('Grooming schedules',X(all,'wg_sched'),t,4)+sec('Equipment',X(all,'wg_equip'),t,4)
 +(isParent(c)?sec('Beauty and grooming spending',paid(all,'wg_spend'),t,3):'')+linksCard([link('Providers',18,12),link('Products',18,11),link('Calendar',8)])})

// 6 self-care
V['w-selfcare']=(s,rs,c)=>mod(5,c,(all,t)=>[[String(upcoming(X(all,'wl_spa','wl_reflect','wl_detox','wl_retreat'),t,30).length),'Rest in the next 30 days']],(all,t)=>{
 const plan=X(all,'wl_plan')
 return card('Time for me',`<div class="pc-calm">${plan.map(r=>btn(r,`<q>${esc(d(r,'plan'))}</q><em>${esc(who(r))} · ${esc(d(r,'often'))}</em>`)).join('')||empty('No plans yet.')}</div>`)
 +sec('Coming up',upcoming(X(all,'wl_spa','wl_reflect','wl_detox','wl_retreat'),t,120),t,6,'Nothing planned. That is allowed too.')
 +card('Gentle goals',`<div class="wbvr">${X(all,'wl_goal').map(r=>`<div><span>${esc(d(r,'goal'))}</span>${meter(pct(num(d(r,'done')),num(d(r,'target'))||1))}<b>${num(d(r,'done'))} of ${num(d(r,'target'))} ${esc(d(r,'unit'))}</b></div>`).join('')||empty('No goals.')}</div>`)
 +sec('Rest, leisure and reminders',X(all,'wl_rest','wl_leisure','wl_remind'),t,6)+sec('Wish list',X(all,'wl_wish'),t,4)+(isParent(c)?sec('Self-care spending',paid(all,'wl_spend'),t,3):'')
 +note('Self-care is not a performance. If you are struggling with your mood or health, Health and Wellness is the place to reach out.')+linksCard([link('Health and Wellness',6),link('Calendar',8),link('Family Finance',2)])},PRIV)

// 7 wardrobe
V['w-wardrobe']=(s,rs,c)=>mod(6,c,(all,t)=>{const w=X(all,...WARD);return [[String(w.length),'Pieces'],[isParent(c)?money(sum(w,r=>num(d(r,'price')))):'—','Purchase value'],[String(w.filter(r=>d(r,'condition')==='Worn').length),'Worn out']]},(all,t)=>{
 const w=X(all,...WARD),people=[...groupBy(w,who)]
 return card('Closets',`<div class="pc-closets">${people.map(([p,a])=>`<div><h5>${av(p)} ${esc(p)} <small>${a.length} pieces</small></h5><div class="pc-items">${a.map(r=>btn(r,`${thumb(r)}${dot(d(r,'colour'))}<strong>${esc(d(r,'item'))}</strong><em>${esc([d(r,'kind'),d(r,'size'),d(r,'brand')].filter(Boolean).join(' · '))}</em>`,d(r,'condition')==='Worn'?'warn':'')).join('')}</div></div>`).join('')||empty('No wardrobe yet.')}</div>`)
 +card('What is in the wardrobe',`<div class="wbvr">${WARD.map(k=>[k,X(all,k).length]).filter(x=>x[1]).map(([k,n])=>`<div><span>${esc(specLabel(k))}</span>${meter(pct(n,w.length))}<b>${n}</b></div>`).join('')}</div>`)
 +card('Condition',`<div class="pc-cond">${['Excellent','Good','Fair','Worn'].map(k=>`<span class="c-${k.toLowerCase()}"><b>${w.filter(r=>d(r,'condition')===k).length}</b>${k}</span>`).join('')}</div>`)
 +sec('Valuable items (jewellery, watches, bags)',X(all,'ww_jewel','ww_bags'),t,4)+sec('Traditional and occasion wear',X(all,'ww_trad','ww_occasion'),t,4)
 +note('Photographs are recorded by file name. Undergarments are private to each person.')+linksCard([link('Property and Assets',4),link('Culture: traditional attire',17,9),link('Travel: packing',16,6)])})
const LBL={ww_clothing:'Clothing',ww_foot:'Footwear',ww_bags:'Bags',ww_jewel:'Jewellery and watches',ww_belts:'Belts and accessories',ww_under:'Undergarments',ww_sleep:'Sleepwear',ww_sport:'Sportswear',ww_trad:'Traditional attire',ww_formal:'Formal wear',ww_season:'Seasonal',ww_occasion:'Occasion wear'}
const specLabel=k=>LBL[k]||k

// 8 style, with a drag-and-drop outfit builder (a preview that is not saved)
const slotOf=r=>{const k=fm(r),t=d(r,'kind')||'';return k==='ww_foot'?'Shoes':['ww_bags','ww_jewel','ww_belts'].includes(k)?'Accessory':/Dress|Skirt|Trousers/.test(t)?'Bottom or dress':'Top'}
V['w-style']=(s,rs,c)=>mod(7,c,(all,t)=>[[String(upcoming(X(all,'wo_cal','wo_work','wo_church','wo_special','wo_family'),t,60).length),'Outfits to plan'],[String(X(all,'wo_fav').length),'Favourites']],(all,t)=>{
 const mine=X(all,'ww_clothing','ww_foot','ww_bags','ww_jewel','ww_belts','ww_formal','ww_trad','ww_occasion').filter(r=>sameN(who(r),c.viewer))
 return card('Outfit builder',`<div class="pc-builder"><p class="wnote">Drag a piece onto a slot, or tap it, to try a look, then save it as an outfit.</p><div class="pc-slots">${['Top','Bottom or dress','Shoes','Accessory'].map(sl=>`<div class="pc-slot" data-slot="${sl}"><h6>${sl}</h6><b>Drop here</b></div>`).join('')}</div><div class="pc-save"><button type="button" class="pc-savebtn">Save this outfit</button><small>Opens a new outfit record with these pieces filled in.</small></div><div class="pc-pieces">${mine.map(r=>`<span class="pc-chip" draggable="true" data-n="${esc(d(r,'item'))}" data-s="${slotOf(r)}">${thumb(r)}${dot(d(r,'colour'))}${esc(d(r,'item'))}</span>`).join('')||'<small>Add wardrobe items to start building looks.</small>'}</div></div>`)
 +card('Outfit calendar',`<div class="cu-cal">${upcoming(X(all,'wo_cal','wo_work','wo_church','wo_special','wo_family'),t,120).map(r=>`<div>${btn(r,`<time>${esc(fd(r.date))}</time><strong>${esc(d(r,'outfit')||r.title)}</strong><em>${esc(d(r,'occasion')||d(r,'service')||d(r,'dress')||'')}</em>`)}</div>`).join('')||empty('No outfits planned.')}</div>`)
 +card('Colour palette',`<div class="pc-pal">${X(all,'wo_colour').map(r=>`<div>${esc(who(r))}${String(d(r,'palette')).split(/,\s*/).map(x=>dot(x)+esc(x)).join(' ')}</div>`).join('')||empty('No palettes yet.')}</div>`)
 +card('Vacation and seasonal',`<div class="wbvr">${X(all,'wo_vac').map(r=>`<div><span>${esc(d(r,'trip'))} wardrobe</span>${meter(progress(r))}<b>${progress(r)}%</b></div>`).join('')||empty('None.')}</div>`)
 +sec('Favourites and combinations',X(all,'wo_fav','wo_combo','wo_outfit'),t,6)+sec('Inspiration and seasons',X(all,'wo_inspo','wo_season','wo_casual'),t,5)+sec('Style profiles',X(all,'wo_profile'),t,3)
 +linksCard([link('Hospitality: events',15),link('Culture: matching outfits',17,9),link('Travel: packing',16,6),link('Calendar',8)])})
document.addEventListener('dragstart',e=>{const c=e.target.closest?.('.pc-chip');if(c)e.dataTransfer.setData('text/plain',c.dataset.n+'|'+c.dataset.s)})
document.addEventListener('dragover',e=>{if(e.target.closest?.('.pc-slot'))e.preventDefault()})
document.addEventListener('drop',e=>{const sl=e.target.closest?.('.pc-slot');if(!sl)return;e.preventDefault();const [n]=(e.dataTransfer.getData('text/plain')||'').split('|');if(n)sl.querySelector('b').textContent=n})
document.addEventListener('click',e=>{const sv=e.target.closest?.('.pc-savebtn');if(sv){const b=sv.closest('.pc-builder'),g=k=>b.querySelector(`.pc-slot[data-slot="${k}"] b`)?.textContent.replace('Drop here','')||'';window.cklanPrefill={m:7,title:'New look',data:{outfit:'New look',top:g('Top'),bottom:g('Bottom or dress'),shoes:g('Shoes'),accessories:g('Accessory')}};const x=document.createElement('button');x.dataset.act='new';x.dataset.id='2';x.hidden=true;b.append(x);x.click();x.remove();return}
 const c=e.target.closest?.('.pc-chip');if(!c)return;const b=c.closest('.pc-builder'),sl=[...b.querySelectorAll('.pc-slot')].find(x=>x.dataset.slot===c.dataset.s);if(sl)sl.querySelector('b').textContent=c.dataset.n})

// 9 measurements
V['w-measure']=(s,rs,c)=>mod(8,c,(all,t)=>[[String(X(all,'wm_body','wm_tailor').length),'Measurement sheets'],[String(X(all,'wm_alter').filter(open).length),'Alterations pending'],[String(X(all,'wm_child').filter(r=>d(r,'stage')==='Needs new clothes').length),'Children needing new sizes']],(all,t)=>{
 const body=X(all,'wm_body')
 return card('Measurement sheets',`<div class="pc-sheets">${body.map(r=>`<article>${btn(r,`${av(who(r))}<strong>${esc(who(r))}</strong><em>measured ${esc(fd(r.date))}</em>`)}<dl>${[['height','Height'],['chest','Chest'],['waist','Waist'],['hips','Hips'],['inseam','Inseam']].filter(([k])=>d(r,k)).map(([k,l])=>`<div><dt>${l}</dt><dd>${esc(d(r,k))} cm</dd></div>`).join('')}</dl></article>`).join('')||empty('No measurements yet.')}</div>`)
 +card('Sizes at a glance',`<div class="pc-sizes">${X(all,'wm_size','wm_shoe','wm_brand').map(r=>btn(r,`<b>${esc(who(r))}</b><span>${esc(d(r,'top')?'Top '+d(r,'top')+' · Bottom '+d(r,'bottom'):d(r,'size')?(d(r,'brand')||'Shoe')+' '+d(r,'size'):'')}</span><em>${esc(d(r,'fit')||d(r,'width')||'')}</em>`)).join('')||empty('None.')}</div>`)
 +card('Growing up',`<div class="tv-tl">${X(all,'wm_child','wm_history').sort((a,b)=>b.time-a.time).map(r=>btn(r,`<time>${esc(fd(r.date))}</time><span>${esc(who(r))}: ${esc(d(r,'what')||d(r,'child')+' '+d(r,'old')+' → '+d(r,'new'))}<em>${esc(d(r,'from')?d(r,'from')+' → '+d(r,'to'):d(r,'stage')||'')}</em></span>`)).join('')||empty('No changes recorded.')}</div><p class="wnote">Children’s growth records live in ORCHARD. This module only holds clothing sizes.</p><p><a class="wlink" href="https://orchard-iota-blue.vercel.app" target="_blank" rel="noopener">Open ORCHARD ↗</a></p>`)
 +sec('Alterations and custom orders',X(all,'wm_alter','wm_custom'),t,5)+sec('Tailoring and fit preferences',X(all,'wm_tailor','wm_fit'),t,4)
 +linksCard([link('Procurement',18,10),link('Providers: tailors',18,12),link('Health and Wellness',6)])},'Measurements are private. Only the person and, for children, their parents can see them.')

// 10 organisation
V['w-organise']=(s,rs,c)=>mod(9,c,(all,t)=>{const mt=X(all,'wz_dry','wz_repair','wz_shoe','wz_bag','wz_jewel').filter(open);return [[String(mt.length),'Care tasks open'],[String(upcoming(X(all,'wz_declutter'),t,90).length),'Declutters ahead']]},(all,t)=>{
 const stages=[['Needed','To do',['Needed','Needs repair','To drop off']],['In hand','Away being cared for',['At tailor','At cleaner']],['Done','Finished',['Done','Repaired','Collected']]]
 const mt=X(all,'wz_dry','wz_repair','wz_shoe','wz_bag','wz_jewel')
 return card('Care pipeline',`<div class="pc-board">${stages.map(([k,l,v])=>`<div class="col"><h6>${l}</h6>${mt.filter(r=>v.includes(d(r,'stage'))).map(r=>btn(r,`<strong>${esc(d(r,'item'))}</strong><em>${esc(fm(r).replace('wz_',''))} · ${r.date?esc(fd(r.date)):''}</em>`)).join('')||'<small>—</small>'}</div>`).join('')}</div>`)
 +card('Where things live',`<div class="pc-homes">${X(all,'wz_closet','wz_storage').map(r=>btn(r,`<strong>${esc(d(r,'area')||d(r,'location'))}</strong><em>${esc(d(r,'layout')||d(r,'holds'))}</em>`)).join('')||empty('No storage mapped.')}</div>`)
 +card('Declutter',`<div class="wbvr">${X(all,'wz_declutter').map(r=>`<div><span>${esc(d(r,'area'))}</span>${meter(progress(r))}<b>${progress(r)}%</b></div>`).join('')||empty('None.')}</div>`)
 +sec('Laundry and ironing (who does what)',X(all,'wz_laundry','wz_iron'),t,6)+sec('Seasonal rotation',X(all,'wz_rotate'),t,3)+sec('Condition and care instructions',X(all,'wz_cond','wz_instr'),t,5)
 +linksCard([link('Household Operations: laundry',3),link('Human Resources: household staff',9),link('Calendar',8)])})

// 11 procurement
V['w-procure']=(s,rs,c)=>mod(10,c,(all,t)=>[[String(X(all,'wq_wish','wq_shop','wq_work','wq_special','wq_child','wq_uniform').filter(open).length),'Things to buy'],[String(X(all,'wq_tailor').filter(open).length),'Tailoring orders'],[String(X(all,'wq_return').filter(open).length),'Returns open']],(all,t)=>{
 const lists=X(all,'wq_wish','wq_shop','wq_work','wq_special','wq_child','wq_uniform','wq_gap','wq_season')
 const cols=[['Idea',['Wish','Identified','Planning','Planned']],['Needed',['To buy','Needed','Shopping']],['On the way',['Ordered']],['Have it',['Bought','Collected','Delivered','Filled','Done','Passed on']]]
 return card('Shopping board',`<div class="pc-board four">${cols.map(([l,v])=>`<div class="col"><h6>${l}</h6>${lists.filter(r=>v.includes(d(r,'stage'))).map(r=>btn(r,`<strong>${esc(d(r,'item')||d(r,'gap')||d(r,'items')||r.title)}</strong><em>${esc(d(r,'for')||d(r,'child')||d(r,'member')||who(r))}${d(r,'price')?' · '+money(num(d(r,'price'))):''}</em>`)).join('')||'<small>—</small>'}</div>`).join('')}</div>`)
 +card('Essentials',`<div class="wbvr">${X(all,'wq_essential').map(r=>`<div><span>${esc(d(r,'item'))}</span>${meter(pct(num(d(r,'qty')),num(d(r,'min'))||1),num(d(r,'qty'))<num(d(r,'min'))?'bad':'good')}<b>${num(d(r,'qty'))} of ${num(d(r,'min'))}</b></div>`).join('')||empty('None.')}</div>`)
 +card('Made-to-measure',`<div class="pc-steps">${X(all,'wq_tailor').map(r=>{const o=['Measured','Cutting','Fitting','Ready','Collected'],i=o.indexOf(d(r,'stage'));return `<div>${btn(r,`<strong>${esc(d(r,'garment'))}</strong><em>${esc(d(r,'tailor'))}</em>`)}<ol>${o.map((x,k)=>`<li class="${k<=i?'on':''}">${x}</li>`).join('')}</ol></div>`}).join('')||empty('No orders.')}</div>`)
 +sec('Returns and exchanges',X(all,'wq_return'),t,4)+sec('Replacement schedule',X(all,'wq_replace'),t,4)+(isParent(c)?sec('Recent purchases',[...paid(all,'wq_track'),...X(all,'wq_history')],t,5):'')
 +linksCard([link('Family Finance',2),link('Education: school uniforms',3),link('Calendar',8)])})

// 12 products
V['w-products']=(s,rs,c)=>mod(11,c,(all,t)=>{const p=X(all,...PRODS);return [[String(p.length),'Products'],[String(p.filter(low).length),'Running low'],[String(p.filter(r=>daysLeft(r,t)!==null&&daysLeft(r,t)<=30).length),'Expiring within 30 days']]},(all,t)=>{
 const p=X(all,...PRODS)
 return card('Reorder soon',`<div class="wbvr">${p.filter(low).map(r=>`<div><span>${esc(d(r,'product'))}</span>${meter(pct(num(d(r,'qty')),num(d(r,'min'))||1),'bad')}<b>${num(d(r,'qty'))} left · keep ${num(d(r,'min'))}</b></div>`).join('')||empty('Everything is stocked.')}</div>`)
 +card('Expiry runway',`<div class="pc-shelf">${p.filter(r=>r.date).sort(byDate).slice(0,10).map(r=>`<div>${btn(r,`<strong>${esc(d(r,'product'))}</strong><em>${esc(d(r,'kind'))} · ${esc(d(r,'place'))}</em>`)}${expPill(r,t)}</div>`).join('')||empty('No dates recorded.')}</div>`)
 +card('The cabinet',`<div class="pc-cab">${PRODS.map(k=>[k,X(all,k)]).filter(x=>x[1].length).map(([k,a])=>`<div><h6>${k.replace('wi_','').replace(/^./,x=>x.toUpperCase())}</h6>${a.map(r=>btn(r,`${esc(d(r,'product'))} <small>×${num(d(r,'qty'))}</small>`,low(r)?'warn':'')).join('')}</div>`).join('')}</div>`)
 +sec('Minimums and reminders',X(all,'wi_min','wi_remind'),t,5)+sec('Alternatives and purchase history',X(all,'wi_alt','wi_hist'),t,5)
 +note('Feminine hygiene products are private to the person they are for.')+linksCard([link('Household Operations: inventory',3),link('Family Finance',2),link('Health and Wellness',6)])})

// 13 providers
V['w-providers']=(s,rs,c)=>mod(12,c,(all,t)=>[[String(X(all,...PROVS).length),'Providers'],[String(upcoming(X(all,'wv_appt',...APPTS),t,30).length),'Appointments in 30 days']],(all,t)=>{
 const pv=X(all,...PROVS)
 return card('Address book',`<div class="pc-book">${pv.map(r=>btn(r,`${av(d(r,'business'))}<span><strong>${esc(d(r,'business'))}</strong><em>${esc(fm(r).replace('wv_',''))} · ${esc(d(r,'area'))}</em><small>${esc(d(r,'contact'))} · ${esc(d(r,'phone'))}</small><small>Prefers: ${esc(d(r,'prefers'))}</small></span>`)).join('')||empty('No providers yet.')}</div>`)
 +sec('Appointments',upcoming(X(all,...APPTS),t,120),t,8,'Nothing booked.')+sec('History and preferences',X(all,'wv_hist','wv_contact'),t,5)
 +(isParent(c)?card('Spend by provider',`<div class="wbvr">${[...groupBy(paid(all,'wv_price','wr_spend','wg_spend'),r=>d(r,'payee')||'Other')].map(([k,a])=>`<div><span>${esc(k)}</span><b>${money(sum(a,r=>num(d(r,'amount'))))}</b></div>`).join('')||''}</div>`||''):'')
 +linksCard([link('Household Human Resources',9),link('Calendar',8),link('Family Finance',2)])})

// 14 spend
V['w-spend']=(s,rs,c)=>mod(13,c,(all,t)=>{const mo=paid(all).filter(r=>(r.date||'').slice(0,7)===t.slice(0,7));return [[money(sum(mo,r=>num(d(r,'amount')))),'Spent this month'],[String(X(all,'wx_indiv','wx_house','wx_cloth','wx_season').filter(r=>num(d(r,'spent'))>num(d(r,'budget'))).length),'Budgets over']]},(all,t)=>{
 const bud=X(all,'wx_indiv','wx_house','wx_cloth','wx_season','wp_budget')
 return card('Budget against actual',`<div class="wbvr">${bud.map(r=>{const b=num(d(r,'budget')),a=num(d(r,'spent'));return `<div><span>${esc(d(r,'item'))}</span>${meter(pct(a,b||1),a>b?'bad':a>b*.85?'warn':'good')}<b>${money(a)} of ${money(b)}</b></div>`}).join('')||empty('No budgets.')}</div>`)
 +card('Where the money goes',`<div class="wbvr">${[...groupBy(paid(all),r=>d(r,'item')?fm(r).replace(/^w[a-z]_?/,'').toUpperCase().slice(0,0)+(LBLP[fm(r)]||'Other'):'Other')].map(([k,a])=>`<div><span>${esc(k)}</span><b>${money(sum(a,r=>num(d(r,'amount'))))}</b></div>`).join('')||empty('No payments yet.')}</div><p class="wnote">Payments marked Paid are added to Family Financial Management automatically.</p>`)
 +sec('Recent payments',paid(all).sort((a,b)=>b.time-a.time),t,8)+sec('Reports',X(all,'wx_report','wx_bva'),t,3)
 +linksCard([link('Family Finance',2),link('Procurement',18,10)])},'Budgets and payments are visible to parents and to the person they belong to.')
const LBLP={ws_spend:'Skincare',wr_spend:'Haircare',wg_spend:'Grooming',wl_spend:'Self-care',wq_track:'Clothing',wv_price:'Services',wx_beauty:'Beauty products',wx_hair:'Haircare',wx_skin:'Skincare',wx_service:'Grooming services',wx_jewel:'Jewellery',wx_laundry:'Laundry',wx_tailor:'Tailoring'}

// 15 sustainability
V['w-sustain']=(s,rs,c)=>mod(14,c,(all,t)=>[[String(X(all,'wu_donate').reduce((a,r)=>a+num(d(r,'count')),0)),'Items donated'],[String(X(all,'wu_unused').filter(open).length),'Unworn pieces spotted']],(all,t)=>{
 const cpw=X(all,'wu_cpw').map(r=>({r,v:num(d(r,'wears'))?num(d(r,'price'))/num(d(r,'wears')):num(d(r,'price'))})).sort((a,b)=>a.v-b.v)
 const flow=[['Passed on',X(all,'wu_redist','wu_outgrown').filter(r=>d(r,'stage')==='Passed on').length],['Donated',X(all,'wu_donate').length],['Sold',X(all,'wu_resale').filter(r=>d(r,'stage')==='Sold').length],['Listed',X(all,'wu_resale').filter(r=>d(r,'stage')==='Listed').length],['Recycled',X(all,'wu_recycle').length],['Repaired',X(all,'wu_repair').filter(r=>d(r,'stage')==='Restored').length]]
 const goal=X(all,'wu_goal')[0]
 return card('Where clothes go next',`<div class="pc-flow">${flow.map(([k,n])=>`<span><b>${n}</b>${k}</span>`).join('')}</div>`)
 +card('Cost per wear',`<div class="wbvr">${cpw.map(({r,v})=>`<div><span>${esc(d(r,'item'))}</span>${meter(Math.min(100,100-Math.min(100,v*5)),v<=10?'good':'warn')}<b>${money(Math.round(v*100)/100)} per wear · ${num(d(r,'wears'))} wears</b></div>`).join('')||empty('No data yet.')}</div>`)
 +(goal?card('Sustainable buying goal',`<div class="cu-chal">${ring(pct(num(d(goal,'done')),num(d(goal,'target'))||1),pct(num(d(goal,'done')),num(d(goal,'target'))||1)+'%')}<span><strong>${esc(d(goal,'goal'))}</strong><em>${num(d(goal,'done'))} of ${num(d(goal,'target'))} ${esc(d(goal,'unit'))}</em></span></div>`):'')
 +sec('Outgrown and passed down',X(all,'wu_outgrown','wu_redist'),t,6)+sec('Unused and under-worn',X(all,'wu_unused','wu_util'),t,5)+sec('Repairs and resale',X(all,'wu_repair','wu_resale'),t,5)+sec('Disposal history',X(all,'wu_disposal','wu_donate','wu_recycle'),t,5)
 +linksCard([link('Procurement',18,10),link('Wardrobe',18,6),link('Giving',2)])})

// 16 dashboard
V['w-dashboard']=(s,rs,c)=>{const all=A(c),t=c.today,isP=isParent(c),mo=paid(all).filter(r=>(r.date||'').slice(0,7)===t.slice(0,7)),w=X(all,...WARD)
 const prods=X(all,...PRODS)
 return tiles([[String(upcoming(X(all,...APPTS),t,30).length),'Grooming appointments (30 days)'],[String(prods.filter(low).length),'Products to replenish'],[String(prods.filter(r=>daysLeft(r,t)!==null&&daysLeft(r,t)<=30).length),'Products expiring'],[String(w.length),'Wardrobe pieces']])
 +(isP?tiles([[money(sum(mo,r=>num(d(r,'amount')))),'Personal care spent this month']]):'')
 +sec('Upcoming grooming appointments',upcoming(X(all,...APPTS),t,60),t,6,'None in the next 60 days.')+sec('Scheduled personal care routines',X(all,'wh_routine','ws_routine','wg_sched').filter(open),t,5)
 +sec('Upcoming self-care activities',upcoming(X(all,'wl_spa','wl_reflect','wl_detox','wl_retreat'),t,90),t,4)+sec('Products requiring replenishment',prods.filter(low),t,5,'Everything is stocked.')
 +sec('Expiring beauty and grooming products',prods.filter(r=>daysLeft(r,t)!==null&&daysLeft(r,t)<=60).sort(byDate),t,5,'Nothing is about to expire.')
 +card('Wardrobe inventories',`<div class="wbvr">${[...groupBy(w,who)].map(([p,a])=>`<div><span>${esc(p)}</span>${meter(pct(a.length,w.length||1))}<b>${a.length} pieces</b></div>`).join('')||empty('No wardrobe yet.')}</div>`)
 +sec('Upcoming outfit requirements',upcoming(X(all,'wo_cal','wo_work','wo_church','wo_special','wo_family'),t,60),t,5)+sec('Clothing and footwear wish lists',X(all,'wq_wish').filter(open),t,4)
 +sec('Children’s clothing replacement requirements',X(all,'wq_child','wq_uniform').filter(open),t,4)+sec('Pending tailoring and alteration orders',X(all,'wq_tailor','wm_alter').filter(open),t,4)
 +sec('Clothing requiring maintenance',X(all,'wz_dry','wz_repair','wz_shoe','wz_bag','wz_jewel').filter(open),t,5)
 +(isP?card('Wardrobe budget balances',`<div class="wbvr">${X(all,'wx_cloth','wx_season').map(r=>{const b=num(d(r,'budget')),a=num(d(r,'spent'));return `<div><span>${esc(d(r,'item'))}</span>${meter(pct(a,b||1),a>b?'bad':'good')}<b>${money(b-a)} left</b></div>`}).join('')||''}</div>`||''):'')
 +sec('Upcoming seasonal wardrobe requirements',[...X(all,'wq_season').filter(open),...X(all,'wz_rotate').filter(open)],t,4)
 +linksCard([link('Family Finance',2),link('Household Operations',3),link('Property and Assets',4),link('Health and Wellness',6),link('Calendar',8),link('Human Resources',9),link('Hospitality',15),link('Travel',16),link('Culture',17)])}

const prevModule=hooks.module
hooks.module=(spec,rs,c)=>spec.cat===18?`<div class="wb">${(V[spec.view]||(()=>''))(spec,rs,c)}</div>`:prevModule(spec,rs,c)
