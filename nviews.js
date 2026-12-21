// Food and Nutrition Management: hooks and views for the 20 modules.
// Suggestions never override a recorded allergy. Expiry guidance favours throwing food away. Nothing here monitors body weight or restricts eating.
import {hooks,esc,tiles,card,bars,meter,empty,fd,rel,addDays,groupBy,sum,open,diff,num,monthKey,monthsBack,specOf,d,FM,money,byDate,btn,dateBtn,sameN,note,V,privacyNote} from './finlib.js'
import {steps} from './workbench.js'
import './hviews.js'

const prevStatus=hooks.status,prevMeta=hooks.meta,prevActions=hooks.actions,prevApply=hooks.apply
const GOOD=['Cooked','Done','Prepped','Bought','Delivered','Approved','Accepted','Checked','Added to library','Added','Stock updated','Restocked','Shared','Collected','Confirmed','Attended','Shopped','Accepted by clinician advice','Printed','Cooked together','Matches Health record','Linked','Used']
const BAD=['Skipped','Declined','Cancelled','Late','Discarded']
const FINAL={Cooked:1,Skipped:1,Done:1,Bought:1,Delivered:1,Approved:1,Declined:1,Accepted:1,Checked:1,'Added to library':1,Added:1,'Stock updated':1,Restocked:1,Collected:1,Attended:1,Cancelled:1,Shopped:1,Printed:1,Discarded:1,Used:1,Dismissed:1,Ordered:1,Withdrawn:1,Resolved:1,Cooked:1,Shared:1}
const stageField=spec=>spec.fields.find(f=>f.o&&['stage','state'].includes(f.k))
const isStock=spec=>spec.o?.xk==='stock'
const stockState=(r,t)=>{const q=num(d(r,'qty')),m=d(r,'min'),ex=d(r,'expiry'),fresh=!/^n_pn/.test(FM(r));if(ex){const n=diff(ex,t);if(n<0)return ['Expired · discard','bad'];if(n<=(fresh?3:30))return ['Use by '+fd(ex),'warn']}if(m!==''&&q<=num(m))return [q===0?'Out of stock':'Low stock','bad'];return ['In stock','ok']}

hooks.status=(spec,r,t)=>{
 if(r.category!==7)return prevStatus(spec,r,t)
 if(isStock(spec))return stockState(r,t)
 if(spec.act==='stage'){const sk=stageField(spec);if(sk){const v=d(r,sk.k)||sk.o[0];return [v,GOOD.includes(v)?'ok':BAD.includes(v)?'bad':'warn']}}
 if(FM(r)==='n_fr_temp'){return d(r,'ok')==='No'?['Out of range','bad']:['Safe range','ok']}
 if(/^n_(al|oc_alg)/.test(FM(r))){const v=d(r,'severity');if(v)return [v,v==='Severe'?'bad':v==='Moderate'?'warn':'']}
 return prevStatus(spec,r,t)
}
hooks.meta=(spec,r,t)=>{
 if(r.category!==7)return prevMeta(spec,r,t)
 const skip=new Set(['steps','notes','notes2','detail','summary','method','ingredients','story','menu','prep','plan','suggestion','finding','observation','advice','groups','dishes','items','meals','plan','checks','instructions']),out=[]
 if(isStock(spec))return [d(r,'qty')+(d(r,'unit')?' '+d(r,'unit'):'')+(d(r,'min')!==''?' · keep '+d(r,'min'):''),d(r,'loc'),d(r,'expiry')&&'use by '+fd(d(r,'expiry'))].filter(Boolean).join(' · ')
 for(const f of spec.fields){
  if(out.length>=4)break
  const v=d(r,f.k);if(!v||skip.has(f.k)||f.t==='textarea'||f.k==='stage')continue
  if(f.t==='checklist'){const s=steps(v);if(s.length)out.push(s.filter(x=>x.done).length+' of '+s.length+' steps');continue}
  if(f.t==='money')out.push(f.l+' '+money(v));else if(f.t==='number')out.push(f.l+' '+v);else if(f.t==='date')out.push(f.l+' '+fd(v));else out.push(v)
 }
 if(r.date&&spec.dated&&open(r))out.push(rel(r.date,t));else if(r.date&&!spec.dated)out.push(fd(r.date))
 return out.filter(Boolean).join(' · ')+(r.access==='Together'?' · Shared':' · Private')
}
hooks.actions=(spec,r,t,c)=>{
 if(r.category!==7)return prevActions(spec,r,t,c)
 const a=prevActions(spec,r,t,c).filter(x=>!['ratify','approve','closedec'].includes(x.a))
 if(isStock(spec))a.push({a:'minus',label:'Use one',any:1},{a:'restock',label:'Restock',tone:'go',any:1,ask:{label:'Quantity added',type:'number',value:''}},{a:'binit',label:'Throw away',any:1})
 const mine=c?.viewer&&(sameN(r.owner,c.viewer)||!r.owner)
 if(mine&&r.access!=='Together')a.push({a:'share',label:'Share with the family',tone:'go'})
 if(mine&&r.access==='Together'&&!isStock(spec)&&/^n_(nu|dp_med|al_plan)/.test(spec.form))a.push({a:'unshare',label:'Make private'})
 return a
}
hooks.apply=(spec,r,act,arg,t,c)=>{
 if(r.category!==7)return prevApply(spec,r,act,arg,t,c)
 if(act==='share')return {access:'Together',data:{_sharedOn:t}}
 if(act==='unshare')return {access:'Private',data:{_sharedOn:''}}
 if(act==='restock'){const n=num(arg);if(n<=0)return {error:'Enter how many were added.',data:{}};return {data:{qty:String(num(d(r,'qty'))+n),_restocked:t}}}
 if(act==='binit')return {data:{qty:'0',_discarded:t}}
 const out=prevApply(spec,r,act,arg,t,c)
 if(out&&!out.error&&/^set:stage:/.test(act)){const v=act.split(':').slice(2).join(':');if(FINAL[v])out.status='Complete';else out.status='Active'}
 return out
}

// ---------- helpers ----------
const A=c=>c.everything.filter(r=>r.category===7)
const HLT=c=>c.everything.filter(r=>r.category===6)
const fm=r=>FM(r).replace(/^n_/,'')
const X=(all,...forms)=>all.filter(r=>forms.includes(fm(r)))
const F=(all,...bases)=>all.filter(r=>bases.some(b=>fm(r)===b||fm(r).startsWith(b+'_')))
const ol=(items,fn,n=8)=>items.length?`<div class="wagenda">${items.slice(0,n).map(fn).join('')}</div>`:''
const cnt=(rs,f)=>[...groupBy(rs,f)].map(([k,a])=>[k||'Unspecified',a.length]).sort((a,b)=>b[1]-a[1])
const up=(rs,t)=>rs.filter(r=>open(r)&&r.date&&r.date>=t).sort(byDate)
const recent=rs=>[...rs].sort((a,b)=>(b.date||'').localeCompare(a.date||''))
const sb=(r,sub,cls)=>dateBtn(r,sub,cls)
const sub=(r,...ks)=>ks.map(k=>d(r,k)).filter(Boolean).join(' · ')
const link=(label,id,m)=>`<button data-act="go" data-id="${id}"${m!==undefined?` data-m="${m}"`:''}>${esc(label)}</button>`
const linksCard=(title,items)=>card(title,`<div class="wreports">${items.join('')}</div>`)
const clip=(s,n=100)=>{s=String(s||'');return s.length>n?s.slice(0,n-1)+'…':s}
const amt=r=>num(d(r,'amount'))
const SAFE='Meal ideas and nutrition notes here help you plan. They don’t replace advice from your doctor or dietitian, and they never override a recorded allergy. When in doubt about a food’s safety, throw it out.'
const ORCHARD='https://orchard-iota-blue.vercel.app'
const PN=['pn','pn_gr','pn_fl','pn_can','pn_sp','pn_oil','pn_bev','pn_snk','pn_pre','pn_qty','pn_exp','pn_min']
const FRZ=['fr','fr_pro','fr_meat','fr_fish','fr_dairy','fr_froz','fr_prep','fr_left','fr_bev','fr_qty','fr_loc','fr_dates','fr_freeze','fr_use']
const MPF=['mp','mp_meals','mp_snack','mp_ind','mp_age','mp_cult','mp_diet','mp_season','mp_occ']
const RCF=['rc','rc_trad']
const GLF=['gl','gl_req','gl_cat','gl_qty']
const OCF=['oc','oc_bday','oc_ann','oc_hol','oc_reun','oc_guest','oc_party','oc_rel','oc_cat','oc_diet','oc_alg','oc_menu','oc_serv','oc_proc','oc_sup','oc_bud','oc_arr']
const pantry=a=>X(a,...PN),fridge=a=>X(a,...FRZ)
const stocks=a=>[...pantry(a),...fridge(a),...X(a,'kt_cons')]
const live=(rs,t)=>rs.filter(r=>num(d(r,'qty'))>0&&!(d(r,'expiry')&&diff(d(r,'expiry'),t)<0))
const low=rs=>rs.filter(r=>d(r,'min')!==''&&num(d(r,'qty'))<=num(d(r,'min')))
const expired=(rs,t)=>rs.filter(r=>num(d(r,'qty'))>0&&d(r,'expiry')&&diff(d(r,'expiry'),t)<0)
const nearly=(rs,t,n=3)=>rs.filter(r=>num(d(r,'qty'))>0&&d(r,'expiry')&&diff(d(r,'expiry'),t)>=0&&diff(d(r,'expiry'),t)<=n).sort((a,b)=>d(a,'expiry').localeCompare(d(b,'expiry')))
const worth=rs=>rs.reduce((s,r)=>s+num(d(r,'qty'))*num(d(r,'price')),0)
const ingr=r=>(d(r,'ingredients')||'').split(/[\n,;]+/).map(s=>s.trim().toLowerCase()).filter(Boolean)
const have=(name,all,t)=>live(stocks(all),t).some(s=>{const i=(d(s,'item')||'').toLowerCase();return i&&(name.includes(i)||i.includes(name))})
const missing=(r,all,t)=>ingr(r).filter(i=>!have(i,all,t))
const spendRecs=a=>a.filter(r=>specOf(r)?.o?.fin&&amt(r)&&specOf(r).o.fkind!=='Kitchen')
const FOODSYN={peanuts:['peanut','groundnut'],'tree nuts':['almond','cashew','walnut','hazelnut','pistachio','pecan','tree nut'],milk:['milk','cheese','butter','yoghurt','yogurt','cream'],egg:['egg'],wheat:['wheat','flour','bread','pasta','semolina'],soy:['soy','tofu'],fish:['fish','tilapia','mackerel','salmon','tuna'],shellfish:['prawn','shrimp','crab','lobster','crayfish'],sesame:['sesame','tahini']}
// every food allergy the viewer can see, from this module and from Health and Wellness
export const allergens=c=>{
 const own=F(A(c),'al').filter(r=>['al','al_int','al_cat','al_sev'].includes(fm(r))).map(r=>({who:d(r,'who'),a:(d(r,'allergen')||'').toLowerCase(),g:(d(r,'group')||'').toLowerCase(),sev:d(r,'severity'),kind:d(r,'akind')}))
 const hl=HLT(c).filter(r=>/^h_(hp_all|em_all)$/.test(FM(r))&&(d(r,'akind')===''||d(r,'akind')==='Food')).map(r=>({who:d(r,'who'),a:(d(r,'allergen')||'').toLowerCase(),g:'',sev:d(r,'severity'),kind:'Allergy',health:1}))
 const seen=new Set();return [...own,...hl].filter(x=>x.a&&!seen.has(x.who+x.a)&&seen.add(x.who+x.a))
}
const words=al=>[al.a,...(FOODSYN[al.g]||[]),...(FOODSYN[al.a]||[]),...(al.a.endsWith('s')?[al.a.slice(0,-1)]:[])].filter(w=>w&&w!=='other')
export const conflicts=(text,list)=>{const t=String(text||'').toLowerCase();return list.filter(al=>words(al).some(w=>t.includes(w)))}
const textOf=(r,all)=>{const rec=all.find(x=>RCF.includes(fm(x))&&d(r,'recipe')&&(d(x,'dish')||'').toLowerCase()===d(r,'recipe').toLowerCase());return [d(r,'dish'),d(r,'ingredients'),rec&&d(rec,'ingredients'),rec&&d(rec,'allergens')].filter(Boolean).join(' ')}
const mealAlerts=(all,c,t)=>{const al=allergens(c);return up(X(all,...MPF).filter(r=>d(r,'stage')!=='Skipped'),t).flatMap(r=>{const who=d(r,'scope')==='Individual'?al.filter(a=>sameN(a.who,d(r,'who'))):al;return conflicts(textOf(r,all),who).map(a=>({r,a}))})}
const unsafeRecipe=(r,al)=>conflicts([d(r,'dish'),d(r,'ingredients'),d(r,'allergens')].join(' '),al)
const season=t=>{const m=+t.slice(5,7);return m>=4&&m<=10?'Rainy season':'Dry season'}
const wasteRecs=a=>[...F(a,'wt').filter(r=>!['wt_trend','wt_goal','wt_plan','wt_red','wt_don','wt_comp','wt_rep','wt_rec'].includes(fm(r)))]
const kids=c=>c.people.filter(p=>/child|teen/i.test(p.role)).map(p=>p.name)

