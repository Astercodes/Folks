// Demo only: records for the three newest members of the Adeyemi household (Grandpa Femi, Kunle and Ife) across the platform.
import {MODS,formSpec,FIN_ACCESS,SPI_ACCESS,HEALTH_ACCESS} from './govdefs.js'
export function seedNewMembers(records,{today,stamp,offset}){
 const rel=n=>stamp(offset(n))
 const kv=s=>Object.fromEntries((s||'').split(';').filter(Boolean).map(p=>{const i=p.indexOf('=');return [p.slice(0,i).trim(),p.slice(i+1).trim().replaceAll('~','\n')]}))
 const ACC={2:FIN_ACCESS,5:SPI_ACCESS,6:HEALTH_ACCESS}
 let n=0
 const F='Grandpa Femi',U='Kunle',I='Ife',K='Kemi',D='Dami'
 const add=(c,form,title,off,data,owner,status,access)=>{
  if(c===6)form='h_'+form
  const mod=MODS[c],m=mod.findIndex(x=>x[3].some(f=>f[1]===form));if(m<0)throw Error('No module for '+form)
  const f=mod[m][3].find(x=>x[1]===form),sp=formSpec(form),date=typeof off==='string'?off:off===null?'':rel(off),when=date?new Date(date+'T12:00:00'):today
  const acc=access||sp.o.access||(ACC[c]?ACC[c][m]:'Can view')
  records.push([{category:c,m,title,notes:'',feature:f[0],time:Math.min(+when,+today)-(n++)*60000-1000,date,files:[],owner,access:acc,remind:false,status:status||'Active',data:{...sp.def,...kv(data)}}])
 }
 const C='Complete'
 // ---------- Family Governance
 add(0,'profile','Grandpa Femi’s profile',-300,'member=Grandpa Femi;role=Family elder;strengths=Storytelling, wisdom, gardening;availability=Most days;skills=Carpentry, mediation',F)
 add(0,'profile','Kunle’s profile',-300,'member=Kunle;role=Son;strengths=Curious, patient, good at chess;availability=After school;skills=Science projects',U)
 add(0,'profile','Ife’s profile',-300,'member=Ife;role=Daughter;strengths=Joyful, creative;availability=Weekends;skills=Dancing and drawing',I)
 add(0,'duty','Water the garden',3,'assignee=Grandpa Femi;repeat=Daily;priority=Normal;steps=[ ] Water the vegetables~[ ] Check the herbs',F)
 add(0,'duty','Feed the cat and lay the table',2,'assignee=Ife;repeat=Daily;priority=Normal;steps=[ ] Feed the cat~[ ] Put out the plates',I)
 add(0,'duty','Pack school bags and tidy the study',2,'assignee=Kunle;repeat=Daily;priority=Normal;steps=[ ] Pack bags~[ ] Tidy the study',U)
 add(0,'achievement','Kunle’s chess award',-60,'year=2026;member=Kunle;kind=Achievement',U)
 add(0,'achievement','Ife’s first dance show',-45,'year=2026;member=Ife;kind=Milestone',I)
 add(0,'expression','Grandpa shares a story at dinner',-4,'value=Wisdom;who=Grandpa Femi;frequency=Weekly;example=Tells a family story every Sunday',F)
 add(0,'ack','Constitution read by Kunle',-30,'value=Family constitution;member=Kunle;ack=Yes',U)
 add(0,'ack','Constitution read by Grandpa Femi',-30,'value=Family constitution;member=Grandpa Femi;ack=Yes',F)
 // ---------- Family Financial Management
 add(2,'goal_edu','Kunle’s school fund',90,'space=Individual;who=Kunle;gtype=Education;horizon=Long-term;target=2500000;saved=420000;monthly=35000;priority=2;steps=[x] Open account~[ ] Choose a secondary school',D)
 add(2,'goal_edu','Ife’s school fund',90,'space=Individual;who=Ife;gtype=Education;horizon=Long-term;target=2500000;saved=180000;monthly=35000;priority=2;steps=[x] Open account~[ ] Review each term',D)
 add(2,'sav','Kunle’s savings jar',-200,'holder=Kunle;space=Individual;bank=Family Savings Bank;balance=48000;rate=3;purpose=Birthday money and pocket money',U)
 add(2,'sav','Ife’s savings jar',-200,'holder=Ife;space=Individual;bank=Family Savings Bank;balance=21000;rate=3;purpose=Pocket money and gifts',I)
 add(2,'sup_par','Grandpa Femi’s living costs',10,'recipient=Grandpa Femi;relation=Parent;stype=Living costs;amount=60000;freq=Monthly;paidby=Dami;state=Planned',D)
 add(2,'sup_par','Grandpa Femi’s medical support',20,'recipient=Grandpa Femi;relation=Parent;stype=Healthcare;amount=25000;freq=Monthly;paidby=Dami;state=Planned',D)
 add(2,'benef','Grandpa Femi',-100,'person=Grandpa Femi;beneficiary=Dami;share=100;relation=Son',F)
 // ---------- Household Operations
 add(3,'o_chore_ind','Kunle: bins and recycling',3,'assignee=Kunle;room=Kitchen;activity=Tidying;repeat=Weekly;space=Shared;minage=8;priority=Normal;steps=[ ] Bins out~[ ] Sort recycling',U)
 add(3,'o_chore_ind','Ife: tidy toys',1,'assignee=Ife;room=Living room;activity=Tidying;repeat=Daily;space=Individual;minage=4;priority=Low;steps=[ ] Toys in the box',I)
 add(3,'o_chore_age','Grandpa Femi: garden',2,'assignee=Grandpa Femi;room=Living room;activity=Cleaning;repeat=Weekly;space=Shared;minage=18;priority=Low;steps=[ ] Sweep the porch~[ ] Water the plants',F)
 add(3,'o_rt_sc','Kunle’s morning routine',1,'routine=Kunle’s school morning;when=Morning;who=Kunle;rtype=Individual;minutes=40;repeat=Daily;steps=[ ] Get dressed~[ ] Breakfast~[ ] Pack bag',U)
 add(3,'o_rt_sc','Ife’s bedtime routine',1,'routine=Ife’s bedtime;when=Night;who=Ife;rtype=Individual;minutes=30;repeat=Daily;steps=[ ] Bath~[ ] Story~[ ] Lights out',I)
 add(3,'o_resp_ind','Grandpa helps with the garden',10,'area=Home care;assignee=Grandpa Femi;backup=Dami;household=Main home;kind=Individual;hours=5;repeat=Weekly;priority=Low',F)
 // ---------- Family Spiritual
 add(5,'s_ps_ind','Grandpa Femi’s morning prayer',1,'ptype=Individual;who=Grandpa Femi;when=Morning;time=06:00;focus=Thanksgiving and the family;lead=Grandpa Femi;repeat=Daily',F)
 add(5,'s_bs_ind','Kunle’s Bible stories',3,'scope=Individual;who=Kunle;stype=Character study;book=Genesis;passage=Joseph;leader=Dami;repeat=Weekly',U)
 add(5,'s_vr_age','Ife’s verse',5,'ref=Psalm 23:1;text=The Lord is my shepherd.;member=Ife;theme=Faith;age=6;stage=Learning;repeat=Weekly',I)
 add(5,'s_vr_age','Kunle’s verse',5,'ref=Proverbs 3:5-6;text=Trust in the Lord with all your heart.;member=Kunle;theme=Faith;age=13;stage=Practising;repeat=Weekly',U)
 add(5,'s_pr_ind','Grandpa’s knees',-5,'who=Grandpa Femi;ptype=Healing;scope=Individual;urgency=Normal;stage=Praying',F)
 add(5,'s_ms','Ife’s dedication',-1800,'mtype=Water baptism;who=Ife;place=Grace Chapel;celebrate=Family lunch',K,C)
 // ---------- Health and Wellness
 add(6,'hp','Grandpa Femi’s health profile',-20,'who=Grandpa Femi;dob=1949-07-19;sex=Male;blood=O+;genotype=AA;height=174;weight=79;gp=Dr Okafor;summary=Active, enjoys gardening. Mild arthritis.',F)
 add(6,'hp','Kunle’s health profile',-20,'who=Kunle;dob=2013-02-09;sex=Male;blood=O+;genotype=AA;height=152;weight=42;gp=Dr Lim;summary=Healthy and active.',U)
 add(6,'hp','Ife’s health profile',-20,'who=Ife;dob=2019-04-12;sex=Female;blood=A+;genotype=AS;height=115;weight=20;gp=Dr Lim;summary=Healthy and growing well.',I)
 add(6,'hp_cond','Mild arthritis',-400,'who=Grandpa Femi;condition=Osteoarthritis (knees);status=Managed;since=2018;clinician=Dr Okafor',F)
 add(6,'hp_med','Pain relief gel',-300,'who=Grandpa Femi;medicine=Diclofenac gel;dose=Twice daily;reason=Knee pain;prescriber=Dr Okafor;status=Active',F)
 add(6,'hp_prov','Paediatrician',-300,'who=Kunle;provider=Dr Lim;role=Paediatrician;phone=555-0177;clinic=Little Oaks Clinic',U)
 add(6,'hp_ins','Family plan covers Kunle and Ife',-60,'who=Ife;insurer=Harbour Health;plan=Family Plus;policy=HH-448812;memberid=K-1005;renews='+rel(80),K)
 add(6,'hp_emg','Emergency contact',-60,'who=Ife;contact=Kemi;relation=Mother;phone=555-0101;priority=Primary',K)
 add(6,'hp_emg','Emergency contact',-60,'who=Kunle;contact=Dami;relation=Father;phone=555-0102;priority=Primary',D)
 add(6,'hp_emg','Emergency contact',-60,'who=Grandpa Femi;contact=Dami;relation=Son;phone=555-0102;priority=Primary',D)
 add(6,'em','Grandpa Femi emergency card',-30,'who=Grandpa Femi;blood=O+;genotype=AA;conditions=Osteoarthritis;allergies=None;medicines=Diclofenac gel;facility=Maple Health Centre',D)
 add(6,'em','Kunle emergency card',-30,'who=Kunle;blood=O+;genotype=AA;conditions=None;allergies=None;medicines=None;facility=Little Oaks Clinic',K)
 add(6,'em','Ife emergency card',-30,'who=Ife;blood=A+;genotype=AS;conditions=None;allergies=None;medicines=None;facility=Little Oaks Clinic',K)
 add(6,'vg_child','Ife: MMR first dose',-700,'who=Ife;vaccine=MMR;dose=1;vtype=Childhood;provider=Dr Lim;site=Left arm;reaction=None',K)
 add(6,'vg_child','Kunle: MMR booster',-2000,'who=Kunle;vaccine=MMR;dose=2;vtype=Childhood;provider=Dr Lim;site=Right arm;reaction=None',K)
 add(6,'vd_routine','Ife: preschool booster',30,'who=Ife;vaccine=DTP booster;dose=3;vtype=Childhood;provider=Dr Lim;stage=Due',K)
 add(6,'ap_den','Kunle dental check',12,'who=Kunle;atype=Dental;provider=Dr Singh;place=Bright Smiles;time=16:00;reason=Six-month check;stage=Scheduled',K)
 add(6,'ap_den','Ife first dentist visit',20,'who=Ife;atype=Dental;provider=Dr Singh;place=Bright Smiles;time=15:30;reason=First check;stage=Scheduled',K)
 add(6,'sc_bp','Grandpa Femi blood pressure',8,'who=Grandpa Femi;stype=Blood pressure;basis=Age;provider=Dr Okafor;result=Pending;stage=Due',D)
 add(6,'sc_annual','Grandpa Femi annual check-up',45,'who=Grandpa Femi;stype=Annual examination;basis=Age;provider=Dr Okafor;result=Pending;stage=Due',D)
 add(6,'el','Grandpa Femi’s care profile',-40,'who=Grandpa Femi;dob=1949-07-19;lives=With family;coordinator=Dami;summary=Independent, with help on stairs.',D)
 add(6,'el_med','Grandpa Femi’s medication',-40,'who=Grandpa Femi;medicine=Diclofenac gel;dose=Twice daily;times=Morning;helper=Kemi',D)
 add(6,'el_appt','Knee review',14,'who=Grandpa Femi;provider=Dr Okafor;place=Maple Health Centre;time=10:00;driver=Dami;stage=Scheduled',D)
 add(6,'el_adl','Stairs and bathing',-40,'who=Grandpa Femi;activity=Bathing;level=Some;helper=Dami',D)
 add(6,'sl','Ife’s sleep',-10,'who=Ife;need=10 to 11 hours;usual=Good;bed=19:30;wake=06:30',K)
 add(6,'fw_ind','Kunle’s football goal',20,'who=Kunle;scope=Individual;area=Activity;goal=Play football twice a week;target=Twice a week;current=Once a week;progress=50',K)
 // ---------- Food: people records are in the Food seed already
}
