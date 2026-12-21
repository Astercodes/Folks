// Family Financial Management: hooks and views, part 1.
import {hooks,esc,tiles,card,bars,meter,ring,empty,badge,fd,rel,addDays,pct,cols,spark,groupBy,uniq,sum,open,diff,num,monthKey,monthsBack,specOf,lines,d,FM,money,ofForm,reForm,F,byTime,byDate,list,btn,lock,dateBtn,avg,sameN,isInc,isExp,col,FACT,perMonth,note,tbl,privacyNote,rates,conv,sumM,netWorth,NWBARS,incomeMonths,monthlyIncome,V} from './finlib.js'
import {tally} from './govviews.js'
import {nextDate} from './relationship.js'
import './marviews.js'

// ---------- hooks ----------
let P=[];const prevSet=hooks.setPeople;hooks.setPeople=p=>{P=p;prevSet(p)}
const missing=r=>{const v=new Set(lines(r,'_votes').map(x=>x[0].toLowerCase()));return P.filter(p=>!v.has(p.name.toLowerCase())).map(p=>p.name)}
const prevStatus=hooks.status,prevMeta=hooks.meta,prevActions=hooks.actions,prevApply=hooks.apply
const GOOD=['Paid','Received','Reimbursed','Approved','Matched','Granted','Keep','Imported','Reviewed','Done','Filed']
const BAD=['Rejected','Declined','Revoked','Written off','Cancel','Missed']
hooks.status=(spec,r,t)=>{
 if(r.category!==2)return prevStatus(spec,r,t)
 const f=spec.form
 if(r.status==='Complete'&&spec.vote)return [d(r,'outcome')&&d(r,'outcome')!=='Open'?d(r,'outcome'):'Decided',d(r,'outcome')==='Declined'?'bad':'ok']
 if(spec.vote){const m=missing(r);return [m.length&&m.length<P.length?'Awaiting '+m.join(' and '):'Pending approval','warn']}
 if(r.status==='Complete'&&spec.ap)return ['Approved','ok']
 if(spec.ap){const m=missing(r);return [m.length&&m.length<P.length?'Awaiting '+m.join(' and '):'Awaiting approval','warn']}
 if(/^bill/.test(f)||/^sup/.test(f)&&f!=='supbud'){if(r.status==='Complete')return ['Settled','ok'];if(r.date){const n=diff(r.date,t);if(n<0)return ['Overdue','bad'];if(n<=7)return [n===0?'Due today':'Due in '+n+'d','warn']}return [/^bill/.test(f)&&d(r,'auto')==='Yes'?'Auto-pay':'Scheduled','']}
 if(/^debt/.test(f)){if(r.status==='Complete')return ['Cleared','ok'];if(r.date&&diff(r.date,t)<0)return ['Past final date','bad']}
 if(/^tax/.test(f)&&r.date&&open(r)&&diff(r.date,t)<0&&num(d(r,'paid'))<num(d(r,'tax')))return ['Unpaid','bad']
 if(spec.act==='stage'&&d(r,'stage')){const v=d(r,'stage');return [v,GOOD.includes(v)?'ok':BAD.includes(v)?'bad':'']}
 if(f==='alert')return [d(r,'state')||'Active',d(r,'state')==='Muted'?'':'ok']
 return prevStatus(spec,r,t)
}
hooks.meta=(spec,r,t)=>{
 if(r.category!==2)return prevMeta(spec,r,t)
 const j=a=>a.filter(Boolean).join(' · '),f=spec.form,$=k=>money(d(r,k)),dt=r.date&&fd(r.date)
 if(spec.vote&&r.status!=='Complete'){const tl=tally(r,P,d(r,'rule'));return j([money(d(r,'amount')),d(r,'requester'),d(r,'level'),tl.for+' of '+tl.need+' approvals',dt&&'by '+dt])}
 if(spec.vote)return j([money(d(r,'amount')),d(r,'requester'),d(r,'outcome'),dt])
 if(isInc(r))return j([d(r,'person'),d(r,'stype'),$('amount')+(d(r,'gross')?' net of '+$('gross'):''),d(r,'freq'),d(r,'basis')==='Expected'?'expected':'',dt])
 if(isExp(r))return j([d(r,'category'),$('amount'),d(r,'payer'),d(r,'method'),d(r,'need'),d(r,'space')==='Individual'?'individual':'shared',dt])
 if(f==='bud')return j([d(r,'period'),d(r,'category'),d(r,'scope'),$('planned')+' planned'+(num(d(r,'actual'))?' · '+$('actual')+' actual':''),dt&&'to '+dt])
 if(/^con/.test(f)&&f!=='con_non')return j([d(r,'person'),d(r,'resp'),$('actual')+' of '+$('amount'),dt&&'due '+dt])
 if(f==='sav')return j([d(r,'holder'),d(r,'space'),$('balance'),d(r,'rate')&&d(r,'rate')+'%'])
 if(/^fund/.test(f))return j([d(r,'purpose'),$('balance')+' of '+$('target'),pct(num(d(r,'balance')),num(d(r,'target')))+'%',dt&&'by '+dt])
 if(f==='efund')return j([d(r,'ecat'),d(r,'holder'),$('balance')+' of '+$('target')])
 if(/^hold/.test(f))return j([d(r,'atype'),d(r,'holder'),$('value'),(num(d(r,'cost'))?(num(d(r,'value'))>=num(d(r,'cost'))?'+':'−')+money(Math.abs(num(d(r,'value'))-num(d(r,'cost')))):'')])
 if(/^debt/.test(f))return j([d(r,'dtype'),d(r,'lender'),$('balance')+' owed',d(r,'rate')&&d(r,'rate')+'%',$('payment')+'/mo'])
 if(/^goal/.test(f))return j([d(r,'gtype'),d(r,'space'),$('saved')+' of '+$('target'),dt&&'by '+dt])
 if(/^bill/.test(f))return j([d(r,'btype'),d(r,'provider'),$('amount')+' '+(d(r,'cad')||'').toLowerCase(),dt&&'due '+dt])
 if(/^pol/.test(f))return j([d(r,'ptype'),d(r,'insurer'),'cover '+$('cover'),$('premium')+' '+(d(r,'cad')||'').toLowerCase()])
 if(/^sup/.test(f)&&f!=='supbud')return j([d(r,'recipient'),d(r,'stype'),$('amount')+' '+(d(r,'freq')||'').toLowerCase(),dt&&'next '+dt])
 if(/^give/.test(f))return j([d(r,'org'),d(r,'gtype'),$('amount'),d(r,'freq'),dt])
 if(/^bank/.test(f))return j([d(r,'btype'),d(r,'bank'),(d(r,'currency')||'USD')+' '+num(d(r,'balance')).toLocaleString('en-US'),d(r,'space')])
 if(/^asset/.test(f))return j([d(r,'atype'),d(r,'holder'),$('value')])
 if(/^ret/.test(f)&&f!=='retinc')return j([d(r,'person'),d(r,'kind'),$('balance'),d(r,'provider')])
 if(f==='plan')return j([d(r,'person'),'retire at '+d(r,'retage'),$('expense')+' a year'])
 if(f==='tax'||/^tax_/.test(f))return j([d(r,'person'),d(r,'ttype'),d(r,'year'),$('tax')+' due, '+$('paid')+' paid'])
 const b=prevMeta(spec,r,t);if(b)return b
 return j([d(r,'person')||d(r,'holder')||r.owner,dt,r.access==='Together'?'Shared':'Private'])
}
hooks.actions=(spec,r,t,c)=>{
 if(r.category!==2)return prevActions(spec,r,t,c)
 let a=prevActions(spec,r,t,c).filter(x=>x.a!=='ratify')
 const f=spec.form
 a=a.map(x=>x.a==='approve'?{...x,label:'Approve'}:x.a==='closedec'?{...x,label:'Record decision'}:x)
 if((/^bill/.test(f)||/^sup/.test(f)&&f!=='supbud')&&open(r)){a=a.filter(x=>x.a!=='done');a.push({a:'paid',label:'Mark paid',tone:'go',any:1})}
 const mine=c?.viewer&&(sameN(r.owner,c.viewer)||!r.owner)
 if(mine&&r.access!=='Together')a.push({a:'share',label:'Share with spouse',tone:'go'})
 if(mine&&r.access==='Together'&&!spec.vote)a.push({a:'unshare',label:'Make private'})
 return a
}
hooks.apply=(spec,r,act,arg,t,c)=>{
 if(r.category===2){
  if(act==='share')return {access:'Together',data:{_sharedOn:t}}
  if(act==='unshare')return {access:'Private',data:{_sharedOn:''}}
  if(act==='paid'){const f=spec.freq||d(r,'cad')||d(r,'freq'),map={Weekly:'Weekly',Monthly:'Monthly',Annual:'Yearly',Quarterly:'Monthly'}[f]
   if(!map)return {status:'Complete',data:{_paid:t,state:'Paid'}}
   const nxt=nextDate(r.date,map,addDays(r.date,1));return {date:nxt,data:{_paid:t,_last:r.date,state:'Upcoming'}}}
  const out=prevApply(spec,r,act,arg,t,c)
  if(act==='vote'&&spec.vote&&out&&!out.error){const rr={...r,data:{...r.data,...out.data}},tl=tally(rr,c?.people||P,d(rr,'rule')||'Unanimous');if(tl.pass||tl.voted>=tl.eligible){out.data.outcome=tl.pass?'Approved':'Declined';out.data._closed=t;out.status='Complete'}}
  if(act==='approve'&&out&&!out.error){const tl=tally({...r,data:{...r.data,...out.data}},c?.people||P,'Unanimous');if(arg.choice==='Approve'&&tl.pass){out.status='Complete';out.data._ratified=t}}
  return out
 }
 return prevApply(spec,r,act,arg,t,c)
}

