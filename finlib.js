// Shared helpers for the Family Financial Management views.
import {esc,tiles,card,bars,meter,ring,empty,badge,fd,rel,addDays,pct,cols,spark,groupBy,uniq,sum,open,diff,num,monthKey,monthsBack,specOf,hooks} from './workbench.js'
import {lines} from './govviews.js'
export {esc,tiles,card,bars,meter,ring,empty,badge,fd,rel,addDays,pct,cols,spark,groupBy,uniq,sum,open,diff,num,monthKey,monthsBack,specOf,hooks,lines}
export const d=(r,k)=>String(r.data?.[k]??'')
export const FM=r=>specOf(r)?.form||''
export {RATES,CODES,rateTable,baseCode,rateTo} from './currency.js'
export const money=n=>(num(n)<0?'−':'')+(globalThis.cklanCurrency||'$')+Math.round(Math.abs(num(n))).toLocaleString('en-US')
export const ofForm=(all,...f)=>all.filter(r=>f.includes(FM(r)))
export const reForm=(all,rx)=>all.filter(r=>rx.test(FM(r)))
export const F=(rs,n)=>rs.filter(r=>r.feature===n)
export const byTime=(a,b)=>b.time-a.time
export const byDate=(a,b)=>(a.date||'9').localeCompare(b.date||'9')
export const list=(items,fn,limit=8)=>items.length?`<div class="wagenda">${items.slice(0,limit).map(fn).join('')}</div>`:''
export const btn=(r,inner,cls='')=>`<button data-act="record" data-id="${r.id}" data-cat="${r.realCat??r.category??2}" class="${cls}">${inner}</button>`
export const lock=r=>r.access==='Together'?'':'<i class="wlock">Private</i>'
export const dateBtn=(r,sub,cls='')=>btn(r,`<time>${r.date?fd(r.date):'—'}</time>${esc(r.title)}<em>${esc(sub||'')}</em>${lock(r)}`,cls)
export const avg=a=>a.length?sum(a,x=>x)/a.length:0
export const sameN=(a,b)=>String(a||'').toLowerCase()===String(b||'').toLowerCase()
export const isInc=r=>/^inc/.test(FM(r))&&!['inc_sched','inc_fc'].includes(FM(r))
export const isExp=r=>/^exp/.test(FM(r))||/^o_ex/.test(FM(r))
export const col=(title,body,n='')=>`<div class="wcol"><h6>${esc(title)} ${n!==''?`<b>${n}</b>`:''}</h6>${body}</div>`
export const FACT={Weekly:52/12,Monthly:1,Quarterly:1/3,Annual:1/12,Yearly:1/12,'One-time':0,'One-off':0}
export const perMonth=(amt,f)=>num(amt)*(FACT[f]??1)
export const note=t=>`<p class="wnote">${esc(t)}</p>`
export const tbl=(head,rows,cls='')=>`<div class="wscroll"><table class="wrep ${cls}"><thead><tr>${head.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((x,i)=>`<td${i?' class="n"':''}>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
export const privacyNote=t=>`<div class="wprivacy"><b>Private by default</b><span>${esc(t)}</span></div>`
// exchange rates: records say 1 base = rate quote. Everything is converted to USD.
export function rates(all){const m={USD:1};ofForm(all,'fx').sort((a,b)=>(a.date||'').localeCompare(b.date||'')).forEach(r=>{const b=d(r,'base'),q=d(r,'quote'),x=num(d(r,'rate'));if(!x)return;if(b==='USD')m[q]=1/x;else if(q==='USD')m[b]=x});return m}
export const conv=(rt,amt,cur)=>num(amt)*(rt[cur||'USD']??1)
export function monthly(all,t,n,fn){return monthsBack(n,t).map(m=>({...m,v:fn(m.k)}))}
export const sumM=(rs,k,f=r=>num(d(r,'amount')))=>sum(rs.filter(r=>monthKey(r.date)===k),f)
// Net worth from every visible record.
export function netWorth(all){
 const rt=rates(all)
 const cash=sum(ofForm(all,'bank','bank_cur','bank_fx','bank_w','bank_card').filter(r=>d(r,'btype')!=='Credit card'),r=>conv(rt,d(r,'balance'),d(r,'currency')))
 const savings=sum(ofForm(all,'sav'),r=>num(d(r,'balance'))),emergency=sum(ofForm(all,'efund'),r=>num(d(r,'balance')))
 const inv=sum(reForm(all,/^hold/),r=>num(d(r,'value'))),ret=sum(reForm(all,/^ret/).filter(r=>FM(r)!=='retinc'),r=>num(d(r,'balance')))
 const property=sum(reForm(all,/^asset/),r=>num(d(r,'value')))
 const debt=sum(reForm(all,/^debt/).filter(open),r=>num(d(r,'balance')))
 const assets=cash+savings+emergency+inv+ret+property
 return {cash,savings,emergency,inv,ret,property,debt,assets,net:assets-debt,liquid:cash+savings+emergency,rt}
}
export const NWBARS=n=>[['Cash and bank',n.cash],['Savings',n.savings],['Emergency funds',n.emergency],['Investments',n.inv],['Retirement',n.ret],['Property and possessions',n.property]]
export function incomeMonths(all,t,n=12){const inc=all.filter(isInc).filter(r=>d(r,'basis')!=='Expected'),exp=all.filter(isExp);return monthsBack(n,t).map(m=>({...m,a:sumM(inc,m.k),b:sumM(exp,m.k)}))}
export const monthlyIncome=(all,t)=>{const m=incomeMonths(all,t,4).slice(0,3).filter(x=>x.a>0);return avg(m.map(x=>x.a))}
export const V={}
// Household Operations expenses count in Family Finance as shadow records, so nothing is entered twice.
const OPCAT={Groceries:'Food',Utilities:'Utilities',Transport:'Transport'}
const spiFin=r=>{
 const o=specOf(r)?.o||{},x=r.data||{}
 if(!o.fin||/ only$/.test(x.link||'')||!num(x.amount))return null
 if(o.finwhen){const [k,v]=o.finwhen.split(':');if(x[k]!==v)return null}
 if(o.fin==='give')return {...r,category:2,realCat:r.category,m:16,feature:'Tithes and offerings',data:{giver:x.giver,gtype:x.gtype,org:x.org,amount:x.amount,freq:x.freq,receipt:x.receipt,deduct:x.deduct}}
 return {...r,category:2,realCat:r.category,m:2,feature:'Individual and shared expenses',data:{payer:x.payer||r.owner,space:'Shared',category:o.fincat||(/^s_kfund/.test(specOf(r).form)?'Giving':'Other'),amount:x.amount,flow:'Expense',need:'Discretionary',recur:'One-time',vendor:r.title,entry:'Imported',reimb:'None',method:'Bank transfer'}}
}
export const finRecs=c=>c.everything.flatMap(r=>r.category===2?[r]:r.category===3?(/^o_ex/.test(FM(r))&&d(r,'link')!=='Operations only'?[{...r,data:{...r.data,category:OPCAT[d(r,'ecat')]||'Other',space:'Shared',need:'Essential',flow:'Expense'}}]:[]):(r.category===4||r.category===5||r.category===6||r.category===7||r.category===8||r.category===9||r.category===10||r.category===11||r.category===12||r.category===13||r.category===14||r.category===15||r.category===16||r.category===17||r.category===18||r.category===19)?[spiFin(r)].filter(Boolean):[])
