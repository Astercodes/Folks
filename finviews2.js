// Family Financial Management: views, part 2.
import {hooks,esc,tiles,card,bars,meter,ring,empty,badge,fd,rel,addDays,pct,cols,spark,groupBy,uniq,sum,open,diff,num,monthKey,monthsBack,specOf,lines,d,FM,money,ofForm,reForm,F,byTime,byDate,list,btn,lock,dateBtn,avg,sameN,isInc,isExp,col,FACT,perMonth,note,tbl,privacyNote,rates,conv,sumM,netWorth,NWBARS,incomeMonths,monthlyIncome,V} from './finlib.js'
import {tally} from './govviews.js'
import {nextDate} from './relationship.js'
import {payoff} from './finviews.js'

const A=c=>c.everything.filter(r=>r.category===2)
const share=(a,b)=>b?Math.round(100*a/b):0
const mm=n=>Math.round(n*10)/10

// ---------- 11 tax ----------
V['f-tax']=(spec,rs,c)=>{
 const all=A(c),t=c.today,Y=Number(t.slice(0,4)),tx=reForm(all,/^tax(_|$)/).filter(r=>FM(r)!=='tax_x'),prof=ofForm(all,'tprofile'),fil=ofForm(all,'tfile'),ded=ofForm(all,'deduct'),ref=ofForm(all,'refund'),cor=ofForm(all,'corr'),adv=ofForm(all,'adviser')
 const due=sum(tx.filter(r=>open(r)),r=>Math.max(0,num(d(r,'tax'))-num(d(r,'paid')))),wh=sum(tx.filter(r=>FM(r)==='tax_wh'),r=>num(d(r,'paid'))||num(d(r,'tax')))
 const byYear=[...groupBy(tx.filter(r=>d(r,'year')),r=>d(r,'year'))].map(([k,a])=>[k,sum(a,r=>num(d(r,'tax')))]).sort((a,b)=>b[0]-a[0]).slice(0,6)
 const next=fil.filter(r=>open(r)&&d(r,'stage')!=='Paid').sort(byDate)[0]
 return privacyNote('Tax profiles and records are private to each person unless shared. Joint filings appear for both of you.')
 +tiles([[money(due),'Tax still to pay',due?'warn':'good'],[money(sum(ded.filter(r=>d(r,'year')==String(Y)),r=>num(d(r,'amount')))),'Deductions and credits this year'],[money(sum(ref.filter(r=>d(r,'stage')!=='Received'),r=>num(d(r,'amount')))),'Refunds expected'],[next?String(Math.max(0,diff(next.date,t))):'—','Days to next deadline',next&&diff(next.date,t)<=30?'warn':''],[String(cor.filter(r=>d(r,'action')==='Yes').length),'Letters needing action']])
 +card('Tax profiles',prof.length?`<div class="wcontacts">${prof.map(r=>btn(r,`<strong>${esc(d(r,'person')||r.title)}</strong><em>${esc(d(r,'jurisdiction'))} · ${esc(d(r,'status'))}</em><em>ID ${esc(d(r,'tin'))} · ${esc(d(r,'regime'))}</em>${lock(r)}`)).join('')}</div>`:'')
 +card('Filing calendar',list(fil.sort(byDate),r=>dateBtn(r,`${d(r,'form')} · ${d(r,'person')} · ${d(r,'stage')}${num(d(r,'amount'))?' · '+money(d(r,'amount')):''}`),8))
 +card('Tax by year',byYear.length?bars(byYear,money):'')
 +card('Liability and payments',list(tx.filter(r=>num(d(r,'tax'))).sort(byDate),r=>dateBtn(r,`${d(r,'ttype')} ${d(r,'year')} · due ${money(d(r,'tax'))}, paid ${money(d(r,'paid'))}`),8))
 +card('Deductions and credits',list(ded.sort(byDate).reverse(),r=>btn(r,`<time>${esc(d(r,'kind'))}</time>${esc(r.title)}<em>${money(d(r,'amount'))} · ${esc(d(r,'year'))}</em>`),6))
 +card('Withholding',wh?tiles([[money(wh),'Withheld to date']]):'')
 +card('Refunds',list(ref.sort(byDate),r=>btn(r,`<time>${esc(d(r,'stage'))}</time>${esc(r.title)}<em>${money(d(r,'amount'))} · ${esc(d(r,'year'))}</em>`)))
 +card('Correspondence',list(cor.sort(byDate).reverse(),r=>dateBtn(r,`${d(r,'authority')} · ${d(r,'subject')}${d(r,'action')==='Yes'?' · action needed':''}`),5))
 +card('Advisers',adv.length?`<div class="wcontacts">${adv.map(r=>btn(r,`<strong>${esc(r.title)}</strong><em>${esc(d(r,'firm'))} · ${esc(d(r,'specialty'))}</em><em>${esc(d(r,'phone'))} · ${money(d(r,'fee'))}</em>`)).join('')}</div>`:'')
 +card('Documents',list(ofForm(all,'doc').filter(r=>/^Tax/.test(r.feature)),r=>dateBtn(r,d(r,'kind')+' · '+d(r,'issuer'))))
}