// ---------- helpers ----------
const A=c=>c.everything.filter(r=>r.category===2)
const T=c=>c.today
const nm=c=>c.people.map(p=>p.name)
const cur=t=>monthKey(t)
const share=(a,b)=>b?Math.round(100*a/b):0
const monthCols=(all,t,n=6)=>cols(incomeMonths(all,t,n).map(m=>({l:m.l,a:m.a,b:m.b})),['Income','Spending'],money)

// ---------- 1 income ----------
V['f-income']=(spec,rs,c)=>{
 const all=A(c),t=T(c),inc=all.filter(isInc),act=inc.filter(r=>d(r,'basis')!=='Expected'),ex=inc.filter(r=>d(r,'basis')==='Expected')
 const months=incomeMonths(all,t,12),m3=months.slice(-4,-1).filter(x=>x.a>0),mo=avg(m3.map(x=>x.a)),yr=sum(months,x=>x.a)
 const gross=sum(act.filter(r=>monthKey(r.date)>=months[0].k),r=>num(d(r,'gross'))||num(d(r,'amount'))),net=yr,tax=gross-net
 const byType=[...groupBy(act.filter(r=>monthKey(r.date)>=months[0].k),r=>d(r,'stype'))].map(([k,a])=>[k,sum(a,r=>num(d(r,'amount')))]).sort((a,b)=>b[1]-a[1])
 const byPerson=[...groupBy(act.filter(r=>monthKey(r.date)>=months[0].k),r=>d(r,'person')||'Household')].map(([k,a])=>[k,sum(a,r=>num(d(r,'amount')))]).sort((a,b)=>b[1]-a[1])
 const fc=F(rs,'Income forecasting'),sch=F(rs,'Income frequency and payment schedules').map(r=>({...r,date:r.date?nextDate(r.date,({Weekly:'Weekly',Monthly:'Monthly',Annual:'Yearly'})[d(r,'freq')]||'Once',t):''})).sort(byDate)
 const forecast=sum(ex.filter(r=>r.date>t&&diff(r.date,t)<=90),r=>num(d(r,'amount')))
 return privacyNote('Each person’s own income is visible only to them unless they share it. Joint income and anything shared with your spouse appears for both.')
 +tiles([[money(mo),'Average monthly income (net)'],[money(yr),'Last 12 months (net)'],[gross?pct(tax,gross)+'%':'—','Withheld from gross'],[String(uniq(act.map(r=>d(r,'source')||r.title)).length),'Income sources'],[money(forecast),'Expected in 90 days']])
 +card('Income and spending, last 12 months',monthCols(all,t,12))
 +card('By type',byType.length?bars(byType,money):'')
 +card('By earner',byPerson.length?bars(byPerson,money):'')
 +card('Upcoming and expected',list(ex.filter(r=>r.date>=t).sort(byDate),r=>dateBtn(r,d(r,'source')+' · '+money(d(r,'amount'))+' · '+d(r,'person')),6))
 +card('Payment schedules',list(sch,r=>dateBtn(r,d(r,'person')+' · '+d(r,'freq')+' · '+money(d(r,'amount')))))
 +card('Forecasts',list(fc.sort(byTime),r=>btn(r,`<time>${esc(d(r,'period'))}</time>${esc(r.title)}<em>${money(d(r,'expected'))} · ${esc(d(r,'confidence'))} confidence · ${esc(d(r,'person'))}</em>`),4))
 +card('Recent receipts',list(act.sort(byDate).reverse(),r=>dateBtn(r,`${d(r,'stype')} · ${money(d(r,'amount'))}${d(r,'gross')?' (gross '+money(d(r,'gross'))+')':''}`),8))
}