// ---------- 1 meal planning ----------
V['n-plan']=(spec,rs,c)=>{
 const all=A(c),t=c.today,mp=X(all,...MPF),wk=mp.filter(r=>r.date>=t&&r.date<=addDays(t,6)),mo=mp.filter(r=>r.date>=t&&r.date<=addDays(t,29)),al=mealAlerts(all,c,t)
 const days=Array.from({length:7},(_,i)=>addDays(t,i))
 const need=[...new Set(wk.filter(r=>d(r,'stage')==='Planned').flatMap(r=>missing(r,all,t)))]
 const bud=X(all,'mp_bud')[0]
 return tiles([[String(wk.length),'Meals this week'],[String(mo.length),'Meals this month'],[String(need.length),'Ingredients to buy',need.length?'warn':'good'],[String(al.length),'Allergy alerts',al.length?'bad':'good'],[money(sum(wk,r=>num(d(r,'cost')))),'Planned cost this week']])
 +(al.length?card('Allergy alerts',ol(al,({r,a})=>sb(r,`${a.who} · ${a.a} may be in ${d(r,'dish')} · change the dish or the ingredients`,'bad'),6)):'')
 +card('This week',`<div class="wboard">${days.map(day=>{const ms=mp.filter(r=>r.date===day&&d(r,'stage')!=='Skipped');return `<div class="wcol"><h6>${fd(day)} <b>${ms.length}</b></h6>${ms.map(r=>btn(r,`${esc(d(r,'meal')||'Meal')}: ${esc(d(r,'dish')||r.title)}`)).join('')||'<span class="wnote">Nothing planned</span>'}</div>`}).join('')}</div>`)
 +card('Ingredients you are missing',need.length?`<p class="wnote">Compared with your pantry, fridge and freezer. Add them to a grocery list.</p><p>${need.slice(0,14).map(esc).join(' · ')}</p>`+link('Open grocery lists',7,6):empty('Everything planned is in stock.'))
 +card('By meal',mo.length?bars(cnt(mo,r=>d(r,'meal')),x=>String(x)):'')
 +card('Rotation and templates',ol([...X(all,'mp_rot'),...X(all,'mp_tpl')],r=>sb(r,sub(r,'rotation','tname','days')),5))
 +card('Cultural and seasonal',ol(X(all,'mp_cult','mp_season','mp_occ'),r=>sb(r,sub(r,'dish','tradition','season','occasion')),5))
 +card('Leftovers to plan',ol(X(all,'mp_left').filter(open),r=>sb(r,sub(r,'leftover','dish','stage')),4))
 +card('Meal planning budget',bud?`<div class="wbvr"><div><span>${esc(d(bud,'period')||'Month')}</span>${meter(num(d(bud,'amount'))?Math.min(100,Math.round(100*num(d(bud,'spent'))/num(d(bud,'amount')))):0)}<b>${money(d(bud,'spent'))} of ${money(d(bud,'amount'))}</b></div></div>`:empty('Set a meal planning budget.'))
 +card('History',ol(recent(X(all,'mp_hist')),r=>sb(r,sub(r,'meal','dish','cook')),4))
 +note(SAFE)
}

// ---------- 2 recipes ----------
V['n-recipes']=(spec,rs,c)=>{
 const all=A(c),t=c.today,rc=X(all,...RCF),al=allergens(c)
 const rated=X(all,'rc_rate'),avg=dish=>{const s=rated.filter(r=>(d(r,'dish')||'').toLowerCase()===(d(dish,'dish')||'').toLowerCase());return s.length?(sum(s,r=>num(d(r,'stars')))/s.length).toFixed(1):''}
 return tiles([[String(rc.length),'Recipes'],[String(rc.filter(r=>d(r,'trad')==='Yes').length),'Family traditional'],[String(rc.filter(r=>d(r,'fav')==='Yes').length+X(all,'rc_fav').length),'Favourites'],[String(rc.filter(r=>unsafeRecipe(r,al).length).length),'Contain a family allergen',rc.some(r=>unsafeRecipe(r,al).length)?'warn':'good'],[String(X(all,'rc_contrib').filter(open).length),'Contributions in review']])
 +card('Recipes',ol(rc,r=>{const bad=unsafeRecipe(r,al);return sb(r,`${d(r,'dish')} · ${d(r,'rcat')} · ${(num(d(r,'prep'))+num(d(r,'cook')))} min · ${d(r,'level')}${avg(r)?' · ★ '+avg(r):''}${bad.length?' · contains '+[...new Set(bad.map(b=>b.a))].join(', ')+' ('+[...new Set(bad.map(b=>b.who))].join(', ')+')':''}`,bad.length?'warn':'')},10)||empty('Add your first recipe.'))
 +card('Traditional and generational',ol([...rc.filter(r=>d(r,'trad')==='Yes'),...X(all,'rc_gen')],r=>sb(r,sub(r,'dish','generation','source','keeper')),6))
 +card('By category',rc.length?bars(cnt(rc,r=>d(r,'rcat')),x=>String(x)):'')
 +card('Difficulty',rc.length?bars(cnt(rc,r=>d(r,'level')),x=>String(x)):'')
 +card('Favourites',ol([...X(all,'rc_fav'),...rc.filter(r=>d(r,'fav')==='Yes')],r=>sb(r,sub(r,'dish','by','why')),6))
 +card('Ratings and feedback',ol(recent(rated),r=>sb(r,sub(r,'dish','by')+' · '+'★'.repeat(num(d(r,'stars')))+' '+clip(d(r,'feedback'),50)),5))
 +card('Substitutions',ol(X(all,'rc_sub'),r=>sb(r,sub(r,'dish','ingredient')+' → '+d(r,'swap')+' · '+d(r,'reason')),5))
 +card('Cost estimates',ol(X(all,'rc_cost'),r=>sb(r,sub(r,'dish')+' · '+money(d(r,'total'))+' for '+d(r,'serves')),4))
 +card('Imports and contributions',ol([...X(all,'rc_imp'),...X(all,'rc_contrib')],r=>sb(r,sub(r,'dish','by','source','stage')),5))
 +card('Portion adjustment',ol(X(all,'rc_serv'),r=>sb(r,sub(r,'dish')+' · '+d(r,'base')+' → '+d(r,'want')+' servings · ×'+d(r,'factor')),3))
 +note(SAFE)
}