// ---------- 12 insurance ----------
const TYPES=['Life','Health','Property','Vehicle','Disability','Travel','Liability']
V['f-insurance']=(spec,rs,c)=>{
 const all=A(c),t=c.today,pol=reForm(all,/^pol/).filter(open),prem=sum(pol,r=>perMonth(d(r,'premium'),d(r,'cad'))),cl=ofForm(all,'claim'),ben=ofForm(all,'benef'),ins=ofForm(all,'insurer')
 const soon=pol.filter(r=>(d(r,'renews')||r.date)&&diff(d(r,'renews')||r.date,t)<=60&&diff(d(r,'renews')||r.date,t)>=-5).sort((a,b)=>(d(a,'renews')||a.date).localeCompare(d(b,'renews')||b.date))
 const cov=TYPES.map(k=>[k,sum(pol.filter(r=>d(r,'ptype')===k),r=>num(d(r,'cover')))])
 const gaps=TYPES.filter(k=>!['Travel','Liability'].includes(k)&&!pol.some(r=>d(r,'ptype')===k))
 return tiles([[String(pol.length),'Active policies'],[money(prem*12),'Premiums per year'],[money(sum(pol,r=>num(d(r,'cover')))),'Total cover'],[String(soon.length),'Renewals in 60 days',soon.length?'warn':'good'],[String(cl.filter(r=>!['Paid','Rejected'].includes(d(r,'stage'))).length),'Open claims']])
 +(gaps.length?`<div class="walert warn"><b>Coverage gaps</b> No ${gaps.map(g=>g.toLowerCase()).join(', ')} policy recorded. This is a rule-based check, not advice.</div>`:'')
 +card('Cover by type',bars(cov.filter(x=>x[1]),money))
 +card('Policies',list(pol.sort((a,b)=>d(a,'ptype').localeCompare(d(b,'ptype'))),r=>btn(r,`<time>${esc(d(r,'ptype'))}</time>${esc(r.title)}<em>${esc(d(r,'insurer'))} · cover ${money(d(r,'cover'))} · ${money(d(r,'premium'))} ${d(r,'cad').toLowerCase()} · deductible ${money(d(r,'excess'))} · no. ${esc(d(r,'number'))}</em>${lock(r)}`),16))
 +card('Renewals',list(soon,r=>btn(r,`<time>${fd(d(r,'renews')||r.date)}</time>${esc(r.title)}<em>${rel(d(r,'renews')||r.date,t)} · ${money(d(r,'premium'))}</em>`,'warn')))
 +card('Claims',`<div class="wboard wb4">${['Filed','In review','Approved','Paid'].map(s=>col(s,cl.filter(r=>d(r,'stage')===s).map(r=>btn(r,`${esc(r.title)}<em>${money(d(r,'amount'))} · ${esc(d(r,'policy'))}</em>`)).join(''),cl.filter(r=>d(r,'stage')===s).length)).join('')}</div>`)
 +card('Beneficiaries',list(ben,r=>btn(r,`<time>${esc(d(r,'share'))}%</time>${esc(d(r,'beneficiary'))}<em>${esc(r.title)} · ${esc(d(r,'relation'))}</em>`)))
 +card('Providers',ins.length?`<div class="wcontacts">${ins.map(r=>btn(r,`<strong>${esc(r.title)}</strong><em>${esc(d(r,'type'))} · ${esc(d(r,'agent'))}</em><em>${esc(d(r,'phone'))} · claims ${esc(d(r,'claims'))}</em>`)).join('')}</div>`:'')
 +card('Coverage reviews',list(ofForm(all,'review').filter(r=>/^Insurance/.test(r.feature)).sort(byDate),r=>dateBtn(r,d(r,'outcome')+' · '+d(r,'change'))))
}

// ---------- 13 net worth ----------
V['f-networth']=(spec,rs,c)=>{
 const all=A(c),t=c.today,n=netWorth(all),snaps=ofForm(all,'snap').sort((a,b)=>(a.date||'').localeCompare(b.date||''))
 const ser=snaps.map(r=>({l:fd(r.date,true).replace(/ \d+$/,''),d:r.date,net:num(d(r,'cash'))+num(d(r,'savings'))+num(d(r,'investments'))+num(d(r,'property'))+num(d(r,'retirement'))-num(d(r,'liabilities'))}))
 const first=ser[0],last=ser.at(-1),growth=first&&last&&first.net?Math.round(1000*(n.net-first.net)/Math.abs(first.net))/10:0
 const yrs=first?Math.max(.5,diff(t,first.d)/365):1,cagr=first&&first.net>0&&n.net>0?Math.pow(n.net/first.net,1/yrs)-1:0.04
 const proj=[1,3,5,10].map(y=>[y+' year'+(y>1?'s':''),Math.round(n.net*Math.pow(1+cagr,y))])
 const people=uniq(all.map(r=>d(r,'holder')||d(r,'person')))
 const per=people.map(p=>{const mine=all.filter(r=>sameN(d(r,'holder')||d(r,'person'),p)),m=netWorth(mine);return [p,m.net]}).filter(x=>x[1])
 return privacyNote('Net worth is built from what you can see: your own records, joint records and anything your spouse has shared. Private records stay out of your spouse’s total.')
 +`<div class="wnet"><div><small>Family net worth</small><strong>${money(n.net)}</strong></div>${bars([...NWBARS(n),['Liabilities',n.debt,'bad']],money)}</div>`
 +tiles([[money(n.assets),'Total assets'],[money(n.debt),'Total liabilities'],[money(n.liquid),'Liquid net worth'],[n.assets?share(n.debt,n.assets)+'%':'—','Liabilities to assets',n.debt>n.assets*.5?'warn':'good'],[first?(growth>=0?'+':'')+growth+'%':'—','Since '+(first?fd(first.d,true):'first snapshot')]])
 +card('Net worth over time',ser.length>1?cols(ser.map(s=>({l:s.l,a:Math.max(0,s.net)})),['Net worth'],money):empty('Record a snapshot each quarter to see the trend.'))
 +card('Growth trend',ser.length>1?spark(ser.map(s=>s.net)):'')
 +card('Individual and collective',per.length?bars([...per,['Everyone shown',n.net]],money):'')
 +card('Projection (simple)',bars(proj,money)+note(`Compounds today’s net worth at ${mm(cagr*100)}% a year, the pace of your recorded growth (or 4% if there is no history). It ignores new savings, inflation and markets, so treat it as a guide only.`))
 +card('Property, business and possessions',list(reForm(all,/^asset/).sort((a,b)=>num(d(b,'value'))-num(d(a,'value'))),r=>btn(r,`<time>${money(d(r,'value'))}</time>${esc(r.title)}<em>${esc(d(r,'atype'))} · ${esc(d(r,'holder'))} · cost ${money(d(r,'basis'))}</em>${lock(r)}`),8))
 +card('Liabilities',list(reForm(all,/^debt/).filter(open).sort((a,b)=>num(d(b,'balance'))-num(d(a,'balance'))),r=>btn(r,`<time>${money(d(r,'balance'))}</time>${esc(r.title)}<em>${esc(d(r,'dtype'))}</em>`),6))
 +card('Snapshots',list(snaps.slice().reverse(),r=>btn(r,`<time>${fd(r.date,true)}</time>${esc(r.title)}<em>Assets ${money(num(d(r,'cash'))+num(d(r,'savings'))+num(d(r,'investments'))+num(d(r,'property'))+num(d(r,'retirement')))} · liabilities ${money(d(r,'liabilities'))}</em>`),6))
}