// ---------- 2 budget ----------
V['f-budget']=(spec,rs,c)=>{
 const all=A(c),t=T(c),k=cur(t),bud=all.filter(r=>FM(r)==='bud'),exp=all.filter(isExp)
 const now=bud.filter(r=>monthKey(r.date)===k&&d(r,'period')==='Monthly')
 const spent=cat=>sumM(exp.filter(r=>d(r,'category')===cat),k)
 const lines_=now.map(r=>{const p=num(d(r,'planned')),a=num(d(r,'actual'))||spent(d(r,'category')||r.title);return {r,cat:d(r,'category')||r.title,p,a,u:share(a,p),kind:d(r,'kind')}})
 const P_=sum(lines_,x=>x.p),A_=sum(lines_,x=>x.a),over=lines_.filter(x=>x.p&&x.a>x.p),near=lines_.filter(x=>x.p&&x.a>x.p*.9&&x.a<=x.p)
 const fixed=sum(lines_.filter(x=>x.kind==='Fixed'),x=>x.p),vari=sum(lines_.filter(x=>x.kind!=='Fixed'),x=>x.p)
 const hist=monthsBack(6,t).map(m=>{const b=bud.filter(r=>monthKey(r.date)===m.k&&d(r,'period')==='Monthly');return {l:m.l,a:sum(b,r=>num(d(r,'planned'))),b:sum(b,r=>num(d(r,'actual'))||(m.k===k?spent(d(r,'category')):0))}})
 const pending=bud.filter(r=>r.status!=='Complete'),re=F(rs,'Budget adjustments and reallocations'),al=F(rs,'Overspending alerts'),catg=F(rs,'Customisable budget categories')
 const hh=[...groupBy(now,r=>d(r,'household')||'Main home')].map(([k,a])=>[k,sum(a,r=>num(d(r,'planned')))])
 const sc=[...groupBy(now,r=>d(r,'scope')||'Collective')].map(([k,a])=>[k,sum(a,r=>num(d(r,'planned')))])
 return tiles([[money(P_),'Budgeted this month'],[money(A_),'Spent so far'],[P_?share(A_,P_)+'%':'—','Budget used',A_>P_?'bad':share(A_,P_)>90?'warn':'good'],[String(over.length),'Over budget',over.length?'bad':'good'],[String(pending.length),'Awaiting approval',pending.length?'warn':'good']])
 +(over.length?`<div class="walert bad"><b>Overspending</b> ${over.map(x=>esc(x.cat)+' is '+money(x.a-x.p)+' over').join(' · ')}</div>`:'')+(near.length&&!over.length?`<div class="walert warn"><b>Close to the limit</b> ${near.map(x=>esc(x.cat)+' at '+x.u+'%').join(' · ')}</div>`:'')
 +card('Budget versus actual',lines_.length?`<div class="wbvr">${lines_.sort((a,b)=>b.u-a.u).map(x=>`<button data-act="record" data-id="${x.r.id}" data-cat="2"><span>${esc(x.cat)}</span>${meter(Math.min(100,x.u),x.u>100?'bad':x.u>90?'warn':'')}<b>${money(x.a)} of ${money(x.p)}</b><em>${x.u}%</em></button>`).join('')}</div>`:empty('Add monthly budget lines to see them here.'))
 +card('Variance analysis',lines_.length?tbl(['Category','Planned','Actual','Variance','Used'],lines_.map(x=>[x.cat,money(x.p),money(x.a),(x.p-x.a>=0?'+':'−')+money(Math.abs(x.p-x.a)),x.u+'%'])):'')
 +card('Fixed and variable',fixed+vari?bars([['Fixed',fixed],['Variable',vari]],money):'')
 +card('Collective and individual',sc.length>1?bars(sc,money):'')
 +card('By household',hh.length>1?bars(hh,money):'')
 +card('Historical comparison',hist.some(x=>x.a)?cols(hist,['Budgeted','Spent'],money):'')
 +card('Reallocations',list(re.sort(byTime),r=>btn(r,`<time>${money(d(r,'amount'))}</time>${esc(d(r,'from'))} → ${esc(d(r,'to'))}<em>${esc(d(r,'reason'))}</em>`)))
 +card('Alerts',list(al,r=>btn(r,`<time>${esc(d(r,'threshold'))}%</time>${esc(d(r,'item')||r.title)}<em>${esc(d(r,'notify'))} · ${esc(d(r,'state'))}</em>`)))
 +card('Budget categories',catg.length?`<div class="wchips">${catg.map(r=>`<span>${esc(d(r,'group'))} · ${esc(r.title)}</span>`).join('')}</div>`:'')
}