// ---------- 3 dietary preferences ----------
V['n-prefs']=(spec,rs,c)=>{
 const all=A(c),dp=X(all,'dp'),res=X(all,'dp_res','dp_rel','dp_veg','dp_med','dp_cul')
 return tiles([[String(dp.length),'Dietary profiles'],[String(res.length),'Restrictions and requirements'],[String(X(all,'dp_fav').length),'Favourites noted'],[String(X(all,'dp_dis').length),'Dislikes noted'],[String(X(all,'dp_upd').length),'Updates']])
 +card('People',ol(dp,r=>sb(r,sub(r,'who','diet','likes')+(d(r,'dislikes')?' · avoids '+d(r,'dislikes'):'')),8)||empty('Add a dietary profile for each person.'))
 +card('Restrictions',ol(res,r=>sb(r,sub(r,'who','restriction','requirement','diet','style','practice','when','reason')),8))
 +card('Favourites',ol([...X(all,'dp_fav'),...X(all,'dp_ing'),...X(all,'dp_cui')],r=>sb(r,sub(r,'who','food','meal','ingredient','cuisine')),6))
 +card('Dislikes',ol(X(all,'dp_dis'),r=>sb(r,sub(r,'who','food','reason')),5))
 +card('Texture, portions and cooking',ol([...X(all,'dp_tex'),...X(all,'dp_por'),...X(all,'dp_cook')],r=>sb(r,sub(r,'who','texture','portion','method','avoid')),6))
 +card('Meal matching',ol(X(all,'dp_match'),r=>sb(r,sub(r,'dish','fits','issue'),d(r,'fits')==='A few people'?'warn':''),5))
 +card('Recent updates',ol(recent(X(all,'dp_upd')),r=>sb(r,sub(r,'who','change')),4))
 +privacyNote('Medically recommended diets are private to the person and their parents. Everything else is shared so whoever cooks can see it.')
 +note(SAFE)
}

// ---------- 4 allergies ----------
V['n-allergy']=(spec,rs,c)=>{
 const all=A(c),t=c.today,al=allergens(c),prof=X(all,'al','al_int','al_cat','al_sev'),alerts=mealAlerts(all,c,t),fromHealth=al.filter(a=>a.health)
 return tiles([[String(al.length),'Allergies and intolerances'],[String(al.filter(a=>a.sev==='Severe').length),'Severe',al.some(a=>a.sev==='Severe')?'bad':'good'],[String(alerts.length),'Meal plan alerts',alerts.length?'bad':'good'],[String(X(all,'al_plan').length),'Emergency instructions'],[String(X(all,'al_share').filter(r=>d(r,'stage')!=='Withdrawn').length),'Shared with carers']])
 +(alerts.length?card('Meal plan alerts',ol(alerts,({r,a})=>sb(r,`${a.who} · ${a.a} may be in ${d(r,'dish')}`,'bad'),6)):'')
 +card('Allergy profiles',ol(prof.sort((a,b)=>(d(b,'severity')==='Severe')-(d(a,'severity')==='Severe')),r=>sb(r,sub(r,'who','allergen','akind','severity','reaction'),d(r,'severity')==='Severe'?'bad':''),8)||empty('No allergies recorded.'))
 +card('By allergen group',prof.length?bars(cnt(prof,r=>d(r,'group')),x=>String(x)):'')
 +card('Emergency instructions (clinician approved)',ol(X(all,'al_plan'),r=>sb(r,sub(r,'who','approver')+' · approved '+(d(r,'approved')?fd(d(r,'approved')):'—')+' · '+clip(d(r,'plan'),70)),4)||empty('Ask the clinician to approve an emergency plan.'))
 +card('Prescribed emergency medicine',ol(X(all,'al_med'),r=>sb(r,sub(r,'who','medicine','dose','where')+(d(r,'expiry')&&diff(d(r,'expiry'),t)<=60?' · expires '+fd(d(r,'expiry')):''),d(r,'expiry')&&diff(d(r,'expiry'),t)<=60?'warn':''),4))
 +card('Restricted ingredients',ol(X(all,'al_res'),r=>sb(r,sub(r,'who','ingredient')+(d(r,'hidden')?' · also called '+d(r,'hidden'):'')),5))
 +card('Precautions and safe swaps',ol([...X(all,'al_cc'),...X(all,'al_sub'),...X(all,'al_guide')],r=>sb(r,sub(r,'who','allergen','swap','guideline')),6))
 +card('Recipes checked',ol(X(all,'al_rec'),r=>sb(r,sub(r,'dish','allergens','stage')),5))
 +card('Allergy-friendly collections',ol(X(all,'al_coll'),r=>sb(r,sub(r,'collection','allergen')),4))
 +card('Shared with caregivers',ol(X(all,'al_share'),r=>sb(r,sub(r,'who','carer','what','stage')),5))
 +card('Health and Wellness',`<p class="wnote">${fromHealth.length?fromHealth.length+' food allergies from Health records you can see are included in every check on this page.':'Food allergies recorded in Health and Wellness that you can see are included in every check.'}</p>${ol(X(all,'al_health'),r=>sb(r,sub(r,'who','item','status')),4)}${link('Open Health and Wellness',6)}`)
 +note('Emergency allergy instructions come from the person’s clinician. This page stores and shows them. It never replaces them. Allergy alerts match words in the recipe or ingredient list, so always read labels.')
}

// ---------- shared stock pieces ----------
const stockList=(rs,t,n=10)=>ol(rs,r=>sb(r,`${d(r,'item')} · ${d(r,'qty')} ${d(r,'unit')}${d(r,'loc')?' · '+d(r,'loc'):''}${d(r,'expiry')?' · use by '+fd(d(r,'expiry')):''}`,diff(d(r,'expiry')||'9999-01-01',t)<0?'bad':''),n)

// ---------- 5 pantry ----------
V['n-pantry']=(spec,rs,c)=>{
 const all=A(c),t=c.today,p=pantry(all),lo=low(p),ex=expired(p,t),nr=nearly(p,t,30)
 return tiles([[String(p.length),'Items'],[String(lo.length),'Low or out',lo.length?'warn':'good'],[String(nr.length),'Expiring in 30 days',nr.length?'warn':'good'],[String(ex.length),'Expired',ex.length?'bad':'good'],[money(worth(p)),'Pantry value']])
 +card('Low stock and replenishment',ol(lo,r=>sb(r,`${d(r,'item')} · ${d(r,'qty')} ${d(r,'unit')} left · keep ${d(r,'min')}`,'warn'),8)||empty('Everything is above its minimum.'))
 +card('Expired · discard',ex.length?`<p class="wnote">Throw these away. Don’t taste them to check.</p>`+stockList(ex,t):empty('Nothing expired.'))
 +card('Expiring soon',stockList(nr,t,6)||empty('Nothing expiring soon.'))
 +card('By kind',p.length?bars(cnt(p,r=>d(r,'kind')),x=>String(x)):'')
 +card('By storage location',p.length?bars(cnt(p,r=>d(r,'loc')),x=>String(x)):'')
 +card('Inventory',stockList(p.sort((a,b)=>(d(a,'kind')||'').localeCompare(d(b,'kind')||'')),t,12))
 +card('Consumption',ol(recent(X(all,'pn_use')),r=>sb(r,sub(r,'item','used','unit','by','for')),5))
 +card('Replenishment list',ol(X(all,'pn_rep').filter(open),r=>sb(r,sub(r,'item','qty','unit','stage')),6))
 +card('Units and conversion',ol(X(all,'pn_unit'),r=>sb(r,`1 ${d(r,'from')} = ${d(r,'factor')} ${d(r,'to')}${d(r,'item')?' · '+d(r,'item'):''}`),4))
 +card('Barcodes',ol(X(all,'pn_bar'),r=>sb(r,sub(r,'item','brand','barcode')),4)||empty('Type or paste a barcode when you add an item.'))
 +card('Valuation',`<p>${money(worth(p))} in the pantry across ${p.length} items. Value is quantity times the unit price you enter.</p>`)
 +note(SAFE)
}

// ---------- 6 fridge and freezer ----------
V['n-fridge']=(spec,rs,c)=>{
 const all=A(c),t=c.today,f=fridge(all),ex=expired(f,t),nr=nearly(f,t,3),lo=low(f),temps=recent(X(all,'fr_temp')),bad=temps.filter(r=>d(r,'ok')==='No')
 const zone=z=>f.filter(r=>d(r,'zone')===z)
 return tiles([[String(zone('Fridge').length),'In the fridge'],[String(zone('Freezer').length),'In the freezer'],[String(nr.length),'Use within 3 days',nr.length?'warn':'good'],[String(ex.length),'Expired',ex.length?'bad':'good'],[money(worth(f)),'Stock value']])
 +card('Expired · discard',ex.length?`<p class="wnote">Throw these away. Don’t taste them to check.</p>`+stockList(ex,t):empty('Nothing expired.'))
 +card('Use first',stockList(nr,t,6)||empty('Nothing close to its date.'))
 +card('Fridge',stockList(zone('Fridge'),t,8))
 +card('Freezer',stockList(zone('Freezer'),t,8))
 +card('By kind',f.length?bars(cnt(f,r=>d(r,'kind')),x=>String(x)):'')
 +card('Temperature records',temps.length?ol(temps,r=>sb(r,`${d(r,'zone')} · ${d(r,'temp')}°C · ${d(r,'ok')==='No'?'out of range':'safe range'}`,d(r,'ok')==='No'?'bad':''),4)+(bad.length?'<p class="wnote">A fridge should stay at 5°C or below and a freezer at −18°C or below. If food has been warm, discard it.</p>':''):empty('Log the fridge and freezer temperature.'))
 +card('Defrosting schedule',ol(X(all,'fr_defrost').filter(open).sort(byDate),r=>sb(r,sub(r,'item','for','cook','stage')),5)||empty('Nothing to defrost.'))
 +card('Replenishment',ol([...lo.map(r=>[r,`${d(r,'item')} · ${d(r,'qty')} left`,'warn']),...X(all,'fr_rep').filter(open).map(r=>[r,sub(r,'item','stage'),''])],([r,txt,cls])=>sb(r,txt,cls),8)||empty('Nothing to restock.'))
 +card('Consumption',ol(recent(X(all,'fr_cons')),r=>sb(r,sub(r,'item','used','by','for')),4))
 +card('Valuation',`<p>${money(worth(f))} across ${f.length} items.</p>`)
 +note('Reheat leftovers until steaming hot, keep raw meat below ready-to-eat food and never refreeze food that fully thawed at room temperature.')
}