// ---------- 14 retirement ----------
export function retirement(all,p){
 const plan=all.filter(r=>FM(r)==='plan'&&sameN(d(r,'person'),p)).sort(byTime)[0];if(!plan)return null
 const ac=reForm(all,/^ret/).filter(r=>FM(r)!=='retinc'&&sameN(d(r,'person'),p)),inc=ofForm(all,'retinc').filter(r=>sameN(d(r,'person'),p))
 const age=num(d(plan,'age')),ra=num(d(plan,'retage'))||65,n=Math.max(0,ra-age),infl=num(d(plan,'inflation'))||3,ret=num(d(plan,'ret'))||6,rr=(1+ret/100)/(1+infl/100)-1
 const bal=sum(ac,r=>num(d(r,'balance'))),contrib=sum(ac,r=>(num(d(r,'employer'))+num(d(r,'personal')))*12)
 const pot=bal*Math.pow(1+rr,n)+(rr?contrib*(Math.pow(1+rr,n)-1)/rr:contrib*n)
 const need=num(d(plan,'expense')),other=sum(inc,r=>num(d(r,'amount'))),gapIncome=Math.max(0,need-other),target=gapIncome*25,fromPot=pot*.04,total=fromPot+other
 return {plan,age,ra,n,bal,contrib,pot,need,other,target,gap:Math.max(0,target-pot),ready:target?Math.min(100,Math.round(100*pot/target)):100,income:total,rr}
}
V['f-retire']=(spec,rs,c)=>{
 const all=A(c),t=c.today,people=uniq(ofForm(all,'plan').map(r=>d(r,'person'))),res=people.map(p=>[p,retirement(all,p)]).filter(x=>x[1])
 const bal=sum(reForm(all,/^ret/).filter(r=>FM(r)!=='retinc'),r=>num(d(r,'balance'))),mo=sum(reForm(all,/^ret/).filter(r=>FM(r)!=='retinc'),r=>num(d(r,'employer'))+num(d(r,'personal')))
 const gap=sum(res,x=>x[1].gap),pot=sum(res,x=>x[1].pot)
 return privacyNote('Retirement balances and plans are private to each person unless shared.')
 +tiles([[money(bal),'Retirement savings today'],[money(mo),'Contributed each month'],[money(pot),'Projected pot (today’s money)'],[money(gap),'Funding gap',gap?'warn':'good'],[res.length?Math.round(avg(res.map(x=>x[1].ready)))+'%':'—','Readiness']])
 +res.map(([p,x])=>card(p+'’s plan',`<div class="wsplit">${ring(x.ready)}<div>${tiles([[x.ra+' (in '+x.n+' years)','Retirement age'],[money(x.need),'Spending wanted per year'],[money(x.income),'Income projected per year',x.income>=x.need?'good':'warn'],[money(x.gap),'Gap in the pot',x.gap?'warn':'good']])}</div></div>${note(`Assumes ${mm(x.rr*100)}% real growth after inflation, a 4% yearly withdrawal and the contributions recorded today. Other income starts at retirement. It is a planning aid, not financial advice.`)}${btn(x.plan,'Open plan →')}`)).join('')
 +card('Accounts',list(reForm(all,/^ret/).filter(r=>FM(r)!=='retinc').sort((a,b)=>num(d(b,'balance'))-num(d(a,'balance'))),r=>btn(r,`<time>${money(d(r,'balance'))}</time>${esc(r.title)}<em>${esc(d(r,'person'))} · ${esc(d(r,'kind'))} · ${money(num(d(r,'employer'))+num(d(r,'personal')))}/mo</em>${lock(r)}`),10))
 +card('Contributions each month',bars(reForm(all,/^ret/).filter(r=>FM(r)!=='retinc'&&(num(d(r,'employer'))||num(d(r,'personal')))).flatMap(r=>[[r.title+' · employer',num(d(r,'employer'))],[r.title+' · personal',num(d(r,'personal'))]]).filter(x=>x[1]),money))
 +card('Expected retirement income',list(ofForm(all,'retinc'),r=>btn(r,`<time>${money(d(r,'amount'))}</time>${esc(r.title)}<em>${esc(d(r,'person'))} · from age ${esc(d(r,'age'))}</em>`)))
 +card('Beneficiaries',list(ofForm(all,'ben'),r=>btn(r,`<time>${esc(d(r,'share'))}%</time>${esc(d(r,'beneficiary'))}<em>${esc(d(r,'person'))} · ${esc(d(r,'relation'))}</em>`)))
 +card('Plan reviews',list(ofForm(all,'review').filter(r=>/retirement/i.test(r.feature)).sort(byDate),r=>dateBtn(r,d(r,'outcome')+' · '+d(r,'change'))))
}

