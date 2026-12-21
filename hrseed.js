// Demo only: authored Family Human Resource records for the fictional Adeyemi household and its household staff.
import {HR} from './hrdefs.js'
import {formSpec} from './govdefs.js'
export function seedHR(records,{today,stamp,offset}){
 const rel=n=>stamp(offset(n))
 const kv=s=>Object.fromEntries((s||'').split(';').filter(Boolean).map(p=>{const i=p.indexOf('=');return [p.slice(0,i).trim(),p.slice(i+1).trim().replaceAll('~','\n')]}))
 const K='Kemi',D='Dami'
 let n=0
 // M(module, form, title, date offset, data, owner, status)
 const M=(m,form,title,off,data='',owner=K,status)=>{
  const date=typeof off==='string'?off:off===null?'':rel(off),when=date?new Date(date+'T12:00:00'):today
  const fi=HR[m][4].findIndex(f=>f[1]==='r_'+form)
  if(fi<0)throw Error('No feature for '+form+' in HR module '+m)
  const sp=formSpec('r_'+form),time=Math.min(+when,+today)-(n++)*60000
  const rec={category:9,m,title,notes:'',feature:HR[m][4][fi][0],time,date,files:[],owner,access:sp.o.access||HR[m][3],remind:typeof off==='number'&&off>=-1&&off<=3&&status!=='Complete',status:status||'Active',data:{...sp.def,...kv(data)}}
  records.push([rec]);return rec
 }
 const C='Complete'
 const ADA='Mrs Adaeze Obi',SUL='Mr Sule Bello',BLE='Mrs Blessing Eze',TUN='Chef Tunde Alabi',FOL='Mrs Folake Adio',AUD='Mr Audu Danjuma',IKE='Mr Ikenna Okeke'
 // [name, role, job title, employment, supervisor, start offset, monthly pay, phone, area, dob, household]
 const STAFF=[
  [ADA,'Nanny','Nanny to Tobi and Ife','Full-time',K,-900,350,'0803 111 2201','Surulere','1990-06-14','Main home'],
  [SUL,'Driver','Family driver','Full-time',D,-1500,300,'0803 111 2202','Yaba','1984-02-03','Main home'],
  [BLE,'Housekeeper','Head housekeeper','Live-in',K,-2200,280,'0803 111 2203','Lives in','1979-11-27','Main home'],
  [TUN,'Cook','Cook and kitchen manager','Full-time',K,-50,320,'0803 111 2204','Ikeja','1992-08-09','Main home'],
  [FOL,'Caregiver','Caregiver for Grandma Sade and Grandpa Femi','Full-time',D,-550,330,'0803 111 2205','Mushin','1981-04-21','Grandparents’ home'],
  [AUD,'Security','Night security','Live-out',D,-1100,250,'0803 111 2206','Ojota','1976-09-30','Main home'],
  [IKE,'Gardener','Part-time gardener','Part-time',D,-700,120,'0803 111 2207','Maryland','1988-01-16','Main home'],
 ]
 const names=STAFF.map(s=>s[0])
 // ---------- 1 directory
 STAFF.forEach(([nm,role,job,et,sup,st,pay,ph,area,dob,hh])=>{
  const probation=nm===TUN
  M(0,'hd_prof',nm,st,`staff=${nm};role=${role};phone=${ph};email=${nm.split(' ').pop().toLowerCase()}@example.com;address=${area};dob=${dob}`,sup)
  M(0,'hd_job',nm+' · '+job,st,`staff=${nm};role=${role};jobtitle=${job};etype=${et};stage=${probation?'Probation':'Active'}`,sup)
  M(0,'hd_start',nm+' started',st,`staff=${nm};role=${role};probation=${rel(st+90)}`,sup)
  M(0,'hd_assign',nm+' · '+hh,st,`staff=${nm};role=${role};household=${hh};supervisor=${sup}`,sup)
  M(0,'hd_cat',nm+' · '+role,st,`staff=${nm};category=${role}`,sup)
 })
 ;[[ADA,'Sister Rose Obi','Sister','0803 222 3301'],[SUL,'Mrs Hauwa Bello','Wife','0803 222 3302'],[BLE,'Mr Peter Eze','Brother','0803 222 3303'],[TUN,'Mrs Ify Alabi','Mother','0803 222 3304'],[FOL,'Mr Tayo Adio','Husband','0803 222 3305'],[AUD,'Mrs Rabi Danjuma','Wife','0803 222 3306'],[IKE,'Mr Obi Okeke','Brother','0803 222 3307']].forEach(([s,c,r,p])=>M(0,'hd_emerg',s+' · emergency contact',-200,`staff=${s};contact=${c};relation=${r};phone=${p}`,STAFF.find(x=>x[0]===s)[4]))
 ;[[ADA,'Diploma in Early Childhood Care','Lagos Childcare Institute',700,-880],[ADA,'Child First Aid Certificate','Red Cross',45,-700],[SUL,'Defensive Driving Certificate','Road Safety Academy',500,-1400],[FOL,'Certificate in Elder Care','Care Academy',900,-540],[TUN,'Food Hygiene Certificate','Food Safety Board',200,-45],[AUD,'Security Guard Licence','Security Board',25,-700],[BLE,'Housekeeping Certificate','Hospitality School',2000,-2100]].forEach(([s,q,b,exp,off])=>M(0,'hd_qual',s+' · '+q,off,`staff=${s};qual=${q};body=${b};expiry=${rel(exp)}`,STAFF.find(x=>x[0]===s)[4]))

 // ---------- 2 recruitment
 M(1,'rc_need','Weekend cook cover',-20,`role=Cook;count=1;why=Cover Chef Tunde on leave and weekends;urgency=Normal;stage=Sourcing`,K)
 M(1,'rc_need','Second caregiver for Grandpa Femi',-5,`role=Caregiver;count=1;why=Grandpa Femi needs weekend care;urgency=Urgent;stage=Interviewing`,D)
 M(1,'rc_need','Part-time tutor-minder',20,`role=Other;count=1;why=Help with homework;urgency=Low;stage=Open`,K)
 M(1,'rc_jd','Caregiver job description',-5,`role=Caregiver;duties=Personal care, medication reminders, meals, light housekeeping, daily care report;hours=Weekends, 8am to 6pm;pay=200–260 a month;skills=Elder care experience, first aid`,D)
 M(1,'rc_jd','Cook job description',-60,`role=Cook;duties=Plan and cook family meals, kitchen hygiene, shopping list;hours=Mon–Sat 7am–4pm;pay=300–340 a month;skills=Nigerian and continental cooking, food hygiene`,K)
 ;[['Hauwa Musa','Caregiver','Referral from church','Interviewed'],['Joy Nwosu','Caregiver','Agency','Shortlisted'],['Emeka Obi','Caregiver','Newspaper advert','Applied'],['Bukky Salami','Cook','Referral from neighbour','Shortlisted'],['Taiwo Lawal','Cook','Online','Applied'],['Ngozi Okoro','Caregiver','Agency','Rejected']].forEach(([c,r,s,st],i)=>M(1,'rc_app',c+' · '+r,-14+i,`candidate=${c};role=${r};source=${s};phone=0803 333 44${10+i};stage=${st}`,r==='Cook'?K:D))
 M(1,'rc_int','Interview · Hauwa Musa',-4,`candidate=Hauwa Musa;role=Caregiver;panel=Dami;time=10:00;end=10:45;place=Home;score=8;outcome=Pass;stage=Done`,D,C)
 M(1,'rc_int','Interview · Joy Nwosu',3,`candidate=Joy Nwosu;role=Caregiver;panel=Dami;time=11:00;end=11:45;place=Home;stage=Scheduled`,D)
 M(1,'rc_int','Interview · Bukky Salami',6,`candidate=Bukky Salami;role=Cook;panel=Kemi;time=14:00;end=14:45;place=Home kitchen;stage=Scheduled`,K)
 M(1,'rc_bg','Hauwa Musa · police clearance',-3,`candidate=Hauwa Musa;check=Police clearance;referee=Pastor Yinka;stage=In progress`,D)
 M(1,'rc_bg','Hauwa Musa · employment history',-3,`candidate=Hauwa Musa;check=Employment history;referee=Mrs Ada Okoye;stage=Verified`,D)
 M(1,'rc_bg','Bukky Salami · reference',-1,`candidate=Bukky Salami;check=Address;referee=Neighbour;stage=Requested`,K)
 M(1,'rc_off','Offer to Chef Tunde Alabi',-55,`candidate=Tunde Alabi;role=Cook;salary=320;start=${rel(-50)};stage=Accepted`,K,C)
 M(1,'rc_onb','Chef Tunde onboarding',-50,`staff=${TUN};role=Cook;steps=[x] Sign contract~[x] Kitchen walk-through~[x] Food safety rules~[x] Meet the family~[x] Allergy briefing~[ ] Uniform issued`,K)
 M(1,'rc_prob','Chef Tunde probation',40,`staff=${TUN};role=Cook;review=Settling in well. Allergy list understood.;stage=In probation`,K)

 // ---------- 3 contracts
 STAFF.forEach(([nm,role,job,et,sup,st,pay,,,,hh],i)=>{
  const ends=[200,70,300,310,45,150,120][i]
  M(2,'ct_con',nm+' · contract',st+30,`staff=${nm};role=${role};ref=HR-0${i+1};ends=${rel(ends)};stage=Active`,sup)
  M(2,'ct_terms',nm+' · terms',st+30,`staff=${nm};hours=${role==='Security'?'7pm–7am':role==='Gardener'?'Wed and Sat':'Mon–Sat'};notice=${role==='Cook'?14:30};leave=${role==='Gardener'?10:21};pay=Paid monthly by bank transfer`,sup)
  M(2,'ct_nda',nm+' · confidentiality',st+30,`staff=${nm};stage=${nm===TUN?'Pending':'Signed'};witness=${sup}`,sup)
  M(2,'ct_ren',nm+' · renewal',ends,`staff=${nm};contract=HR-0${i+1};stage=Open`,sup)
  M(2,'ct_doc',nm+' · ID and contract',st+30,`staff=${nm};doc=Contract;ref=HR-0${i+1}`,sup)
  M(2,'ct_hist',nm+' · hired',st,`staff=${nm};event=Hired;detail=Joined as ${job}`,sup)
 })
 M(2,'ct_hist',BLE+' · pay review',-300,`staff=${BLE};event=Pay review;detail=Increased to reflect ${Math.round(2200/365)} years of service`,K)
 M(2,'ct_hist',SUL+' · commendation',-120,`staff=${SUL};event=Commendation;detail=Safe driving record for four years`,D)
 M(2,'ct_pol','Household conduct policy',-400,`policy=Household conduct;version=2.0;applies=Everyone;summary=Respect, honesty, punctuality, no photos of the children shared online.`,K)
 M(2,'ct_pol','Child safeguarding policy',-400,`policy=Child safeguarding;version=1.2;applies=Nannies;summary=Never leave children unattended. Report any injury at once. No visitors without permission.`,K)
 M(2,'ct_pol','Driving and vehicle policy',-380,`policy=Driving and vehicles;version=1.0;applies=Drivers;summary=Seat belts, no phone use, log every trip, report faults the same day.`,D)
 M(2,'ct_pol','Kitchen hygiene policy',-45,`policy=Kitchen hygiene;version=1.0;applies=Cooks;summary=Allergy list is checked before every meal. Expired food is never used.`,K)
 M(2,'ct_pol','Leave policy',-400,`policy=Leave and absence;version=1.1;applies=Everyone;summary=21 days annual leave. Tell us as early as possible when sick. Two weeks’ notice for annual leave.`,K)

 // ---------- 4 payroll
 STAFF.forEach(([nm,role,,et,sup,st,pay])=>{
  M(3,'pr_sal',nm+' · salary',-200,`staff=${nm};role=${role};amount=${pay};freq=Monthly;hours=${et==='Part-time'?16:48}`,sup)
  M(3,'pr_ded',nm+' · pension',-200,`staff=${nm};kind=Pension;rate=5`,sup)
  M(3,'pr_slip',nm+' · November payslip',-23,`staff=${nm};period=November;gross=${pay};deductions=${Math.round(pay*0.05)};net=${Math.round(pay*0.95)};issued=Yes`,sup)
  ;[[-23,'November'],[-54,'October'],[-84,'September']].forEach(([o,p])=>M(3,'pr_pay',nm+' · '+p+' salary',o,`staff=${nm};role=${role};period=${p};amount=${Math.round(pay*0.95)};method=Bank transfer;stage=Paid`,sup,C))
  M(3,'pr_pay',nm+' · December salary',7,`staff=${nm};role=${role};period=December;amount=${Math.round(pay*0.95)};method=Bank transfer;stage=Due`,sup)
 })
 M(3,'pr_all','Christmas bonus · all staff',5,`staff=${ADA};kind=Bonus;reason=Christmas bonus;amount=175;stage=Planned`,K)
 M(3,'pr_all','Christmas bonus · Sule',5,`staff=${SUL};kind=Bonus;reason=Christmas bonus;amount=150;stage=Planned`,D)
 M(3,'pr_all','Transport allowance · Folake',-3,`staff=${FOL};kind=Allowance;reason=Weekend transport;amount=30;stage=Paid`,D)
 M(3,'pr_ot','Overtime · Sule',-4,`staff=${SUL};hours=6;rate=4;amount=24;approved=Dami;stage=Approved`,D)
 M(3,'pr_ot','Overtime · Adaeze',-8,`staff=${ADA};hours=8;rate=5;amount=40;approved=Kemi;stage=Approved`,K)
 M(3,'pr_adv','Salary advance · Adaeze',-12,`staff=${ADA};kind=Advance;amount=150;repay=50;stage=Approved;why=School fees for her son`,K)
 M(3,'pr_adv','Reimbursement · Sule fuel',-6,`staff=${SUL};kind=Reimbursement;amount=22;stage=Paid;why=Fuel paid from his own pocket`,D,C)
 M(3,'pr_due','Overtime owed · Sule',3,`staff=${SUL};item=December overtime;amount=24;stage=Due`,D)
 M(3,'pr_due','Leave pay · Audu',-10,`staff=${AUD};item=Public holiday pay;amount=15;stage=Overdue`,D)
 ;[['Salary',1840],['Bonus',325],['Training',60],['Uniform',45],['Medical',70],['Recruitment',25]].forEach(([k,a])=>M(3,'pr_exp','Employment cost · '+k,-10,`staff=${ADA};role=Nanny;kind=${k};amount=${a}`,K))

 // ---------- 5 attendance
 STAFF.forEach(([nm,role,,et,sup,st],i)=>{
  const time=role==='Security'?'19:00':role==='Driver'?'06:30':role==='Caregiver'?'07:00':'08:00',end=role==='Security'?'07:00':role==='Driver'?'16:00':role==='Caregiver'?'15:00':'17:00'
  M(4,'at_shift',nm+' · shift',role==='Gardener'?2:0,`staff=${nm};role=${role};shift=${role==='Security'?'Night':'Day'};time=${time};end=${end};place=${role==='Caregiver'?'Grandparents’ home':'Main home'};repeat=${role==='Gardener'?'Weekly':'Daily'};stage=Scheduled`,sup)
  M(4,'at_bal',nm+' · leave balance',-1,`staff=${nm};entitled=21;taken=${[6,9,12,0,10,4,3][i]};carried=${[2,0,3,0,1,0,0][i]}`,sup)
  ;[-1,-2,-3,-4,-5].forEach((o,j)=>M(4,'at_clock',nm+' · clock '+(j+1),o,`staff=${nm};in=${time};out=${end};hours=${role==='Security'?12:9}`,sup))
  M(4,'at_hours',nm+' · this week',-2,`staff=${nm};hours=${[49,48,50,44,46,60,16][i]};overtime=${[1,0,2,0,0,12,0][i]};limit=${[48,48,48,48,48,48,16][i]}`,sup)
 })
 STAFF.forEach(([nm,,,,sup],i)=>{if(i!==5)M(4,'at_day',nm+' · today',0,`staff=${nm};status=${i===0&&false?'Late':'Present'};in=${i===1?'06:25':'08:00'}`,sup)})
 M(4,'at_day',AUD+' · today',0,`staff=${AUD};status=On leave;notes=Sick leave`,D)
 M(4,'at_leave','Sick leave · Audu',-1,`staff=${AUD};type=Sick;to=${rel(1)};days=3;stage=Taken;time=07:00`,D)
 M(4,'at_leave','Annual leave · Tunde',5,`staff=${TUN};type=Annual;to=${rel(9)};days=5;stage=Approved;time=08:00;cover=Weekend cook candidate`,K)
 M(4,'at_leave','Annual leave · Sule',14,`staff=${SUL};type=Annual;to=${rel(18)};days=5;stage=Requested;time=06:30;notes=Visiting family in Kano`,D)
 M(4,'at_leave','Annual leave · Adaeze',30,`staff=${ADA};type=Annual;to=${rel(37)};days=7;stage=Requested;time=08:00`,K)
 M(4,'at_off','Christmas Day',4,`staff=${BLE};kind=Public holiday;time=08:00`,K)
 M(4,'at_off','Weekly day off · Sunday',(7-new Date(today).getDay())%7,`staff=${ADA};kind=Weekly day off;time=08:00`,K)
 M(4,'at_abs','Absence · Ikenna',-16,`staff=${IKE};reason=Heavy rain, could not travel;notified=Yes;evidence=None;paid=No`,D)
 M(4,'at_abs','Absence · Sule',-40,`staff=${SUL};reason=Malaria;notified=Yes;evidence=Medical note;paid=Yes`,D)
 M(4,'at_rep','Replacement for Audu',-1,`staff=${AUD};replacement=Mr Yusuf Garba, agency guard;to=${rel(1)};cover=Night security;stage=Active`,D)

 // ---------- 6 duties
 const DUT=[[ADA,'Nanny','Get Tobi and Ife ready and take them to school','Weekdays','06:30','08:00'],[ADA,'Nanny','Prepare snacks and supervise homework','Weekdays','15:30','17:00'],[SUL,'Driver','School run and pick-ups','Weekdays','06:30','08:30'],[SUL,'Driver','Take Grandma Sade to clinic and church','Weekly','09:00','12:00'],[BLE,'Housekeeper','Clean living areas and bedrooms','Daily','08:30','11:30'],[BLE,'Housekeeper','Laundry and ironing','Weekly','12:00','15:00'],[TUN,'Cook','Cook breakfast and dinner','Daily','06:00','19:00'],[FOL,'Caregiver','Morning care and medication round','Daily','07:00','09:00'],[FOL,'Caregiver','Meals and afternoon walk','Daily','12:00','15:00'],[AUD,'Security','Gate and perimeter checks','Daily','19:00','07:00'],[IKE,'Gardener','Mow lawn and water plants','Weekly','09:00','13:00']]
 DUT.forEach(([s,r,du,fr,tm,en],i)=>{
  const sup=STAFF.find(x=>x[0]===s)[4]
  M(5,'du_ind',s+' · '+du,-100,`staff=${s};role=${r};duty=${du};scope=${i===1?'Shared':'Individual'};sharedwith=${i===1?'Kemi (evenings)':''};area=${r==='Nanny'?'Children':r==='Caregiver'?'Elders’ care':'Home'}`,sup)
  M(5,'du_sched',s+' · '+du,i%3,`staff=${s};role=${r};duty=${du};freq=${fr==='Weekly'?'Weekly':'Daily'};days=${fr};time=${tm};end=${en};repeat=${fr==='Weekly'?'Weekly':'Daily'};stage=Scheduled`,sup)
  M(5,'du_track',s+' · '+du,-1+(i%3),`staff=${s};duty=${du};stage=${i===4?'Needs redoing':i===9?'Pending':'Done'}`,sup,i===4||i===9?'Active':C)
 })
 M(5,'du_track','Descale the kitchen kettle',-3,`staff=${BLE};duty=Deep clean the kitchen;stage=Pending`,K)
 M(5,'du_rec',BLE+' · deep clean',2,`staff=${BLE};role=Housekeeper;duty=Deep clean one room each week;repeat=Weekly`,K)
 M(5,'du_rec',IKE+' · hedge trimming',9,`staff=${IKE};role=Gardener;duty=Trim hedges;repeat=Monthly`,D)
 M(5,'du_instr','Medication round instructions',-90,`staff=${FOL};duty=Morning medication round;steps=Wash hands~Check the chart~Give medication with water~Record time given~Report any refusal to Dami`,D)
 M(5,'du_instr','Allergy-safe kitchen',-45,`staff=${TUN};duty=Prepare meals;steps=Read the allergy list~Separate nut-free utensils for Tobi~Check expiry dates~Label leftovers`,K)
 M(5,'du_reass','Shopping moved to Sule',-6,`duty=Weekly market shopping;from=${BLE};to=${SUL};reason=Housekeeper has a sore knee;by=Kemi`,K)
 M(5,'du_load','Workload · Adaeze',-1,`staff=${ADA};hours=48;duties=3`,K)
 M(5,'du_load','Workload · Blessing',-1,`staff=${BLE};hours=52;duties=5;notes=Consider relieving some laundry.`,K)
 M(5,'du_hand','Evening handover',-1,`from=${ADA};to=Kemi;notes2=Ife had a mild cough. Tobi finished homework. Dinner at 6.;shift=Day`,K)
 M(5,'du_hand','Night handover',-1,`from=${AUD};to=Mr Yusuf Garba;notes2=Gate lock sticks. Dogs next door are loud.;shift=Night`,D)
 M(5,'du_back','Backup for school run',-100,`duty=School run;primary=${SUL};backup=Dami or a ride-hailing service`,D)
 M(5,'du_back','Backup for cooking',-45,`duty=Family meals;primary=${TUN};backup=${BLE} for simple meals`,K)

 // ---------- 7 role-specific
 M(6,'ro_nanny','Tobi · morning routine',0,`staff=${ADA};child=Tobi;kind=Routine;detail=Wake 6:15, breakfast with no nuts, uniform, bag check.;time=06:15;stage=Done`,K,C)
 M(6,'ro_nanny','Ife · lunch',0,`staff=${ADA};child=Ife;kind=Feeding;detail=Mashed yam and vegetables. Ate well.;time=12:30;stage=Done`,K,C)
 M(6,'ro_nanny','School transport',0,`staff=${ADA};child=Tobi;kind=School transport;detail=Dropped at 7:30 with Mr Sule.;time=07:30;stage=Done`,K,C)
 M(6,'ro_nanny','Daily childcare report',-1,`staff=${ADA};child=Ife;kind=Daily report;detail=Happy day. Nap 1 to 2pm. Played outside. Mild cough in the evening.;stage=Done`,K,C)
 M(6,'ro_nanny','Tobi · homework',1,`staff=${ADA};child=Tobi;kind=Homework;detail=Reading log and maths worksheet.;time=16:00;stage=Planned`,K)
 M(6,'ro_house','Cleaning schedule · bedrooms',1,`staff=${BLE};kind=Cleaning;area=Bedrooms;repeat=Daily;steps=Make beds~Dust~Sweep and mop~Empty bins;stage=Planned`,K)
 M(6,'ro_house','Laundry day',2,`staff=${BLE};kind=Laundry;area=Laundry room;repeat=Weekly;steps=Sort~Wash~Dry~Iron~Put away;stage=Planned`,K)
 M(6,'ro_house','Organise the store room',8,`staff=${BLE};kind=Organisation;area=Store room;repeat=Once;stage=Planned`,K)
 M(6,'ro_driver','Vehicle assignment',-100,`staff=${SUL};kind=Vehicle;vehicle=Family SUV (primary);stage=Done`,D,C)
 M(6,'ro_driver','Driving licence',-100,`staff=${SUL};kind=Licence;licence=LAG-2201-2020;expiry=${rel(500)};stage=Done`,D,C)
 M(6,'ro_driver','Morning school run',0,`staff=${SUL};kind=Trip log;vehicle=Family SUV;from=Home;to=Greenfield Primary;km=14;stage=Done`,D,C)
 M(6,'ro_driver','Clinic run for Grandma',-2,`staff=${SUL};kind=Trip log;vehicle=Family SUV;from=Home;to=Cityview Clinic;km=22;stage=Done`,D,C)
 M(6,'ro_driver','Church run',-1,`staff=${SUL};kind=Trip log;vehicle=Family SUV;from=Home;to=Church;km=12;stage=Done`,D,C)
 M(6,'ro_care','Care schedule for Grandpa Femi',0,`staff=${FOL};recipient=Grandpa Femi;kind=Care schedule;detail=Wake 7, wash and dress, breakfast 8, walk 4:30, bedtime 8.;time=07:00;stage=Done`,D,C)
 M(6,'ro_care','Care instruction · Grandma Sade',-60,`staff=${FOL};recipient=Grandma Sade;kind=Care instruction;detail=Low sugar meals. Evening tablet at 8pm. Call Dami if she is dizzy or refuses medication.;stage=Done`,D,C)
 M(6,'ro_care','Daily care report',-1,`staff=${FOL};recipient=Grandpa Femi;kind=Daily care report;detail=Slept well. Ate most of lunch. Walked 20 minutes. Mood good.;stage=Done`,D,C)
 M(6,'ro_cook','Menu for the week',0,`staff=${TUN};kind=Meal prep;meal=Weekly family menu;stage=Done`,K,C)
 M(6,'ro_cook','Market shopping',-2,`staff=${TUN};kind=Procurement;meal=Weekly shopping;spent=64;stage=Done`,K,C)
 M(6,'ro_cook','Kitchen hygiene check',-1,`staff=${TUN};kind=Hygiene check;hygiene=Passed;stage=Done`,K,C)
 M(6,'ro_cook','Fridge clean-out',3,`staff=${TUN};kind=Kitchen;meal=Fridge clean-out;stage=Planned`,K)
 M(6,'ro_other','Night security rounds',0,`staff=${AUD};role=Security;responsibility=Gate and perimeter checks every two hours;repeat=Daily;steps=Check gate~Walk perimeter~Check lights~Log visitors;stage=Planned`,D)
 M(6,'ro_other','Garden care',2,`staff=${IKE};role=Gardener;responsibility=Mow, water and trim;repeat=Weekly;steps=Mow~Water~Weed;stage=Planned`,D)

 // ---------- 8 performance
 STAFF.forEach(([nm,role,,,sup],i)=>{
  M(7,'pf_exp',nm+' · expectations',-200,`staff=${nm};role=${role};expect=Be on time, communicate early, follow safety rules, keep the household’s privacy.;measure=Monthly check-in and yearly review`,sup)
  M(7,'pf_assess',nm+' · mid-year review',[-120,-110,-100,40,-90,15,-80][i],`staff=${nm};period=Mid-year;rating=${['Excellent','Good','Good','Good','Excellent','Satisfactory','Good'][i]};strengths=Reliable and caring.;focus=Keep up the record keeping.;by=${sup};stage=${[-120,-110,-100,40,-90,15,-80][i]>0?'Due':'Done'}`,sup,[-120,-110,-100,40,-90,15,-80][i]>0?'Active':C)
 })
 M(7,'pf_fb','Feedback · Adaeze',-14,`staff=${ADA};from=Kemi;kind=Praise;text=The children love her. She stays calm and creative.`,K)
 M(7,'pf_fb','Feedback · Blessing',-20,`staff=${BLE};from=Kemi;kind=Suggestion;text=Ask for help with heavy laundry. Do not carry heavy loads alone.`,K)
 M(7,'pf_pip','Audu · punctuality',-30,`staff=${AUD};goal=Arrive on time for the night shift;steps=[x] Agree a start time~[ ] Check punctuality for a month~[ ] Review;progress=60;support=Rides home after late shifts`,D)
 M(7,'pf_trn','Child CPR refresher · Adaeze',20,`staff=${ADA};course=Child CPR and first aid;why=Certificate expires soon;stage=Booked`,K)
 M(7,'pf_trn','Allergy awareness · Tunde',10,`staff=${TUN};course=Food allergy awareness;why=Tobi has a peanut allergy;stage=Needed`,K)
 M(7,'pf_trn','Defensive driving · Sule',60,`staff=${SUL};course=Defensive driving refresher;why=Annual refresher;stage=Needed`,D)
 M(7,'pf_sch','CPR refresher',22,`staff=${ADA};course=Child CPR and first aid;provider=Red Cross;time=09:00;end=13:00;place=Red Cross hall;cost=40;stage=Scheduled`,K)
 M(7,'pf_sch','Food allergy workshop',12,`staff=${TUN};course=Food allergy awareness;provider=Food Safety Board;time=10:00;end=12:00;place=Online;cost=25;stage=Scheduled`,K)
 M(7,'pf_sch','Elder care training',-60,`staff=${FOL};course=Dementia-friendly care;provider=Care Academy;time=09:00;end=15:00;place=Care Academy;cost=60;stage=Completed`,D,C)
 M(7,'pf_cert','Elder care certificate',-540,`staff=${FOL};cert=Certificate in Elder Care;body=Care Academy;expiry=${rel(900)}`,D)
 M(7,'pf_cert','Child first aid',-700,`staff=${ADA};cert=Child First Aid;body=Red Cross;expiry=${rel(45)}`,K)
 M(7,'pf_rec','Employee of the year',-30,`staff=${BLE};kind=Certificate;reason=Six years of loyal service`,K)
 M(7,'pf_rec','Praise for Sule',-12,`staff=${SUL};kind=Praise;reason=Quick thinking when the car overheated`,D)
 M(7,'pf_dev','Adaeze · nursery qualification',-20,`staff=${ADA};goal=Qualify as a nursery teacher;step=Evening course, family pays half the fees;stage=Agreed`,K)
 M(7,'pf_dev','Tunde · pastry course',-10,`staff=${TUN};goal=Learn pastry;step=Short course paid by the family;stage=Idea`,K)

 // ---------- 9 welfare
 STAFF.forEach(([nm,role,,et,sup,st],i)=>{
  M(8,'wf_ben',nm+' · benefits',st+30,`staff=${nm};benefit=${['Children school support','Transport allowance','Meals','Meals','Health cover','Transport allowance','Meals'][i]};value=${[30,25,0,0,40,20,0][i]};frequency=Monthly`,sup)
  M(8,'wf_meal',nm+' · meals and transport',st+30,`staff=${nm};meals=${role==='Housekeeper'?'All meals (live-in)':'Lunch and one snack'};transport=${role==='Housekeeper'?'Own':'Allowance'};amount=${role==='Housekeeper'?0:20}`,sup)
  M(8,'wf_chk',nm+' · check-in',-[12,20,25,15,10,60,30][i],`staff=${nm};by=${sup};mood=${i===5?'Struggling':'Doing well'};text=${i===5?'Tired from night shifts and a long journey home. Offered a lift.':'Content and settled. No concerns.'};follow=${i===5?'Yes':'No'}`,sup)
 })
 M(8,'wf_acc',BLE+' · live-in room',-2000,`staff=${BLE};kind=Live-in room;place=Boys’ quarters, own bathroom;notes=Room painted last year.`,K)
 M(8,'wf_med','Clinic visit · Blessing',-25,`staff=${BLE};support=Clinic visit;provider=Cityview Clinic;amount=30;stage=Paid`,K,C)
 M(8,'wf_emg','Emergency loan · Ikenna',-9,`staff=${IKE};need=Mother in hospital, needs funds for bills;amount=100;stage=Approved`,D)
 M(8,'wf_grv','Concern · overtime pay',-8,`staff=${AUD};issue=Public holiday pay was late;with=Payroll;stage=Being looked into`,D)
 M(8,'wf_app',ADA+' · employment anniversary',-900,`staff=${ADA};kind=Employment anniversary;years=2;gesture=Cake and a thank-you card`,K)
 M(8,'wf_app',SUL+' · employment anniversary',-1500,`staff=${SUL};kind=Employment anniversary;years=4;gesture=Gift voucher`,D)
 M(8,'wf_app',BLE+' · birthday',-12000,`staff=${BLE};kind=Birthday;gesture=Family lunch`,K)

 // ---------- 10 health, safety and compliance
 STAFF.forEach(([nm,role,,,sup],i)=>{
  M(9,'hs_emg',nm+' · emergency details',-100,`staff=${nm};contact=Listed in directory;relation=Next of kin;phone=See profile;medical=${i===3?'Mild asthma':'None known'}`,sup)
  M(9,'hs_safe',nm+' · police clearance',-300,`staff=${nm};requirement=Police clearance;stage=${nm===TUN?'Pending':'Verified'}`,sup)
 })
 M(9,'hs_safe',ADA+' · child protection training',-250,`staff=${ADA};requirement=Child protection training;stage=Verified`,K)
 M(9,'hs_safe',FOL+' · health screening',-200,`staff=${FOL};requirement=Health screening;stage=Verified`,D)
 M(9,'hs_safe',TUN+' · reference verified',-40,`staff=${TUN};requirement=Reference verified;stage=Verified`,K)
 M(9,'hs_guide','Fire and gas safety',-300,`guideline=Fire and gas safety;applies=All staff;steps=Know the exits~Switch off the gas at night~Never leave cooking unattended~Fire extinguisher location`,K)
 M(9,'hs_guide','Safe handling of medication',-90,`guideline=Safe handling of medication;applies=Caregivers;steps=Check the chart~Give only the prescribed dose~Record each dose~Report mistakes at once`,D)
 M(9,'hs_fa','First aid · Adaeze',-700,`staff=${ADA};course=First aid;expiry=${rel(45)};stage=Due`,K)
 M(9,'hs_fa','CPR · Folake',-400,`staff=${FOL};course=CPR;expiry=${rel(330)};stage=Valid`,D)
 M(9,'hs_fa','Fire safety · Audu',-380,`staff=${AUD};course=Fire safety;expiry=${rel(350)};stage=Valid`,D)
 M(9,'hs_inc','Minor burn in the kitchen',-35,`staff=${TUN};what=Touched a hot pan, small burn on the hand.;severity=Minor;injured=Yes;action=First aid applied, no lost time;stage=Closed`,K,C)
 M(9,'hs_inc','Slip on wet floor',-6,`staff=${BLE};what=Slipped on the wet kitchen floor, bruised knee.;severity=Moderate;injured=Yes;action=Clinic visit, anti-slip mat bought;stage=Reviewed`,K)
 ;[['Written contract for each employee','All staff','Compliant'],['Pension contributions paid','All staff','Compliant'],['Safe working conditions','All staff','Compliant'],['Rest days and leave honoured','All staff','Compliant'],['Contract for new cook signed','Chef Tunde','Action needed']].forEach(([r,s,st])=>M(9,'hs_comp',r,-30,`requirement=${r};staff=${s};stage=${st}`,K))
 M(9,'hs_lic','Driving licence · Sule',-1500,`staff=${SUL};licence=Driver’s licence;number=LAG-2201-2020;expiry=${rel(500)}`,D)
 M(9,'hs_lic','Security licence · Audu',-700,`staff=${AUD};licence=Security guard licence;number=SG-9921;expiry=${rel(25)}`,D)
 M(9,'hs_obl','Minimum wage review',-60,`obligation=Check pay is at or above the minimum wage;applies=All staff;review=${rel(120)}`,K)
 M(9,'hs_obl','Pension contributions',-60,`obligation=Pay pension contributions monthly;applies=All staff;review=${rel(30)}`,K)

 // ---------- 11 termination
 M(10,'tm_res','Mr Chidi Ikem · resigned',-60,`staff=Mr Chidi Ikem;kind=Resignation;reason=Moving to another city.;lastday=${rel(-30)};stage=Left`,D,C)
 M(10,'tm_not','Mr Chidi Ikem · notice',-90,`staff=Mr Chidi Ikem;days=30;ends=${rel(-60)};stage=Served`,D,C)
 M(10,'tm_exit','Mr Chidi Ikem · exit checklist',-35,`staff=Mr Chidi Ikem;steps=[x] Exit conversation~[x] Return keys~[x] Final pay~[x] Revoke gate access~[x] Reference letter`,D,C)
 M(10,'tm_hand','Mr Chidi Ikem · handover',-32,`staff=Mr Chidi Ikem;to=${SUL};items=Garage keys, car log book, service schedule;stage=Done`,D,C)
 M(10,'tm_pay','Mr Chidi Ikem · final pay',-30,`staff=Mr Chidi Ikem;salary=300;leave=70;other=0;deductions=0;stage=Paid`,D,C)
 M(10,'tm_ret','House keys',-31,`staff=Mr Chidi Ikem;item=Keys;stage=Returned`,D,C)
 M(10,'tm_ret','Gate remote',-31,`staff=Mr Chidi Ikem;item=Gate remote;stage=Returned`,D,C)
 M(10,'tm_acc','Gate code changed',-30,`staff=Mr Chidi Ikem;system=Gate code;stage=Revoked`,D,C)
 M(10,'tm_ref','Reference for Mr Chidi',-30,`staff=Mr Chidi Ikem;purpose=New employer;stage=Issued`,D,C)
 M(10,'tm_arch','Mr Chidi Ikem · employment file',-28,`staff=Mr Chidi Ikem;record=Contract, payslips, assessments;retain=${rel(1800)}`,D)

 // ---------- 12 self-service
 STAFF.forEach(([nm,,,,sup])=>['ss_prof','ss_duty','ss_slip','ss_train','ss_pol'].forEach(k=>M(11,k,nm+' · access',-100,`staff=${nm};enabled=${nm===IKE&&k==='ss_slip'?'Off':'On'};scope=${{ss_prof:'Own profile',ss_duty:'Duties and schedule',ss_slip:'Payslips',ss_train:'Training materials',ss_pol:'Household policies'}[k]}`,sup)))
 M(11,'ss_att','Attendance · Adaeze',0,`staff=${ADA};in=07:55`,K)
 M(11,'ss_leave','Leave request · Sule',-3,`staff=${SUL};type=Annual;to=${rel(18)};days=5;stage=Requested;notes=Visiting family in Kano`,D)
 M(11,'ss_task','Laundry finished',0,`staff=${BLE};duty=Laundry and ironing;note=All washed, ironed and put away.;stage=Reported`,K)
 M(11,'ss_msg','Message from Blessing',-1,`staff=${BLE};to=Kemi;text=We are running out of detergent. Please buy more.;stage=Sent`,K)
 M(11,'ss_fb','Feedback from staff',-9,`staff=${ADA};concern=Would appreciate a fixed time to finish on Fridays.;anonymous=No;stage=Received`,K)

 // ---------- 13 dashboard reports
 M(12,'dash','Monthly staff summary',0,`period=This month;kind=Monthly;format=On screen`,K)
}
