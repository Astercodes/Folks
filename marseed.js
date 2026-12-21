// Demo only: authored marriage and relationship records for Kemi and Dami in the fictional Adeyemi household.
import {MARS,MAR_ACCESS} from './govdefs.js'
import {ASSESS} from './mardefs.js'
export function seedMarriage(records,{today,stamp,offset}){
 const rel=n=>stamp(offset(n)),Y=today.getFullYear()
 const kv=s=>Object.fromEntries((s||'').split(';').filter(Boolean).map(p=>{const i=p.indexOf('=');return [p.slice(0,i).trim(),p.slice(i+1).trim().replaceAll('~','\n')]}))
 const ago=(yrs,days=0)=>{const x=new Date(offset(days));x.setFullYear(x.getFullYear()-yrs);return stamp(x)}
 const wed=ago(9,38)
 let n=0
 // M(module, feature index, title, notes, date offset or ISO date, data, owner, access, status)
 const M=(m,fi,title,notes,off,data='',owner='Both',acc,st)=>{
  const date=typeof off==='string'?off:off===null?'':rel(off),neg=typeof off==='number'?Math.min(off,0):-30
  const time=Math.min(+offset(neg),+today)-(n++)*60000
  const f=MARS[m][3][fi],d=kv(data),access=acc||(owner==='Both'?'Together':MAR_ACCESS[m]),pl=['Active','In review'].includes(st)
  const status=st||'Complete'
  const rec={category:1,m,title,notes,feature:f[0],time,date,files:[],owner,access,remind:pl&&typeof off==='number'&&off>=-3&&off<=14,status,data:d}
  records.push([rec])
  return rec
 }
 const K='Kemi',D='Dami'
 // ---------- 1 Vision and goals
 M(0,0,'Our marriage vision','A home where faith, honesty and laughter come first, and where both of us are free to grow.',-300,'stype=Vision;contributor=Both;_votes=Kemi|Approve|'+rel(-290)+'~Dami|Approve|'+rel(-290))
 M(0,0,'Our marriage mission','To pray together daily, speak kindly, spend wisely and make time for each other whatever the season.',-300,'stype=Mission;contributor=Both;_votes=Kemi|Approve|'+rel(-290)+'~Dami|Approve|'+rel(-289))
 M(0,0,'Our purpose','To raise children who know they are loved and to serve our church and neighbours as a team.',-30,'stype=Purpose;contributor=Kemi;_votes=Kemi|Approve|'+rel(-3),'Both','Together','In review')
 M(0,1,'A home that welcomes people','Hosting friends and church members monthly without stress.',200,'horizon=Long-term (5+ years);area=Relational;measure=Twelve gatherings a year',null,null,'Active')
 M(0,1,'Debt-free by our tenth anniversary','Clear the car loan and one credit line.',320,'horizon=Long-term (5+ years);area=Financial;measure=Zero consumer debt',null,null,'Active')
 M(0,1,'Weekly rhythm of rest','One unhurried day together each month.',90,'horizon=Short-term (1-2 years);area=Emotional;measure=Twelve rest days kept',null,null,'Active')
 const goals=[
  ['Pray together every morning','Ten minutes before the children wake.','Spiritual','Joint','Both','Short-term',70,'[x] Choose a time~[x] Pick a devotional~[ ] Hold it for 100 days',60,'Both'],
  ['Read through the Gospels together','One chapter a night, discuss on Sundays.','Spiritual','Joint','Both','Long-term',35,'[x] Matthew~[ ] Mark~[ ] Luke~[ ] John',180,'Both'],
  ['Weekly honest conversation','Thirty minutes, no phones, every Sunday evening.','Emotional','Joint','Both','Short-term',80,'[x] Agree the day~[x] Write opening questions~[ ] Review after 3 months',45,'Both'],
  ['Handle stress more calmly','Take a ten-minute pause before replying when tense.','Emotional','Individual',D,'Short-term',45,'[x] Learn a breathing routine~[ ] Pause before replies~[ ] Review with Kemi',75,D],
  ['Rest properly on weekends','Stop working by Saturday noon.','Emotional','Individual',K,'Short-term',55,'[x] Block the diary~[ ] Plan a weekend routine',60,K],
  ['Save six months of expenses','Automatic transfer on payday.','Financial','Joint','Both','Long-term',48,'[x] Open the account~[x] Automate $400 a month~[ ] Reach $12,000',270,'Both'],
  ['Clear the car loan','Overpay by $150 a month.','Financial','Joint','Both','Long-term',62,'[x] Request payoff figure~[ ] Increase payments~[ ] Final payment',210,'Both'],
  ['Monthly money meeting','Review the budget together.','Financial','Joint','Both','Short-term',85,'[x] Set the date~[x] Build the agenda~[ ] Keep it for a year',30,'Both'],
  ['Visit family more often','See both sets of parents each quarter.','Relational','Joint','Both','Long-term',40,'[x] Plan the calendar~[ ] First visit~[ ] Second visit',120,'Both'],
  ['Learn Yoruba together','Weekly lessons online.','Relational','Individual',D,'Long-term',25,'[x] Find a tutor~[ ] First ten lessons',300,D],
  ['Finish my master’s degree','Complete the dissertation this year.','Relational','Individual',K,'Long-term',55,'[x] Proposal approved~[x] Data collection~[ ] Write up',240,K]
 ]
 goals.forEach(([t,nt,area,scope,who,hz,p,steps,days,own],i)=>M(0,2+(i%3),t,nt,days,`area=${area};scope=${scope};who=${who};horizon=${hz};progress=${p};steps=${steps}`,own,own==='Both'?'Together':'Together','Active'))
 M(0,2,'Wedding vow renewal complete','Finished last year with both families present.',-180,'area=Relational;scope=Joint;who=Both;horizon=Short-term;progress=100','Both','Together','Complete')
 ;[['Complete the budget workbook',-20,'goal=Save six months of expenses;progress=80;owner2=Dami'],['Final car loan payment',200,'goal=Clear the car loan;progress=40;owner2=Both'],['Second family visit booked',45,'goal=Visit family more often;progress=20;owner2=Kemi'],['Finish chapter four',60,'goal=Finish my master’s degree;progress=60;owner2=Kemi']].forEach(([t,o,dta])=>M(5-5+0,5,t,'Milestone on the way to the goal.',o,dta,'Both','Together','Active'))
 ;[['Pray together every morning','On track','Eighty-four days in a row.'],['Save six months of expenses','On track','Ahead of plan.'],['Weekly honest conversation','At risk','Missed two Sundays after travel.'],['Visit family more often','Behind','Nothing booked yet.']].forEach(([g,rag,note],i)=>M(0,6,g+' check',note,-6-i*4,`goal=${g};rag=${rag};note=${note}`,'Both','Together'))
 M(0,7,'Quarterly goals review','Adjusted two goals and retired one.',-40,'cycle=Quarterly;outcome=Adjust;change=Moved the family-visit goal to every quarter;reviewer=Both','Both','Together')
 M(0,7,'Next goals review','Bring the gratitude list.',35,'cycle=Quarterly;outcome=Keep;reviewer=Both','Both','Together','Active')
 // ---------- 2 Assessments
 const SC=[[4,4,3,4],[4,3,4,4],[5,4,4,4],[3,3,4,3],[4,4,3,4],[4,5,4,4],[3,3,3,4]]
 ASSESS.forEach(([f,label],i)=>{
  const mk=(who,space,off,adj,own,acc)=>{const q=SC[i].map((v,k)=>Math.max(1,Math.min(5,v+adj[k%adj.length]))).join(',').split(',');M(1,1+i,label.replace(' assessment','')+(space==='Joint'?' · joint':' · '+who),'Honest answers, taken on a quiet evening.',off,`space=${space};taker=${who};q1=${q[0]};q2=${q[1]};q3=${q[2]};q4=${q[3]};strength=${['Listening','Closeness','Keeping promises','Affection','Shared planning','Praying together','Repairing quickly'][i]};concern=${['Interrupting when tired','Too busy to talk','Following through on small things','Different needs for closeness','Impulse spending','Church routine','Letting issues sit'][i]}`,own,acc)}
  mk(K,'Individual',-200+i,[0,0,1,0],K,'Private');mk(D,'Individual',-198+i,[-1,0,0,1],D,'Private');mk('Both','Joint',-195+i,[0],'Both','Together')
  mk(K,'Individual',-30-i,[1,0,1,0],K,'Private');mk(D,'Individual',-29-i,[0,1,0,0],D,'Private');mk('Both','Joint',-25-i,[1,0,0,1],'Both','Together')
 })
 M(1,0,'Our own questionnaire: weekly rhythm','Questions we wrote for ourselves.',-60,'area=Custom;questions=Do we have time together this week?~Did we pray together?~Is anything unspoken?~What can I do for you?;scale=1-5','Both','Together')
 M(1,8,'Joint overview after the January assessments','Overall we feel steady. Communication and financial alignment improved.',-24,'area=Communication;space=Joint;taker=Both;score=4;strength=We repair quickly;concern=Busy weeks','Both','Together')
 M(1,9,'Improve conflict repair','Name the problem within a day and ask for a pause when needed.',60,'area=Conflict management;goal=Resolve disagreements in 48 hours;progress=50;owner2=Both;actions=[x] Agree a pause word~[ ] Practise for a month~[ ] Review','Both','Together','Active')
 M(1,9,'Plan for physical intimacy conversations','Schedule a monthly private check-in about closeness.',45,'area=Physical intimacy;goal=Talk monthly without pressure;progress=30;owner2=Both;actions=[x] Pick a regular evening~[ ] Prepare questions','Both','Private','Active')
 M(1,10,'Assessment trend report','Compare the earlier results with the latest.',-20,'period=Last 6 months;kind=Assessment','Both','Together')
 // ---------- 3 Check-ins
 const moods=[4,3,4,5,4,3,4,4,5,4,3,4]
 for(let i=0;i<14;i++){const who=i%2?D:K,wk=i<12;M(2,0,(wk?'Weekly':'Daily')+' check-in · '+(who===K?'Kemi':'Dami'),i%3===0?'Felt close this week. A calm conversation after dinner helped.':'Busy but connected.',-3-i*7,`cadence=${i%5===4?'Monthly':'Weekly'};taker=${who};mood=${moods[i%12]};sat=${[4,4,3,4,5,4,4,3,4,4,5,4,4,4][i]};highlight=${['Sunday lunch with the children','Walk after church','A long call midweek','Date night on Friday','Prayer before bed','Finished the budget','Laughing at old photos'][i%7]};concern=${['Late work evenings','Little time for us','Money for the school trip','Tiredness','','Planning the visit',''][i%7]};support=${['Help with the school run','A quiet evening','Listening without fixing','','Support for exams','',''][i%7]};priority=${['Protect Sunday evenings','Pay down the loan','Plan the family visit','Rest more','Keep praying together','Book the retreat','Spend time outdoors'][i%7]};follow=${['Dami collects the children on Tuesdays','Kemi books the sitter','Review budget on Sunday','Plan the next date night','','Send flowers to Mama',''][i%7]}`,who,'Private')}
 M(2,1,'What made you smile today?','Opens the conversation gently.',-100,'cat=Connection;used=14','Both','Together')
 M(2,1,'What do you need from me this week?','Practical and warm.',-100,'cat=Connection;used=9','Both','Together')
 M(2,1,'What are we grateful for?','End the week on thanks.',-100,'cat=Gratitude;used=21','Both','Together')
 M(2,1,'Is there something unsaid?','For when things feel tight.',-100,'cat=Concerns;used=5','Both','Together')
 M(2,1,'Where do we want to be in five years?','Dream together.',-100,'cat=Future;used=3','Both','Together')
 M(2,2,'Wellbeing · Kemi','Tired after exams but hopeful.',-4,'taker=Kemi;mood=3;stress=4;energy=2;needs=A slow Saturday morning',K,'Private')
 M(2,2,'Wellbeing · Dami','Good week at work.',-5,'taker=Dami;mood=4;stress=2;energy=4;needs=More time outside',D,'Private')
 M(2,3,'Satisfaction reflection · Kemi','Pleased with how we handled the disagreement about weekends.',-12,'taker=Kemi;sat=4;best=We listened to each other;better=More touch and play',K,'Private')
 M(2,3,'Satisfaction reflection · Dami','Grateful for the steadiness.',-13,'taker=Dami;sat=4;best=Honest conversations;better=Fewer rushed mornings',D,'Private')
 M(2,4,'Work hours are cutting into evenings','Raised by Dami.',-10,'raised=Dami;severity=Moderate;stage=Discussing',D,'Together','Active')
 M(2,4,'Feeling stretched by studies and home','Raised by Kemi.',-8,'raised=Kemi;severity=Moderate;stage=Raised',K,'Together','Active')
 M(2,4,'Plan for holiday spending','Settled after budgeting.',-35,'raised=Both;severity=Light;stage=Resolved','Both','Together','Complete')
 M(2,5,'Quiet time to study','Kemi needs two protected evenings.',-9,'person=Kemi;need=Two protected study evenings;from=Spouse;urgency=Soon;stage=Open',K,'Together','Active')
 M(2,5,'Encouragement before the presentation','Dami has a big meeting.',-3,'person=Dami;need=Encouragement and a prayer;from=Spouse;urgency=Now;stage=Open',D,'Together','Active')
 ;[['Protect Sunday evenings',1,'Both'],['Pay down the car loan',2,'Dami'],['Plan the family visit',3,'Kemi'],['Rest more',4,'Both']].forEach(([t,r,o])=>M(2,6,t,'Our shared priority for this season.',90,`area=${t};rank=${r};owner2=${o}`,'Both','Together','Active'))
 ;[['Book the sitter for Fridays',6,'Kemi'],['Dami collects the children on Tuesdays',-2,'Dami'],['Review the budget',4,'Both'],['Plan the family visit',12,'Kemi'],['Call the mentor couple',9,'Dami']].forEach(([t,o,own],i)=>M(2,7,t,'Agreed at the last check-in.',o,`from=Weekly check-in;owner2=${own};priority=${i%2?'Normal':'High'};steps=[ ] Do it~[ ] Tell your spouse`,'Both','Together','Active'))
 M(2,9,'Sunday evening check-in','Thirty minutes with tea. Phones away.',rel(-14),'cadence=Weekly;freq=Weekly;time=19:30;who=Both;prompt=What made you smile this week?','Both','Together','Active')
 M(2,9,'Monthly big-picture talk','First Saturday of the month.',rel(-40),'cadence=Monthly;freq=Monthly;time=10:00;who=Both;prompt=What do we need to change?','Both','Together','Active')
 M(2,9,'Daily two-minute check','A short moment at breakfast.',rel(-3),'cadence=Daily;freq=Daily;time=07:15;who=Both;prompt=How are you today?','Both','Together','Active')
 // ---------- 4 Milestones
 const events=[['We met at a friend’s wedding',-10,'Met','Lagos'],['First date',-10,'Courtship','Ikoyi'],['Engagement',-9,'Engagement','Abuja'],['Our wedding',-9,'Wedding','Lagos'],['Honeymoon',-9,'Wedding','Zanzibar'],['Bought our first home',-6,'Home','Maple Close'],['Tobi was born',-5,'Family','Lagos'],['Dami’s promotion',-3,'Career','London'],['Kemi began her master’s',-2,'Career','Online'],['Renewed our vows',-1,'Faith','Church']]
 events.forEach(([t,yr,k,pl],i)=>M(3,0,t,['We still tell the story at dinner.','A day we remember often.','Everything changed for the better.'][i%3],k==='Wedding'&&t==='Our wedding'?wed:ago(-yr,-i*5),`year=${Y+yr};kind=${k};place=${pl}`,'Both','Together'))
 M(3,1,'The proposal','Dami asked at the lake with both families hidden in the trees.',ago(9,-120),'kind=Proposal;place=Lake Jabi;people=Both families;feeling=Total surprise and joy','Both','Together')
 M(3,1,'Engagement dinner','A small dinner with prayers from both fathers.',ago(9,-60),'kind=Engagement;place=Abuja;people=Parents;feeling=Calm and grateful','Both','Together')
 M(3,2,'Wedding anniversary',`Our ${9}th. Dinner at the place where we had our first date.`,wed,'nth=9;freq=Yearly;plan=Dinner and a handwritten letter each;budget=250','Both','Together','Active')
 ;[['Moved to our first home',ago(6,0)],['Paid off the wedding debt',ago(5,-60)]].forEach(([t,dt])=>M(3,3,t,'A joint step we are proud of.',dt,`kind=Joint;who=Both;area=Home;year=${dt.slice(0,4)}`,'Both','Together'))
 M(3,4,'Dami completed his professional exams','Kemi proofread the dissertations.',ago(3,0),`kind=Individual;who=Dami;area=Career;year=${Y-3}`,'Both','Together')
 M(3,4,'Kemi’s first published article','Dami hung the printout in the hallway.',ago(1,-90),`kind=Individual;who=Kemi;area=Career;year=${Y-1}`,'Both','Together')
 ;[['Wedding day gallery','Our wedding'],['Honeymoon video','Honeymoon'],['Vow renewal photos','Renewed our vows']].forEach(([t,e],i)=>M(3,5,t,'Photos and a short video clip.',ago(9-i*4,0),`event=${e};kind=${i===1?'Video':'Photo'};caption=${t}`,'Both','Together'))
 M(3,6,'Wedding anniversary','Never forget the flowers.',wed,'what=Buy flowers and book dinner;lead=14 days before;freq=Yearly','Both','Together','Active')
 M(3,6,'Dami’s birthday','',ago(36,20),'what=Plan something he does not expect;lead=14 days before;freq=Yearly',K,'Together','Active')
 M(3,6,'Kemi’s birthday','',ago(34,-45),'what=Write a letter and plan the day;lead=14 days before;freq=Yearly',D,'Together','Active')
 M(3,7,'Tenth anniversary party plan','A small gathering with the people who prayed us through.',38,'occasion=Tenth anniversary;budget=1800;guests=40;planner=Both;steps=[x] Choose a venue~[ ] Send invitations~[ ] Order cake~[ ] Plan the toast','Both','Together','Active')
 M(3,8,'Our wedding speech','We kept it in the memory box.',ago(9,-10),'kind=Wedding;place=Lagos;people=Everyone;feeling=Proud and nervous','Both','Together')
 M(3,8,'The honeymoon market','Haggling for a blue cloth.',ago(9,-3),'kind=Honeymoon;place=Zanzibar;people=Just us;feeling=Carefree','Both','Together')
 // ---------- 5 Date nights
 const ideas=[['Sunset picnic by the lake','Outdoors',30,'Low'],['Cooking class together','At home',90,'Medium'],['Live jazz evening','Culture',70,'Medium'],['Hike to the viewpoint','Adventure',15,'High'],['Pancakes at home with music','At home',10,'Low'],['Pottery workshop','Culture',80,'Medium'],['Church dinner theatre','Faith',45,'Low'],['Free city art walk','Free',0,'Low'],['Weekend drive to the coast','Adventure',120,'High'],['Dinner at the new Ethiopian place','Dining',60,'Low']]
 ideas.forEach(([t,c,cost,e],i)=>M(4,0,t,'Added when one of us said “we should…”.',-60+i,`cat=${c};cost=${cost};effort=${e};stage=${i<2?'Planned':i===3?'Done':'Idea'};source=${['A friend','Instagram','Magazine'][i%3]}`,i%2?D:K,'Together',i===3?'Complete':'Active'))
 M(4,1,'Kemi’s date preferences','Prefers quiet places and good conversation.',-90,'person=Kemi;likes=Quiet restaurants and theatre;dislikes=Loud clubs and crowded places;budget=80;dietary=No shellfish',K,'Together')
 M(4,1,'Dami’s date preferences','Loves being outdoors.',-90,'person=Dami;likes=Walks and live music;dislikes=Waiting for tables;budget=70;dietary=None',D,'Together')
 const nights=[['Dinner and a film',-61,'Done','Pasta Place',80,78],['Lake walk and picnic',-47,'Done','Jabi Lake',30,28],['Live jazz evening',-33,'Done','Blue Note Lounge',90,95],['Cooking class',-19,'Done','Kitchen Studio',110,105],['Church dinner theatre',-8,'Done','Grace Hall',50,48],['Friday dinner out',4,'Booked','Ethiopian Table',70,0],['Sunset picnic',13,'Planned','Lakeside',35,0],['Pottery workshop',27,'Planned','Clay Studio',90,0],['Anniversary dinner',38,'Booked','The first-date restaurant',180,0]]
 nights.forEach(([t,o,stg,v,b,sp],i)=>M(4,2,t,'A night for the two of us.',o,`kind=Planned;planner=${i%2?'Dami':'Kemi'};venue=${v};time=19:00;budget=${b};spent=${sp};freq=${i<5?'Once':'Once'};stage=${stg}`,'Both','Together',stg==='Done'?'Complete':'Active'))
 M(4,3,'Friday dinner plan','Sitter confirmed.',4,'night=Friday dinner out;place=Ethiopian Table;address=14 Wuse Road;travel=20 minutes;steps=[x] Book the sitter~[x] Reserve the table~[ ] Choose outfits~[ ] Leave by 6:30','Both','Together','Active')
 M(4,4,'Ethiopian Table','Table for two, near the window.',4,'night=Friday dinner out;venue=Ethiopian Table;ref=ET-4471;party=2;cost=20;conf=Confirmed','Both','Together','Active')
 M(4,4,'Anniversary dinner booking','Deposit paid.',38,'night=Anniversary dinner;venue=The first-date restaurant;ref=AN-2210;party=2;cost=60;conf=Confirmed','Both','Together','Active')
 M(4,5,'Date night budget this month','Keep to $200 a month.',0,`period=${new Date().toLocaleString('en-US',{month:'long'})};allowance=200;spent=${nights.filter(x=>x[1]>=-30&&x[1]<=0).reduce((s,x)=>s+x[5],0)};note=Includes one cooking class`,'Both','Together','Active')
 M(4,6,'Surprise: Dami’s birthday weekend','Planning a coastal trip. Keep it secret.',24,'planner=Kemi;reveal=Two days before;venue=Coast weekend;budget=400;clues=Pack comfortable shoes;steps=[x] Ask his boss for Friday~[ ] Book the lodge~[ ] Arrange the sitter',K,'Private','Active')
 M(4,6,'Surprise: Kemi’s coffee and poetry morning','A café and her favourite poems.',70,'planner=Dami;reveal=On the morning;venue=Corner Café;budget=60;clues=Wear something warm;steps=[ ] Pick the poems~[ ] Reserve the corner table',D,'Private','Active')
 M(4,7,'Friday date night','Every other Friday.',rel(-10),'freq=Weekly;time=19:00;who=Both;rotate=Yes','Both','Together','Active')
 M(4,7,'Monthly adventure','Last Saturday of the month.',rel(-20),'freq=Monthly;time=10:00;who=Dami;rotate=Yes','Both','Together','Active')
 ;[['Lake walk and picnic',5,'The sunset and the plantain chips'],['Live jazz evening',5,'Dancing in the kitchen when we got home'],['Cooking class',4,'We burnt the plantain together'],['Dinner and a film',3,'The film was average but dinner was great'],['Church dinner theatre',4,'Laughing in the second act']].forEach(([nt,r,h],i)=>M(4,8,nt+' memory','',-45+i*7,`night=${nt};rating=${r};highlight=${h};repeat=${r>=4?'Yes':'Maybe'}`,'Both','Together'))
 ;[['Watch the northern lights','Iceland',4500,'Planned'],['Take a dance class','Local studio',200,'Planned'],['Walk the Camino for a week','Spain',3000,'Dreaming'],['Visit Zanzibar again','Tanzania',3500,'Dreaming'],['Sunrise at the mountain','Jos Plateau',150,'Done'],['Learn to cook each other’s grandmother’s recipe','Home',50,'Done']].forEach(([t,w,b,s],i)=>M(4,9,t,'On our shared list.',ago(-2,i*60),`where=${w};budget=${b};stage=${s};with=Both`,'Both','Together',s==='Done'?'Complete':'Active'))
 // ---------- 6 Communication journal (private by default)
 const entries=[['Grateful for the quiet morning','I felt calm because we did not rush. I want more mornings like this.',-2,'Grateful','Slowing down',K,'Private'],['Worried about the move','I did not want to bring it up because the week was busy.',-6,'Tense','Worries',K,'Private'],['After the argument','I could have listened longer before answering.',-14,'Sad','Repair',K,'Private'],['Proud of Kemi','She handled the presentation so well.',-9,'Grateful','Praise',D,'Together'],['Something I want to say about money','I want us to plan holidays earlier.',-5,'Hopeful','Money',D,'Private'],['Quiet evening on the porch','No phones. Felt close.',-3,'Peaceful','Connection','Both','Together'],['Weekend plans','A shared note about the trip.',-11,'Hopeful','Plans','Both','Together']]
 entries.forEach(([t,nt,o,mood,topic,own,acc],i)=>M(5,i<5?0:0,t,nt,o,`kind=${acc==='Together'?'Shared':'Personal'};mood=${mood};topic=${topic}`,own,acc))
 ;[['How we manage holiday spending','Medium','Dami',-4,'Ready to discuss'],['Sharing the school run','High','Kemi',3,'Ready to discuss'],['Planning time with in-laws','Low','Both',20,'Parked'],['Saving for the roof repair','Medium','Dami',-30,'Discussed']].forEach(([t,u,who,o,stg])=>M(5,1,t,'Topic to talk through together.',o,`raiser=${who};urgency=${u};stage=${stg}`,'Both','Together',stg==='Discussed'?'Complete':'Active'))
 M(5,2,'Feeling overlooked','When plans are changed without a word.',-7,'feeling=Overlooked;intensity=3;trigger=Weekend plan changed',K,'Private')
 M(5,2,'Relieved','After the honest conversation.',-4,'feeling=Relieved;intensity=4;trigger=Talking about money',D,'Private')
 M(5,3,'You seem quiet after work','Noticed it three evenings this week.',-3,'kind=Observation;about=Dami;wish=A short debrief at the door',K,'Private')
 M(5,3,'Thank you for the school runs','',-6,'kind=Appreciation;about=Kemi;wish=To tell her more often',D,'Together')
 M(5,4,'Talk about the holiday budget','Prepare calmly.',3,'topic=How we manage holiday spending;goal=Agree on a number;points=[x] Gather receipts~[ ] Share priorities~[ ] Propose a monthly allowance;opening=I would love us to plan this together;tone=Warm',D,'Private','Active')
 M(5,4,'Conversation about the school run','Share the load fairly.',5,'topic=Sharing the school run;goal=Alternate days;points=[ ] List the days~[ ] Ask what suits;opening=Could we look at the week together?;tone=Calm',K,'Together','Active')
 ;[['Money talk before the holiday','Agreed','Set a holiday budget of $1,200',-30],['Talk about Mama’s visit','Understood','Mama will stay two weeks in March',-52],['Handling Sunday evenings','Partly agreed','Try a trial month',-22]].forEach(([t,o,a,off])=>M(5,5,t,'A good conversation.',off,`topic=${t};with=Both;outcome=${o};agreed=${a}`,'Both','Together'))
 M(5,6,'How Kemi likes to talk','Needs a few minutes of quiet first.',-100,'person=Kemi;best=After the children are in bed;medium=In person;avoid=Raising big topics at the door;style=Gentle opening questions',K,'Together')
 M(5,6,'How Dami likes to talk','Likes a clear topic and a time limit.',-100,'person=Dami;best=Saturday morning;medium=In person or a walk;avoid=Texting about serious things;style=A little notice first',D,'Together')
 M(5,7,'Follow up on the holiday budget','Review in two weeks.',14,'topic=Holiday budget;with=Both;priority=Normal','Both','Together','Active')
 M(5,8,'Journal visibility','Personal entries stay private; shared entries are visible to both.',-100,'space=Personal journal;default=Private;note=Either of us may share a single entry at any time',K,'Together')
 M(5,8,'Shared journal','',-100,'space=Shared journal;default=Shared with spouse;note=For things we both want to remember','Both','Together')
 // ---------- 7 Conflict
 const iss=[['Weekend plans keep changing','Kemi','Moderate','Time','Discussing',-10],['Who handles the school run','Dami','Light','Parenting','Agreed',-30],['Spending on gadgets','Dami','Moderate','Money','Reconciled',-70],['Time with in-laws','Kemi','Moderate','Family','Raised',-3],['Phone use at dinner','Kemi','Light','Time','Reconciled',-120]]
 iss.forEach(([t,by,sev,area,stg,o])=>M(6,0,t,'Written down while calm.',o,`raised=${by};severity=${sev};area=${area};stage=${stg}`,'Both','Together',stg==='Reconciled'?'Complete':'Active'))
 const views=[['Weekend plans keep changing','Kemi','I plan around the family. When plans change late I feel I do not matter.'],['Weekend plans keep changing','Dami','Work sometimes needs me last minute and I do not know how to say it without defending myself.'],['Time with in-laws','Kemi','I want to see my parents more without feeling it is a favour.']]
 views.forEach(([i,p,v])=>M(6,1,i+' · '+p,v,-9,`issue=${i};person=${p};view=${v}`,p,'Private'))
 M(6,2,'Underlying needs · weekends','Beneath the argument.',-8,'issue=Weekend plans keep changing;person=Kemi;need=To feel considered;fear=Being the last priority',K,'Private')
 M(6,2,'Underlying needs · weekends (Dami)','',-8,'issue=Weekend plans keep changing;person=Dami;need=To be trusted with flexibility;fear=Letting people down',D,'Private')
 M(6,3,'Reflection on the weekend argument','I raised my voice. I wish I had asked a question first.',-7,'issue=Weekend plans keep changing;person=Dami;feeling=Ashamed;intensity=3;part=Defending myself instead of listening',D,'Private')
 ;[['Never go to sleep angry unless we agree on a pause','It helps us rest and come back kinder'],['Describe the feeling before the complaint','It keeps us on the same team'],['Use a pause word when voices rise','So no one has to shout to be heard'],['No bringing up old issues during a fresh one','Keeps conversations small'],['Ask for a hug before we resolve','Reminds us of the bond']].forEach(([t,w],i)=>M(6,4,t,'',-300,`rule=${t};why=${w};agreed=Yes`,'Both','Together'))
 M(6,5,'Fix a weekly schedule on Sunday','Share the plan each Sunday evening.',-6,'issue=Weekend plans keep changing;by=Dami;pros=Fewer surprises;cons=Less flexibility;stage=Proposed','Both','Together','Active')
 M(6,5,'Alternate school-run days','',-32,'issue=Who handles the school run;by=Kemi;pros=Fair;cons=Needs planning;stage=Accepted','Both','Together')
 M(6,6,'School run agreement','Dami takes Tuesday and Thursday.',-28,'issue=Who handles the school run;agreement=Alternate days;review=1 month;_votes=Kemi|Approve|'+rel(-28)+'~Dami|Approve|'+rel(-28),'Both','Together','Complete')
 M(6,6,'Gadget spending agreement','Talk before any purchase over $150.',-65,'issue=Spending on gadgets;agreement=Discuss purchases above $150 first;review=3 months;_votes=Kemi|Approve|'+rel(-65)+'~Dami|Approve|'+rel(-64),'Both','Together','Complete')
 M(6,6,'Weekend plans agreement','Pending Kemi’s approval.',-5,'issue=Weekend plans keep changing;agreement=Fix the week on Sunday and warn early about changes;review=2 weeks;_votes=Dami|Approve|'+rel(-5),'Both','Together','Active')
 M(6,7,'Repair after the weekend disagreement','A handwritten apology and a walk.',2,'issue=Weekend plans keep changing;person=Dami;commitment=Warn early about changes;gesture=Make her favourite tea','Both','Together','Active')
 M(6,8,'Share the weekly plan on Sunday','',6,'issue=Weekend plans keep changing;owner2=Both;steps=[ ] Draft the week~[ ] Share by 8pm','Both','Together','Active')
 ;[['Spending on gadgets','Improving','Kept to the new rule for two months.'],['Weekend plans keep changing','Steady','Better, but still a few late changes.'],['Phone use at dinner','Improving','Phones in the basket most days.']].forEach(([i,r,nt],k)=>M(6,9,i+' progress',nt,-4-k*5,`issue=${i};rag=${r};note=${nt}`,'Both','Together'))
 ;[['Marriage counsellor referral line','Counsellor','0800 100 200',0],['The Five Love Languages','Book','Gary Chapman',20],['Church marriage mentors','Mentor couple','Pastor Okon, 080 111 222',0],['Hold Me Tight','Book','Dr Sue Johnson',18]].forEach(([t,k,c,co])=>M(6,10,t,'',-90,`kind=${k};contact=${c};cost=${co}`,'Both','Together'))
 // ---------- 8 Counselling (private)
 M(7,0,'Dr Amaka Obi','Marriage and family therapist.',-200,'kind=Therapist;practice=Hope Counselling Centre;phone=080 3000 1000;email=amaka@example.org;specialty=Communication;rate=90;mode=Both','Both','Together')
 M(7,0,'Pastor Daniel Eze','Pre-marriage and marriage counsellor.',-200,'kind=Counsellor;practice=Grace Chapel;phone=080 3000 2000;email=pastor@example.org;specialty=Faith and family;rate=0;mode=In person','Both','Together')
 M(7,1,'Mr and Mrs Okon','Mentors for nine years.',-250,'couple=Mr and Mrs Okon;church=Grace Chapel;phone=080 5000 6000;focus=Marriage and parenting;since=2019-03-01','Both','Together')
 const ap=[['Session 1: Getting started',-58,'Attended',90],['Session 2: Communication patterns',-44,'Attended',90],['Session 3: Repair after conflict',-30,'Attended',90],['Session 4: Boundaries and family',-16,'Attended',90],['Session 5: Review and plan',12,'Booked',90],['Session 6: Check-in',40,'Booked',90]]
 ap.forEach(([t,o,stg,cost],i)=>M(7,2,t,'Dr Obi.',o,`provider=Dr Amaka Obi;time=17:30;mode=${i%2?'In person':'Online'};cost=${cost};stage=${stg};attending=Both`,'Both','Private',stg==='Attended'?'Complete':'Active'))
 ;[['Session 5 objectives','Agree one communication habit to practise.',12],['Session 3 objectives','Name the pattern in our arguments.',-30]].forEach(([t,nt,o])=>M(7,3,t,nt,o,`appointment=${t.slice(0,9)};objective=${nt};outcome=${o<0?'Understood the pursue-withdraw pattern':''}`,'Both','Private',o<0?'Complete':'Active'))
 M(7,4,'Session 3 summary (shared by Kemi)','We practised repair. I want us to ask “what do you need right now?”.',-30,'appointment=Session 3;author=Kemi;summary=Practise asking what the other needs before defending',K,'Together')
 M(7,4,'Session 4 reflections (Dami, private)','Hard to hear but helpful.',-16,'appointment=Session 4;author=Dami;summary=',D,'Private')
 M(7,5,'Use a pause word','During heated moments.',-30,'appointment=Session 3;priority=High;recommendation=Use “pause” and return within 20 minutes;stage=Trying','Both','Private','Active')
 M(7,5,'Weekly appreciation habit','Say one thing you appreciate each night.',-44,'appointment=Session 2;priority=Normal;recommendation=Say one appreciation each night;stage=Done','Both','Private','Complete')
 M(7,6,'Nightly appreciation practice','Five minutes before sleep.',20,'appointment=Session 2;freq=Daily;progress=75;steps=[x] Choose a time~[x] Do it for a week~[ ] Keep it for a month','Both','Private','Active')
 M(7,6,'Listening exercise','Ten minutes, alternate speakers.',24,'appointment=Session 3;freq=Weekly;progress=50;steps=[x] Learn the format~[ ] Do it four weeks','Both','Private','Active')
 M(7,7,'Book a follow-up in six weeks','',14,'appointment=Session 5;owner2=Dami;priority=Normal','Both','Private','Active')
 ap.slice(0,4).forEach(([t,o,,c],i)=>M(7,8,t+' fee','Paid by card.',o,`provider=Dr Amaka Obi;amount=${c};paidby=${i%2?'Dami':'Kemi'};claim=${i<2?'Claimed':'None'}`,'Both','Private'))
 M(7,9,'Intake form','Completed jointly.',-60,'kind=Intake form;provider=Dr Amaka Obi','Both','Private')
 M(7,9,'Counsellor’s summary report','For our records only.',-20,'kind=Report;provider=Dr Amaka Obi','Both','Private')
 M(7,10,'Kemi’s sharing choices','Summaries only.',-60,'person=Kemi;scope=Session notes;grant=Summaries only',K,'Together')
 M(7,10,'Dami’s sharing choices','Keep everything private unless I choose.',-60,'person=Dami;scope=Everything;grant=Private to me',D,'Together')
 // ---------- 9 Expectations
 const ex=[
  [['Pray together daily','Essential','Aligned','Same','Occasionally flex on travel days'],['Attend church every Sunday','Important','Aligned','Yes',''],['Serve together once a month','Nice to have','Partly aligned','Maybe weekly','Both flex']],
  [['Share worries early','Essential','Aligned','Yes',''],['Check in daily even briefly','Important','Partly aligned','Weekly is enough for me','Weekly check-in minimum']],
  [['Joint budget and monthly review','Essential','Aligned','Yes',''],['No debt without agreement','Essential','Aligned','Agreed',''],['Tithe and give before saving','Important','Partly aligned','Same, but give less monthly','Amounts reviewed yearly']],
  [['Regular closeness and kindness','Essential','Needs discussion','Wants more time and rest first','Talk every month'],['Honest conversations about preferences','Important','Partly aligned','Yes','']],
  [['Share discipline decisions','Essential','Aligned','Yes',''],['One family dinner each day','Important','Aligned','Yes','Flex on Fridays']],
  [['Support each other’s careers','Essential','Aligned','Yes',''],['Limit work travel to two weeks a quarter','Important','Needs discussion','I may travel more this year','Review quarterly']],
  [['Fair division of chores','Essential','Partly aligned','Yes, but weekly review','Review Sunday'],['Weekly meal planning together','Nice to have','Aligned','Yes','']],
  [['Visit parents quarterly','Important','Needs discussion','Wants more time with my family','Alternate holidays'],['Respect elders’ advice, keep our own decisions','Essential','Aligned','Yes','']],
  [['Simple living and regular rest','Important','Aligned','Yes',''],['Hospitality at home each month','Nice to have','Partly aligned','Maybe quarterly','']],
  [['Personal time once a week','Important','Aligned','Yes',''],['Privacy for phones and messages','Essential','Partly aligned','Open if asked','Agree on norms']]
 ]
 ex.forEach((items,i)=>items.forEach(([t,pr,al,pv,fx],k)=>M(8,i,t,'',-120-k,`expectation=${t};priority=${pr};alignment=${al};partner=${pv};flex=${fx}`,'Both','Together',al==='Aligned'?'Complete':'Active')))
 M(8,10,'Talk about intimacy expectations','We agreed to discuss monthly.',-20,'area=Intimacy expectations;led=Kemi;outcome=Partly aligned','Both','Together')
 M(8,10,'Talk about family visits','We will alternate holidays.',-35,'area=Extended family expectations;led=Dami;outcome=Aligned','Both','Together')
 M(8,11,'Expectations annual review','Revisit all ten areas.',50,'outcome=Update;reviewer=Both','Both','Together','Active')
 // ---------- 10 Love languages
 M(9,0,'Kemi’s love languages','',-120,'person=Kemi;w=9;q=8;a=5;g=3;t=6',K,'Together')
 M(9,0,'Dami’s love languages','',-120,'person=Dami;w=5;q=7;a=9;g=4;t=6',D,'Together')
 M(9,1,'How Kemi likes affection','',-100,'person=Kemi;preference=Warm words and a kind note;example=A message at lunch;avoid=Rushing past it',K,'Together')
 M(9,1,'How Dami likes affection','',-100,'person=Dami;preference=Thoughtful help and touch;example=A hand on the shoulder;avoid=Loud public attention',D,'Together')
 M(9,2,'Kemi’s communication style','',-100,'person=Kemi;preference=Calm tone and eye contact;example=Sit down and talk;avoid=Raising a topic while distracted',K,'Together')
 M(9,2,'Dami’s communication style','',-100,'person=Dami;preference=Clear and kind;example=Let us talk at 8;avoid=Sarcasm',D,'Together')
 M(9,3,'Gift ideas for Kemi’s birthday','',ago(34,-45),'person=Kemi;occasion=Birthday;budget=80;favourites=Books and orchids;sizes=Medium dress',D,'Together','Active')
 M(9,3,'Gift ideas for Dami’s birthday','',ago(36,20),'person=Dami;occasion=Birthday;budget=90;favourites=Running gear and coffee;sizes=Large shirt',K,'Together','Active')
 ;[[4,'Quality time','Kemi','An uninterrupted dinner','Phone on the table'],[4,'Quality time','Dami','A walk to the lake','Rushing back']].forEach(([fi,,p,e,av])=>M(9,fi,p+' · quality time','',-100,`person=${p};preference=${e};example=${e};avoid=${av}`,p==='Kemi'?K:D,'Together'))
 ;[[5,'Kemi','Help with the dishes after dinner','Taking over without being asked'],[5,'Dami','Prepare the children’s bags the night before','Reminders in front of the children']].forEach(([fi,p,e,av])=>M(9,fi,p+' · acts of service','',-100,`person=${p};preference=${e};example=${e};avoid=${av}`,p==='Kemi'?K:D,'Together'))
 ;[[6,'Kemi','Hearing “I am proud of you”','Backhanded compliments'],[6,'Dami','Being thanked for small things','Overpraise']].forEach(([fi,p,e,av])=>M(9,fi,p+' · words','',-100,`person=${p};preference=${e};example=${e};avoid=${av}`,p==='Kemi'?K:D,'Together'))
 M(9,7,'Kemi · emotional support','',-100,'person=Kemi;preference=Listening before advising;example=Say “tell me more”;avoid=Fixing too fast',K,'Together')
 M(9,7,'Dami · emotional support','',-100,'person=Dami;preference=A quiet hour then a talk;example=Make tea;avoid=Pressing for details',D,'Together')
 M(9,8,'Kemi likes and dislikes','',-100,'person=Kemi;likes=Poetry, orchids, lemon cake;dislikes=Loud restaurants, tardiness;favourites=Blue',K,'Together')
 M(9,8,'Dami likes and dislikes','',-100,'person=Dami;likes=Running, jazz, strong coffee;dislikes=Clutter, long meetings;favourites=Green',D,'Together')
 ;[['Kemi','Birthday','14 February'],['Dami','Birthday','8 September'],['Kemi','Allergy','Shellfish'],['Dami','Favourite','Jollof rice'],['Kemi','Size','Dress 12, shoe 39'],['Dami','Health','Mild asthma']].forEach(([p,l,v])=>M(9,9,p+' · '+l,'',-100,`person=${p};label=${l};value=${v}`,'Both','Together'))
 ;[['Write Kemi a note and hide it in her book','Kemi','Words of affirmation','Small',0,5],['Take the school run on Kemi’s study day','Kemi','Acts of service','Medium',0,9],['Plan a quiet walk with Dami','Dami','Quality time','Small',0,12],['Leave Dami his favourite coffee at his desk','Dami','Receiving gifts','Small',5,3]].forEach(([t,f,l,e,b,o])=>M(9,10,t,'',o,`for=${f};language=${l};effort=${e};budget=${b}`,f==='Kemi'?D:K,'Together','Active'))
 M(9,11,'Kemi now prefers morning check-ins','Evenings are too tired.',-14,'person=Kemi;what=Prefers morning conversations;why=Evenings are tiring',K,'Together')
 // ---------- 11 Intimacy (private)
 M(10,0,'Feel closer on busy weeks','Short moments each day.',50,'person=Kemi;why=To keep our connection steady;progress=45;steps=[x] Agree a daily moment~[ ] Weekly walk',K,'Private','Active')
 M(10,0,'More laughter','Play and silliness.',75,'person=Dami;why=We used to laugh more;progress=30;steps=[x] Pick a game night~[ ] Try a comedy show',D,'Private','Active')
 M(10,1,'Kemi’s private preferences','Kept private.',-45,'person=Kemi;comfort=Slow and affectionate;explore=More cuddling;limits=Surprises when tired',K,'Private')
 M(10,2,'Pray and read together before bed','Ten minutes.',-30,'practice=Evening devotion;freq=Daily;with=Together','Both','Private')
 M(10,3,'Daily hug and kiss','Six seconds minimum.',-1,'kind=Affection;freq=Daily;effort=Low','Both','Private','Active')
 M(10,3,'Weekly walk and talk','Sunday afternoon.',3,'kind=Connection;freq=Weekly;effort=Low','Both','Private','Active')
 ;[['What makes you feel most cared for?','Emotional','Discussed','Small things done without being asked'],['What helps you relax when you are stressed?','Emotional','Discussed','Quiet evenings'],['How do you like to be touched when you are tired?','Physical','To ask',''],['What spiritual practices bring us closest?','Spiritual','Discussed','Praying together'],['What do you need less or more of?','Practical','To ask','']].forEach(([t,c,s,a],i)=>M(10,4,t,'',-40+i,`cat=${c};stage=${s};answer=${a}`,'Both','Private',s==='Discussed'?'Complete':'Active'))
 M(10,5,'Boundaries · Kemi','Respect for rest.',-60,'person=Kemi;boundary=No difficult talks after 10pm;level=Firm;_votes=Dami|Approve|'+rel(-59)+'~Kemi|Approve|'+rel(-60),K,'Private','Complete')
 M(10,5,'Boundaries · Dami','Time after work.',-30,'person=Dami;boundary=Fifteen minutes alone after work;level=Preference;_votes=Dami|Approve|'+rel(-30),D,'Private','Active')
 M(10,6,'Emotional comfort · Kemi','',-60,'person=Kemi;area=Emotional;level=4;note=Comfortable sharing',K,'Private')
 M(10,6,'Physical comfort · Dami','',-60,'person=Dami;area=Physical;level=4;note=',D,'Private')
 M(10,7,'Healthy relationships article','',-30,'kind=Article;source=Relationship wellness library;topic=Relationship wellness;stage=Read','Both','Private','Complete')
 M(10,8,'Wellness clinic information','Contact for a joint appointment if needed.',-20,'kind=Clinic;source=Wellness Centre;topic=Reproductive health;stage=To read','Both','Private','Active')
 M(10,9,'Tiredness affecting closeness','Raised kindly last week.',-7,'person=Kemi;since='+rel(-60)+';stage=Discussing',K,'Private','Active')
 M(10,10,'Reflection after the talk','I felt heard.',-5,'person=Kemi;mood=Close;topic=After our talk',K,'Private')
 M(10,10,'Reflection after the walk','Grateful for the quiet.',-2,'person=Dami;mood=Content;topic=Sunday walk',D,'Private')
 M(10,11,'Share wellness results with Dr Obi','Only if we both agree.',-14,'item=Share my wellness check summary;with=Counsellor;consent=Not yet;expires=','Both','Private','Active')
 // ---------- 12 Appreciation
 const th=[['Thank you for the late-night help with the assignment','Kemi','Dami','Gratitude'],['Thank you for taking the children to church alone','Dami','Kemi','Gratitude'],['You were patient today. I noticed it','Dami','Kemi','Affirmation'],['Thank you for the soup when I was sick','Kemi','Dami','Gratitude'],['I love how you pray for our family','Dami','Kemi','Affirmation'],['Proud of how you handled the meeting','Kemi','Dami','Recognition'],['Thank you for ironing my shirt','Dami','Kemi','Gratitude'],['Your laughter fills our home','Kemi','Dami','Affirmation'],['Thank you for staying calm when I was not','Dami','Kemi','Gratitude'],['You make hard things lighter','Kemi','Dami','Affirmation'],['Thank you for the quiet morning','Kemi','Dami','Gratitude'],['You are a wonderful father','Kemi','Dami','Recognition']]
 th.forEach(([t,f,to,k],i)=>M(11,i%2?0:2,t,t,-i-(i>3?i:0),`from=${f};to=${to};about=${t.slice(0,40)};kind=${k}`,f,'Together'))
 M(11,1,'Happy birthday, Dami','Another year of your steady heart.',-70,'to=Dami;from=Kemi;occasion=Birthday;delivery=Sent',K,'Together')
 M(11,1,'Happy anniversary in advance','Nine years of choosing each other.',10,'to=Kemi;from=Dami;occasion=Anniversary;delivery=Scheduled',D,'Private','Active')
 M(11,3,'Kemi’s steady handling of money','She keeps the budget honest.',-40,'person=Kemi;contribution=Managing the household budget;impact=We never feel anxious about bills','Both','Together')
 M(11,3,'Dami’s weekend cooking','He cooks every Saturday.',-40,'person=Dami;contribution=Weekend cooking;impact=Our Saturdays feel special','Both','Together')
 M(11,4,'Kemi’s distinction at university','Celebrated with cake.',-25,'person=Kemi;achievement=Distinction in the research methods module;celebrate=Yes','Both','Together')
 M(11,4,'Dami’s promotion','To be celebrated at dinner.',-4,'person=Dami;achievement=Promotion to team lead;celebrate=Not yet','Both','Together','Active')
 M(11,5,'Flowers on a Tuesday','Just because.',-10,'from=Dami;to=Kemi;gesture=Brought home orchids;cost=18',D,'Together')
 M(11,5,'Made breakfast in bed','Dami’s favourite pancakes.',-17,'from=Kemi;to=Dami;gesture=Pancakes and coffee;cost=10',K,'Together')
 M(11,6,'This month’s gratitude','Both wrote three things.',-3,'theme=Gratitude for the season;both=Yes','Both','Together')
 M(11,7,'A letter for our tenth anniversary','Sealed until the day.',38,'from=Kemi;to=Dami;occasion=Anniversary;sealed=Anniversary',K,'Private','Active')
 M(11,7,'Letter after the baby arrived','The night Tobi was born.',ago(5,-30),'from=Dami;to=Kemi;occasion=Birth of Tobi;sealed=Delivered',D,'Together')
 M(11,8,'Say one thing you appreciate each night','',rel(-5),'to=Both;freq=Daily;idea=Tonight I appreciated…','Both','Together','Active')
 // ---------- 13 Retreats
 M(12,0,'Annual marriage retreat 2027','A long weekend away to reset.',65,'kind=Annual;theme=Rest and renewal;nights=3;budget=1500;stage=Booked','Both','Together','Active')
 M(12,1,'Silent prayer weekend','One-night retreat at the monastery.',-120,'kind=Spiritual;theme=Silence and prayer;nights=1;budget=300;stage=Completed','Both','Together','Complete')
 M(12,2,'Marriage enrichment workshop','Two-day course at church.',150,'kind=Relationship development;theme=Communication skills;nights=2;budget=500;stage=Planning','Both','Together','Active')
 const R='Annual marriage retreat 2027'
 ;[['Rest without guilt','Both feel rested','Not yet'],['Plan the next two years','A shared written plan','Not yet'],['Pray and reflect together','At least two prayer sessions','Not yet']].forEach(([t,m,met])=>M(12,3,t,'',65,`retreat=${R};objective=${t};measure=${m};met=${met}`,'Both','Together','Active'))
 M(12,4,'Seaside lodge','Booked three nights.',65,`retreat=${R};place=Calabar;lodging=Beach View Lodge;ref=BV-9021;cost=620;conf=Confirmed`,'Both','Together','Active')
 ;[['Travel','Flights',300,0],['Lodging','Beach View Lodge',620,620],['Food','Meals',250,0],['Activities','Boat trip and workshop',180,0],['Childcare','Grandma Sade and the sitter',150,0]].forEach(([c,t,p,a])=>M(12,5,t,'',50,`retreat=${R};cat=${c};planned=${p};actual=${a}`,'Both','Together',a?'Complete':'Active'))
 M(12,6,'Morning prayer walk','Along the shore.',68,`retreat=${R};lead=Kemi;time=07:00;length=40;steps=[ ] Read a psalm~[ ] Share one thanks~[ ] Pray together`,'Both','Together','Active')
 M(12,6,'Review of our five-year vision','Set the next two years.',69,`retreat=${R};lead=Dami;time=10:00;length=90;steps=[ ] Bring the vision statement~[ ] Update goals~[ ] Write the plan`,'Both','Together','Active')
 M(12,7,'Reflection: What do we want more of?','',66,`retreat=${R};exercise=Write privately then share;questions=[ ] What gives us life?~[ ] What drains us?~[ ] What do we change?`,'Both','Together','Active')
 ;[['Arrive and settle in','14:00','Lodge',65],['Dinner on the terrace','19:00','Terrace',65],['Prayer walk','07:00','Beach',66],['Workshop session','10:00','Lodge',66],['Boat trip','14:00','Harbour',67],['Journal and rest','09:00','Lodge',68]].forEach(([t,tm,pl,o])=>M(12,8,t,'',o,`retreat=${R};time=${tm};place=${pl};note=`,'Both','Together','Active'))
 ;[['The Meaning of Marriage','Book','Tim Keller'],['Retreat playlist','Playlist','Shared playlist'],['Psalms 23, 91, 121','Scripture','Bible']].forEach(([t,k,s])=>M(12,9,t,'',60,`retreat=${R};kind=${k};source=${s}`,'Both','Together'))
 M(12,10,'Silent weekend lesson','Silence made us listen to each other.',-118,'retreat=Silent prayer weekend;who=Both;apply=Schedule monthly silent evenings','Both','Together')
 M(12,11,'Monthly silent evening','Commitment from the last retreat.',10,'retreat=Silent prayer weekend;who=Both;commitment=One silent evening a month','Both','Together','Active')
 M(12,12,'Book the marriage workshop','Follow-up before registration closes.',20,'retreat=Marriage enrichment workshop;owner2=Dami;steps=[x] Choose dates~[ ] Register~[ ] Pay deposit','Both','Together','Active')
 // ---------- 14 Commitments
 const cs=[
  [0,'Kemi','Pray for Dami every morning','Daily',80,40],[0,'Dami','No phone during family dinner','Daily',65,20],
  [1,'Both','Hold a weekly check-in','Weekly',85,25],[1,'Both','Date night twice a month','Monthly',70,60],
  [2,'Both','Attend church together','Weekly',90,60],[2,'Both','Pray before bed','Daily',72,15],
  [3,'Kemi','Ask Dami how he is each evening','Daily',75,30],[3,'Dami','Listen before offering solutions','Daily',60,30],
  [4,'Both','Review the budget monthly','Monthly',85,30],[4,'Dami','Save $400 each month','Monthly',70,45],
  [5,'Both','Use the pause word during arguments','Daily',55,40],[5,'Kemi','Raise concerns early and kindly','Weekly',65,35],
  [6,'Kemi','Finish the master’s degree','One-off',55,240],[6,'Dami','Run three times a week','Weekly',60,50],
  [7,'Both','One unhurried day together each month','Monthly',65,30],[7,'Dami','Home by 6:30 on Tuesdays','Weekly',70,28]
 ]
 cs.forEach(([k,p,t,f,pr,o],i)=>M(13,k,t,'',o,`person=${p};commitment=${t};freq=${f};since=${ago(1,-i*7)};progress=${pr}`,p==='Both'?'Both':p,'Together',k===1?'Active':'Active'))
 ;[['Hold a weekly check-in','Both','Kept'],['Hold a weekly check-in','Both','Kept'],['No phone during family dinner','Dami','Partly'],['Pray for Dami every morning','Kemi','Kept'],['Use the pause word during arguments','Both','Partly'],['Home by 6:30 on Tuesdays','Dami','Missed'],['Review the budget monthly','Both','Kept'],['Raise concerns early and kindly','Kemi','Kept'],['Listen before offering solutions','Dami','Partly'],['Ask Dami how he is each evening','Kemi','Kept']].forEach(([c,p,kp],i)=>M(13,10,c+' · log','',-2-i*3,`commitment=${c};person=${p};kept=${kp};note=`,'Both','Together'))
 M(13,8,'Weekly check-in rhythm','Every Sunday.',-90,'commitment=Hold a weekly check-in;freq=Weekly;start='+ago(1,0),'Both','Together','Active')
 M(13,11,'Reminder for Tuesday home time','A message at 5pm.',rel(-4),'commitment=Home by 6:30 on Tuesdays;lead=Same day;freq=Weekly','Both','Together','Active')
 M(13,12,'Quarterly commitments review','Renew, adjust or release each commitment.',30,'commitment=All commitments;outcome=Renew;change=;reviewer=Both','Both','Together','Active')
 // ---------- 15 Dashboard
 M(14,11,'Annual marriage review','A good year: more honest talk, steady finances, closer in prayer. Next year: more rest and time for family.',-25,'period=This year;kind=Annual','Both','Together')
 M(14,0,'Marriage vision overview report','',-5,'period=Last quarter;kind=Overview','Both','Together')
}