// ---------- 15 extended family ----------
V['f-extended']=(spec,rs,c)=>{
 const all=A(c),t=c.today,sup=reForm(all,/^sup/).filter(r=>FM(r)!=='supbud'),act=sup.filter(open),mo=sum(act,r=>perMonth(d(r,'amount'),d(r,'freq'))),inc=monthlyIncome(all,t)
 const out=act.filter(r=>r.date&&diff(r.date,t)<0),ben=ofForm(all,'kinben'),bud=ofForm(all,'supbud')
 const byR=[...groupBy(act,r=>d(r,'recipient'))].map(([k,a])=>[k,sum(a,r=>perMonth(d(r,'amount'),d(r,'freq')))]).sort((a,b)=>b[1]-a[1])
 const byT=[...groupBy(act,r=>d(r,'stype'))].map(([k,a])=>[k,sum(a,r=>perMonth(d(r,'amount'),d(r,'freq')))]).sort((a,b)=>b[1]-a[1])
 const hist=monthsBack(6,t).map(m=>({l:m.l,a:sum(sup.filter(r=>monthKey(r._paid||r.date)===m.k&&r.status==='Complete'),r=>num(d(r,'amount')))}))
 return tiles([[money(mo),'Committed each month'],[inc?share(mo,inc)+'%':'—','Of monthly income',share(mo,inc)>20?'warn':''],[String(ben.length),'People supported'],[String(out.length),'Overdue',out.length?'bad':'good'],[money(sum(bud,r=>num(d(r,'limit')))),'Annual support budget']])
 +card('Who we support',byR.length?bars(byR,money):'')
 +card('By kind of support',byT.length?bars(byT,money):'')
 +card('Budget and limits',bud.length?`<div class="wbvr">${bud.map(r=>`<button data-act="record" data-id="${r.id}" data-cat="2"><span>${esc(r.title)}</span>${meter(pct(num(d(r,'spent')),num(d(r,'limit'))),num(d(r,'spent'))>num(d(r,'limit'))?'bad':'')}<b>${money(d(r,'spent'))} of ${money(d(r,'limit'))}</b><em>${share(num(d(r,'spent')),num(d(r,'limit')))}%</em></button>`).join('')}</div>`:'')
 +card('Upcoming payments',list(act.filter(r=>r.date).sort(byDate),r=>dateBtn(r,`${d(r,'recipient')} · ${money(d(r,'amount'))} ${d(r,'freq').toLowerCase()} · ${d(r,'stype')}`),8))
 +card('Outstanding obligations',list(out,r=>dateBtn(r,`${d(r,'recipient')} · ${money(d(r,'amount'))}`,'bad')))
 +card('Beneficiary register',ben.length?`<div class="wcontacts">${ben.map(r=>btn(r,`<strong>${esc(r.title)}</strong><em>${esc(d(r,'relation'))} · ${esc(d(r,'country'))}</em><em>${esc(d(r,'needs'))}</em>`)).join('')}</div>`:'')
 +card('Assistance history',list(sup.filter(r=>r.status==='Complete'||d(r,'_paid')).sort(byTime),r=>btn(r,`<time>${money(d(r,'amount'))}</time>${esc(r.title)}<em>${esc(d(r,'recipient'))} · ${esc(d(r,'stype'))}</em>`),6))
 +card('Documents',list(ofForm(all,'doc').filter(r=>/^Supporting/.test(r.feature)),r=>dateBtn(r,d(r,'kind')+' · '+d(r,'issuer'))))
}

// ---------- 16 approvals ----------
const route=(all,r)=>{const th=ofForm(all,'thresh').find(x=>sameN(d(x,'rtype'),d(r,'rtype')))||ofForm(all,'thresh')[0];if(!th)return d(r,'level')||'Joint';const a=num(d(r,'amount'));return a<=num(d(th,'single'))?'Individual (within '+money(d(th,'single'))+')':a>num(d(th,'multi'))&&num(d(th,'multi'))?'Multi-level (above '+money(d(th,'multi'))+')':'Joint (both approve)'}
V['f-approvals']=(spec,rs,c)=>{
 const all=A(c),t=c.today,req=reForm(all,/^req/),pend=req.filter(open),done=req.filter(r=>!open(r)),th=ofForm(all,'thresh'),del=ofForm(all,'deleg'),wf=ofForm(all,'wflow')
 const aud=[]
 req.forEach(r=>{aud.push([r.time,'Submitted',r.title,d(r,'requester')||r.owner]);lines(r,'_votes').forEach(([n,ch,dt])=>aud.push([new Date(dt||t).getTime(),ch==='For'||ch==='Approve'?'Approved by '+n:ch==='Against'?'Declined by '+n:ch+' · '+n,r.title,n]));if(d(r,'_closed'))aud.push([new Date(d(r,'_closed')).getTime(),'Decision: '+(d(r,'outcome')||'closed'),r.title,'Both'])})
 aud.sort((a,b)=>b[0]-a[0])
 return `<div class="wprivacy"><b>Shared resources only</b><span>Approvals apply to jointly agreed money and commitments. Spending from your own individual funds does not need your spouse’s approval.</span></div>`
 +tiles([[String(pend.length),'Waiting for a decision',pend.length?'warn':'good'],[money(sum(pend,r=>num(d(r,'amount')))),'Value awaiting approval'],[String(done.filter(r=>d(r,'outcome')==='Approved').length),'Approved'],[String(done.filter(r=>d(r,'outcome')==='Declined').length),'Declined'],[String(del.length),'Delegations']])
 +card('Pending approvals',list(pend.sort(byDate),r=>{const tl=tally(r,c.people,d(r,'rule')||'Unanimous'),m=c.people.filter(p=>!lines(r,'_votes').some(x=>sameN(x[0],p.name))).map(p=>p.name);return btn(r,`<time>${tl.for}/${tl.need}</time>${esc(r.title)}<em>${money(d(r,'amount'))} · ${esc(d(r,'rtype'))} · from ${esc(d(r,'fund'))} · requested by ${esc(d(r,'requester'))} · route: ${esc(route(all,r))}${m.length?' · waiting for '+esc(m.join(' and ')):''}${d(r,'urgency')==='Urgent'?' · urgent':''}</em>`,d(r,'urgency')==='Urgent'?'warn':'')},8)||empty('Nothing is waiting for approval.'))
 +card('Approval thresholds',th.length?tbl(['Request','Individual up to','Joint above','Multi-level above'],th.map(r=>[d(r,'rtype')||r.title,money(d(r,'single')),money(d(r,'joint')),money(d(r,'multi'))])):'')
 +card('Workflows',list(wf,r=>btn(r,`<time>above ${money(d(r,'applies'))}</time>${esc(r.title)}<em>${esc(d(r,'levels').replace(/\n/g,' → '))}</em>`)))
 +card('Delegated authority',list(del,r=>dateBtn(r,`${d(r,'from')} → ${d(r,'to')} · up to ${money(d(r,'limit'))} · ${d(r,'scope')}`)))
 +card('Decision history',list(done.sort(byDate).reverse(),r=>btn(r,`<time>${esc(d(r,'outcome'))}</time>${esc(r.title)}<em>${money(d(r,'amount'))} · ${esc(d(r,'rtype'))} · ${r.date?fd(r.date):''}</em>`,d(r,'outcome')==='Approved'?'ok':'bad'),8))
 +card('Audit trail',aud.length?tbl(['When','Event','Request','By'],aud.slice(0,14).map(x=>[new Date(x[0]).toLocaleDateString('en-US',{day:'numeric',month:'short',year:'numeric'}),x[1],x[2],x[3]])):'')
}