// ---------- 3 expenses ----------
V['f-expense']=(spec,rs,c)=>{
 const all=A(c),t=T(c),k=cur(t),exp=all.filter(isExp),mk=monthKey(addDays(t,-31)),mon=exp.filter(r=>monthKey(r.date)===k),last=exp.filter(r=>monthKey(r.date)===mk)
 const tot=sum(mon,r=>num(d(r,'amount'))),ess=sum(mon.filter(r=>d(r,'need')==='Essential'),r=>num(d(r,'amount'))),ow=exp.filter(r=>d(r,'reimb')==='Owed')
 const g=(rs_,f)=>[...groupBy(rs_,f)].map(([x,a])=>[x,sum(a,r=>num(d(r,'amount')))]).sort((a,b)=>b[1]-a[1])
 const yr=exp.filter(r=>monthKey(r.date)>=monthsBack(12,t)[0].k)
 const trend=incomeMonths(all,t,6).map(m=>({l:m.l,a:m.b}))
 const delta=sum(last,r=>num(d(r,'amount')))?Math.round(100*(tot-sum(last,r=>num(d(r,'amount'))))/sum(last,r=>num(d(r,'amount')))):0
 return tiles([[money(tot),'Spent this month'],[last.length?(delta>=0?'+':'')+delta+'%':'—','Against last month',delta>10?'warn':''],[tot?share(ess,tot)+'%':'—','Essential share'],[money(sum(ow,r=>num(d(r,'amount')))),'Owed back to us',ow.length?'warn':'good'],[money(sum(yr,r=>num(d(r,'amount')))),'Last 12 months']])
 +card('Spending trend',cols(trend,['Spending'],money))
 +card('By category, this month',mon.length?bars(g(mon,r=>d(r,'category')),money):'')
 +card('Essential and discretionary',mon.length?bars(g(mon,r=>d(r,'need')),money):'')
 +card('Individual and shared',mon.length?bars(g(mon,r=>d(r,'space')),money):'')
 +card('By family member',mon.length?bars(g(mon,r=>d(r,'allocate')||d(r,'payer')),money):'')
 +card('Payment methods',mon.length?bars(g(mon,r=>d(r,'method')),money):'')
 +card('Recurring and one-time',mon.length?bars(g(mon,r=>d(r,'recur')),money):'')
 +card('Reimbursements',list(F(rs,'Reimbursement tracking').filter(open).sort(byDate),r=>btn(r,`<time>${esc(d(r,'stage'))}</time>${esc(r.title)}<em>${esc(d(r,'from'))} · ${money(d(r,'amount'))}</em>`))+list(ow,r=>btn(r,`<time>owed</time>${esc(r.title)}<em>${money(d(r,'amount'))} · ${esc(d(r,'payer'))}</em>`)))
 +card('Largest this month',list(mon.slice().sort((a,b)=>num(d(b,'amount'))-num(d(a,'amount'))),r=>dateBtn(r,`${money(d(r,'amount'))} · ${d(r,'category')} · ${d(r,'method')}`),6))
 +card('Recent transactions',list(exp.slice().sort(byDate).reverse(),r=>dateBtn(r,`${money(d(r,'amount'))} · ${d(r,'category')} · ${d(r,'payer')}`),10))
}

// ---------- 4 contributions ----------
V['f-contrib']=(spec,rs,c)=>{
 const all=A(c),t=T(c),con=all.filter(r=>/^con(_|$)/.test(FM(r))&&FM(r)!=='con_non'),non=reForm(all,/^con_non$/)
 const by=[...groupBy(con,r=>d(r,'person'))].map(([p,a])=>({p,e:sum(a,r=>num(d(r,'amount'))),a:sum(a,r=>num(d(r,'actual')))}))
 const E=sum(by,x=>x.e),Ac=sum(by,x=>x.a),out=con.filter(r=>num(d(r,'actual'))<num(d(r,'amount'))&&r.date&&r.date<=addDays(t,7))
 const inc=monthlyIncome(all,t)
 return tiles([[money(E),'Expected contributions'],[money(Ac),'Contributed'],[E?share(Ac,E)+'%':'—','Received on time',Ac>=E?'good':'warn'],[money(sum(out,r=>num(d(r,'amount'))-num(d(r,'actual')))),'Outstanding',out.length?'warn':'good'],[money(sum(non,r=>num(d(r,'value')))),'Value of non-financial help']])
 +card('Expected versus actual',by.length?`<div class="wtable"><div class="wth"><b>Person</b><b>Expected</b><b>Contributed</b><b>Share</b></div>${by.map(x=>`<div class="wtr"><span>${esc(x.p)}</span><span>${money(x.e)}</span><span>${money(x.a)}</span><span>${E?share(x.a,Ac||1)+'%':'—'}</span></div>`).join('')}</div>`:'')
 +card('By responsibility',con.length?bars([...groupBy(con,r=>d(r,'resp'))].map(([k,a])=>[k,sum(a,r=>num(d(r,'amount')))]),money):'')
 +card('Joint and individual pools',con.length?bars([...groupBy(con,r=>d(r,'pool'))].map(([k,a])=>[k,sum(a,r=>num(d(r,'actual')))]),money):'')
 +card('Outstanding contributions',list(out.sort(byDate),r=>dateBtn(r,`${d(r,'person')} owes ${money(num(d(r,'amount'))-num(d(r,'actual')))}`,'warn')))
 +card('Schedule',list(con.filter(r=>r.date>=t).sort(byDate),r=>dateBtn(r,`${d(r,'person')} · ${d(r,'ctype')} · ${money(d(r,'amount'))}`),6))
 +card('Non-financial contributions',non.length?bars(non.map(r=>[d(r,'person')+' · '+d(r,'kind'),num(d(r,'hours'))]),x=>x+' h/mo'):'')
 +card('Reminders',list(F(rs,'Contribution reminders').sort(byDate),r=>dateBtn(r,d(r,'item')+' · '+d(r,'freq'))))
 +card('Reviews',list(F(rs,'Periodic contribution review').sort(byDate),r=>dateBtn(r,d(r,'outcome')+' · '+d(r,'change'))))
}