// ---------- 7 grocery ----------
V['n-grocery']=(spec,rs,c)=>{
 const all=A(c),t=c.today,gl=X(all,...GLF),todo=gl.filter(r=>d(r,'stage')!=='Bought'),lo=low(stocks(all)),wk=X(all,...MPF).filter(r=>r.date>=t&&r.date<=addDays(t,6)&&d(r,'stage')==='Planned'),need=[...new Set(wk.flatMap(r=>missing(r,all,t)))]
 const hist=X(all,'gl_hist'),mo=hist.filter(r=>monthKey(r.date)===monthKey(t)),bud=X(all,'gl_bud')[0],asg=up(X(all,'gl_asg'),t),inv=X(all,'gl_inv')
 const total=sum(todo,r=>num(d(r,'est')))
 return tiles([[String(todo.length),'Items to buy'],[money(total),'Estimated cost'],[String(asg.length),'Shopping trips planned'],[String(X(all,'gl_del').filter(open).length),'Deliveries on the way'],[money(sum(mo,amt)),'Spent this month']])
 +card('Household list',`<div class="wboard">${['To buy','In basket','Bought'].map(s=>`<div class="wcol"><h6>${s} <b>${gl.filter(r=>(d(r,'stage')||'To buy')===s).length}</b></h6>${gl.filter(r=>(d(r,'stage')||'To buy')===s).slice(0,6).map(r=>btn(r,`${esc(d(r,'item')||r.title)} · ${esc(d(r,'qty'))} ${esc(d(r,'unit'))}`)).join('')}</div>`).join('')}</div>`)
 +card('By aisle',todo.length?bars(cnt(todo,r=>d(r,'gcat')),x=>String(x)):'')
 +card('Suggested from your meal plan',need.length?`<p class="wnote">For meals planned in the next 7 days.</p><p>${need.slice(0,16).map(esc).join(' · ')}</p>`:empty('The meal plan is covered by what you have.'))
 +card('Suggested from stock',lo.length?ol(lo,r=>sb(r,`${d(r,'item')} · ${d(r,'qty')} left`,'warn'),6):empty('Nothing is running low.'))
 +card('Shopping responsibilities',ol(asg,r=>sb(r,sub(r,'shopper','store','list')),5))
 +card('Individual requests',ol(X(all,'gl_req').filter(r=>d(r,'stage')!=='Bought'),r=>sb(r,sub(r,'requester','item','qty')),5))
 +card('Recurring purchases',ol(X(all,'gl_rec'),r=>sb(r,sub(r,'item','repeat','store')),5))
 +card('Price comparison',ol(X(all,'gl_cmp'),r=>{const a=num(d(r,'pricea')),b=num(d(r,'priceb'));return sb(r,`${d(r,'item')} · ${d(r,'storea')} ${money(a)} · ${d(r,'storeb')} ${money(b)} · ${a&&b?(a<=b?d(r,'storea'):d(r,'storeb'))+' is cheaper':''}`)},4))
 +card('Orders and deliveries',ol([...X(all,'gl_del'),...X(all,'gl_on')].filter(open),r=>sb(r,sub(r,'store','order','courier','stage')),5))
 +card('Grocery budget',bud?`<div class="wbvr"><div><span>${esc(d(bud,'period'))}</span>${meter(num(d(bud,'amount'))?Math.min(100,Math.round(100*num(d(bud,'spent'))/num(d(bud,'amount')))):0)}<b>${money(d(bud,'spent'))} of ${money(d(bud,'amount'))}</b></div></div>`:empty('Allocate a grocery budget.'))
 +card('Purchase history',ol(recent(hist),r=>sb(r,sub(r,'store','payer')+' · '+money(amt(r))),5)+'<p class="wnote">Purchases here count in Family Finance as Food, unless marked Food only.</p>')
 +card('Ready to add to stock',ol(X(all,'gl_auto').filter(r=>d(r,'stage')==='To add'),r=>sb(r,sub(r,'item','qty','to')),4)||empty('Stock is up to date.'))
}

// ---------- 8 expenditure ----------
const NEEDLE=k=>k
V['n-spend']=(spec,rs,c)=>{
 const all=A(c),t=c.today,ex=spendRecs(all),mo=ex.filter(r=>monthKey(r.date)===monthKey(t)),ye=ex.filter(r=>r.date&&r.date.slice(0,4)===t.slice(0,4)),bud=X(all,'ex_bud').filter(r=>d(r,'period')==='Monthly')[0]
 const kinds=[...groupBy(mo,r=>specOf(r).o.fkind)].map(([k,a])=>[k,sum(a,amt)]).sort((a,b)=>b[1]-a[1])
 const meals=X(all,'ex_srv'),perServe=meals.length?sum(meals,r=>num(d(r,'total')))/Math.max(1,sum(meals,r=>num(d(r,'serves')))):0
 const months=monthsBack(6,t).map(m=>[m.k,sum(ex.filter(r=>monthKey(r.date)===m.k),amt)])
 const last=months.at(-2)?.[1]||0
 return tiles([[money(sum(mo,amt)),'Food spend this month'],[bud?String(Math.round(100*sum(mo,amt)/Math.max(1,num(d(bud,'amount'))))+'%'):'—','Of monthly budget'],[money(sum(ye,amt)),'This year'],[perServe?money(perServe):'—','Cost per serving'],[String(X(all,'ex_rec').length),'Receipts and invoices']])
 +card('Budget versus actual',bud?`<div class="wbvr"><div><span>Monthly food budget</span>${meter(Math.min(100,Math.round(100*sum(mo,amt)/Math.max(1,num(d(bud,'amount'))))))}<b>${money(sum(mo,amt))} of ${money(d(bud,'amount'))}</b></div></div>`:empty('Set a monthly food budget.'))
 +card('This month by type',kinds.length?bars(kinds,x=>money(x)):empty('No food spending recorded this month.'))
 +card('Last six months',bars(months,x=>money(x)))
 +card('Largest purchases',ol(mo.sort((a,b)=>amt(b)-amt(a)),r=>sb(r,sub(r,'item','vendor','store')+' · '+money(amt(r))),5))
 +card('Dining out and delivery',ol(recent(X(all,'ex_dine','ex_del')),r=>sb(r,sub(r,'item','vendor')+' · '+money(amt(r))),4))
 +card('Catering, occasions and suppliers',ol(recent(X(all,'ex_cat','ex_occ','ex_sup')),r=>sb(r,sub(r,'item','vendor')+' · '+money(amt(r))),4))
 +card('Meal costs',ol(X(all,'ex_meal','ex_srv'),r=>sb(r,`${d(r,'dish')} · ${money(d(r,'total'))} for ${d(r,'serves')} · ${money(num(d(r,'total'))/Math.max(1,num(d(r,'serves'))))} each`),5))
 +card('Price trends',ol(recent(X(all,'ex_price')),r=>sb(r,sub(r,'item','store')+' · '+money(d(r,'price'))+(d(r,'unit')?' per '+d(r,'unit'):'')),5))
 +card('Forecast',X(all,'ex_fc')[0]?`<p>${esc(d(X(all,'ex_fc')[0],'period'))}: about ${money(d(X(all,'ex_fc')[0],'expected'))} (${esc(d(X(all,'ex_fc')[0],'basis'))}).</p>`:`<p>${last?'Based on last month ('+money(last)+'), plan for about '+money(Math.round((last+sum(mo,amt))/2))+'.':'Add a few months of spending for a forecast.'}</p>`)
 +card('Family Financial Management',`<p class="wnote">Every food expense you enter here appears in Family Finance as a Food expense, so nothing is typed twice. Mark one Food only to keep it out.</p>${link('Open Family Finance',2)}`)
 +privacyNote('Expenses are shared with the family.')
}