// ---------- 17 giving ----------
V['f-giving']=(spec,rs,c)=>{
 const all=A(c),t=c.today,Y=t.slice(0,4),g=reForm(all,/^give/),ytd=g.filter(r=>String(r.date).startsWith(Y)),tot=sum(ytd,r=>num(d(r,'amount'))),inc=sum(incomeMonths(all,t,12),x=>x.a)
 const vis=ofForm(all,'gvision').sort(byTime)[0],tgt=vis?num(d(vis,'pct')):10,rate=inc?Math.round(1000*tot/inc)/10:0
 const byT=[...groupBy(ytd,r=>d(r,'gtype'))].map(([k,a])=>[k,sum(a,r=>num(d(r,'amount')))]).sort((a,b)=>b[1]-a[1]),noRcpt=ytd.filter(r=>d(r,'receipt')!=='Yes'&&num(d(r,'amount'))>=50)
 const mon=monthsBack(12,t).map(m=>({l:m.l,a:sum(g.filter(r=>monthKey(r.date)===m.k),r=>num(d(r,'amount')))}))
 const bud=ofForm(all,'gbudget'),ini=ofForm(all,'ginit'),org=ofForm(all,'gorg'),imp=ofForm(all,'gimpact')
 return tiles([[money(tot),'Given this year'],[rate+'%','Of income (target '+tgt+'%)',rate>=tgt?'good':'warn'],[money(sum(ytd.filter(r=>d(r,'deduct')==='Yes'),r=>num(d(r,'amount')))),'Tax-deductible'],[String(noRcpt.length),'Gifts without receipts',noRcpt.length?'warn':'good'],[String(uniq(ytd.map(r=>d(r,'org'))).length),'Causes supported']])
 +(vis?card('Our giving vision',`<blockquote class="wquote">${esc(vis.notes||d(vis,'statement'))}</blockquote>${meter(Math.min(100,pct(rate,tgt)))}${note(`Giving ${rate}% of income against a ${tgt}% commitment.`)}`):'')
 +card('By type',byT.length?bars(byT,money):'')
 +card('Giving each month',cols(mon,['Given'],money))
 +card('Budgets',bud.length?`<div class="wbvr">${bud.map(r=>`<button data-act="record" data-id="${r.id}" data-cat="2"><span>${esc(r.title)}</span>${meter(pct(num(d(r,'given')),num(d(r,'limit'))))}<b>${money(d(r,'given'))} of ${money(d(r,'limit'))}</b><em>${share(num(d(r,'given')),num(d(r,'limit')))}%</em></button>`).join('')}</div>`:'')
 +card('Recurring commitments',list(g.filter(r=>/^(Weekly|Monthly|Annual)$/.test(d(r,'freq'))&&open(r)),r=>dateBtn(r,`${d(r,'org')} · ${money(d(r,'amount'))} ${d(r,'freq').toLowerCase()}`),6))
 +card('Initiatives',list(ini,r=>btn(r,`<time>${num(d(r,'progress'))}%</time>${esc(r.title)}<em>Our gift ${money(d(r,'raised'))} · goal ${money(d(r,'goal'))}</em>${meter(num(d(r,'progress')))}`)))
 +card('Receipts needed',list(noRcpt,r=>dateBtn(r,`${d(r,'org')} · ${money(d(r,'amount'))} · receipt ${d(r,'receipt').toLowerCase()}`,'warn')))
 +card('Impact',list(imp.sort(byDate).reverse(),r=>btn(r,`<time>${esc(d(r,'beneficiaries'))} people</time>${esc(d(r,'org'))}<em>${esc(d(r,'outcome'))}</em>`),5))
 +card('Organisations',org.length?`<div class="wcontacts">${org.map(r=>btn(r,`<strong>${esc(r.title)}</strong><em>${esc(d(r,'type'))} · ${esc(d(r,'cause'))}</em><em>${esc(d(r,'contact'))}</em>`)).join('')}</div>`:'')
 +card('Recent gifts',list(g.sort(byDate).reverse(),r=>dateBtn(r,`${money(d(r,'amount'))} · ${d(r,'gtype')} · ${d(r,'org')}`),8))
}