// ---------- 5 savings ----------
V['f-savings']=(spec,rs,c)=>{
 const all=A(c),t=T(c),acc=reForm(all,/^sav$/),funds=reForm(all,/^fund/),tx=reForm(all,/^txn/),sch=ofForm(all,'sched')
 const bal=sum(acc,r=>num(d(r,'balance'))),tg=sum(funds,r=>num(d(r,'target'))),fb=sum(funds,r=>num(d(r,'balance'))),mo=sum(funds,r=>num(d(r,'monthly')))
 const int=sum(tx.filter(r=>d(r,'kind')==='Interest'&&String(r.date).startsWith(t.slice(0,4))),r=>num(d(r,'amount')))
 const rate=monthlyIncome(all,t)?share(mo,monthlyIncome(all,t)):0
 const proj=r=>{const left=num(d(r,'target'))-num(d(r,'balance')),m=num(d(r,'monthly'));return left<=0?'Funded':m?Math.ceil(left/m)+' months':'No contributions'}
 const months=monthsBack(6,t)
 return tiles([[money(bal),'In savings accounts'],[tg?pct(fb,tg)+'%':'—','Of fund targets'],[money(mo),'Saved each month'],[rate+'%','Of income saved',rate>=15?'good':rate<5?'warn':''],[money(int),'Interest this year']])
 +card('Accounts',list(acc.sort((a,b)=>num(d(b,'balance'))-num(d(a,'balance'))),r=>btn(r,`<time>${money(d(r,'balance'))}</time>${esc(r.title)}<em>${esc(d(r,'holder'))} · ${esc(d(r,'space'))} · ${esc(d(r,'rate'))}%${lock(r)}</em>`),8))
 +card('Purpose-based funds',funds.length?`<div class="wbvr">${funds.sort((a,b)=>pct(num(d(b,'balance')),num(d(b,'target')))-pct(num(d(a,'balance')),num(d(a,'target')))).map(r=>`<button data-act="record" data-id="${r.id}" data-cat="2"><span>${esc(r.title)}</span>${meter(pct(num(d(r,'balance')),num(d(r,'target'))))}<b>${money(d(r,'balance'))} of ${money(d(r,'target'))}</b><em>${proj(r)}</em></button>`).join('')}</div>`:'')
 +card('Short-term and long-term',funds.length?bars([['Short-term',sum(funds.filter(r=>d(r,'horizon')==='Short-term'),r=>num(d(r,'balance')))],['Long-term',sum(funds.filter(r=>d(r,'horizon')==='Long-term'),r=>num(d(r,'balance')))]],money):'')
 +card('Savings added each month',cols(months.map(m=>({l:m.l,a:sum(tx.filter(r=>monthKey(r.date)===m.k&&d(r,'kind')==='Deposit'),r=>num(d(r,'amount'))),b:sum(tx.filter(r=>monthKey(r.date)===m.k&&d(r,'kind')==='Withdrawal'),r=>num(d(r,'amount')))})),['Deposits','Withdrawals'],money))
 +card('Scheduled contributions',list(sch.sort(byDate),r=>dateBtn(r,`${money(d(r,'amount'))} ${d(r,'freq').toLowerCase()} · ${d(r,'fund')}`),6))
 +card('Allocation of income',list(ofForm(all,'alloc').filter(r=>/^Savings/.test(r.feature)),r=>btn(r,`<time>${esc(d(r,'pct'))}%</time>${esc(d(r,'fund'))}<em>${esc(d(r,'source'))} · ${money(d(r,'amount'))}</em>`)))
 +card('Recent deposits and withdrawals',list(tx.sort(byDate).reverse(),r=>dateBtn(r,`${d(r,'kind')} · ${money(d(r,'amount'))} · ${d(r,'account')}`),8))
}