// ---------- 9 expiration ----------
V['n-expiry']=(spec,rs,c)=>{
 const all=A(c),t=c.today,s=stocks(all),ex=expired(s,t),nr=nearly(s,t,3),sooner=nearly(s,t,7).filter(r=>!nr.includes(r))
 const rcp=X(all,...RCF)
 const idea=nr.slice(0,4).map(r=>{const it=(d(r,'item')||'').toLowerCase();const m=rcp.find(x=>ingr(x).some(i=>i.includes(it)||it.includes(i)));return m&&!unsafeRecipe(m,allergens(c)).length?[r,m]:null}).filter(Boolean)
 const fifo=[...s].filter(r=>d(r,'expiry')&&num(d(r,'qty'))>0&&diff(d(r,'expiry'),t)>=0).sort((a,b)=>d(a,'expiry').localeCompare(d(b,'expiry')))
 return tiles([[String(ex.length),'Expired · discard',ex.length?'bad':'good'],[String(nr.length),'Use in 3 days',nr.length?'warn':'good'],[String(sooner.length),'Use in 4 to 7 days'],[String(X(all,'xp_disp').length),'Disposals recorded'],[String(X(all,'xp_rem').length),'Reminders set']])
 +card('Expired · discard',ex.length?`<p class="wnote">Throw these away. Don’t taste, smell or cook them to check. Wash the shelf or container.</p>`+stockList(ex,t):empty('Nothing has expired.'))
 +card('Use first (first in, first out)',stockList(nr,t,6)||empty('Nothing close to its date.'))
 +card('Coming up this week',stockList(sooner,t,6))
 +card('Ideas for items close to their date',idea.length?ol(idea,([r,m])=>sb(m,`${d(r,'item')} (${fd(d(r,'expiry'))}) · try ${d(m,'dish')}`),4)+'<p class="wnote">Ideas skip recipes with a recorded family allergen.</p>':empty('No matching recipes right now.'))
 +card('Order of use',ol(fifo,r=>sb(r,`${d(r,'item')} · ${fd(d(r,'expiry'))} · ${rel(d(r,'expiry'),t)}`),8))
 +card('Opened, prepared and leftover',ol([...X(all,'xp_open'),...X(all,'xp_prep'),...X(all,'xp_left'),...X(all,'xp_froz')],r=>sb(r,sub(r,'item','opened','made','frozen','useby','days','months')),6))
 +card('Priority ingredients',ol(X(all,'xp_prio').filter(open),r=>sb(r,sub(r,'item','for')),4))
 +card('Reminders',ol(X(all,'xp_rem'),r=>sb(r,sub(r,'item','lead','repeat')),4))
 +card('Disposal and history',ol(recent([...X(all,'xp_disp'),...X(all,'xp_hist'),...X(all,'xp_exp')]),r=>sb(r,sub(r,'item','reason','outcome','action')),6))
 +card('Inventory adjustments',ol(recent(X(all,'xp_auto')),r=>sb(r,sub(r,'item','change')),4))
 +note('These dates support safe food handling. They don’t make older food safe to eat. A use-by date is a safety limit. Best-before is about quality. When in doubt, throw it out.')
}

// ---------- 10 meal preparation ----------
const MQF=['mq','mq_cal','mq_asg','mq_batch','mq_adv','mq_lunch','mq_sw','mq_occ']
V['n-prep']=(spec,rs,c)=>{
 const all=A(c),t=c.today,mq=X(all,...MQF),nx=up(mq,t),wk=nx.filter(r=>r.date<=addDays(t,6)),days=Array.from({length:7},(_,i)=>addDays(t,i))
 return tiles([[String(wk.length),'Prep sessions this week'],[String(mq.filter(r=>r.date===t&&open(r)).length),'Today'],[String(new Set(wk.map(r=>d(r,'cook'))).size),'Cooks involved'],[String(X(all,'mq_def').filter(open).length),'To defrost'],[String(X(all,'mq_done').length),'Completed meals']])
 +card('Calendar',`<div class="wboard">${days.map(day=>`<div class="wcol"><h6>${fd(day)} <b>${mq.filter(r=>r.date===day).length}</b></h6>${mq.filter(r=>r.date===day).map(r=>btn(r,`${esc(d(r,'cook')||'')} · ${esc(d(r,'dish')||r.title)} ${esc(d(r,'time'))}`)).join('')}</div>`).join('')}</div>`)
 +card('Who is cooking',wk.length?bars(cnt(wk,r=>d(r,'cook')),x=>String(x)):'')
 +card('Batch cooking',ol(X(all,'mq_batch'),r=>sb(r,sub(r,'cook','dish','batch','store')),4))
 +card('Preparation checklists',ol(X(all,'mq_chk').filter(open).sort(byDate),r=>sb(r,sub(r,'dish','cook')+' · '+steps(d(r,'steps')).filter(x=>x.done).length+'/'+steps(d(r,'steps')).length),5))
 +card('Defrosting',ol(X(all,'mq_def').filter(open).sort(byDate),r=>sb(r,sub(r,'item','for','cook')),4))
 +card('Packed lunches, school and work',ol(up(X(all,'mq_lunch','mq_sw'),t),r=>sb(r,sub(r,'for','where','contents','cook')),5))
 +card('Cooks and chefs',ol(X(all,'mq_chef'),r=>sb(r,sub(r,'chef','days','hours','tasks')),4))
 +card('Timings and equipment',ol([...X(all,'mq_est'),...X(all,'mq_eq')],r=>sb(r,sub(r,'dish','equipment')+(d(r,'prep')||d(r,'cook')?` · ${num(d(r,'prep'))+num(d(r,'cook'))} min`:'')),5))
 +card('Storage instructions',ol(X(all,'mq_store'),r=>sb(r,sub(r,'dish','container','days','how')),4))
 +card('Finished',ol(recent(X(all,'mq_done')),r=>sb(r,sub(r,'dish','by')+' · '+'★'.repeat(num(d(r,'rating')))),4))
}

// ---------- 11 nutritional planning ----------
V['n-nutrition']=(spec,rs,c)=>{
 const all=A(c),t=c.today,nu=X(all,'nu'),goals=X(all,'nu_fam'),fv=X(all,'nu_fv'),hy=X(all,'nu_hyd'),week=rs2=>rs2.filter(r=>r.date>addDays(t,-7)&&r.date<=t)
 const avgBy=(rs2,k)=>[...groupBy(week(rs2),r=>d(r,'who'))].map(([w,a])=>[w||'Unspecified',Math.round(10*sum(a,r=>num(d(r,k)))/Math.max(1,new Set(a.map(r=>r.date)).size))/10])
 const an=recent(X(all,'nu_an'))[0]
 return tiles([[String(nu.length),'Nutrition profiles'],[String(goals.filter(open).length),'Family goals'],[String(X(all,'nu_diet').length),'Dietitian notes'],[String(X(all,'nu_medplan').length+X(all,'nu_mat').length),'Special plans'],[an?d(an,'balance'):'—','Latest meal plan balance']])
 +card('Profiles',ol(nu,r=>sb(r,sub(r,'who','goal','notes2')),6)||empty('Add a nutrition profile for each person.'))
 +card('Family goals',goals.length?`<div class="wbvr">${goals.map(r=>`<button data-act="record" data-id="${r.id}" data-cat="7"><span>${esc(d(r,'goal'))}</span>${meter(Math.min(100,num(d(r,'progress'))))}<b>${num(d(r,'progress'))}%</b></button>`).join('')}</div>`:empty('Set a family nutrition goal.'))
 +card('Fruit and vegetables this week',fv.length?bars(avgBy(fv,'portions'),x=>x+' portions a day'):empty('Log portions to see the week.'))
 +card('Water this week',hy.length?bars(avgBy(hy,'glasses'),x=>x+' glasses a day'):empty('Log glasses of water.'))
 +card('Typical needs by age',ol(X(all,'nu_age'),r=>sb(r,sub(r,'agegroup','guidance','source')),5))
 +card('Energy and nutrients',ol(recent([...X(all,'nu_en'),...X(all,'nu_pro'),...X(all,'nu_carb'),...X(all,'nu_fat'),...X(all,'nu_fib'),...X(all,'nu_vit')]),r=>sb(r,sub(r,'who','nutrient','grams','source','low','high')),6)+'<p class="wnote">These are estimates to help you plan variety. They are not targets to hit or limits to stay under.</p>')
 +card('Balanced meals',ol(recent(X(all,'nu_bal')),r=>sb(r,sub(r,'meal','balance')),4))
 +card('Meal plan analysis',ol(recent(X(all,'nu_an')),r=>sb(r,sub(r,'balance','finding','change')),3))
 +card('Life stages',ol([...X(all,'nu_mat'),...X(all,'nu_eld')],r=>sb(r,sub(r,'who','stage','need','advice')),5))
 +card('Medical and dietitian plans',ol([...X(all,'nu_medplan'),...X(all,'nu_diet')],r=>sb(r,sub(r,'who','plan','dietitian','advice')),5))
 +card('Recipe nutrition',ol(X(all,'nu_rec'),r=>sb(r,sub(r,'dish')+' · '+d(r,'kcal')+' kcal · protein '+d(r,'protein')+' g'),5))
 +card('Reviews',ol(recent(X(all,'nu_rev')),r=>sb(r,sub(r,'who','finding','next')),4))
 +card('Health and Wellness',`<p class="wnote">Medically recommended diets and maternal nutrition come from the person’s clinician and stay private.</p>${ol(X(all,'nu_health'),r=>sb(r,sub(r,'who','item','status')),3)}${link('Open Health and Wellness',6)}`)
 +`<p class="wnote">Nutrition planning here is about enough, varied, enjoyable food. It does not track body weight, count calories to restrict eating or reward dieting. For concerns about eating, speak to your doctor.</p>`
 +note(SAFE)
}

// ---------- 12 suppliers ----------
const SPF=['sp','sp_groc','sp_mkt','sp_farm','sp_but','sp_fish','sp_fv','sp_dairy','sp_grain','sp_org','sp_spec','sp_intl','sp_whl','sp_bak','sp_cat','sp_del']
V['n-suppliers']=(spec,rs,c)=>{
 const all=A(c),t=c.today,sp=X(all,...SPF),pref=sp.filter(r=>d(r,'preferred')==='Yes')
 return tiles([[String(sp.length),'Suppliers'],[String(pref.length),'Preferred'],[String(sp.filter(r=>d(r,'delivers')==='Yes').length),'Deliver'],[String(up(X(all,'sp_sched'),t).length),'Deliveries scheduled'],[String(X(all,'sp_hist').length),'Orders on record']])
 +card('Directory',ol(sp,r=>sb(r,sub(r,'name','stype','phone')+(d(r,'rating')?' · ★'+d(r,'rating'):'')+(d(r,'delivers')==='Yes'?' · delivers':'')),10)||empty('Add a supplier.'))
 +card('By type',sp.length?bars(cnt(sp,r=>d(r,'stype')),x=>String(x)):'')
 +card('Preferred suppliers',ol(pref.concat(X(all,'sp_pref')),r=>sb(r,sub(r,'name','supplier','stype','for')),6))
 +card('Delivery schedule',ol(up(X(all,'sp_sched'),t),r=>sb(r,sub(r,'supplier','items','window')),5))
 +card('Product catalogue and prices',ol([...X(all,'sp_cata'),...recent(X(all,'sp_price'))],r=>sb(r,sub(r,'supplier','product')+' · '+money(d(r,'price'))+(d(r,'unit')?' per '+d(r,'unit'):'')),6))
 +card('Minimum orders',ol(X(all,'sp_min'),r=>sb(r,sub(r,'supplier')+' · minimum '+money(d(r,'minimum'))),4))
 +card('Quality and reliability',ol(recent([...X(all,'sp_qual'),...X(all,'sp_rel')]),r=>sb(r,sub(r,'supplier')+' · '+'★'.repeat(num(d(r,'stars')))+' '+clip(d(r,'finding'),50)),6))
 +card('Purchase and delivery history',ol(recent(X(all,'sp_hist')),r=>sb(r,sub(r,'supplier','what','outcome')+' · '+money(d(r,'amount'))),5))
 +card('Contacts',ol(X(all,'sp_con'),r=>sb(r,sub(r,'name','person','phone','email')),4))
}