// ---------- 18 reports ----------
function reports(all,t){
 const Y=t.slice(0,4),months=incomeMonths(all,t,12),inc=all.filter(isInc).filter(r=>d(r,'basis')!=='Expected'),exp=all.filter(isExp),n=netWorth(all)
 const yr=r=>String(r.date).startsWith(Y),cat=(rs,f)=>[...groupBy(rs,f)].map(([k,a])=>[k,sum(a,r=>num(d(r,'amount')))]).sort((a,b)=>b[1]-a[1])
 const R=[]
 const gross=sum(inc.filter(yr),r=>num(d(r,'gross'))||num(d(r,'amount'))),net=sum(inc.filter(yr),r=>num(d(r,'amount')))
 R.push(['Income statement',['Source type','Gross','Net'],[...[...groupBy(inc.filter(yr),r=>d(r,'stype'))].map(([k,a])=>[k,money(sum(a,r=>num(d(r,'gross'))||num(d(r,'amount')))),money(sum(a,r=>num(d(r,'amount'))))]),['Total',money(gross),money(net)]]])
 R.push(['Income and expenditure',['Month','Income','Spending','Surplus'],months.map(m=>[m.l,money(m.a),money(m.b),money(m.a-m.b)])])
 let run=0;R.push(['Cash flow statement',['Month','Inflow','Outflow','Net flow','Running'],months.map(m=>{run+=m.a-m.b;return [m.l,money(m.a),money(m.b),money(m.a-m.b),money(run)]})])
 R.push(['Family balance sheet',['Item','Amount'],[...NWBARS(n).map(([k,v])=>['Asset · '+k,money(v)]),['Total assets',money(n.assets)],['Liabilities',money(n.debt)],['Net worth',money(n.net)]]])
 const bud=ofForm(all,'bud').filter(r=>d(r,'period')==='Monthly'&&monthKey(r.date)===monthKey(t)),spent=k=>sum(exp.filter(r=>d(r,'category')===k&&monthKey(r.date)===monthKey(t)),r=>num(d(r,'amount')))
 R.push(['Budget versus actual and variance',['Category','Budget','Actual','Variance'],bud.map(r=>{const a=num(d(r,'actual'))||spent(d(r,'category'));return [d(r,'category')||r.title,money(d(r,'planned')),money(a),money(num(d(r,'planned'))-a)]})])
 const sav=reForm(all,/^fund/);R.push(['Savings performance',['Fund','Balance','Target','Funded'],sav.map(r=>[r.title,money(d(r,'balance')),money(d(r,'target')),share(num(d(r,'balance')),num(d(r,'target')))+'%'])])
 const h=reForm(all,/^hold/);R.push(['Investment performance',['Holding','Cost','Value','Gain'],h.map(r=>[r.title,money(d(r,'cost')),money(d(r,'value')),money(num(d(r,'value'))-num(d(r,'cost')))])])
 R.push(['Debt and liability',['Debt','Balance','Rate','Monthly','Months left'],reForm(all,/^debt/).filter(open).map(r=>{const p=payoff(r);return [r.title,money(d(r,'balance')),d(r,'rate')+'%',money(d(r,'payment')),p.n===Infinity?'—':String(p.n)]})])
 const con=reForm(all,/^con(_|$)/).filter(r=>FM(r)!=='con_non');R.push(['Family contributions',['Person','Expected','Contributed'],[...groupBy(con,r=>d(r,'person'))].map(([k,a])=>[k,money(sum(a,r=>num(d(r,'amount')))),money(sum(a,r=>num(d(r,'actual'))))])])
 R.push(['Net worth statement',['Component','Amount'],[...NWBARS(n),['Liabilities',-n.debt],['Net worth',n.net]].map(([k,v])=>[k,money(v)])])
 R.push(['Extended family support',['Recipient','Support','Per month'],reForm(all,/^sup/).filter(r=>FM(r)!=='supbud'&&open(r)).map(r=>[d(r,'recipient'),d(r,'stype'),money(perMonth(d(r,'amount'),d(r,'freq')))])])
 R.push(['Charitable giving',['Type','Given this year'],cat(reForm(all,/^give/).filter(yr),r=>d(r,'gtype')).map(([k,v])=>[k,money(v)])])
 const tax=reForm(all,/^tax(_|$)/);R.push(['Tax summary',['Year','Type','Tax','Paid'],tax.map(r=>[d(r,'year'),d(r,'ttype'),money(d(r,'tax')),money(d(r,'paid'))])])
 R.push(['Financial goal progress',['Goal','Saved','Target','Progress'],reForm(all,/^goal/).map(r=>[r.title,money(d(r,'saved')),money(d(r,'target')),share(num(d(r,'saved')),num(d(r,'target')))+'%'])])
 const q=[0,1,2,3].map(i=>{const ms=months.filter(m=>{const mo=Number(m.k.slice(5,7));return Math.floor((mo-1)/3)===i&&m.k.startsWith(Y)});return ['Q'+(i+1)+' '+Y,money(sum(ms,x=>x.a)),money(sum(ms,x=>x.b)),money(sum(ms,x=>x.a-x.b))]})
 R.push(['Quarterly and annual summary',['Period','Income','Spending','Surplus'],[...q,['Year to date',money(sum(months.filter(m=>m.k.startsWith(Y)),x=>x.a)),money(sum(months.filter(m=>m.k.startsWith(Y)),x=>x.b)),money(sum(months.filter(m=>m.k.startsWith(Y)),x=>x.a-x.b))]]])
 const py=String(Number(Y)-1),a=k=>sum(inc.filter(r=>String(r.date).startsWith(k)),r=>num(d(r,'amount'))),b=k=>sum(exp.filter(r=>String(r.date).startsWith(k)),r=>num(d(r,'amount')))
 R.push(['Historical comparison',['Measure',py,Y,'Change'],[['Income (recorded)',money(a(py)),money(a(Y)),money(a(Y)-a(py))],['Spending (recorded)',money(b(py)),money(b(Y)),money(b(Y)-b(py))]]])
 const hh=cat(ofForm(all,'bud').filter(r=>monthKey(r.date)===monthKey(t)).map(r=>({...r,data:{...r.data,amount:d(r,'planned')}})),r=>d(r,'household')||'Main home')
 R.push(['Consolidated multi-household',['Household','Monthly budget'],hh.map(([k,v])=>[k,money(v)])])
 return R
}
V['f-reports']=(spec,rs,c)=>{
 const all=A(c),t=c.today,R=reports(all,t)
 return tiles([[String(R.length),'Live reports'],[String(rs.length),'Saved report settings'],[t,'Generated today']])
 +card('Report library',`<p class="wnote">Every report is built from the records you can see. Open one, then print it or save it as CSV for Excel. Printing offers “Save as PDF”.</p>`+R.map(([title,head,rows],i)=>`<details class="wreport" ${i<2?'open':''}><summary>${esc(title)}<small>${rows.length} rows</small></summary>${rows.length?tbl(head,rows):empty('No data yet for this report.')}<div class="wreports"><button data-act="csvtable" data-title="${esc(title)}">Download CSV for Excel</button><button data-act="printsec">Print or save as PDF</button></div></details>`).join(''))
 +card('Saved report settings',list(rs.sort(byTime),r=>btn(r,`<time>${esc(d(r,'format'))}</time>${esc(r.title)}<em>${esc(d(r,'kind'))} · ${esc(d(r,'period'))}</em>`),8))
}