// ---------- 6 investments ----------
V['f-invest']=(spec,rs,c)=>{
 const all=A(c),t=T(c),h=reForm(all,/^hold/),cost=sum(h,r=>num(d(r,'cost'))),val=sum(h,r=>num(d(r,'value'))),gain=val-cost
 const dv=ofForm(all,'div'),ytd=sum(dv.filter(r=>String(r.date).startsWith(t.slice(0,4))),r=>num(d(r,'amount'))),yld=val?Math.round(1000*sum(h,r=>num(d(r,'value'))*num(d(r,'yield'))/100)/val)/10:0
 const alloc=[...groupBy(h,r=>d(r,'atype'))].map(([k,a])=>[k,sum(a,r=>num(d(r,'value')))]).sort((a,b)=>b[1]-a[1])
 const mat=h.filter(r=>d(r,'maturity')).sort((a,b)=>d(a,'maturity').localeCompare(d(b,'maturity'))),vals=ofForm(all,'val').sort((a,b)=>(a.date||'').localeCompare(b.date||''))
 const hist=monthsBack(8,t).map(m=>sum(vals.filter(r=>monthKey(r.date)===m.k),r=>num(d(r,'value')))).filter(Boolean)
 const gains=ofForm(all,'gain'),real=sum(gains.filter(r=>d(r,'kind')==='Realised'),r=>num(d(r,'value'))-num(d(r,'cost')))
 return privacyNote('Individual portfolios are visible only to their owner. Joint holdings and anything shared appear for both of you.')
 +tiles([[money(val),'Portfolio value'],[(gain>=0?'+':'')+money(gain),'Unrealised gain',gain>=0?'good':'bad'],[cost?(gain>=0?'+':'')+pct(Math.abs(gain),cost)+'%':'—','Return on cost'],[money(ytd),'Income this year'],[yld+'%','Weighted yield']])
 +card('Allocation',alloc.length?bars(alloc.map(([k,v])=>[k+' · '+share(v,val)+'%',v]),money):'')
 +card('Holdings',list(h.sort((a,b)=>num(d(b,'value'))-num(d(a,'value'))),r=>btn(r,`<time>${money(d(r,'value'))}</time>${esc(r.title)}<em>${esc(d(r,'atype'))} · ${esc(d(r,'holder'))} · ${num(d(r,'cost'))?(num(d(r,'value'))>=num(d(r,'cost'))?'+':'−')+pct(Math.abs(num(d(r,'value'))-num(d(r,'cost'))),num(d(r,'cost')))+'%':''}</em>${lock(r)}`),10))
 +card('Performance history',hist.length>1?spark(hist)+note('Total of recorded valuations by month.'):'')
 +card('Gains and losses',gains.length?tiles([[(real>=0?'+':'')+money(real),'Realised'],[(gain>=0?'+':'')+money(gain),'Unrealised']])+list(gains.sort(byDate).reverse(),r=>dateBtn(r,`${d(r,'kind')} · ${money(num(d(r,'value'))-num(d(r,'cost')))}`),4):'')
 +card('Dividends and returns',list(dv.sort(byDate).reverse(),r=>dateBtn(r,`${d(r,'kind')} · ${money(d(r,'amount'))} · ${d(r,'asset')}`),6))
 +card('Maturity dates',list(mat,r=>btn(r,`<time>${fd(d(r,'maturity'))}</time>${esc(r.title)}<em>${money(d(r,'value'))} · ${rel(d(r,'maturity'),t)}</em>`),5))
 +card('Acquisitions and contributions',list([...ofForm(all,'acq'),...ofForm(all,'icon')].sort(byDate).reverse(),r=>dateBtn(r,`${esc(r.feature)} · ${d(r,'asset')} · ${money(d(r,'amount')||num(d(r,'price'))*num(d(r,'units')))}`),6))
 +card('Documents',list(ofForm(all,'doc').filter(r=>/^Investment/.test(r.feature)),r=>dateBtn(r,d(r,'kind')+' · '+d(r,'issuer'))))
}

// ---------- 7 debt ----------
export const payoff=r=>{const B=num(d(r,'balance')),Pm=num(d(r,'payment')),i=num(d(r,'rate'))/1200;if(!B)return {n:0,int:0};if(!Pm)return {n:Infinity,int:0};if(!i)return {n:Math.ceil(B/Pm),int:0};if(Pm<=B*i)return {n:Infinity,int:Infinity};const n=Math.ceil(-Math.log(1-i*B/Pm)/Math.log(1+i));return {n,int:Math.round(n*Pm-B)}}
V['f-debt']=(spec,rs,c)=>{
 const all=A(c),t=T(c),debts=reForm(all,/^debt/).filter(open),paid=reForm(all,/^debt/).filter(r=>!open(r)),tot=sum(debts,r=>num(d(r,'balance'))),pay=sum(debts,r=>num(d(r,'payment')))
 const inc=monthlyIncome(all,t),dti=inc?Math.round(1000*pay/inc)/10:0,orig=sum(debts,r=>num(d(r,'principal')))
 const sched=ofForm(all,'pay'),goal=ofForm(all,'dgoal'),cl=ofForm(all,'cleared')
 const order=debts.slice().sort((a,b)=>num(d(b,'rate'))-num(d(a,'rate')))
 const intPaid=sum(sched.filter(r=>r.status==='Complete'),r=>num(d(r,'interest'))),prinPaid=sum(sched.filter(r=>r.status==='Complete'),r=>num(d(r,'principal')))
 return privacyNote('Personal debts are visible only to the borrower unless shared. Joint debts and shared mortgages appear for both.')
 +tiles([[money(tot),'Total owed'],[money(pay),'Monthly payments'],[inc?dti+'%':'—','Debt-to-income',dti>36?'bad':dti>20?'warn':'good'],[orig?pct(orig-tot,orig)+'%':'—','Repaid so far'],[String(debts.length),'Active debts']])
 +card('Debt-to-income',inc?`${meter(Math.min(100,dti*2.5),dti>36?'bad':dti>20?'warn':'')}${note(`Payments of ${money(pay)} against ${money(inc)} average monthly income. Under 20% is comfortable, 20–36% is manageable, over 36% is stretched.`)}`:'')
 +card('Debts',list(debts.sort((a,b)=>num(d(b,'balance'))-num(d(a,'balance'))),r=>{const p=payoff(r);return btn(r,`<time>${money(d(r,'balance'))}</time>${esc(r.title)}<em>${esc(d(r,'dtype'))} · ${esc(d(r,'rate'))}% · ${money(d(r,'payment'))}/mo · ${p.n===Infinity?'payment too low':p.n+' months left'}${p.int&&p.int!==Infinity?' · '+money(p.int)+' interest':''}</em>${lock(r)}`)},10))
 +card('Repayment order (highest interest first)',order.length?`<ol class="wrank">${order.map(r=>`<li>${btn(r,`${esc(r.title)}<em>${esc(d(r,'rate'))}% on ${money(d(r,'balance'))}</em>`)}</li>`).join('')}</ol>`+note('Paying extra on the highest-rate debt first saves the most interest.'):'')
 +card('Payoff projection',debts.length?bars(debts.map(r=>[r.title,Math.min(240,payoff(r).n===Infinity?240:payoff(r).n)]),x=>x>=240?'never':x+' mo'):'')
 +card('Principal and interest paid',prinPaid+intPaid?bars([['Principal',prinPaid],['Interest',intPaid,'bad']],money):'')
 +card('Next payments',list(sched.filter(open).sort(byDate),r=>dateBtn(r,`${d(r,'debt')} · ${money(d(r,'amount'))} (principal ${money(d(r,'principal'))}, interest ${money(d(r,'interest'))})`),6))
 +card('Repayment goals',list(goal.sort(byDate),r=>btn(r,`<time>${num(d(r,'progress'))}%</time>${esc(r.title)}<em>${esc(d(r,'debt'))} · target ${money(d(r,'target'))} · ${esc(d(r,'strategy'))}</em>${meter(num(d(r,'progress')))}`)))
 +card('Final payment dates',list(debts.filter(r=>r.date).sort(byDate),r=>dateBtn(r,d(r,'dtype')+' · '+rel(r.date,t)),6))
 +card('Cleared debts',list([...cl,...paid].sort(byDate).reverse(),r=>btn(r,`<time>${r.date?fd(r.date):''}</time>${esc(r.title)}<em>${d(r,'total')?'Paid '+money(d(r,'total')):'Cleared'}</em>`,'ok')))
}