// ---------- 13 dining ----------
const DNF=['dn','dn_b','dn_l','dn_d','dn_wk','dn_occ']
V['n-dining']=(spec,rs,c)=>{
 const all=A(c),t=c.today,dn=up(X(all,...DNF),t),days=Array.from({length:7},(_,i)=>addDays(t,i)),prompts=X(all,'dn_prompt')
 const prompt=prompts.length?prompts[(+t.slice(8,10))%prompts.length]:null
 return tiles([[String(dn.filter(r=>r.date<=addDays(t,6)).length),'Shared meals this week'],[String(X(all,'dn_inv').filter(open).length),'Invitations'],[String(up(X(all,'dn_res'),t).length),'Reservations'],[String(X(all,'dn_mem').length),'Memories kept'],[String(X(all,'dn_trad').length),'Traditions']])
 +card('This week',`<div class="wboard">${days.map(day=>`<div class="wcol"><h6>${fd(day)}</h6>${X(all,...DNF).filter(r=>r.date===day).map(r=>btn(r,`${esc(d(r,'meal'))} ${esc(d(r,'time'))} · ${esc(d(r,'dish')||r.title)}`)).join('')}</div>`).join('')}</div>`)
 +card('Tonight’s conversation prompt',prompt?`<blockquote class="wquote">${esc(d(prompt,'prompt'))}<cite>${esc(d(prompt,'theme'))}</cite></blockquote>`:empty('Add a conversation prompt.'))
 +card('Who can join',ol(up(X(all,'dn_av'),t),r=>sb(r,sub(r,'who','meal','can'),d(r,'can')==='No'?'warn':''),6))
 +card('Work and school',ol(X(all,'dn_co'),r=>sb(r,sub(r,'who','schedule','effect')),4))
 +card('Guests and invitations',ol([...up(X(all,'dn_inv'),t),...up(X(all,'dn_guest'),t)],r=>sb(r,sub(r,'guest','by','rsvp','diet','allergies')),6))
 +card('Restaurants',ol(up([...X(all,'dn_res'),...X(all,'dn_out')],t),r=>sb(r,sub(r,'place','party','time','stage')),5))
 +card('Traditions',ol(X(all,'dn_trad'),r=>sb(r,sub(r,'tradition','when')),5))
 +card('Preferences',ol(X(all,'dn_pref'),r=>sb(r,sub(r,'who','preference')),4))
 +card('Memories',ol(recent(X(all,'dn_mem')),r=>sb(r,clip(d(r,'story'),70)+' · '+d(r,'people')),4))
}

// ---------- 14 waste ----------
V['n-waste']=(spec,rs,c)=>{
 const all=A(c),t=c.today,w=wasteRecs(all),mo=w.filter(r=>monthKey(r.date)===monthKey(t)),prev=w.filter(r=>monthKey(r.date)===monthKey(addDays(t,-31))),g=X(all,'wt_goal')[0]
 return tiles([[String(mo.length),'Items wasted this month'],[money(sum(mo,r=>num(d(r,'value')))),'Estimated value'],[String(prev.length),'Last month'],[String(X(all,'wt_don').length+X(all,'wt_red').length),'Shared or donated'],[String(X(all,'wt_comp').length),'Composted']])
 +card('Why food is wasted',w.length?bars(cnt(w,r=>d(r,'reason')),x=>String(x)):empty('Nothing recorded. That is good news.'))
 +card('By type of food',w.length?bars(cnt(w,r=>d(r,'wcat')),x=>String(x)):'')
 +card('Monthly trend',bars(monthsBack(6,t).map(m=>[m.k,sum(w.filter(r=>monthKey(r.date)===m.k),r=>num(d(r,'value')))]),x=>money(x)))
 +card('Waste register',ol(recent(w),r=>sb(r,sub(r,'item','qty','reason')+' · '+money(d(r,'value'))),8))
 +card('Reduction goal',g?`<div class="wbvr"><div><span>${esc(d(g,'goal'))}</span>${meter(Math.min(100,num(d(g,'progress'))))}<b>${num(d(g,'progress'))}%</b></div></div>`:empty('Set a goal to reduce waste.'))
 +card('Leftovers to use',ol(X(all,'wt_plan').filter(open).sort(byDate),r=>sb(r,sub(r,'leftover','plan')),4))
 +card('Redistribution and donations',ol(recent([...X(all,'wt_red'),...X(all,'wt_don')]),r=>sb(r,sub(r,'item','qty','to','recipient','stage')),5))
 +card('Composting',ol(recent(X(all,'wt_comp')),r=>sb(r,sub(r,'material','amount','where')),4))
 +card('Recommendations',(()=>{const top=cnt(w,r=>d(r,'reason'))[0];const rec=ol(X(all,'wt_rec'),r=>sb(r,sub(r,'advice','basis')),4);return (top?`<p>Most waste comes from <b>${esc(top[0].toLowerCase())}</b>. ${top[0]==='Too much cooked'?'Cook slightly smaller batches or plan a leftovers night.':top[0]==='Expired'||top[0]==='Spoiled'?'Check the fridge before shopping and use items closest to their date first.':'Plan one meal a week from what is already in the kitchen.'}</p>`:'')+rec})())
}

// ---------- 15 procurement ----------
V['n-procure']=(spec,rs,c)=>{
 const all=A(c),t=c.today,req=X(all,'pc_req'),cap=X(all,'pc_cap')
 return tiles([[String(req.filter(open).length),'Requests open'],[String(X(all,'pc_app').filter(r=>d(r,'stage')==='Pending').length),'Awaiting approval'],[String(X(all,'pc_quote').length),'Quotations'],[String(X(all,'pc_insp').length),'Delivery inspections'],[String(X(all,'pc_hist').length),'Purchases on record']])
 +card('Plans',ol(up(X(all,'pc','pc_bulk','pc_seas'),t),r=>sb(r,sub(r,'item','qty','supplier','season')+(d(r,'amount')?' · '+money(d(r,'amount')):'')),6))
 +card('Purchase requests',ol(req.sort(byDate),r=>sb(r,sub(r,'item','requester','stage')+' · '+money(d(r,'amount'))),5))
 +card('Approvals',ol(X(all,'pc_app'),r=>sb(r,sub(r,'request','approver','stage')+' · '+money(d(r,'amount'))),5))
 +card('Quotations compared',ol(X(all,'pc_quote').sort((a,b)=>(d(a,'item')||'').localeCompare(d(b,'item')||'')||num(d(a,'price'))-num(d(b,'price'))),r=>sb(r,sub(r,'item','supplier')+' · '+money(d(r,'price'))+(d(r,'chosen')==='Yes'?' · chosen':'')),6))
 +card('Delivery inspections',ol(recent(X(all,'pc_insp')),r=>sb(r,sub(r,'order','result')+' · '+steps(d(r,'checks')).filter(x=>x.done).length+'/'+steps(d(r,'checks')).length+' checks'),4))
 +card('Storage capacity',cap.length?`<div class="wbvr">${cap.map(r=>`<div><span>${esc(d(r,'space'))}</span>${meter(Math.min(100,num(d(r,'used'))))}<b>${num(d(r,'used'))}% used</b></div>`).join('')}</div>`:empty('Record how full each store is.'))
 +card('Containers',ol(X(all,'pc_cont'),r=>sb(r,sub(r,'container','qty','size','loc')),4))
 +card('Guidelines and preservation',ol([...X(all,'pc_guide'),...X(all,'pc_cold'),...X(all,'pc_dry'),...X(all,'pc_pres'),...X(all,'pc_rot'),...X(all,'pc_qual')],r=>sb(r,sub(r,'item','guideline','method','food','rule','temp')),8))
 +card('Procurement history',ol(recent(X(all,'pc_hist')),r=>sb(r,sub(r,'item','supplier')+' · '+money(d(r,'amount'))),5))
 +note('Food received from suppliers should be checked at the door: temperature for chilled and frozen goods, packaging, dates and smell. Reject anything doubtful.')
}