// ---------- 19 dashboard ----------
V['f-dashboard']=(spec,rs,c)=>{
 const all=A(c),t=c.today,k=monthKey(t),n=netWorth(all),months=incomeMonths(all,t,12),cur=months.at(-1),exp=all.filter(isExp)
 const incM=cur.a,expM=cur.b,mo=monthlyIncome(all,t)||incM
 const bud=ofForm(all,'bud').filter(r=>d(r,'period')==='Monthly'&&monthKey(r.date)===k),P_=sum(bud,r=>num(d(r,'planned'))),sp=cat=>sum(exp.filter(r=>d(r,'category')===cat&&monthKey(r.date)===k),r=>num(d(r,'amount'))),A_=sum(bud,r=>num(d(r,'actual'))||sp(d(r,'category')))
 const ef=ofForm(all,'efund'),ess=sum(ofForm(all,'essential'),r=>num(d(r,'amount'))),cover=ess?sum(ef,r=>num(d(r,'balance')))/ess:0
 const goals=reForm(all,/^goal/).filter(open),gp=goals.length?Math.round(avg(goals.map(r=>pct(num(d(r,'saved')),num(d(r,'target')))))):0
 const bills=reForm(all,/^bill/).filter(r=>open(r)&&r.date&&diff(r.date,t)<=14&&diff(r.date,t)>=-30).sort(byDate)
 const pend=reForm(all,/^req/).filter(open),sup=sum(reForm(all,/^sup/).filter(r=>FM(r)!=='supbud'&&open(r)),r=>perMonth(d(r,'amount'),d(r,'freq'))),give=sum(reForm(all,/^give/).filter(r=>String(r.date).startsWith(t.slice(0,4))),r=>num(d(r,'amount')))
 const debts=reForm(all,/^debt/).filter(open),pay=sum(debts,r=>num(d(r,'payment'))),dti=mo?mm(100*pay/mo):0,rate=mo?Math.round(100*(mo-avg(months.slice(-4,-1).map(x=>x.b)))/mo):0
 const fc=(()=>{const base=avg(months.slice(-4,-1).map(x=>x.a-x.b));const bl=reForm(all,/^bill/).filter(open);return [1,2,3].map(i=>({l:monthsBack(1,addDays(t,30*i))[0].l,a:Math.max(0,mo),b:Math.max(0,mo-base)}))})()
 const health=[['Emergency fund',ess?Math.min(100,Math.round(cover/6*100)):0,cover>=3?'':'bad'],['Savings rate',Math.max(0,Math.min(100,rate*4)),rate>=15?'':'bad'],['Debt load',Math.max(0,100-dti*2.5),dti<=36?'':'bad'],['Budget discipline',P_?Math.max(0,Math.min(100,Math.round(100-Math.max(0,share(A_,P_)-90)*5))):0,A_<=P_?'':'bad'],['Goal progress',gp,'']]
 const score=Math.round(avg(health.map(x=>x[1])))
 const alerts=[];if(P_&&A_>P_)alerts.push(['bad','Spending is '+money(A_-P_)+' over the monthly budget.']);if(ess&&cover<3)alerts.push(['bad','The emergency fund covers only '+mm(cover)+' months of essentials.']);if(dti>36)alerts.push(['bad','Debt payments take '+dti+'% of income.'])
 bills.filter(r=>diff(r.date,t)<0).forEach(r=>alerts.push(['bad',r.title+' is overdue.']));if(pend.length)alerts.push(['warn',pend.length+' financial request'+(pend.length===1?' is':'s are')+' waiting for approval.'])
 const gap=ofForm(all,'plan').map(r=>retirement(all,d(r,'person'))).filter(Boolean).reduce((s,x)=>s+x.gap,0);if(gap)alerts.push(['warn','Retirement funding gap of '+money(gap)+' in today’s money.'])
 return privacyNote('Totals include only what you can see: your records, joint records and anything your spouse shared.')
 +tiles([[money(incM),'Income this month'],[money(expM),'Spending this month'],[money(n.cash+n.savings),'Cash and savings'],[money(n.net),'Net worth']])
 +tiles([[money(n.savings),'Total savings'],[money(n.inv),'Investments'],[money(n.assets),'Total assets'],[money(n.debt),'Total liabilities',n.debt?'warn':'good'],[P_?share(A_,P_)+'%':'—','Budget used',A_>P_?'bad':'good']])
 +`<div class="wgrid2">`
 +card('Financial health',`<div class="wsplit">${ring(score)}<div>${bars(health.map(([l,v,t2])=>[l,v,t2]),x=>x+'/100')}</div></div>${note('A simple rule-based score from five measures. It is a prompt for conversation, not a rating.')}`)
 +card('Alerts and insights',alerts.length?`<div class="wagenda">${alerts.map(([tone,tx])=>`<button class="${tone}" data-act="noop"><time>${tone==='bad'?'Act':'Watch'}</time>${esc(tx)}</button>`).join('')}</div>`:empty('Nothing needs attention.'))
 +card('Income and spending',cols(months.slice(-6).map(m=>({l:m.l,a:m.a,b:m.b})),['Income','Spending'],money))
 +card('Cash flow forecast',cols(fc,['Income','Spending'],money)+note('Projects the last three months forward. Scheduled bills and expected income refine it as you add them.'))
 +card('Emergency fund',ess?`${ring(Math.min(100,Math.round(cover/6*100)),mm(cover)+' mo')}${note(mm(cover)+' months of essentials covered. Target six months.')}`:empty('Add essential costs.'))
 +card('Financial goals',goals.length?`${ring(gp)}${list(goals.slice(0,3),r=>btn(r,`<time>${pct(num(d(r,'saved')),num(d(r,'target')))}%</time>${esc(r.title)}<em>${money(d(r,'saved'))} of ${money(d(r,'target'))}</em>`),3)}`:'')
 +card('Upcoming bills',list(bills,r=>dateBtn(r,`${money(d(r,'amount'))} · ${d(r,'btype')}`,diff(r.date,t)<0?'bad':''),6)||empty('No bills due in the next 14 days.'))
 +card('Pending approvals',list(pend,r=>btn(r,`<time>${money(d(r,'amount'))}</time>${esc(r.title)}<em>${esc(d(r,'requester'))}</em>`),4)||empty('None.'))
 +card('Extended family and giving',tiles([[money(sup),'Support each month'],[money(give),'Given this year']]))
 +`</div>`
 +card('Reports',`<div class="wreports"><button data-act="go" data-id="2" data-m="17">Open the report library</button><button data-act="go" data-id="2" data-m="12">Net worth</button><button data-act="go" data-id="2" data-m="1">Budget</button><button data-act="export">Export records (CSV)</button></div>`)
}

