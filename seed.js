// Demo only: gives the fictional household structured records for every typed feature.
import {specFor} from './specs.js'
const NAMES=['Kemi','Dami','Amara','Tobi','Grandma Sade','Auntie Bisi','Grandpa Femi','Kunle','Ife']
const POOL={provider:['Dr Okafor','Smile Dental','ClearView Optics'],store:['Mile End Market','Fairprice','Harvest Bakery'],party:['Mile End Market','Bright Energy','Greenleaf Pharmacy','Hassan Plumbing','Northgate Bank'],institution:['Cobalt Credit Union','Northgate Bank'],lender:['Northgate Bank','Cobalt Credit Union','Lakeside Finance'],payee:['Bright Energy','Hassan Plumbing','Northgate Bank','Streamly'],place:['Kitchen','Garage','Upstairs','Hallway'],org:['Maple Surgery','Hassan Plumbing','Northgate Bank'],role:['Specialist','Contact','Neighbour'],issuer:['City Registry','Home Office','Northgate Bank'],keep:['Fireproof box','Family drive','Filing cabinet'],platform:['Cobalt Invest','Northgate Wealth'],venue:['Lakehouse retreat centre','Maple Hall'],where:['Coast','Lagos','Lake District'],city:['Lagos','Ibadan','Manchester','Maple Street'],counterparty:['Local dealer','Neighbour'],tenant:['Mr Bello'],grp:['Family'],crit:['Family']}
const CAT={'2.2':['Groceries','Transport','Home','Children','Leisure'],'2.0':['Salary','Freelance','Rental','Benefits']}
const CHECK={steps:['Confirm the details','Gather paperwork','Assign an owner','Review and sign off'],items:['Rice','Tomatoes','Chicken','Plantain','Milk'],list:['Passports','Chargers','Rain jackets','Snacks','First aid kit'],tasks:['Collect documents','Speak to adviser','Pay fees'],ingredients:['Rice','Tomatoes','Peppers','Chicken','Onions']}
const NUM={progress:[20,90],supply:[2,28],qty:[1,9],min:[2,3],hours:[2,12],days:[1,5],age:[40,72],score:[3,5],pages:[80,420],serves:[4,8],prep:[20,60],calories:[1800,2600],protein:[50,100],water:[2,3],share:[100,100],weeks:[12,34],nights:[2,4],heads:[1,4],guests:[4,14],mileage:[12000,58000],units:[10,200],rate:[3,9],photos:[12,80],height:[118,186],weight:[24,86],target:[500,5000],current:[100,3000],balance:[800,38000],pledge:[1,1]}
const MON={amount:[40,520],price:[150,2600],cost:[40,420],value:[400,9000],wage:[320,900],rent:[800,1400],deposit:[800,1400],budget:[200,3500],spent:[60,2000],planned:[150,1200],actual:[80,1000],premium:[240,1100],cover:[50000,300000],fee:[40,200],final:[400,900],expected:[300,800],support:[50,250],monthly:[100,450],original:[3000,22000],payment:[90,450],original2:[1,1]}
const PAST=new Set(['issued','acquired','start','given','born','last','confirmed','raised'])
export function seedStructured(records,catalog,{today,stamp,offset}){
 const rng=n=>{let x=(n*7919+13)%233280;return ()=>{x=(x*9301+49297)%233280;return x/233280}}
 const between=(r,[a,b])=>Math.round(a+r()*(b-a))
 const rel=n=>stamp(offset(n))
 function fill(spec,seed,j,title,tokens,cat,m,baseDate){
  const r=rng(cat*131+m*17+j+seed),data={},def=spec.def||{},k=spec.kind
  let ti=0
  spec.fields.forEach(f=>{
   if(f.k.startsWith('_'))return
   let v=def[f.k]
   if(v===undefined){
    if(f.t==='select')v=f.o[(j+m+(f.k.length))%f.o.length]
    else if(f.t==='member')v=NAMES[(j+m)%NAMES.length]
    else if(f.t==='money')v=String(between(r,MON[f.k]||[40,600]))
    else if(f.t==='number')v=String(between(r,NUM[f.k]||[1,20]))
    else if(f.t==='date')v=PAST.has(f.k)?rel(-between(r,[60,1500])):rel(between(r,[10,200]))
    else if(f.t==='time')v=String(8+(j*3)%10).padStart(2,'0')+':'+(j%2?'30':'00')
    else if(f.t==='checklist'){const p=CHECK[f.k]||CHECK.steps;const n=Math.min(p.length,3+(j%2));v=p.slice(0,n).map((x,i)=>(i<(j%3)+(f.k==='steps'?1:0)?'[x] ':'[ ] ')+x).join('\n')}
    else if(f.t==='textarea')v=''
    else{v=tokens[ti++]||''; if(!v){const p=CAT[cat+'.'+m]&&f.k==='cat'?CAT[cat+'.'+m]:POOL[f.k];v=p?p[(j+m)%p.length]:''}}
   }
   if(v!==''&&v!==undefined)data[f.k]=v
  })
  let date=baseDate,status='Active'
  const n=x=>Number(data[x]||0)
  switch(k){
   case 'money':{const inc=data.flow==='Income';data.amount=String(inc?between(r,[1800,5200]):between(r,spec.o.cat==='Giving'?[30,250]:[25,480]));date=rel(-((j*21+cat*4)%190));status='Complete';break}
   case 'budget':data.actual=String(Math.round(n('planned')*(0.45+r()*0.7)));date=stamp(new Date(today.getFullYear(),today.getMonth(),1));break
   case 'account':if(data.atype==='Emergency')data.balance=String(between(r,[3800,6200]));if(r()>.3)data.target=String(Math.round(n('balance')*(1.4+r())/100)*100);else delete data.target;data.rate=String((2+r()*3).toFixed(1));date=rel(-3);break
   case 'debt':data.balance=String(between(r,[1500,19000]));data.original=String(Math.round(n('balance')*1.5));data.rate=String((3+r()*14).toFixed(1));data.payment=String(Math.round(n('balance')/26+n('balance')*n('rate')/1200));date=rel(between(r,[4,26]));break
   case 'holding':data.cost=String(between(r,[3000,15000]));data.value=String(Math.round(n('cost')*(0.9+r()*0.45)));date=rel(-5);break
   case 'bill':{const t=title.toLowerCase();if(/mortgage/.test(t)){data.amount='1450';data.cad='Monthly'}else if(/insurance|tax|rates/.test(t)){data.amount=String(between(r,[380,900]));data.cad=spec.o.cad||'Yearly'}else data.amount=String(between(r,[18,190]));date=rel(j===0?-between(r,[1,3]):between(r,[2,24])+j*5);break}
   case 'goal':{const t=between(r,spec.o.unit==='$'?[2500,40000]:spec.o.unit==='km'?[5,40]:[50,500]);data.target=String(t);data.current=String(Math.round(t*(0.15+r()*0.7)));date=rel(between(r,[60,420]));break}
   case 'task':data._done=String(between(r,[1,7]));if(j===0)date=rel(-2);else date=rel(between(r,[0,9]));data.repeat=data.repeat==='Once'&&r()>.4?'Weekly':data.repeat;break
   case 'event':date=rel(spec.o.type==='Birthday'?between(r,[12,300]):j%2?1+((j*4+cat+m)%26):-(3+(j*5+m)%17));if(!data.end&&data.time){const h=+data.time.slice(0,2)+1;data.end=String(h).padStart(2,'0')+data.time.slice(2)};break
   case 'contact':data.phone='+1 555 01'+String(10+Math.floor(r()*89));if(!data.role&&spec.o.s)data.role='';break
   case 'document':{const none=/birth|marriage|deed|certificate|degree|logbook|survey|will|trust|guardianship|statement|title|booklet|history|agreement/i.test(title+' '+(data.dtype||''));date=/tobi/i.test(title)?rel(48):none?'':rel([620,1100,1700,300,820,52][j%6]);if(date&&j===3&&cat===11)date=rel(-26);break}
   case 'asset':{const t=(data.atype||'');data.value=String(t==='Residential'?between(r,[190000,240000]):t==='Land'?between(r,[30000,60000]):t==='Vehicle'?between(r,[6000,14000]):t==='Valuables'?between(r,[1500,9000]):between(r,[300,1800]));data.price=String(Math.round(n('value')*(0.75+r()*0.3)));if(t==='Appliance'||t==='Valuables')data.warranty=rel(between(r,[-30,600]));data.insured=r()>.82?'No':'Yes';date=rel(-14);break}
   case 'stock':if(j%3===0)data.qty=String(Math.max(0,n('min')-1));date=r()>.35?rel(between(r,[4,220])):'';break
   case 'journal':data.rating=String(3+Math.floor(r()*3));date=rel(-(j*9+3));status='Complete';break
   case 'prayer':date=rel(-between(r,[5,180]));data.raised=data.raised||NAMES[j%NAMES.length];if(spec.o.ans){data.answered=rel(-between(r,[1,60]));status='Complete'}data.for=data.for||title.split('’')[0];break
   case 'project':{const p=between(r,[10,90]);data.progress=String(p);data.start=rel(-between(r,[40,140]));date=rel(between(r,[30,200]));data.spent=String(Math.round(n('budget')*p/100*(0.8+r()*.4)));data.budget=String(between(r,[1500,22000]));data.spent=String(Math.round(n('budget')*p/100*(0.8+r()*.4)));break}
   case 'mealplan':{const mon=new Date(today);mon.setDate(mon.getDate()-((mon.getDay()+6)%7)+(j+cat)%7);date=stamp(mon);data.meal=['Dinner','Lunch','Dinner','Breakfast','Dinner'][j%5];data.ingredients=['rice, tomatoes, chicken','yam, spinach, fish','pasta, peppers, onions','flour, eggs, milk','plantain, beans, oil'][j%5];break}
   case 'trip':date=rel(between(r,[30,220]));data.back=rel(between(r,[37,230]));data.spent=String(Math.round(n('budget')*r()*.5));data.booked=['Planning','Booked','Confirmed'][j%3];break
   case 'kin':{const tree={'Grandpa Femi':'','Grandma Sade':'','Kemi':'Grandma Sade','Dami':'Grandpa Femi','Amara':'Kemi','Tobi':'Kemi','Kunle':'Kemi','Ife':'Kemi',}[title];if(tree!==undefined)data.parent=tree;else delete data.parent;data.born=rel(-between(r,[3000,25000]));data.support=r()>.7?String(between(r,[50,200])):'';date='';break}
   case 'entry':{if(spec.v==='risk'&&j===0){data.likelihood='High';data.impact='High'}if(spec.v==='letters')date=rel(between(r,[400,2500]));else if(spec.dated){const base=between(r,[-3,90]);date=rel(spec.o.dl==='Start date'?-between(r,[3,60]):base)}else date=rel(-between(r,[10,400]));if(spec.v==='meds'&&j===0)data.supply='4';break}
  }
  return {data,date,status}
 }
 const byMod=new Map()
 records.forEach(h=>{const r=h.at(-1);if(r.category>4&&r.category!==5&&r.category!==6&&r.category!==7&&r.category!==8&&r.category!==9&&r.category!==10&&r.category!==11&&r.category!==12&&r.category!==13&&r.category!==14&&r.category!==15&&r.category!==16&&r.category!==17&&r.category!==18&&r.category!==19)(byMod.get(r.category+'.'+r.m)||byMod.set(r.category+'.'+r.m,[]).get(r.category+'.'+r.m)).push(h)})
 // 1. Enrich the existing story records with data.
 byMod.forEach((hs,key)=>{
  const [c,m]=key.split('.').map(Number),spec=specFor(c,m);if(!spec)return
  hs.forEach((h,j)=>{
   const r=h.at(-1),f=fill(spec,1,j,r.title,[],c,m,r.date)
   const amt=(r.notes.match(/\$([\d,]+)/)||[])[1]
   if(amt&&['money','bill','debt'].includes(spec.kind)){const a=amt.replace(/,/g,'');if(spec.kind==='money')f.data.amount=a;else if(spec.kind==='bill')f.data.amount=a;else f.data.balance=a}
   if(c===2&&m===17){const x=n=>(r.notes.match(n)||[])[1]?.replace(/,/g,'')||'0';f.data={income:x(/Take-home \$([\d,]+)/),bills:x(/bills and regular costs \$([\d,]+)/),food:x(/food \$([\d,]+)/),other:x(/other spending \$([\d,]+)/),saved:x(/savings and projects: \$([\d,]+)/)}}
   if(c===7&&m===7){f.data.amount=(r.notes.match(/\$([\d,]+)/)||[])[1]?.replace(/,/g,'')||'600';f.data.flow='Expense'}
   if(spec.kind==='asset'&&f.data.value)f.data.value=String(Math.round(f.data.value/8))
   if(spec.kind==='account'&&f.data.atype!=='Emergency'&&f.data.balance)f.data.balance=String(Math.round(f.data.balance/3))
   h.forEach(v=>{v.data=f.data})
   if(spec.kind==='money'||spec.kind==='journal')h.forEach(v=>{v.status='Complete'})
   if(r.status==='Complete'&&['task','bill','debt','project'].includes(spec.kind)&&r.date>=stamp(today)){h.forEach(v=>{v.status='Active'})}
  })
 })
 // 2. Add purpose-built records for every feature.
 catalog.forEach((mods,c)=>{if(c<=4||c===5||c===6||c===7||c===8||c===9||c===10||c===11||c===12||c===13||c===14||c===15||c===16||c===17||c===18||c===19)return;mods.forEach((mod,m)=>{
  const spec=mod.spec;if(!spec||spec.kind==='report')return
  const reps=spec.kind==='money'?9:spec.seeds.length
  for(let j=0;j<reps;j++){
   const [title,...tokens]=spec.seeds[j%spec.seeds.length]
   const suffix=reps>spec.seeds.length&&j>=spec.seeds.length?' · '+['April','May','June','July','August','September'][j%6]:''
   const f=fill(spec,2,j,title,tokens,c,m,'')
   const when=f.date?new Date(f.date+'T12:00:00'):today
   const rec={category:c,m,title:title+suffix,notes:'',feature:mod.features[0],time:Math.min(+when,+today)-j*3600000,date:f.date,files:[],owner:NAMES[(j+c)%4===3?(j+c)%9:(j+c)%4],access:'Can view',remind:!!(spec.dated&&j===0&&f.date&&f.date>=stamp(today)),status:f.status,data:f.data}
   if(spec.kind==='entry'&&spec.v==='finreport')continue
   records.push([rec])
  }
 })})
}