// ---------- 16 kitchen ----------
V['n-kitchen']=(spec,rs,c)=>{
 const all=A(c),t=c.today,eq=X(all,'kt','kt_app','kt_ware'),tasks=up(X(all,'kt_mnt','kt_cln'),t),cons=X(all,'kt_cons'),kx=all.filter(r=>specOf(r)?.o?.fkind==='Kitchen')
 return tiles([[String(eq.length),'Equipment items'],[String(eq.filter(r=>['Needs repair','Replace'].includes(d(r,'condition'))).length),'Need attention',eq.some(r=>['Needs repair','Replace'].includes(d(r,'condition')))?'warn':'good'],[String(tasks.filter(r=>r.date<=addDays(t,7)).length),'Tasks this week'],[String(low(cons).length),'Consumables low'],[money(sum(kx.filter(r=>monthKey(r.date)===monthKey(t)),amt)),'Kitchen spend this month']])
 +card('Equipment',ol(eq,r=>sb(r,sub(r,'item','kind','loc','condition'),['Needs repair','Replace'].includes(d(r,'condition'))?'warn':''),8))
 +card('Maintenance and cleaning',ol(tasks,r=>sb(r,sub(r,'item','task','area','repeat')),6)||empty('Nothing scheduled.'))
 +card('Hygiene checklists',ol(X(all,'kt_hyg').filter(open),r=>sb(r,sub(r,'checklist')+' · '+steps(d(r,'steps')).filter(x=>x.done).length+'/'+steps(d(r,'steps')).length),4))
 +card('Procedures',ol([...X(all,'kt_hand'),...X(all,'kt_safe'),...X(all,'kt_cc'),...X(all,'kt_sop')],r=>sb(r,sub(r,'item','procedure','risk','prevention')),6))
 +card('Consumables',stockList(cons,t,6)||empty('Track cling film, foil, gas and cleaning items.'))
 +card('Responsibilities',ol(X(all,'kt_staff'),r=>sb(r,sub(r,'staff','duties','days')),4))
 +card('Organisation',ol(X(all,'kt_org'),r=>sb(r,sub(r,'item','area','layout')),4))
 +card('Replacement planning',ol(X(all,'kt_rep').filter(open),r=>sb(r,sub(r,'item','why','stage')+' · '+money(d(r,'budget'))),4))
 +card('Kitchen expenditure',ol(recent(kx),r=>sb(r,sub(r,'item')+' · '+money(amt(r))),4)+'<p class="wnote">Counts in Family Finance as a household expense.</p>')
 +note('Wash hands before cooking, keep raw and cooked food apart, and cook meat until juices run clear. Never leave cooking unattended.')
}

// ---------- 17 culture ----------
V['n-culture']=(spec,rs,c)=>{
 const all=A(c),t=c.today,rc=X(all,...RCF).filter(r=>d(r,'trad')==='Yes'),book=X(all,'cu_book')[0],mem=X(all,'cu_mem')
 const ev=up(X(all,'cu_act'),t)
 return tiles([[String(X(all,'cu','cu_gen','cu_sig').length+rc.length),'Dishes and recipes'],[String(X(all,'cu_fest','cu_rel').length),'Festive meals'],[String(X(all,'cu_know','cu_less').length),'Lessons and handovers'],[String(mem.length),'Memories'],[String(X(all,'cu_arch').length),'Archive items']])
 +card('Signature dishes',ol([...X(all,'cu_sig'),...rc],r=>sb(r,sub(r,'title2','dish','cook','occasion','source')),6))
 +card('Traditional meals',ol(X(all,'cu','cu_gen'),r=>sb(r,sub(r,'title2','origin','generation','recipe','occasion')),6))
 +card('Festive and religious meals',ol([...X(all,'cu_fest'),...X(all,'cu_rel')],r=>sb(r,sub(r,'title2','festival','celebration','dishes')),5))
 +card('Customs and practices',ol([...X(all,'cu_prac'),...X(all,'cu_cust'),...X(all,'cu_tech')],r=>sb(r,sub(r,'title2','practice','custom','technique','meaning')),6))
 +card('Teaching the next generation',ol([...ev,...X(all,'cu_less'),...X(all,'cu_know')],r=>sb(r,sub(r,'activity','lesson','skill','from','to','teacher','learners','with')),6))
 +card('Family cookbook',book?`<p><b>${esc(d(book,'chapter'))}</b> · ${esc(d(book,'stage'))}</p>${ol(X(all,'cu_book'),r=>sb(r,sub(r,'chapter','recipes','stage')),5)}`:empty('Start a family cookbook.'))
 +card('Cultural ingredients',ol(X(all,'cu_ing'),r=>sb(r,sub(r,'ingredient','local','use','where')),6))
 +card('Food memories',ol(recent(mem),r=>sb(r,clip(d(r,'story'),80)+' · '+d(r,'people')),4))
 +card('Heritage archive',ol(X(all,'cu_arch'),r=>sb(r,sub(r,'title2','kind','where')),5))
 +linksCard('Connected modules',[link('Heritage and Legacy',18),link('Family Spiritual',5),link('Hospitality',15)])
}

// ---------- 18 special occasions ----------
V['n-occasion']=(spec,rs,c)=>{
 const all=A(c),t=c.today,al=allergens(c),ev=up(X(all,...OCF.filter(f=>!['oc_diet','oc_alg','oc_menu','oc_serv','oc_proc','oc_sup','oc_bud','oc_arr'].includes(f))),t),next=ev[0]
 const evName=r=>d(r,'event')||r.title
 const guests=X(all,'oc_diet','oc_alg'),menus=X(all,'oc_menu')
 const clash=menus.flatMap(m=>conflicts(d(m,'menu'),[...al,...X(all,'oc_alg').map(g=>({who:d(g,'guest'),a:(d(g,'allergen')||'').toLowerCase(),g:''}))]).map(a=>({m,a})))
 return tiles([[String(ev.length),'Occasions ahead'],[next?String(Math.max(0,diff(next.date,t))):'—','Days to the next one'],[String(guests.length),'Guest dietary notes'],[String(clash.length),'Menu allergy alerts',clash.length?'bad':'good'],[money(sum(X(all,'oc_bud'),r=>num(d(r,'spent')))),'Spent so far']])
 +(clash.length?card('Menu allergy alerts',ol(clash,({m,a})=>sb(m,`${a.who} · ${a.a} may be in the ${evName(m)} menu`,'bad'),5)):'')
 +card('Coming up',ol(ev,r=>sb(r,sub(r,'event','kind','host','guests')),6)||empty('Plan your next occasion.'))
 +card('Menus',ol(menus,r=>sb(r,evName(r)+' · '+clip(d(r,'menu'),80)),4))
 +card('Guest numbers and servings',ol(X(all,'oc_serv'),r=>{const tot=(num(d(r,'adults'))+0.5*num(d(r,'children')))*Math.max(1,num(d(r,'per'))||1);return sb(r,`${evName(r)} · ${d(r,'adults')} adults · ${d(r,'children')} children · about ${Math.ceil(tot)} portions`)},4))
 +card('Guest dietary needs and allergies',ol(guests,r=>sb(r,sub(r,'event','guest','needs','allergen','severity'),d(r,'severity')==='Severe'?'bad':''),6))
 +card('Ingredients to buy',ol(X(all,'oc_proc').filter(r=>d(r,'stage')!=='Bought'),r=>sb(r,evName(r)+' · '+clip(d(r,'items'),70)),4))
 +card('Preparation timeline',ol(X(all,'oc_time').filter(open).sort(byDate),r=>sb(r,evName(r)+' · '+steps(d(r,'steps')).filter(x=>x.done).length+'/'+steps(d(r,'steps')).length+' steps'),4))
 +card('Caterers and suppliers',ol([...X(all,'oc_cat'),...X(all,'oc_sup')],r=>sb(r,sub(r,'event','caterer','supplier','task')+(d(r,'quote')?' · '+money(d(r,'quote')):'')),4))
 +card('Budgets',(()=>{const b=X(all,'oc_bud');return b.length?`<div class="wbvr">${b.map(r=>`<div><span>${esc(evName(r))}</span>${meter(num(d(r,'budget'))?Math.min(100,Math.round(100*num(d(r,'spent'))/num(d(r,'budget')))):0)}<b>${money(d(r,'spent'))} of ${money(d(r,'budget'))}</b></div>`).join('')}</div>`:empty('Set an occasion budget.')})())
 +card('Serving arrangements and reports',ol([...X(all,'oc_arr'),...X(all,'oc_rep')],r=>sb(r,sub(r,'event','seating','serving','note2')+(d(r,'spent')?' · '+money(d(r,'spent')):'')),4))
 +linksCard('Connected modules',[link('Hospitality',15),link('Calendar',8),link('Family Finance',2)])
}