// ---------- 20 banking ----------
V['f-banking']=(spec,rs,c)=>{
 const all=A(c),t=c.today,rt=rates(all),acc=reForm(all,/^bank/),usd=r=>conv(rt,d(r,'balance'),d(r,'currency')),tot=sum(acc.filter(r=>d(r,'btype')!=='Credit card'),usd)
 const cur=[...groupBy(acc,r=>d(r,'currency')||'USD')].map(([k,a])=>[k,sum(a,r=>num(d(r,'balance'))),sum(a,usd)])
 const rec=ofForm(all,'recon'),openRec=rec.filter(r=>d(r,'state')!=='Matched'&&open(r)),fx=ofForm(all,'fx').sort((a,b)=>(a.date||'').localeCompare(b.date||'')),imp=ofForm(all,'imp'),xf=ofForm(all,'xfer'),integ=ofForm(all,'integ'),st=ofForm(all,'stmt')
 const latestFx=[...groupBy(fx,r=>d(r,'quote'))].map(([k,a])=>a.slice().sort((x,y)=>(y.date||'').localeCompare(x.date||''))[0])
 return privacyNote('Account balances are private to the owner unless the account is joint or shared. Bank connections need the account holder’s consent and can be revoked at any time.')
 +tiles([[money(tot),'Total across accounts (USD)'],[String(acc.length),'Accounts and cards'],[String(cur.length),'Currencies'],[String(openRec.length),'Reconciliations open',openRec.length?'warn':'good'],[String(integ.filter(r=>d(r,'consent')==='Granted').length),'Connections consented']])
 +card('Accounts',list(acc.sort((a,b)=>usd(b)-usd(a)),r=>btn(r,`<time>${esc(d(r,'currency')||'USD')} ${num(d(r,'balance')).toLocaleString('en-US')}</time>${esc(r.title)}<em>${esc(d(r,'btype'))} · ${esc(d(r,'bank'))} ···${esc(d(r,'number'))} · ${esc(d(r,'holder'))} (${esc(d(r,'space'))})${d(r,'signatories')?' · signatories: '+esc(d(r,'signatories')):''}</em>${lock(r)}`),12))
 +card('By currency',cur.length?tbl(['Currency','Balance','In USD'],cur.map(([k,b,u])=>[k,num(b).toLocaleString('en-US'),money(u)])):'')
 +card('Exchange rates',latestFx.length?tbl(['Pair','Rate','Date'],latestFx.map(r=>[d(r,'base')+'/'+d(r,'quote'),String(num(d(r,'rate'))),r.date?fd(r.date):''])):note('Add rates to convert foreign balances.'))
 +card('Reconciliation',list(rec.sort(byDate).reverse(),r=>dateBtn(r,`${d(r,'account')} · statement ${money(d(r,'bank'))} vs ours ${money(d(r,'book'))} · ${num(d(r,'bank'))===num(d(r,'book'))?'matched':'difference '+money(num(d(r,'bank'))-num(d(r,'book')))}`,num(d(r,'bank'))===num(d(r,'book'))?'ok':'warn'),6))
 +card('Transfers between accounts',list(xf.sort(byDate).reverse(),r=>dateBtn(r,`${money(d(r,'amount'))} ${d(r,'currency')} · ${d(r,'from')} → ${d(r,'to')}`),6))
 +card('Statements and imports',list([...st,...imp].sort(byDate).reverse(),r=>btn(r,`<time>${r.date?fd(r.date):''}</time>${esc(r.title)}<em>${esc(r.feature)}${d(r,'rows')?' · '+esc(d(r,'rows'))+' transactions':''}${r.files.length?' · '+r.files.length+' file':''}</em>`),6))
 +card('Bank connections and consent',integ.length?tbl(['Connection','Access','Consent','Until'],integ.map(r=>[d(r,'provider')||r.title,d(r,'scope'),d(r,'consent'),d(r,'expires')?fd(d(r,'expires')):'—'])):note('No bank connections. Nothing is shared with any bank or app until the account holder consents.'))
}

const prevModule=hooks.module
hooks.module=(spec,rs,c)=>spec.cat===2?`<div class="wb">${(V[spec.view]||(()=>''))(spec,rs,c)}</div>`:prevModule(spec,rs,c)