// ---------- 8 emergency ----------
V['f-emergency']=(spec,rs,c)=>{
 const all=A(c),t=T(c),funds=ofForm(all,'efund'),bal=sum(funds,r=>num(d(r,'balance'))),tg=sum(funds,r=>num(d(r,'target'))),mo=sum(funds,r=>num(d(r,'monthly')))
 const ess=ofForm(all,'essential'),need=sum(ess,r=>num(d(r,'amount'))),cover=need?bal/need:0,wd=ofForm(all,'withdraw'),rep=ofForm(all,'replen')
 const low=funds.filter(r=>num(d(r,'min'))&&num(d(r,'balance'))<num(d(r,'min')))
 const verdict=!need?'Add your essential monthly costs to see how long the fund would last.':cover<1?'Critical: less than one month of essentials is covered.':cover<3?'Low: aim for at least three months.':cover<6?'Reasonable: you are on the way to six months.':'Strong: six months or more of essentials is covered.'
 return tiles([[money(bal),'Emergency fund'],[need?cover.toFixed(1)+' months':'—','Of essentials covered',cover>=6?'good':cover<3?'bad':'warn'],[money(need),'Essential spending a month'],[tg?pct(bal,tg)+'%':'—','Of target'],[String(low.length),'Below minimum',low.length?'bad':'good']])
 +`<div class="wsplit">${ring(tg?pct(bal,tg):0)}<div><h6>Fund adequacy</h6>${note(verdict)}${need?note('Six months of essentials is '+money(need*6)+'. '+(bal>=need*6?'The fund meets it.':'Still needed: '+money(need*6-bal)+(mo?' · about '+Math.ceil((need*6-bal)/mo)+' months at '+money(mo)+' a month.':'.'))):''}</div></div>`
 +(low.length?`<div class="walert bad"><b>Minimum balance</b> ${low.map(r=>esc(r.title)+' is below '+money(d(r,'min'))).join(' · ')}</div>`:'')
 +card('Funds',list(funds.sort((a,b)=>num(d(b,'balance'))-num(d(a,'balance'))),r=>btn(r,`<time>${money(d(r,'balance'))}</time>${esc(r.title)}<em>${esc(d(r,'ecat'))} · ${esc(d(r,'space'))} · target ${money(d(r,'target'))} · minimum ${money(d(r,'min'))}</em>${meter(pct(num(d(r,'balance')),num(d(r,'target'))))}`)))
 +card('Essential monthly spending',ess.length?bars([...groupBy(ess,r=>d(r,'group'))].map(([k,a])=>[k,sum(a,r=>num(d(r,'amount')))]).sort((a,b)=>b[1]-a[1]),money):'')
 +card('Withdrawals',wd.length?bars([...groupBy(wd,r=>d(r,'purpose'))].map(([k,a])=>[k,sum(a,r=>num(d(r,'amount')))]),money)+list(wd.sort(byDate).reverse(),r=>dateBtn(r,`${money(d(r,'amount'))} · ${d(r,'purpose')} · approved by ${d(r,'approved')}`),5):'')
 +card('Replenishment plans',list(rep,r=>btn(r,`<time>${num(d(r,'progress'))}%</time>${esc(r.title)}<em>Restore ${money(d(r,'amount'))} · ${money(d(r,'monthly'))} a month</em>${meter(num(d(r,'progress')))}`)))
 +card('Scheduled contributions',list(ofForm(all,'sched').filter(r=>/^Scheduled contributions/.test(r.feature)||/emergency/i.test(d(r,'fund'))),r=>dateBtn(r,`${money(d(r,'amount'))} ${d(r,'freq').toLowerCase()}`)))
}