// ---------- 19 intelligence ----------
V['n-intel']=(spec,rs,c)=>{
 const all=A(c),t=c.today,al=allergens(c),rcp=X(all,...RCF),s=live(stocks(all),t)
 const scored=rcp.map(r=>{const ing=ingr(r),hit=ing.filter(i=>have(i,all,t)).length;return {r,hit,n:ing.length,bad:unsafeRecipe(r,al)}})
 const ok=scored.filter(x=>!x.bad.length&&x.n).sort((a,b)=>b.hit/b.n-a.hit/a.n),blocked=scored.filter(x=>x.bad.length)
 const likes=X(all,'dp','dp_fav').map(r=>[d(r,'likes'),d(r,'food')].join(' ').toLowerCase()).join(' ')
 const liked=ok.filter(x=>likes&&(d(x.r,'dish')||'').toLowerCase().split(/\s+/).some(w=>w.length>3&&likes.includes(w)))
 const cheap=[...ok].filter(x=>num(d(x.r,'cost'))>0).sort((a,b)=>num(d(a.r,'cost'))-num(d(b.r,'cost')))
 const useLog=[...X(all,'pn_use'),...X(all,'fr_cons')].filter(r=>r.date>addDays(t,-28))
 const rate=[...groupBy(useLog,r=>(d(r,'item')||'').toLowerCase())].map(([k,a])=>[k,sum(a,r=>num(d(r,'used')))/4]).filter(x=>x[0]).sort((a,b)=>b[1]-a[1])
 const runway=rate.slice(0,6).map(([k,w])=>{const st=s.find(x=>(d(x,'item')||'').toLowerCase().includes(k));return st&&w>0?[k,Math.round(num(d(st,'qty'))/w*10)/10]:null}).filter(Boolean)
 const wk=X(all,...MPF).filter(r=>r.date>=t&&r.date<=addDays(t,6)),cats=new Set(wk.map(r=>d(r,'dish')))
 const kinds=nearly(stocks(all),t,3)
 const w=wasteRecs(all),topW=cnt(w,r=>d(r,'reason'))[0],ex=spendRecs(all),mo=ex.filter(r=>monthKey(r.date)===monthKey(t)),pv=ex.filter(r=>monthKey(r.date)===monthKey(addDays(t,-31)))
 const row=x=>sb(x.r,`${d(x.r,'dish')} · you have ${x.hit} of ${x.n} ingredients${d(x.r,'cost')?' · '+money(d(x.r,'cost'))+' a serving':''}`)
 return tiles([[String(ok.length),'Recipes safe for everyone'],[String(blocked.length),'Held back for allergies',blocked.length?'warn':'good'],[String(ok.filter(x=>x.hit>=Math.ceil(x.n/2)).length),'Cookable from stock'],[String(kinds.length),'Items to use soon'],[String(X(all,'ai_alg').filter(r=>d(r,'stage')!=='Paused').length),'Filters active']])
 +card('What can we cook tonight?',ol(ok.slice(0,5),row,5)||empty('Add recipes with ingredient lists.'))
 +card('Held back for allergies',blocked.length?`<p class="wnote">These are never suggested, whatever else matches.</p>`+ol(blocked,x=>sb(x.r,`${d(x.r,'dish')} · contains ${[...new Set(x.bad.map(b=>b.a))].join(', ')} (${[...new Set(x.bad.map(b=>b.who))].join(', ')})`,'warn'),5):empty('No recipe conflicts with a recorded allergy.'))
 +card('Matches what people like',ol(liked.slice(0,4),row,4)||empty('Add favourites to dietary profiles to see matches.'))
 +card('Lower cost',ol(cheap.slice(0,4),x=>sb(x.r,`${d(x.r,'dish')} · ${money(d(x.r,'cost'))} a serving`),4))
 +card('Use these first',kinds.length?ol(kinds,r=>sb(r,`${d(r,'item')} · use by ${fd(d(r,'expiry'))}`,'warn'),5):empty('Nothing close to its date.'))
 +card('Restock soon',ol(low(stocks(all)),r=>sb(r,`${d(r,'item')} · ${d(r,'qty')} left`,'warn'),6)||empty('Stock looks healthy.'))
 +card('How long stock lasts',runway.length?ol(runway,([k,wks])=>`<span class="wlink">${esc(k)} · about ${wks} weeks at the current rate</span>`,6):empty('Log what you use to forecast.'))
 +card('This week’s variety',`<p>${cats.size} different dishes planned across ${wk.length} meals. ${cats.size>=wk.length*0.7?'Nice variety.':'Consider adding a different dish or two.'}</p><p class="wnote">In season (${season(t).toLowerCase()}): ${season(t)==='Rainy season'?'corn, okra, pumpkin leaves, mango, plantain':'tomatoes, oranges, pineapple, cabbage, groundnuts'}. Check what is fresh at your market.</p>`)
 +card('Spending insight',`<p>${money(sum(mo,amt))} on food so far this month${pv.length?' against '+money(sum(pv,amt))+' last month':''}.</p>`)
 +card('Waste insight',topW?`<p>The most common reason food is wasted is <b>${esc(topW[0].toLowerCase())}</b> (${topW[1]} times). Plan around it.</p>`:`<p>No waste recorded. Keep it up.</p>`)
 +card('Saved suggestions',ol(recent(F(all,'ai')),r=>sb(r,sub(r,'topic','suggestion','stage')),6))
 +`<p class="wnote">Suggestions are worked out from your own records with simple rules. They always check recorded allergies first, never suggest expired food and never encourage restrictive eating.</p>`
 +note(SAFE)
}

// ---------- 20 dashboard ----------
V['n-dashboard']=(spec,rs,c)=>{
 const all=A(c),t=c.today,al=allergens(c),mp=X(all,...MPF),today=mp.filter(r=>r.date===t&&d(r,'stage')!=='Skipped'),wk=mp.filter(r=>r.date>=t&&r.date<=addDays(t,6)),s=stocks(all),pn=pantry(all),fr=fridge(all)
 const ex=spendRecs(all),mo=ex.filter(r=>monthKey(r.date)===monthKey(t)),ye=ex.filter(r=>r.date&&r.date.slice(0,4)===t.slice(0,4)),bud=X(all,'ex_bud').filter(r=>d(r,'period')==='Monthly')[0]
 const done=mp.filter(r=>d(r,'stage')==='Cooked'&&num(d(r,'cost'))>0),avg=done.length?sum(done,r=>num(d(r,'cost')))/done.length:0
 const w=wasteRecs(all),wm=w.filter(r=>monthKey(r.date)===monthKey(t)),alerts=mealAlerts(all,c,t),ex1=expired(s,t),nr=nearly(s,t,3),lo=low(s)
 const rem=[...ex1.map(r=>[r,'Expired · discard','bad']),...nr.map(r=>[r,'Use by '+fd(d(r,'expiry')),'warn']),...lo.map(r=>[r,'Low stock','warn'])]
 const diets=[...X(all,'dp_res','dp_rel','dp_veg','dp_cul','dp_med')]
 return tiles([[String(today.length),'Meals today'],[String(alerts.length+0),'Allergy alerts',alerts.length?'bad':'good'],[String(lo.length),'Low stock',lo.length?'warn':'good'],[String(nr.length+ex1.length),'Near or past date',ex1.length?'bad':nr.length?'warn':'good'],[money(sum(mo,amt)),'Food spend this month']])
 +card('Today’s family meals',ol(today,r=>sb(r,sub(r,'meal','dish','cook','time')),6)||empty('Nothing planned for today.'))
 +card('Week ahead',`<div class="wboard">${Array.from({length:7},(_,i)=>addDays(t,i)).map(day=>`<div class="wcol"><h6>${fd(day)}</h6>${mp.filter(r=>r.date===day&&d(r,'stage')!=='Skipped').map(r=>btn(r,`${esc(d(r,'meal'))}: ${esc(d(r,'dish')||r.title)}`)).join('')}</div>`).join('')}</div>`)
 +card('Allergy alerts',alerts.length?ol(alerts,({r,a})=>sb(r,`${a.who} · ${a.a} may be in ${d(r,'dish')}`,'bad'),4):`<p>${al.length} allergies recorded. No planned meal conflicts.</p>`)
 +card('Family dietary requirements',ol(diets,r=>sb(r,sub(r,'who','restriction','requirement','diet','style','practice')),5))
 +card('Upcoming meal preparation',ol(up(X(all,...MQF),t),r=>sb(r,sub(r,'cook','dish','time')),4))
 +card('Cooking responsibilities',wk.length?bars(cnt(wk,r=>d(r,'cook')),x=>x+' meals'):empty('Assign cooks in the meal plan.'))
 +card('Pending grocery lists',ol(X(all,...GLF).filter(r=>d(r,'stage')!=='Bought'),r=>sb(r,sub(r,'item','qty','store')),5)||empty('No pending list.'))
 +card('Pantry and fridge',`<p>${pn.length} pantry items worth ${money(worth(pn))}. ${fr.length} items in the fridge and freezer worth ${money(worth(fr))}.</p>`)
 +card('Reminders and notifications',rem.length?ol(rem,([r,txt,cls])=>sb(r,`${d(r,'item')} · ${txt}`,cls),8):empty('Nothing needs attention.'))
 +card('Nutrition goals',ol(X(all,'nu_fam'),r=>sb(r,sub(r,'goal')+' · '+num(d(r,'progress'))+'%'),3))
 +card('Food budget',bud?`<div class="wbvr"><div><span>Monthly</span>${meter(Math.min(100,Math.round(100*sum(mo,amt)/Math.max(1,num(d(bud,'amount'))))))}<b>${money(sum(mo,amt))} of ${money(d(bud,'amount'))}</b></div></div>`:`<p>${money(sum(mo,amt))} this month, ${money(sum(ye,amt))} this year.</p>`)
 +card('Average meal cost',`<p>${avg?money(avg)+' per meal across '+done.length+' cooked meals.':'Cook and cost a few meals to see an average.'}</p>`)
 +card('Upcoming deliveries',ol([...X(all,'gl_del').filter(open),...up(X(all,'sp_sched'),t)],r=>sb(r,sub(r,'order','supplier','courier','items','stage')),4)||empty('No deliveries expected.'))
 +card('Family dining',ol(up(X(all,...DNF,'dn_res'),t),r=>sb(r,sub(r,'meal','dish','place','time')),4))
 +card('Food waste',`<p>${wm.length} items wasted this month, about ${money(sum(wm,r=>num(d(r,'value'))))}.</p>`)
 +card('Suppliers',ol(X(all,...SPF).filter(r=>d(r,'preferred')==='Yes'),r=>sb(r,sub(r,'name','stype')),4))
 +card('Reports',`<p class="wnote">${all.length} records visible to ${esc(c.viewer)}. ${money(sum(ye,amt))} spent on food this year and ${w.length} waste entries.</p><div class="wreports">${[link('Expenditure reports',7,7),link('Waste reports',7,13),link('Meal plan history',7,0),link('Dashboard reports',7,19)].join('')}</div>`)
 +linksCard('Connected modules',[link('Household Operations',3),link('Family Finance',2),link('Health and Wellness',6),link('Calendar',8),link('Hospitality',15),link('Heritage and Legacy',18),link('Family Spiritual',5)])
 +`<div class="wnote"><a class="wlink" href="${ORCHARD}" target="_blank" rel="noopener">ORCHARD ↗</a> holds age-appropriate child nutrition and school meal plans. Children: ${esc(kids(c).join(', ')||'none')}.</div>`
 +note(SAFE)
}

// ---------- dispatch ----------
const prevModule=hooks.module
hooks.module=(spec,rs,c)=>spec.cat===7?`<div class="wb">${(V[spec.view]||(()=>''))(spec,rs,c)}</div>`:prevModule(spec,rs,c)
