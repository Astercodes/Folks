// Family Human Resource Management: every feature has its own form. Syntax matches cdefs.js and ndefs.js.
// Staff are people employed by the household, not family members, so they are named in text fields.
// Forms marked conf=1 are confidential: only the parents (and the person who wrote them) see them.
const ROLES='Nanny/Housekeeper/Driver/Caregiver/Cook/Security/Gardener/Other'
const S='staff:Staff member'
const SR=`${S},role:Role:${ROLES}`
const NOTE='notes:Notes:textarea'
const x=(f,o)=>'f='+f+(o?'; '+o:'')
const D=o=>(o?'; '+o:'')
const f=(n,k)=>[n,'r_'+k]
const REPORT='f=period:Period,kind:Report:Summary/Weekly/Monthly/Annual/Custom,format:Format:On screen/PDF/Excel/CSV; dl=Date; access=Together'
const ST=(opts,extra,o)=>x(`${SR}${extra?','+extra:''},stage:Status:${opts},${NOTE}`,`dl=Date; dated=1; act=stage; access=Together${D(o)}`)
const GR=(what)=>x(`${S},enabled:Staff can see this:On/Off,scope:What they see,${NOTE}`,`dl=Set; access=Together; conf=1`)
const RAW={
 r_dash:REPORT,
 // 1 directory
 hd_prof:x(`${SR},phone:Phone,email:Email,address:Home area,dob:Date of birth:date,${NOTE}`,'dl=Started; dated=0; access=Together'),
 hd_job:x(`${SR},jobtitle:Job title,etype:Employment:Full-time/Part-time/Live-in/Live-out/Casual/Contract,stage:Status:Active/On leave/Probation/Resigned/Terminated,${NOTE}`,'dl=Started; act=stage; access=Together'),
 hd_start:x(`${SR},probation:Probation ends:date,${NOTE}`,'dl=Commenced; access=Together'),
 hd_assign:x(`${SR},household:Household:Main home/Grandparents’ home/Holiday home,supervisor:Supervisor:member,${NOTE}`,'dl=From; access=Together'),
 hd_emerg:x(`${S},contact:Emergency contact,relation:Relationship,phone:Phone,${NOTE}`,'dl=Added; access=Together; conf=1'),
 hd_qual:x(`${S},qual:Qualification or certificate,body:Issued by,expiry:Expires:date,${NOTE}`,'dl=Obtained; access=Together'),
 hd_cat:x(`${S},category:Category:${ROLES},${NOTE}`,'dl=Set; access=Together'),
 // 2 recruitment
 rc_need:x(`role:Role:${ROLES},count:Positions:number,why:Reason,urgency:Urgency:Low/Normal/Urgent,stage:Status:Open/Sourcing/Interviewing/Filled/Withdrawn,${NOTE}`,'dl=Needed by; dated=1; act=stage; access=Together'),
 rc_jd:x(`role:Role:${ROLES},duties:Duties:textarea,hours:Hours,pay:Pay range,skills:Skills needed`,'dl=Written; access=Together'),
 rc_app:x(`candidate:Candidate,role:Role:${ROLES},source:Found through,phone:Phone,stage:Status:Applied/Shortlisted/Interviewed/Offered/Hired/Rejected,${NOTE}`,'dl=Applied; act=stage; access=Together; conf=1'),
 rc_int:x(`candidate:Candidate,role:Role:${ROLES},panel:Interviewer:member,time:Starts:time,end:Ends:time,place:Where,score:Assessment score out of 10:number,outcome:Outcome:Pending/Pass/Maybe/Not suitable,stage:Status:Scheduled/Done/Cancelled,${NOTE}`,'dl=Interview date; dated=1; act=stage; xk=event; access=Together; conf=1; etype=Staff'),
 rc_bg:x(`candidate:Candidate,check:Check:Police clearance/Identity/Address/Employment history/Guarantor,referee:Referee,stage:Status:Requested/In progress/Verified/Problem found,${NOTE}`,'dl=Requested; dated=1; act=stage; access=Together; conf=1'),
 rc_off:x(`candidate:Candidate,role:Role:${ROLES},salary:Offered pay:money,start:Start date:date,stage:Status:Draft/Sent/Accepted/Declined,${NOTE}`,'dl=Sent; act=stage; access=Together; conf=1'),
 rc_onb:x(`${SR},steps:Onboarding checklist:checklist,${NOTE}`,'dl=Start date; dated=1; act=task; access=Together'),
 rc_prob:x(`${SR},review:Review notes:textarea,stage:Status:In probation/Extended/Confirmed/Not confirmed`,'dl=Probation ends; dated=1; act=stage; access=Together; conf=1'),
 // 3 contracts
 ct_con:x(`${SR},ref:Contract number,ends:Ends:date,stage:Status:Draft/Active/Renewed/Expired/Ended,${NOTE}`,'dl=Starts; act=stage; access=Together; conf=1'),
 ct_terms:x(`${S},hours:Working hours,notice:Notice period days:number,leave:Annual leave days:number,pay:Pay terms,${NOTE}`,'dl=Effective; access=Together; conf=1'),
 ct_nda:x(`${S},stage:Status:Pending/Signed,witness:Witness:member`,'dl=Signed on; act=stage; access=Together; conf=1'),
 ct_pol:x(`policy:Policy,version:Version,applies:Applies to:Everyone/Nannies/Drivers/Housekeepers/Caregivers/Cooks/Security,summary:Summary:textarea`,'dl=Effective; access=Together'),
 ct_ren:x(`${S},contract:Contract,stage:Status:Open/Renewed/Not renewed,${NOTE}`,'dl=Contract ends; dated=1; act=stage; access=Together; conf=1; remind=1'),
 ct_doc:x(`${S},doc:Document:ID/Contract/Certificate/Reference/Medical/Other,ref:Reference,${NOTE}`,'dl=Filed; access=Together; conf=1'),
 ct_hist:x(`${S},event:Event:Hired/Confirmed/Promoted/Pay review/Role change/Transfer/Contract renewed/Disciplinary/Commendation,detail:Details`,'dl=Date; access=Together; conf=1'),
 // 4 payroll
 pr_sal:x(`${SR},amount:Salary:money,freq:Paid:Monthly/Weekly/Daily,hours:Hours per week:number`,'dl=Effective; access=Together; conf=1'),
 pr_all:x(`${S},kind:Kind:Allowance/Bonus/Thirteenth month/Gift,reason:Reason,amount:Amount:money,stage:Status:Planned/Paid`,'dl=Pay date; act=stage; access=Together; conf=1'),
 pr_ot:x(`${S},hours:Overtime hours:number,rate:Rate per hour:money,amount:Overtime pay:money,approved:Approved by:member,stage:Status:Logged/Approved/Paid`,'dl=Week of; act=stage; access=Together; conf=1'),
 pr_adv:x(`${S},kind:Kind:Advance/Reimbursement,amount:Amount:money,repay:Repay per month:money,stage:Status:Requested/Approved/Paid/Repaid/Declined,why:Why`,'dl=Requested; act=stage; access=Together; conf=1; fin=exp; fincat=Other; finwhen=stage:Paid; fkind=Staff advance'),
 pr_ded:x(`${S},kind:Deduction:Pension/Income tax/Health insurance/Union dues/Other,amount:Monthly amount:money,rate:Rate percent:number`,'dl=Effective; access=Together; conf=1'),
 pr_slip:x(`${S},period:Pay period,gross:Gross pay:money,deductions:Deductions:money,net:Net pay:money,issued:Issued:Yes/No`,'dl=Pay date; access=Together; conf=1'),
 pr_pay:x(`${SR},period:Pay period,amount:Amount paid:money,method:Method:Bank transfer/Cash/Mobile money,stage:Status:Due/Paid/Late`,'dl=Paid on; dated=1; act=stage; access=Together; conf=1; fin=exp; fincat=Other; finwhen=stage:Paid; fkind=Household staff salary'),
 pr_due:x(`${S},item:Owed for,amount:Amount:money,stage:Status:Due/Paid/Overdue`,'dl=Due; dated=1; act=stage; access=Together; conf=1'),
 pr_exp:x(`${SR},kind:Cost:Salary/Allowance/Bonus/Training/Uniform/Medical/Transport/Recruitment,amount:Amount:money`,'dl=Date; access=Together; conf=1'),
 // 5 attendance
 at_day:x(`${S},status:Attendance:Present/Late/Half day/Absent/On leave,in:Arrived:time,out:Left:time,${NOTE}`,'dl=Date; access=Together'),
 at_clock:x(`${S},in:Clocked in:time,out:Clocked out:time,hours:Hours worked:number`,'dl=Date; access=Together'),
 at_hours:x(`${S},hours:Hours worked:number,overtime:Overtime hours:number,limit:Contracted hours:number`,'dl=Week of; access=Together'),
 at_shift:x(`${SR},shift:Shift:Day/Evening/Night/Live-in,time:Starts:time,end:Ends:time,place:Where,repeat:Repeats:Once/Daily/Weekly/Monthly,until:Repeats until:date,stage:Status:Scheduled/Done/Cancelled`,'dl=Date; dated=1; act=stage; xk=event; access=Together; etype=Staff; repeat=Weekly'),
 at_leave:x(`${S},type:Leave:Annual/Sick/Maternity/Compassionate/Unpaid/Study,to:Until:date,days:Days:number,cover:Cover:text,time:Starts:time,stage:Status:Requested/Approved/Declined/Taken,${NOTE}`,'dl=From; dated=1; act=stage; xk=event; access=Together; etype=Staff'),
 at_bal:x(`${S},entitled:Entitled days:number,taken:Taken days:number,carried:Carried over:number`,'dl=As at; access=Together'),
 at_off:x(`${S},kind:Kind:Weekly day off/Public holiday/Extra day off,time:Starts:time,${NOTE}`,'dl=Date; xk=event; access=Together; etype=Staff'),
 at_abs:x(`${S},reason:Reason,notified:Told us in advance:Yes/No,evidence:Evidence:Medical note/None/Other,paid:Paid:Yes/No`,'dl=Date; access=Together'),
 at_rep:x(`${S},replacement:Replacement,to:Until:date,cover:What they cover,stage:Status:Arranged/Active/Ended`,'dl=From; dated=1; act=stage; access=Together'),
 // 6 duties
 du_ind:x(`${SR},duty:Duty,scope:Responsibility:Individual/Shared,sharedwith:Shared with,area:Area,${NOTE}`,'dl=Starts; access=Together'),
 du_sched:x(`${SR},duty:Duty,freq:Schedule:Daily/Weekly/Monthly,days:Days,time:Starts:time,end:Ends:time,repeat:Repeats:Once/Daily/Weekly/Monthly,stage:Status:Scheduled/Done/Missed`,'dl=Next; dated=1; act=stage; xk=event; access=Together; etype=Staff; repeat=Weekly'),
 du_rec:x(`${SR},duty:Recurring duty,repeat:Repeats:Daily/Weekly/Monthly/Quarterly,until:Ends:date`,'dl=Starts; access=Together; repeat=Weekly'),
 du_instr:x(`${S},duty:Duty,steps:Instructions:checklist,${NOTE}`,'dl=Written; act=task; access=Together'),
 du_track:x(`${S},duty:Duty,note:Note,stage:Status:Pending/Done/Needs redoing/Missed`,'dl=Due; dated=1; act=stage; access=Together'),
 du_reass:x(`duty:Duty,from:From,to:To,reason:Why,by:Approved by:member`,'dl=Date; access=Together'),
 du_load:x(`${S},hours:Hours per week:number,duties:Number of duties:number,${NOTE}`,'dl=As at; access=Together'),
 du_hand:x(`from:From staff,to:To staff,notes2:Handover note:textarea,shift:Shift`,'dl=Date; access=Together'),
 du_back:x(`duty:Duty,primary:Main staff,backup:Backup staff,${NOTE}`,'dl=Set; access=Together'),
 // 7 role specific
 ro_nanny:x(`${S},child:Child:member,kind:Entry:Routine/Feeding/School transport/Daily report/Nap and rest/Homework/Medication,detail:Details:textarea,time:Time:time,stage:Status:Planned/Done`,'dl=Date; dated=1; act=stage; access=Together'),
 ro_house:x(`${S},kind:Entry:Cleaning/Laundry/Organisation/Shopping/Deep clean,area:Area,repeat:Repeats:Once/Daily/Weekly/Monthly,steps:Checklist:checklist,stage:Status:Planned/Done/Missed`,'dl=Date; dated=1; act=stage; access=Together'),
 ro_driver:x(`${S},kind:Entry:Schedule/Vehicle/Licence/Trip log,vehicle:Vehicle,licence:Licence number,expiry:Licence expires:date,from:From,to:To,km:Distance km:number,time:Leaves:time,stage:Status:Planned/Done`,'dl=Date; dated=1; act=stage; access=Together'),
 ro_care:x(`${S},recipient:Care for:member,kind:Entry:Care schedule/Care instruction/Daily care report/Medication round,detail:Details:textarea,time:Time:time,stage:Status:Planned/Done`,'dl=Date; dated=1; act=stage; access=Together; sens=1'),
 ro_cook:x(`${S},kind:Entry:Meal prep/Kitchen/Procurement/Hygiene check,meal:Meal,hygiene:Hygiene check:Passed/Needs attention,spent:Spent:money,stage:Status:Planned/Done`,'dl=Date; dated=1; act=stage; access=Together'),
 ro_other:x(`${SR},responsibility:Responsibility,repeat:Repeats:Once/Daily/Weekly/Monthly,steps:Checklist:checklist,stage:Status:Planned/Done`,'dl=Date; dated=1; act=stage; access=Together'),
 // 8 performance
 pf_exp:x(`${SR},expect:What is expected:textarea,measure:How it is measured`,'dl=Set; access=Together'),
 pf_assess:x(`${S},period:Period,rating:Overall rating:Excellent/Good/Satisfactory/Needs improvement,strengths:Strengths:textarea,focus:Focus areas:textarea,by:Assessed by:member,stage:Status:Due/Done`,'dl=Due; dated=1; act=stage; access=Together; conf=1'),
 pf_fb:x(`${S},from:From:member,kind:Kind:Praise/Suggestion/Concern,text:Feedback:textarea`,'dl=Date; access=Together; conf=1'),
 pf_pip:x(`${S},goal:Improvement needed,steps:Steps:checklist,progress:Progress percent:number,support:Support offered`,'dl=Review by; dated=1; act=progress; access=Together; conf=1'),
 pf_trn:x(`${S},course:Training needed,why:Why,stage:Status:Needed/Booked/Done`,'dl=Needed by; dated=1; act=stage; access=Together'),
 pf_sch:x(`${S},course:Course,provider:Provider,time:Starts:time,end:Ends:time,place:Where,cost:Cost:money,stage:Status:Scheduled/Completed/Missed`,'dl=Date; dated=1; act=stage; xk=event; access=Together; etype=Staff'),
 pf_cert:x(`${S},cert:Certification,body:Awarded by,expiry:Expires:date`,'dl=Awarded; access=Together'),
 pf_rec:x(`${S},kind:Kind:Praise/Bonus/Gift/Extra day off/Certificate,reason:Why`,'dl=Date; access=Together'),
 pf_dev:x(`${S},goal:Career goal,step:Opportunity,stage:Status:Idea/Agreed/In progress/Done`,'dl=Date; act=stage; access=Together'),
 // 9 welfare
 wf_ben:x(`${S},benefit:Benefit:Transport allowance/Meals/Uniform/Phone credit/Children school support/Pension/Health cover/Other,value:Value:money,frequency:How often:Monthly/Yearly/Once`,'dl=From; access=Together'),
 wf_med:x(`${S},support:Support:Clinic visit/Medication/Health insurance/Hospital bill,provider:Provider,amount:Amount:money,stage:Status:Requested/Approved/Paid`,'dl=Date; act=stage; access=Together; conf=1'),
 wf_acc:x(`${S},kind:Arrangement:Live-in room/Housing allowance/None,place:Where,${NOTE}`,'dl=From; access=Together'),
 wf_meal:x(`${S},meals:Meals provided,transport:Transport:Pick-up/Allowance/Own,amount:Allowance:money`,'dl=From; access=Together'),
 wf_chk:x(`${S},by:By:member,mood:How are they?:Doing well/Fine/Struggling,text:What was said:textarea,follow:Follow-up needed:Yes/No`,'dl=Date; access=Together; conf=1'),
 wf_emg:x(`${S},need:What is needed,amount:Amount:money,stage:Status:Requested/Approved/Provided/Declined`,'dl=Requested; act=stage; access=Together; conf=1'),
 wf_grv:x(`${S},issue:Concern,with:Involves,stage:Status:Raised/Being looked into/Resolved,outcome:Outcome:textarea`,'dl=Raised; act=stage; access=Together; conf=1'),
 wf_app:x(`${S},kind:Kind:Employment anniversary/Appreciation/Birthday,years:Years served:number,gesture:Gesture`,'dl=Date; dated=1; access=Together; xk=event; etype=Staff; repeat=Yearly'),
 // 10 health safety compliance
 hs_emg:x(`${S},contact:Emergency contact,relation:Relationship,phone:Phone,medical:Medical needs to know`,'dl=Checked; access=Together; conf=1'),
 hs_guide:x(`guideline:Guideline,applies:Applies to,steps:Steps:checklist`,'dl=Issued; act=task; access=Together'),
 hs_fa:x(`${S},course:Course:First aid/CPR/Fire safety/Child safety/Food safety,expiry:Valid until:date,stage:Status:Valid/Due/Expired`,'dl=Completed; act=stage; access=Together'),
 hs_inc:x(`${S},what:What happened:textarea,severity:Severity:Minor/Moderate/Serious,injured:Anyone hurt:Yes/No,action:Action taken,stage:Status:Reported/Reviewed/Closed`,'dl=Date; act=stage; access=Together; conf=1'),
 hs_comp:x(`requirement:Requirement,${S},stage:Status:Compliant/Action needed/Not applicable,${NOTE}`,'dl=Checked; act=stage; access=Together; conf=1'),
 hs_lic:x(`${S},licence:Licence,number:Number,expiry:Expires:date`,'dl=Issued; access=Together'),
 hs_obl:x(`obligation:Obligation,applies:Applies to,review:Review on:date,${NOTE}`,'dl=Noted; access=Together'),
 hs_safe:x(`${S},requirement:Requirement:Police clearance/Reference verified/Child protection training/Identity verified/Health screening,stage:Status:Verified/Pending/Expired,${NOTE}`,'dl=Date; act=stage; access=Together; conf=1'),
 // 11 termination
 tm_res:x(`${S},kind:Kind:Resignation/Termination/End of contract/Retirement,reason:Reason:textarea,lastday:Last day:date,stage:Status:Recorded/In notice/Left`,'dl=Date given; act=stage; access=Together; conf=1'),
 tm_not:x(`${S},days:Notice days:number,ends:Notice ends:date,stage:Status:Running/Served/Waived`,'dl=Notice began; dated=1; act=stage; access=Together; conf=1'),
 tm_exit:x(`${S},steps:Exit checklist:checklist`,'dl=Complete by; dated=1; act=task; access=Together; conf=1'),
 tm_hand:x(`${S},to:Handing over to,items:What is handed over:textarea,stage:Status:Planned/Done`,'dl=Date; act=stage; access=Together; conf=1'),
 tm_pay:x(`${S},salary:Salary owed:money,leave:Leave pay owed:money,other:Other amounts:money,deductions:Deductions:money,stage:Status:Calculated/Approved/Paid`,'dl=Date; act=stage; access=Together; conf=1; fin=exp; fincat=Other; finwhen=stage:Paid; fkind=Final pay'),
 tm_ret:x(`${S},item:Item:Keys/Gate remote/Uniform/Phone/Equipment/Vehicle keys/ID badge,stage:Status:Outstanding/Returned/Lost`,'dl=Due; dated=1; act=stage; access=Together; conf=1'),
 tm_acc:x(`${S},system:Access:Gate code/House keys/Portal login/Vehicle/Phone app,stage:Status:Pending/Revoked`,'dl=Date; act=stage; access=Together; conf=1'),
 tm_ref:x(`${S},purpose:Purpose,stage:Status:Requested/Drafted/Issued,${NOTE}`,'dl=Requested; act=stage; access=Together; conf=1'),
 tm_arch:x(`${S},record:Record,retain:Keep until:date`,'dl=Archived; access=Together; conf=1'),
 // 12 self-service
 ss_prof:GR(),ss_duty:GR(),ss_att:x(`${S},in:Arrived:time,out:Left:time,${NOTE}`,'dl=Date; access=Together'),
 ss_leave:x(`${S},type:Leave:Annual/Sick/Compassionate/Unpaid,to:Until:date,days:Days:number,stage:Status:Requested/Approved/Declined,${NOTE}`,'dl=From; dated=1; act=stage; access=Together; etype=Staff'),
 ss_slip:GR(),ss_train:GR(),ss_pol:GR(),
 ss_task:x(`${S},duty:Duty,note:What was done,stage:Status:Reported/Checked/Needs redoing`,'dl=Date; act=stage; access=Together'),
 ss_msg:x(`${S},to:To:member,text:Message:textarea,stage:Status:Sent/Read/Replied`,'dl=Sent; act=stage; access=Together'),
 ss_fb:x(`${S},concern:Confidential feedback or concern:textarea,anonymous:Anonymous:Yes/No,stage:Status:Received/Read/Resolved`,'dl=Date; act=stage; access=Together; conf=1'),
}
export const RFORMS=RAW
// [title, prompt, view, default visibility, features]
export const HR=[
['Household Staff Directory','Mrs Obi, nanny','r-directory','Together',[f('Staff profiles and contact information','hd_prof'),f('Job titles and employment status','hd_job'),f('Employment commencement dates','hd_start'),f('Assigned household and supervisor','hd_assign'),f('Emergency contacts','hd_emerg'),f('Qualifications and certifications','hd_qual'),f('Staff categorisation','hd_cat')]],
['Recruitment and Onboarding','Weekend cook','r-recruit','Together',[f('Household staffing requirements','rc_need'),f('Job descriptions','rc_jd'),f('Candidate applications and profiles','rc_app'),f('Interview scheduling and assessments','rc_int'),f('Background checks and reference verification','rc_bg'),f('Employment offers','rc_off'),f('Onboarding checklists','rc_onb'),f('Probation tracking and employment confirmation','rc_prob')]],
['Employment Contracts and Records','Contract renewal for Sule','r-contracts','Together',[f('Employment contracts and agreements','ct_con'),f('Terms and conditions of employment','ct_terms'),f('Confidentiality agreements','ct_nda'),f('Household employment policies','ct_pol'),f('Contract renewal and expiration reminders','ct_ren'),f('Supporting employment documents','ct_doc'),f('Employment history','ct_hist')]],
['Payroll and Compensation','December salaries','r-payroll','Together',[f('Salary and wage administration','pr_sal'),f('Allowances and bonuses','pr_all'),f('Overtime calculations','pr_ot'),f('Salary advances and reimbursements','pr_adv'),f('Applicable statutory deductions and contributions','pr_ded'),f('Payslip generation','pr_slip'),f('Salary payment history','pr_pay'),f('Outstanding salary obligations','pr_due'),f('Staff employment expenditure','pr_exp')]],
['Attendance and Leave Management','Today’s attendance','r-attendance','Together',[f('Daily attendance records','at_day'),f('Clock-in and clock-out','at_clock'),f('Working hours and overtime tracking','at_hours'),f('Staff work schedules and shifts','at_shift'),f('Leave requests and approvals','at_leave'),f('Leave balances','at_bal'),f('Days off and public holidays','at_off'),f('Absence records','at_abs'),f('Replacement staff arrangements','at_rep')]],
['Duty Allocation and Staff Scheduling','Weekly cleaning rota','r-duties','Together',[f('Individual and shared responsibilities','du_ind'),f('Daily, weekly and monthly duty schedules','du_sched'),f('Recurring assignments','du_rec'),f('Task instructions and checklists','du_instr'),f('Task completion tracking','du_track'),f('Duty reassignment and delegation','du_reass'),f('Staff workload distribution','du_load'),f('Shift handover notes','du_hand'),f('Backup staff arrangements','du_back')]],
['Role-Specific Staff Management','Nanny daily report','r-roles','Together',[f('Nannies','ro_nanny'),f('Housekeepers','ro_house'),f('Drivers','ro_driver'),f('Caregivers','ro_care'),f('Cooks and Chefs','ro_cook'),f('Other Household Staff','ro_other')]],
['Performance and Professional Development','Mid-year review','r-performance','Together',[f('Performance expectations','pf_exp'),f('Periodic performance assessments','pf_assess'),f('Staff feedback','pf_fb'),f('Performance improvement plans','pf_pip'),f('Training requirements','pf_trn'),f('Training schedules and completion records','pf_sch'),f('Professional certifications','pf_cert'),f('Staff recognition and rewards','pf_rec'),f('Career development opportunities','pf_dev')]],
['Staff Welfare and Benefits','Welfare check-in','r-welfare','Together',[f('Employee benefits','wf_ben'),f('Medical and health support','wf_med'),f('Staff accommodation arrangements','wf_acc'),f('Meal and transportation arrangements','wf_meal'),f('Welfare check-ins','wf_chk'),f('Emergency assistance','wf_emg'),f('Employee grievances and conflict resolution','wf_grv'),f('Staff appreciation and employment anniversaries','wf_app')]],
['Health, Safety and Compliance','Kitchen safety','r-safety','Together',[f('Staff emergency contacts','hs_emg'),f('Workplace safety guidelines','hs_guide'),f('First aid and emergency response training','hs_fa'),f('Incident and accident reporting','hs_inc'),f('Employment compliance records','hs_comp'),f('Professional licence expiration reminders','hs_lic'),f('Applicable employment obligations','hs_obl'),f('Childcare and caregiving safeguarding requirements','hs_safe')]],
['Employment Termination and Handover','Exit checklist','r-exit','Together',[f('Resignation and termination records','tm_res'),f('Notice period tracking','tm_not'),f('Exit checklists','tm_exit'),f('Responsibility handover','tm_hand'),f('Final salary and outstanding payment calculations','tm_pay'),f('Return of household assets, keys and equipment','tm_ret'),f('Revocation of system access','tm_acc'),f('Employment reference letters','tm_ref'),f('Archived employment records','tm_arch')]],
['Staff Self-Service','Staff portal','r-selfservice','Together',[f('Personal employment profiles','ss_prof'),f('Assigned duties and schedules','ss_duty'),f('Attendance submission','ss_att'),f('Leave requests','ss_leave'),f('Payslips','ss_slip'),f('Training materials','ss_train'),f('Household policies','ss_pol'),f('Task completion reporting','ss_task'),f('Communication with authorised family members','ss_msg'),f('Confidential feedback and concerns','ss_fb')]],
['Human Resource Dashboard','Staff overview','r-dashboard','Together',['Active household staff','Staff currently on duty or on leave','Upcoming shifts','Outstanding duties','Pending leave requests','Monthly payroll expenditure','Upcoming salary payments','Contract renewals','Expiring certifications','Upcoming performance assessments','Staff training requirements','Recruitment and staffing needs'].map(n=>f(n,'dash'))],
]
export const HRFORMS=Object.fromEntries(Object.entries(RAW).map(([k,v])=>[k.startsWith('r_')?k:'r_'+k,v]))