// ---------- 9 goals ----------
V['f-goals']=(spec,rs,c)=>{
 const all=A(c),t=T(c),gs=reForm(all,/^goal/).filter(open),done=reForm(all,/^goal/).filter(r=>!open(r))
 const need=r=>{const left=Math.max(0,num(d(r,'target'))-num(d(r,'saved'))),m=r.date?Math.max(1,Math.round(diff(r.date,t)/30.4)):0;return {left,m,req:m?left/m:0}}
 const tg=sum(gs,r=>num(d(r,'target'))),sv=sum(gs,r=>num(d(r,'saved'))),fund=sum(gs,r=>num(d(r,'monthly'))),req=sum(gs,r=>need(r).req)
 const sorted=gs.slice().sort((a,b)=>num(d(a,'priority'))-num(d(b,'priority'))||byDate(a,b))
 return tiles([[String(gs.length),'Active goals'],[money(tg),'Total target'],[tg?pct(sv,tg)+'%':'—','Funded'],[money(req),'Needed each month'],[money(fund),'Funded each month',fund>=req?'good':'warn']])
 +card('Goals in priority order',list(sorted,r=>{const n=need(r),ok=n.req<=num(d(r,'monthly'))+1;return btn(r,`<time>P${esc(d(r,'priority')||'—')}</time>${esc(r.title)}<em>${money(d(r,'saved'))} of ${money(d(r,'target'))} · needs ${money(n.req)}/mo · funded ${money(d(r,'monthly'))}/mo · ${ok?'on track':'short by '+money(n.req-num(d(r,'monthly')))}</em>${meter(pct(num(d(r,'saved')),num(d(r,'target'))),ok?'':'warn')}${lock(r)}`,ok?'':'warn')},12))
 +card('By horizon',`<div class="wboard wb3">${['Short-term','Medium-term','Long-term'].map(h=>col(h,gs.filter(r=>d(r,'horizon')===h).map(r=>btn(r,`${esc(r.title)}<em>${money(d(r,'saved'))} of ${money(d(r,'target'))}</em>`)).join('')||'<p class="wnote">None.</p>',gs.filter(r=>d(r,'horizon')===h).length)).join('')}</div>`)
 +card('By type',gs.length?bars([...groupBy(gs,r=>d(r,'gtype'))].map(([k,a])=>[k,sum(a,r=>num(d(r,'target')))]),money):'')
 +card('Individual and collective',gs.length?bars([...groupBy(gs,r=>d(r,'space'))].map(([k,a])=>[k,sum(a,r=>num(d(r,'target')))]),money):'')
 +card('Milestones',list(ofForm(all,'gmile').filter(open).sort(byDate),r=>dateBtn(r,`${d(r,'goal')} · ${num(d(r,'progress'))}%`),6))
 +card('Funding allocation',list(ofForm(all,'alloc').filter(r=>/^Funding/.test(r.feature)),r=>btn(r,`<time>${esc(d(r,'pct'))}%</time>${esc(d(r,'fund'))}<em>${esc(d(r,'source'))} · ${money(d(r,'amount'))}</em>`)))
 +card('Reviews',list(ofForm(all,'review').filter(r=>/goal/i.test(r.feature)).sort(byDate),r=>dateBtn(r,d(r,'outcome')+' · '+d(r,'change'))))
 +card('Achieved',list(done,r=>btn(r,`<time>${r.date?fd(r.date):''}</time>${esc(r.title)}<em>${money(d(r,'target'))}</em>`,'ok')))
}

// ---------- 10 bills ----------
V['f-bills']=(spec,rs,c)=>{
 const all=A(c),t=T(c),bills=reForm(all,/^bill/).filter(open),mo=sum(bills,r=>perMonth(d(r,'amount'),d(r,'cad')))
 const next30=bills.filter(r=>r.date&&diff(r.date,t)<=30&&diff(r.date,t)>=0).sort(byDate),od=bills.filter(r=>r.date&&diff(r.date,t)<0)
 const subs=bills.filter(r=>d(r,'btype')==='Subscription'),ren=ofForm(all,'renew').filter(open)
 const byType=[...groupBy(bills,r=>d(r,'btype'))].map(([k,a])=>[k,sum(a,r=>perMonth(d(r,'amount'),d(r,'cad')))]).sort((a,b)=>b[1]-a[1])
 return tiles([[money(mo),'Recurring bills each month'],[money(mo*12),'Per year'],[String(next30.length),'Due in 30 days',next30.length?'warn':'good'],[String(od.length),'Overdue',od.length?'bad':'good'],[String(bills.filter(r=>d(r,'auto')==='Yes').length)+' of '+bills.length,'On automatic payment']])
 +(od.length?`<div class="walert bad"><b>Overdue</b> ${od.map(r=>esc(r.title)).join(' · ')}</div>`:'')
 +card('Next 30 days',list(next30,r=>dateBtn(r,`${money(d(r,'amount'))} · ${d(r,'btype')} · ${d(r,'auto')==='Yes'?'auto-pay':'pay manually'}`),10)||empty('Nothing due in the next 30 days.'))
 +card('Monthly cost by type',byType.length?bars(byType,money):'')
 +card('Subscriptions',subs.length?tiles([[money(sum(subs,r=>perMonth(d(r,'amount'),d(r,'cad')))),'Per month'],[money(sum(subs,r=>perMonth(d(r,'amount'),d(r,'cad')))*12),'Per year']])+list(subs.sort((a,b)=>perMonth(d(b,'amount'),d(b,'cad'))-perMonth(d(a,'amount'),d(a,'cad'))),r=>btn(r,`<time>${money(perMonth(d(r,'amount'),d(r,'cad')))}/mo</time>${esc(r.title)}<em>${esc(d(r,'provider'))} · renews ${d(r,'renews')?fd(d(r,'renews')):'—'}</em>`),8):'')
 +card('Renewals and cancellations',list(ren.sort(byDate),r=>dateBtn(r,`${d(r,'stage')} · ${d(r,'provider')} · saves ${money(d(r,'saving'))}`),6))
 +card('Responsibility',bills.length?bars([...groupBy(bills,r=>d(r,'payer')||'Shared')].map(([k,a])=>[k,sum(a,r=>perMonth(d(r,'amount'),d(r,'cad')))]),money):'')
 +card('All recurring payments',list(bills.sort(byDate),r=>dateBtn(r,`${d(r,'btype')} · ${money(d(r,'amount'))} ${d(r,'cad').toLowerCase()}`),14))
 +card('Reminders',list(ofForm(all,'remind').filter(r=>/^Upcoming payment/.test(r.feature)),r=>dateBtn(r,d(r,'item')+' · '+d(r,'lead'))))
}
