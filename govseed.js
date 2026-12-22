// Demo only: authored governance records for the fictional Adeyemi household.
import {GOV,govFeatureSpec} from './govdefs.js'
import {TEMPLATES} from './govviews.js'
const PEOPLE=['Kemi','Dami','Amara','Tobi','Grandma Sade','Grandpa Femi','Kunle','Ife']
const STORY_FEATURE=[1,0,0,4,0,1,2,0,6,0,12,0,3,9]
export function seedGovernance(records,{today,stamp,offset}){
 const rel=n=>stamp(offset(n)),Y=today.getFullYear()
 const kv=s=>Object.fromEntries((s||'').split(';').filter(Boolean).map(p=>{const i=p.indexOf('=');return [p.slice(0,i).trim(),p.slice(i+1).trim()]}))
 const votes=(s,ago=6)=>s.split(',').filter(Boolean).map(x=>{const [n,c]=x.split(':');return [n,c,rel(-ago)].join('|')}).join('\n')
 const meetingAtt=n=>PEOPLE.map((p,i)=>[p,(n+i)%9===0?'Apologies':p==='Tobi'&&n%5===0?'Absent':'Present',''].join('|')).join('\n')
 // 1. Align the existing story records with the new feature forms.
 records.forEach(h=>{
  const r=h.at(-1);if(r.category!==0)return
  let fi=STORY_FEATURE[r.m],data={}
  if(r.m===8&&/ · /.test(r.title)&&/^[A-Z][a-z]+ \d{4}/.test(r.title)){fi=9;data={mtype:'Family council',freq:'Monthly',time:'17:00',place:'Living room',chair:r.owner,secretary:'Amara',minutes:'Approved',_att:meetingAtt(+r.date.slice(5,7)+ +r.date.slice(2,4))}}
  else if(r.m===10&&/^Family review/.test(r.title)){fi=12;data={year:r.title.slice(-4),status:'Final'}}
  else{const spec=govFeatureSpec(r.m,GOV[r.m][3][fi][0]);spec.fields.forEach(f=>{if(f.t==='member')data[f.k]=r.owner;else if(f.t==='select'&&!f.k.startsWith('_'))data[f.k]=f.o[0]})}
  h.forEach(v=>{v.feature=GOV[r.m][3][fi][0];v.data=data})
 })
 // 2. Authored records.
 let n=0
 const G=(m,fi,title,notes,off,status,data,owner='Kemi',opt={})=>{
  const date=typeof off==='string'?off:off===null?'':rel(off),time=Math.min(+offset(typeof off==='number'?off:-1),+today)-(n++)*60000
  const d={...kv(data)};Object.keys(d).forEach(k=>{if(k==='_votes'||k==='_sigs'||k==='_att')d[k]=d[k].replaceAll('/','\n')})
  records.push([{category:0,m,title,notes,feature:GOV[m][3][fi][0],time,date,files:[],owner,access:'Can view',remind:!!opt.remind,status,data:d}])
 }
 const allApprove=votes('Kemi:Approve,Dami:Approve,Amara:Approve,Grandma Sade:Approve,Tobi:Approve',40).replaceAll('\n','/')
 // Constitution
 G(0,0,TEMPLATES[0].name,'The family adopted the faith-centred template and edited every article together.',-210,'Complete','tname=Faith-centred;scope=Whole household')
 TEMPLATES[0].articles.forEach(([ref,type,heading,text],i)=>{
  const ratified=i<6||i===7
  const v=ratified?allApprove:i===6?votes('Kemi:Approve,Dami:Approve',3).replaceAll('\n','/'):votes('Kemi:Approve',2).replaceAll('\n','/')
  G(0,1,(type==='Preamble'?'Preamble':(type==='Provision'?'Provision ':'Article ')+ref)+' · '+heading,text,-200+i,ratified?'Complete':'In review',`ref=${ref};atype=${type};heading=${heading};_votes=${v}`)
 })
 G(0,2,'Every voice is heard','Each member may add an item to the family council agenda and speak without interruption.',-190,'Complete',`ref=R1;holder=Everyone;rtype=Right;enforce=The chair invites every member to speak;_votes=${allApprove}`)
 G(0,2,'Contribute to the home','Each member takes a fair share of household duties suited to their age.',-190,'Complete',`ref=O1;holder=Everyone;rtype=Obligation;enforce=Reviewed at the weekly check-in;_votes=${allApprove}`)
 G(0,3,'Grandma’s review of Article 4','Wants the section on elders to mention their advice is sought before big decisions.',-9,'Active','about=Article 4 · Leadership and authority;reviewer=Grandma Sade;verdict=Changes requested')
 G(0,4,'Family Constitution signature sheet','Typed signatures recorded with the date.',-150,'Active',`doc=Family Constitution;_sigs=Kemi|Kemi Adeyemi|${rel(-150)}/Dami|Dami Adeyemi|${rel(-150)}/Amara|Amara Adeyemi|${rel(-148)}/Grandma Sade|Sade Adeyemi|${rel(-147)}`)
 G(0,5,'Add a digital conduct clause','Phones go in the hall basket during dinner and homework.',-12,'Active','article=Article 7 · Conduct and reconciliation;proposer=Amara;reason=Dinner conversations keep stalling;outcome=Proposed;change=Members keep phones out of reach during meals and homework unless a call is expected.',  'Amara')
 G(0,5,'Lower council quorum to half','Quorum is now half of voting members so an urgent vote is not blocked by one absence.',-95,'Complete','article=Article 5 · Decisions and the family council;proposer=Dami;reason=Missed votes during exams;outcome=Adopted','Dami')
 // Vision and mission
 G(1,0,'Our family vision','A home where every person is known, every gift is welcomed and every generation is blessed to bless others.',-180,'Complete',`stype=Vision;contributor=Kemi;_votes=${allApprove}`,'Kemi',{})
 records.at(-1)[0].date=rel(185)
 G(1,1,'Our family mission','To pray together, serve our neighbours, steward what we are given and pass on our stories with joy.',-180,'Complete',`stype=Mission;contributor=Dami;_votes=${allApprove}`,'Dami')
 records.at(-1)[0].date=rel(185)
 G(1,2,'Our family purpose','To make our home a place of welcome and a launching pad for each child’s calling.',-14,'In review',`stype=Purpose;contributor=Amara;_votes=${votes('Kemi:Approve,Dami:Approve',5).replaceAll('\n','/')}`,'Amara')
 records.at(-1)[0].date=rel(60)
 ;[['Finish the kitchen and host a family supper','Short-term (1-2 years)','Home','Dinner for twelve at the new table',240],['Build a six-month reserve','Short-term (1-2 years)','Finance','Six months of essentials in savings',300],['Record Grandma’s recipes with the children','Short-term (1-2 years)','Legacy','A printed family cookbook',160],['Send each child to university debt-free','Long-term (5+ years)','Children','Education fund covers fees',1800],['A multigenerational family retreat every year','Long-term (5+ years)','Faith','Four generations attend',1100]].forEach(([t,h,dim,me,off])=>G(1,3,t,'',off,'Active',`horizon=${h};dimension=${dim};measure=${me}`))
 G(1,4,'Add “serve our neighbours” to the mission','Suggested after the pantry weekend.',-30,'Complete','statement=Our family mission;contributor=Tobi;verdict=Accepted','Tobi')
 G(1,4,'Shorter wording for the vision','Keep it to two sentences so the children can recite it.',-8,'Active','statement=Our family vision;contributor=Amara;verdict=Suggested','Amara')
 G(1,5,'Annual vision and mission review','Read both statements aloud at the new-year council.',rel(18),'Active','statement=Vision and mission;reviewer=Kemi;outcome=Keep as is','Kemi',{remind:true})
 // Values
 const V=[['Generosity','Giving time, money and attention freely, without keeping score.','Proverbs 11:25','Whoever refreshes others will be refreshed.',4.4],['Faith','Trusting God together and letting prayer shape our decisions.','Joshua 24:15','As for me and my house, we will serve the Lord.',4.6],['Honesty','Telling the truth kindly, even when it costs us.','Ephesians 4:25','Speak truthfully to your neighbour.',3.9],['Hospitality','Making room at the table for family, friends and strangers.','Romans 12:13','Practise hospitality.',4.2],['Learning','Staying curious and helping each other grow.','Proverbs 1:5','Let the wise listen and add to their learning.',3.5]]
 V.forEach(([t,def,ref,verse,sc],i)=>{G(2,0,t,def,i===0?-170:-170,'Complete',`definition=${def};rank=${i+1};_votes=${allApprove}`);records.at(-1)[0].date=rel(120+i*3);G(2,3,t+' · '+ref,'',-160,'Complete',`value=${t};ref=${ref};verse=${verse}`);G(2,5,t+' reflection',`We live this ${sc>4?'well':'unevenly'}. ${sc<4?'Pick one habit to improve.':''}`,-20-i,'Complete',`value=${t};score=${Math.round(sc)};evidence=Reviewed at the quarterly values check-in;nextstep=${sc<4?'Choose one practice for the month':'Keep going'}`)})
 G(2,1,'Giving is a family habit','Children pick a cause each term.',-150,'Complete','value=Generosity;belief=Everything we have is on loan')
 G(2,1,'Truth builds trust','We say sorry quickly.',-150,'Complete','value=Honesty;belief=A clean conscience matters more than looking good')
 G(2,2,'Pantry Saturdays','',-60,'Complete','value=Generosity;who=Amara;frequency=Monthly;example=Pack twelve food boxes at the pantry')
 G(2,2,'An empty chair at Sunday lunch','',-60,'Complete','value=Hospitality;who=Dami;frequency=Weekly;example=Invite someone new each month')
 G(2,4,'Family Core Values signature sheet','',-140,'Active',`doc=Family Core Values;_sigs=Kemi|Kemi Adeyemi|${rel(-140)}/Dami|Dami Adeyemi|${rel(-140)}/Amara|Amara Adeyemi|${rel(-139)}`)
 // Identity
 G(3,0,'Adeyemi','Our name carries a crown and a calling.',-400,'Complete','item=Family name;meaning=The crown suits the child;origin=Yoruba, Nigeria')
 G(3,0,'We are better together','Our family motto, said at the end of every council.',-400,'Complete','item=Motto;meaning=Unity over comfort;origin=Chosen by the family in a vote')
 G(3,1,'The oak and the palm','Roots in Nigeria, branches in a new home.',-380,'Complete','symbol=Oak and palm;meaning=Roots and growth;colours=Plum and gold')
 G(3,1,'The family table','A round table with an empty chair.',-380,'Complete','symbol=Round table;meaning=Everyone belongs;colours=Warm wood')
 G(3,2,'The Adeyemi declaration','We are a family that prays, welcomes and tells the truth. We bless our children and our neighbours. Whatever comes, we come through together.',-380,'Complete','author=Dami;usage=Said together at the start of the new year;lines=We are a family that prays, welcomes and tells the truth.')
 ;[['Bawo ni','Hello, how are you','Yoruba','Grandma Sade'],['E se','Thank you','Yoruba','Everyone'],['Ile wa','Our home','Yoruba','Kemi'],['Ayo','Joy','Yoruba','Tobi']].forEach(([p,m,l,s])=>G(3,3,p,'',-300,'Complete',`phrase=${p};meaning=${m};language=${l};speaker=${s}`))
 G(3,4,'Sunday jollof lunch','',rel(6),'Active','season=Weekly;origin=Grandma’s kitchen;steps=[x] Grandma chooses the menu\n[ ] Children set the table\n[ ] Pray before eating','Grandma Sade',{remind:true})
 G(3,4,'Thursday walk','',rel(3),'Active','season=Weekly;origin=Started after the move','Kemi')
 G(3,5,'Naming ceremony customs','',rel(200),'Active','season=Annual;origin=Yoruba custom','Grandma Sade')
 G(3,6,'The move to Maple Street','The family’s first major move together.',-1100,'Complete','year=2022;people=All;place=Maple Street;source=Family photos')
 G(3,6,'Grandpa Femi’s early years','',-4000,'Complete','year=1962;people=Samuel Adeyemi;place=Ibadan;source=Recorded interview')
 G(3,6,'How Kemi and Dami met','',-4800,'Complete','year=2009;people=Kemi, Dami;place=Manchester;source=Told at the anniversary dinner')
 G(3,7,'Christmas Eve readings','',rel(4),'Active','occasion=Christmas Eve;season=Annual;budget=120;steps=[x] Choose readers\n[ ] Bake the bread\n[ ] Light the candles','Kemi',{remind:true})
 // Policies
 const P=[['Financial','Family financial policy','Every purchase over $300 is discussed at the family council.','2.1',-40,'Complete'],['Communication','Respectful communication policy','No raised voices. Anyone can ask for a pause.','1.3',25,'Complete'],['Parenting','Parenting principles','Consistent boundaries, praise in public, correction in private.','1.0',110,'Complete'],['Education','Education policy','Homework before screens, one extra-curricular per child per term.','1.2',-3,'Complete'],['Household','Household chores policy','Every member has a weekly chore; rewards are not tied to chores.','1.1',140,'Complete'],['Technology','Technology and social media agreement','Phones in the hall basket at meals; no accounts before age 13.','0.9',45,'In review'],['Hospitality','Hospitality policy','Guests are welcomed; the guest room is booked on the shared calendar.','1.0',200,'Complete'],['Extended family','Extended family support policy','Support is agreed in council and reviewed each year.','1.0',70,'Complete'],['Privacy','Privacy and confidentiality policy','Family photos are shared only with permission.','1.0',90,'Complete']]
 P.forEach(([area,t,txt,v,off,st])=>{const i=['Financial','Communication','Parenting','Education','Household','Technology','Hospitality','Extended family','Privacy'].indexOf(area);G(4,i,t,txt,off,st,`area=${area};version=${v};applies=Everyone;owner=${area==='Financial'?'Dami':'Kemi'};_votes=${st==='Complete'?allApprove:votes('Kemi:Approve,Dami:Approve',4).replaceAll('\n','/')}`,area==='Financial'?'Dami':'Kemi',{remind:off<=14})})
 G(4,9,'Technology agreement drafted','Draft circulated for comments before the council vote.',-6,'Active','policy=Technology and social media agreement;stage=Consultation;approver=Kemi;summary=Added a rule for homework time')
 G(4,9,'Education policy revised to 1.2','Added the extra-curricular rule.',-120,'Complete','policy=Education policy;stage=Revised;approver=Dami;summary=One extra-curricular per child per term')
 // Leadership
 ;[['Kemi','Head of household','',],['Dami','Head of household (co-lead)',''],['Grandma Sade','Elder and adviser',''],['Amara','Youth representative','Kemi'],['Tobi','Junior voice','Amara']].forEach(([p,role,up])=>G(5,0,p,'',-300,'Complete',`person=${p};role=${role};reports=${up}`))
 G(5,1,'Council chair','Leads the Sunday council.',rel(40),'Active','holder=Kemi;reports=;start='+rel(-325)+';oversight=Family council;authority=500','Kemi')
 G(5,1,'Family treasurer','Keeps the budget and signs off spending.',rel(200),'Active','holder=Dami;reports=Kemi;start='+rel(-165)+';oversight=Budget and giving;authority=1000','Dami')
 G(5,1,'Council secretary','Takes minutes and keeps the register.',rel(75),'Active','holder=Amara;reports=Kemi;start='+rel(-290)+';oversight=Minutes and records;authority=0','Amara')
 G(5,2,'Amara appointed secretary','Elected by the council.',-290,'Complete','position=Council secretary;appointee=Amara;by=Kemi;start='+rel(-290))
 G(5,3,'Pantry service','',rel(15),'Active','area=Community service;lead=Dami;cadence=Monthly','Dami')
 G(5,4,'Weekly shop delegated','',rel(30),'Active','from=Dami;to=Amara;scope=Weekly grocery shop;limit=150','Dami')
 G(5,5,'Treasurer accountability','Reviewed against the budget each quarter.',rel(25),'Active','leader=Dami;measure=Monthly budget variance under 5%;rating=4;reviewer=Kemi')
 G(5,6,'Council chair succession','',rel(300),'Active','position=Council chair;successor=Dami;readiness=Ready;plan=Co-chair two meetings a year','Kemi')
 G(5,6,'Secretary succession','',rel(200),'Active','position=Council secretary;successor=Tobi;readiness=In training;plan=Shadow Amara for two terms','Amara')
 // Roles
 ;[['Kemi','Head of household','Planning and prayer','Evenings','Design, scheduling'],['Dami','Head of household','Budget and meals','Weekends','Cooking, finance'],['Amara','Council secretary','Records and photography','After school','Writing, camera'],['Tobi','Junior voice','Recycling and plants','After school','Questions!']].forEach(([m,role,s,a,sk])=>G(6,0,m+'’s profile','',-200,'Complete',`member=${m};role=${role};strengths=${s};availability=${a};skills=${sk}`))
 ;[['Plan the weekly meals','Dami','Weekly',2],['Take out the recycling','Tobi','Weekly',-1],['Keep the minutes','Amara','Weekly',3],['Water the herbs','Tobi','Daily',0],['Pay the household bills','Dami','Monthly',9],['Run the family check-in','Kemi','Weekly',1],['Update the shared calendar','Amara','Weekly',4],['Call Grandma on Wednesdays','Kemi','Weekly',-2]].forEach(([t,a,rp,off],i)=>G(6,1+i%3,t,'',off,'Active',`assignee=${a};repeat=${rp};priority=${i%3?'Normal':'High'};_done=${3+i*2}`,a,{remind:true}))
 G(6,4,'Shopping moved from Dami to Amara','Dami is travelling this month.',-5,'Complete','from=Dami;to=Amara;duty=Weekly grocery shop;reason=Travel')
 G(6,7,'Quarterly responsibilities review','All four children’s chores reviewed.',-30,'Complete','member=Tobi;score=4;feedback=Reliable with the recycling')
 // Decisions
 const dec=(t,notes,cat,rule,auth,off,vt,cost,extra='')=>G(7,0,t,notes,off,'Active',`dcat=${cat};authority=${auth};rule=${rule};submitter=Dami;options=Do it now/Wait/Decline;cost=${cost};outcome=Open;_votes=${votes(vt,2).replaceAll('\n','/')}${extra}`,'Dami',{remind:true})
 dec('Upgrade the kitchen appliances','Quote of $2,400 for oven and hob. Paid from the kitchen fund.','Financial','Two-thirds','Family council',5,'Kemi:For,Dami:For,Amara:For,Grandma Sade:Abstain',2400)
 dec('Print forty cookbook copies','$360 for the first run, shared with the cousins.','Household','Simple majority','Whole family',9,'Kemi:For,Dami:For',360)
 dec('Replace the second car now','Hatchback repairs are rising. Is it time?','Financial','Parents decide','Parents',16,'Kemi:Against',9000)
 ;[['Move Sunday council to 5pm','Household','Approved',-45,'Better for choir practice'],['Adopt a family budget app','Financial','Approved',-120,'Shared view of spending'],['Weekly phone-free dinner','Household','Approved',-200,'Passed unanimously'],['Buy a trampoline','Household','Declined',-90,'Not enough space this year']].forEach(([t,c,o,off,r])=>G(7,8,t,'',off,'Complete',`dcat=${c};authority=Family council;rule=Simple majority;submitter=Amara;outcome=${o};rationale=${r};_votes=${allApprove.replaceAll(/Approve/g,o==='Approved'?'For':'Against')}`,'Amara'))
 G(7,3,'Kemi’s view on the appliance quote','',-1,'Complete','decision=Upgrade the kitchen appliances;member=Kemi;stance=Support;comment=Good price, buy now')
 G(7,3,'Grandma’s view on the appliance quote','',-1,'Complete','decision=Upgrade the kitchen appliances;member=Grandma Sade;stance=Concerns;comment=Ask for a second quote')
 G(7,7,'Which church to visit at Easter','',-20,'Active','decision=Easter plans;issue=Two preferences;mediator=Grandma Sade;stage=Mediation;resolution=Alternate each year')
 // Meetings
 const nextAgenda='[ ] Opening prayer\n[ ] Approve last minutes\n[ ] Kitchen appliance decision\n[ ] Cookbook print run\n[ ] Chores review\n[ ] Closing prayer'
 G(8,0,'Sunday family council','',rel(3),'Active',`mtype=Family council;freq=Weekly;time=17:00;place=Living room;chair=Kemi;secretary=Amara;agenda=${nextAgenda};minutes=Draft`,'Kemi',{remind:true})
 G(8,0,'Monthly budget council','',rel(11),'Active','mtype=Review;freq=Monthly;time=19:30;place=Kitchen table;chair=Dami;secretary=Amara;agenda=[ ] Cash flow review\n[ ] Giving\n[ ] Savings targets;minutes=Draft','Dami',{remind:true})
 G(8,0,'Annual family review','',rel(120),'Active','mtype=Annual;freq=Annual;time=15:00;place=Family garden;chair=Kemi;secretary=Amara;agenda=[ ] Score the year\n[ ] Celebrate wins\n[ ] Set priorities;minutes=Draft','Kemi')
 G(8,0,'Last Sunday council','Reviewed chores and agreed the cookbook cover.',-4,'Active',`mtype=Family council;freq=Weekly;time=17:00;place=Living room;chair=Kemi;secretary=Amara;agenda=[x] Opening prayer\n[x] Chores review\n[x] Cookbook cover;minutes=Draft;_att=${meetingAtt(4).replaceAll('\n','/')}`,'Kemi')
 ;[['Kemi','Yes'],['Dami','Yes'],['Amara','Yes'],['Tobi','Pending'],['Grandma Sade','Yes']].forEach(([p,r])=>G(8,3,p+' · Sunday family council','',rel(3),'Active',`meeting=Sunday family council;invitee=${p};rsvp=${r}`,p))
 G(8,2,'Kitchen appliance quote','Present the quote and compare options.',rel(3),'Active','meeting=Sunday family council;presenter=Dami;minutes=15','Dami')
 G(8,6,'Minutes: last Sunday council','Reviewed chores, agreed the cookbook cover, and set the appliance vote for this week.',-4,'Active','meeting=Last Sunday council;minutes=Draft;secretary=Amara','Amara')
 ;[['Send the appliance quote to Grandma','Dami',2],['Collect cover feedback','Amara',5],['Book the garden for the reunion','Kemi',14],['Fix the porch light','Dami',-1]].forEach(([t,o,off])=>G(8,7,t,'',off,'Active',`meeting=Last Sunday council;owner=${o};priority=Normal`,o,{remind:true}))
 // Resolutions
 ;[['Set up the education fund','Dami','Critical',45,70],['Replace the smoke alarms','Kemi','High',-2,35],['Record twelve family recipes','Amara','Medium',60,50],['Create a six-month reserve','Dami','High',120,40],['Agree a family emergency plan','Kemi','Medium',25,80]].forEach(([t,o,p,off,pr],i)=>G(9,i%2?3:0,t,'Agreed at council.',off,'Active',`owner=${o};priority=${p};progress=${pr};plan=Break into monthly steps and report at council;evidence=;steps=[x] Agree the target\n[ ] Open the account\n[ ] Automate the transfer`,o,{remind:true}))
 G(9,4,'Pick the savings account','',rel(10),'Active','resolution=Set up the education fund;owner=Dami;priority=High','Dami',{remind:true})
 G(9,4,'Order the alarms','',rel(-1),'Active','resolution=Replace the smoke alarms;owner=Kemi;priority=High','Kemi',{remind:true})
 G(9,4,'Print emergency contact cards','',rel(14),'Active','resolution=Agree a family emergency plan;owner=Amara;priority=Medium','Amara')
 G(9,8,'Fix the garden gate','Closed after repair.',-30,'Complete','owner=Dami;priority=Low;progress=100;closure=Repaired and checked','Dami')
 // Annual review
 const areas=['Vision and goals','Spiritual life','Financial','Marriage and relationship','Household','Health and wellbeing','Family projects']
 const fIdx=[1,2,3,4,5,6,7]
 ;[Y,Y-1].forEach((yr,k)=>areas.forEach((a,i)=>G(10,fIdx[i],a+' · '+yr,'',`${yr}-12-10`,'Complete',`area=${a};year=${yr};score=${Math.max(2,Math.min(5,(k?3:4)+((i+k)%3)-1))};wins=${k?'Steady progress':'Kitchen finished and pantry built'};challenges=${k?'The move':'Overbooked Saturdays'}`)))
 ;[['Kitchen finished under budget','Dami'],['Pantry volunteering every month','Amara'],['Tobi swam her first 400m','Tobi'],['Reunion for twenty-four relatives','Kemi']].forEach(([t,m])=>G(10,8,t,'',`${Y}-09-01`,'Complete',`year=${Y};member=${m};kind=Achievement`,m))
 ;[['Overbooked Saturdays','Challenge','Limit weekend commitments to two'],['Late bill payments','Lesson','Set reminders three days early'],['Council ran long','Improvement','Timebox each agenda item']].forEach(([t,k,a],i)=>G(10,9+i%2,t,'',`${Y}-10-15`,'Complete',`year=${Y};kind=${k};owner=Kemi;action=${a}`))
 ;[['Finish the education fund',1],['Hold four family retreats',2],['Complete the cookbook',3]].forEach(([t,r])=>G(10,11,t,'',`${Y+1}-03-31`,'Active',`year=${Y+1};rank=${r};owner=Kemi;dimension=Family`))
 // Conduct
 ;[['Speak kindly','Communication','We use kind words and listen until the other person finishes.'],['Own your mistakes','Integrity','We say sorry quickly and make it right.'],['Respect closed doors','Boundaries','Knock and wait to be invited in.'],['Look after what we share','Resources','We return, clean and mend shared things.'],['Phones away at dinner','Digital','The hall basket holds phones until the dishes are done.'],['Settle disagreements calmly','Conflict','Pause, walk, then talk.']].forEach(([t,a,x],i)=>G(11,[1,2,4,5,6,3][i],t,x,rel(150),i<5?'Complete':'In review',`area=${a};applies=Everyone;_votes=${i<5?allApprove:votes('Kemi:Approve',2).replaceAll('\n','/')}`,'Kemi'))
 ;[['Kemi','Speak kindly'],['Dami','Own your mistakes'],['Amara','Phones away at dinner'],['Tobi','Respect closed doors']].forEach(([m,s])=>G(11,7,m+'’s commitment','I will do my part.',rel(120),'Active',`member=${m};standard=${s};since=${rel(-60)}`,m))
 G(11,8,'Borrowed bike left outside','Raised after the rain.',-8,'Active','raised=Amara;about=Shared belongings;handler=Kemi;stage=Heard;outcome=','Amara')
 G(11,8,'Noise during homework time','Resolved with a homework hour.',-60,'Complete','raised=Tobi;about=Evening noise;handler=Dami;stage=Resolved;outcome=Quiet hour 6-7pm','Tobi')
 G(11,9,'Family Code of Conduct signature sheet','',-140,'Active',`doc=Family Code of Conduct;_sigs=Kemi|Kemi Adeyemi|${rel(-140)}/Dami|Dami Adeyemi|${rel(-140)}/Amara|Amara Adeyemi|${rel(-139)}`)
 // Strategy
 ;[[0,'Generational vision','Generational','Faith',20,3650],[1,'Lifetime family plan','Lifetime','Legacy',12,7300],[2,'10-year plan: debt-free home','10-year','Finance',25,3600],[3,'5-year plan: kitchen, reserve, cookbook','5-year','Home',45,1800],[4,'This year: education fund and recipes','Annual','Finance',55,rel(200)],[5,'This quarter: six-month reserve','Quarterly','Finance',40,rel(60)],[6,'Strengthen family faith rhythms','Annual','Faith',60,rel(220)],[7,'Marriage and children thrive','Annual','Children',50,rel(250)]].forEach(([fi,t,h,dim,pr,off],i)=>G(12,fi,t,'',typeof off==='string'?off:off,'Active',`horizon=${h};dimension=${dim};owner=${i%2?'Dami':'Kemi'};progress=${pr};steps=[x] Set the target\n[ ] Assign owners\n[ ] Review at council`,i%2?'Dami':'Kemi'))
 ;[['Months of savings in reserve','months',1,6,3,'Finance'],['Family dinners together each week','dinners',2,5,4,'Faith'],['Books read as a family','books',4,24,16,'Learning'],['Volunteer hours','hours',20,120,75,'Service']].forEach(([t,u,b,tg,cu,dim])=>G(12,8,t,'',rel(30),'Active',`dimension=${dim};unit=${u};baseline=${b};target=${tg};current=${cu};owner=Kemi;_hist=${rel(-60)}|${b+1}/${rel(-30)}|${cu-1}/${rel(-5)}|${cu}`,'Kemi',{remind:true}))
 ;[['Education fund',3000,1200,'Monthly savings'],['Kitchen',8400,8150,'Savings'],['Cookbook',360,0,'Family fund']].forEach(([o,a,s,src])=>G(12,9,o+' allocation','',rel(180),'Active',`objective=${o};amount=${a};spent=${s};source=${src}`))
 ;[['Cookbook cover chosen',rel(3),70],['Reserve reaches 3 months',rel(60),50],['Education fund opened',rel(10),90],['Retreat booked',rel(45),30]].forEach(([t,off,pr])=>G(12,10,t,'',off,'Active',`objective=Annual plan;owner=Kemi;progress=${pr}`,'Kemi',{remind:true}))
 ;[['Risk','Income drop during a job change','High','Medium','Keep three months in reserve'],['Opportunity','Cookbook sales to the extended family','Medium','High','Pre-sell to the cousins'],['Risk','Overcommitted calendars','High','Low','Cap weekend commitments']].forEach(([ty,t,l,im,rsp])=>G(12,11,t,'',rel(90),'Active',`rtype=${ty};likelihood=${l};impact=${im};response=${rsp};owner=Dami`,'Dami'))
 ;[['Annual plan','On track'],['Five-year plan','At risk'],['Quarterly objectives','On track']].forEach(([o,r])=>G(12,12,o+' check','',-7,'Complete',`objective=${o};rag=${r};note=${r==='At risk'?'Reserve is behind schedule':'On pace'}`))
 G(12,13,'Mid-year strategy review','Keep the plan; adjust the reserve target.',-100,'Complete','outcome=Adjust;change=Reserve target moved from five to six months;approver=Kemi')
 // Dashboard-linked reports
 G(13,9,'Quarterly governance report','Constitution, decisions and the strategic plan reviewed with the family.',-20,'Complete','period=Last quarter;kind=Governance')
}
