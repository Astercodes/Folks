// Family Calendar and Scheduling: every feature has its own form. Syntax matches hdefs.js and ndefs.js.
// Calendar entries carry who, date, time, importance and how much detail others see (Details or Busy only).
// Nothing in this module cancels or moves an event unless a person does it.
const W='who:Person:member'
const NOTE='notes:Notes:textarea'
const PRIO='Ordinary/Important/Urgent/Critical'
const ET='Family/Personal/School/Work/Medical/Meeting/Spiritual/Travel/Celebration/Routine/Transport/Other'
const REM='None/At the time/1 hour before/Same day morning/1 day before/3 days before/1 week before'
const RPT='Once/Daily/Weekly/Monthly/Quarterly/Yearly'
const REPORT='f=period:Period,kind:Report:Summary/Weekly/Monthly/Annual/Custom,format:Format:On screen/PDF/Excel/CSV; dl=Date; access=Together'
const x=(f,o)=>'f='+f+(o?'; '+o:'')
const D=o=>(o?'; '+o:'')
const EV=(extra,o)=>x(`${W},with:Also involved,etype:Kind:${ET},time:Starts:time,end:Ends:time,place:Where,prio:Importance:${PRIO},fixed:Commitment:Fixed/Flexible/Optional,show:Others see:Details/Busy only,visible:Visible to:Whole family/Selected people/Parents only,remind:Remind:${REM},repeat:Repeats:${RPT},until:Repeats until:date,stage:Status:Scheduled/Confirmed/Rescheduled/Cancelled/Done/Suspended${extra?','+extra:''},${NOTE}`,`dl=Date; dated=1; act=stage; xk=event; access=Together${D(o)}`)
const REC=(extra,o)=>x(`${W},occasion:Occasion,born:Date of origin:date,with:Also involved,time:Starts:time,remind:Remind:${REM},repeat:Repeats:${RPT}${extra?','+extra:''},${NOTE}`,`dl=Date; dated=1; xk=event; access=Together; repeat=Yearly${D(o)}`)
const RM=(extra,o)=>x(`what:Reminder,${W},level:Importance:${PRIO},lead:When:Same day/1 hour before/1 day before/3 days before/1 week before,channel:Channel:In-app/Email/Push,ack:Acknowledged:No/Yes,stage:Status:Pending/Acknowledged/Snoozed/Escalated${extra?','+extra:''}`,`dl=Remind on; dated=1; act=stage; access=Together${D(o)}`)
const RT=(extra,o)=>x(`${W},routine:Routine,time:Starts:time,end:Ends:time,repeat:Repeats:${RPT},until:Repeats until:date,days:Days,stage:Status:Active/Suspended,steps:Steps:checklist${extra?','+extra:''}`,`dl=Starts; dated=1; act=task; xk=event; access=Together; repeat=Weekly${D(o)}`)
const TB=(extra,o)=>x(`${W},block:Time block,time:Starts:time,end:Ends:time,days:Days:Every day/Weekdays/Weekends/Custom,repeat:Repeats:${RPT},steps:Steps:checklist${extra?','+extra:''},${NOTE}`,`dl=Next; dated=1; act=task; xk=event; access=Together; repeat=Daily${D(o)}`)
const AV=(extra,o)=>x(`${W},status:Status:Available/Busy/Tentative/Unavailable,time:From:time,end:Until:time,days:Days,repeat:Repeats:${RPT},protect:Protected:No/Yes${extra?','+extra:''},${NOTE}`,`dl=Date; access=Together${D(o)}`)
const TP=(extra,o)=>x(`${W},driver:Driver:member,backup:Backup driver:member,from:From,to:To,time:Leave at:time,mins:Journey minutes:number,buffer:Buffer minutes:number,confirmed:Driver confirmed:No/Yes,stage:Status:Planned/Confirmed/Changed/Done${extra?','+extra:''}`,`dl=Date; dated=1; act=stage; xk=event; access=Together${D(o)}`)
const FT=(extra,o)=>x(`${W},with:Who is joining,time:Starts:time,end:Ends:time,place:Where,protect:Protected time:No/Yes,repeat:Repeats:${RPT}${extra?','+extra:''},stage:Status:Planned/Done/Skipped,${NOTE}`,`dl=Date; dated=1; act=stage; xk=event; access=Together${D(o)}`)
const EP=(extra,o)=>x(`event:Event${extra?','+extra:''},${NOTE}`,`dl=Date; access=Together${D(o)}`)
const RS=(extra,o)=>x(`task:Responsibility,${W},backup:Backup:member,event:For event${extra?','+extra:''},stage:Status:Offered/Accepted/Done/Handed over,${NOTE}`,`dl=Due; dated=1; act=stage; access=Together${D(o)}`)
const CF=(kind,o)=>x(`conflict:Conflict,people:People affected,kind:Kind:Overlap/Double booking/Transport/Parent and child/Work and household/Travel time/Preparation/Congested day,level:Importance:${PRIO},decision:Resolution:Keep both/Move one/Cancel one/Delegate,decided:Decided by:member,stage:Status:Open/Reviewing/Resolved/Accepted${kind?',':''}${kind||''},${NOTE}`,`dl=Date; act=stage; access=Together${D(o)}`)
const PL=(extra,o)=>x(`item:Item${extra?','+extra:''},${NOTE}`,`dl=Date; access=Together${D(o)}`)
const RAW={
 dash:REPORT,report:REPORT,
 // 1 shared family calendar
 ev:EV(),ev_multi:EV('','with=Everyone'),
 c_view:x(`name:View,view:View:Day/Week/Month/Year,who:For:member`,'dl=Saved; access=Together'),
 c_view2:x(`name:View,view:View:Agenda/Timeline,who:For:member`,'dl=Saved; access=Together'),
 c_colour:x(`by:Colour by:Family member/Category,target:Applies to,colour:Colour:Plum/Lime/Leaf/Rose/Sky/Amber`,'dl=Set; access=Together'),
 c_ann:x(`text:Announcement:textarea,level:Importance:${PRIO},until:Show until:date`,'dl=Posted; access=Together'),
 ev_vis:EV('','visible=Selected people'),
 c_search:x(`name:Search,query:Search words,who:Person:member,etype:Kind:${ET}`,'dl=Saved; access=Together'),
 ev_edit:x(`event:Event,change:Change made:Created/Edited/Duplicated/Rescheduled/Cancelled,reason:Why`,'dl=Date; access=Together'),
 c_sync:x(`${W},device:Device,status:State:Connected/Paused/Not connected`,'dl=Last synced; access=Together'),
 c_rt:x(`${W},updates:Tell me when:Anything changes/Only my events/Important only`,'dl=Set; access=Together'),
 c_print:x(`kind:Calendar:Family/Personal/Month/Year,format:Format:Print/PDF/ICS file,who:For:member`,'dl=Date; access=Together'),
 // 2 individual calendars
 pe:EV('','etype=Personal'),pe_com:EV(),pe_rtn:RT(),
 pe_goal:x(`${W},goal:Goal,milestone:Milestone,progress:Progress %:number,steps:Steps:checklist`,'dl=Target date; dated=1; act=progress; access=Together'),
 pe_edu:EV('','etype=School'),pe_pro:EV('','etype=Work; show=Busy only'),
 pe_rem:RM(),pe_av:AV(),pe_priv:EV('','show=Busy only'),
 c_pref:x(`${W},colour:Colour:Plum/Lime/Leaf/Rose/Sky/Amber,view:Starts on:Month/Week/Day/Agenda,week:Week starts:Monday/Sunday,hours:Day shown`,'dl=Set; access=Together'),
 c_share:x(`${W},event:Event,shared:Shared with,level:Detail:Details/Busy only`,'dl=Date; access=Together'),
 c_busy:x(`${W},rule:Show busy blocks for:Work/School/Medical/Everything private`,'dl=Set; access=Together'),
 // 3 special days
 bd:REC('gift:Gift idea,budget:Budget:money'),an:REC('years:Years together:number'),bd_ext:REC('relation:Relationship,gift:Gift idea'),
 ms:REC(),gr:REC('school:School or course'),cm:REC(),sm:REC('milestone:Milestone'),mem:REC('remembered:Remembered person'),ce:REC('plan:Usual celebration'),
 cd:x(`${W},event:Counting down to,target:Date:date`,'dl=Date; dated=1; access=Together'),
 ag:x(`${W},event:Date for,from:From:date,years:Years completed:number`,'dl=Date; access=Together'),
 cp:x(`occasion:Occasion,host:Host:member,steps:Plan:checklist,${NOTE}`,'dl=Celebration date; dated=1; act=task; access=Together'),
 gf:x(`for:Gift for:member,occasion:Occasion,gift:Gift,cost:Cost:money,stage:Status:Idea/Bought/Wrapped/Given`,'dl=Needed by; dated=1; act=stage; access=Together'),
 cb:x(`occasion:Occasion,budget:Budget:money,spent:Spent so far:money`,'dl=Date; access=Together'),
 gl:x(`occasion:Occasion,guest:Guest,rsvp:RSVP:Pending/Yes/No,extra:Plus guests:number`,'dl=Date; dated=1; access=Together'),
 pr:x(`occasion:Occasion,${W},task:Preparation,lead:Remind:1 week before/3 days before/1 day before`,'dl=Remind on; dated=1; act=task; access=Together'),
 hs:x(`occasion:Occasion,guests:Guests:number,highlights:Highlights:textarea,cost:Cost:money`,'dl=Date; access=Together'),
 // 4 school
 sc_cal:EV('child:Child:member,school:School,source:Source:ORCHARD/Entered here','etype=School'),
 sc_term:EV('child:Child:member,school:School,term:Term:First/Second/Third/Holiday,source:Source:ORCHARD/Entered here','etype=School'),
 sc_tt:x(`child:Child:member,day:Day:Monday/Tuesday/Wednesday/Thursday/Friday,subject:Subject,time:Starts:time,end:Ends:time,room:Room,source:Source:ORCHARD/Entered here`,'dl=From; dated=1; xk=event; access=Together; repeat=Weekly'),
 sc_exam:EV('child:Child:member,subject:Subject,source:Source:ORCHARD/Entered here','etype=School; prio=Important'),
 sc_hw:x(`child:Child:member,subject:Subject,kind:Kind:Assignment/Project/Reading,progress:Progress %:number,source:Source:ORCHARD/Entered here`,'dl=Due; dated=1; act=progress; xk=event; access=Together'),
 sc_ptc:EV('child:Child:member,teacher:Teacher,source:Source:ORCHARD/Entered here','etype=School; prio=Important'),
 sc_trip:EV('child:Child:member,cost:Cost:money,consent:Permission slip:Needed/Signed','etype=School'),
 sc_perf:EV('child:Child:member,role:Role','etype=School'),
 sc_act:EV('child:Child:member,activity:Activity,transport:Taken by:member','etype=School; repeat=Weekly'),
 sc_hol:EV('school:School,source:Source:ORCHARD/Entered here','etype=School'),
 sc_adm:x(`child:Child:member,school:School,stage:Status:Researching/Applied/Offered/Accepted/Declined`,'dl=Deadline; dated=1; act=stage; xk=event; access=Together'),
 sc_fee:x(`child:Child:member,school:School,amount:Amount:money,link:Finance:Count in Family Finance/Calendar only,stage:Status:Due/Paid/Overdue`,'dl=Pay by; dated=1; act=stage; xk=event; access=Together; fin=exp; fincat=Education; finwhen=stage:Paid'),
 sc_tut:EV('child:Child:member,subject:Subject,tutor:Tutor','etype=School; repeat=Weekly'),
 sc_pick:TP('child:Child:member,leg:Leg:Drop-off/Pickup','repeat=Daily'),
 sc_grad:EV('child:Child:member,school:School','etype=School; prio=Important'),
 sc_rem:RM('child:Child:member'),
 // 5 work
 wk:EV('employer:Employer,hours:Hours:text','etype=Work; show=Busy only'),
 wk_shift:EV('shift:Shift:Day/Evening/Night','etype=Work; show=Busy only; repeat=Weekly'),
 wk_mtg:EV('','etype=Work; show=Busy only'),wk_rem:EV('','etype=Work; show=Busy only; repeat=Weekly'),wk_off:EV('','etype=Work; show=Busy only; repeat=Weekly'),
 wk_trip:EV('city:Destination,tz:Time zone','etype=Work; show=Busy only; prio=Important'),
 wk_exam:EV('body:Institute','etype=Work; prio=Important'),wk_conf:EV('city:City','etype=Work; show=Busy only'),wk_pd:EV('','etype=Work; show=Busy only'),
 wk_leave:EV('back:Back at work:date,cover:Home cover:member','etype=Work; fixed=Fixed'),
 wk_dl:x(`${W},what:Deadline,show:Others see:Details/Busy only,stage:Status:Open/Done`,'dl=Due; dated=1; act=stage; xk=event; access=Together'),
 wk_emp:x(`${W},commitment:Commitment,show:Others see:Details/Busy only`,'dl=Date; access=Together'),
 wk_av:AV('share:Share:Availability only/Nothing','status=Busy'),
 wk_ret:x(`${W},from:Leave type:Annual/Parental/Sick,back:Back on:date,cover:Home plan`,'dl=Back on; dated=1; xk=event; access=Together'),
 wk_co:x(`${W},clash:What clashes,plan:Household plan:textarea,helper:Helping:member`,'dl=Date; dated=1; act=task; access=Together'),
 // 6 medical (calendar only)
 md:EV('link:Health and Wellness:Linked/Not linked','etype=Medical; show=Busy only; prio=Important'),
 md_den:EV('link:Health and Wellness:Linked/Not linked','etype=Medical; show=Busy only'),md_eye:EV('link:Health and Wellness:Linked/Not linked','etype=Medical; show=Busy only'),
 md_spec:EV('link:Health and Wellness:Linked/Not linked','etype=Medical; show=Busy only'),md_ther:EV('link:Health and Wellness:Linked/Not linked','etype=Medical; show=Busy only; repeat=Weekly'),
 md_vax:EV('link:Health and Wellness:Linked/Not linked','etype=Medical; show=Busy only'),md_scr:EV('link:Health and Wellness:Linked/Not linked','etype=Medical; show=Busy only'),
 md_ann:EV('link:Health and Wellness:Linked/Not linked','etype=Medical; show=Busy only; repeat=Yearly'),
 md_med:x(`${W},label:Reminder text,time:At:time,repeat:Repeats:Daily/Weekly/Monthly,link:Health and Wellness:Linked/Not linked`,'dl=From; dated=1; xk=event; access=Together; repeat=Daily'),
 md_ante:EV('link:Health and Wellness:Linked/Not linked','etype=Medical; show=Busy only; access=Private'),md_post:EV('link:Health and Wellness:Linked/Not linked','etype=Medical; show=Busy only; access=Private'),
 md_eld:EV('driver:Taking them:member,link:Health and Wellness:Linked/Not linked','etype=Medical; show=Busy only'),
 md_lab:EV('link:Health and Wellness:Linked/Not linked','etype=Medical; show=Busy only'),md_fu:EV('link:Health and Wellness:Linked/Not linked','etype=Medical; show=Busy only'),
 md_tx:EV('link:Health and Wellness:Linked/Not linked','etype=Medical; show=Busy only; repeat=Weekly'),
 md_tp:TP('visit:For appointment','stage=Planned'),
 md_prep:RM('visit:For appointment'),
 // 7 meetings
 mt:EV('chair:Chair:member,agenda:Agenda:checklist','etype=Meeting; repeat=Weekly'),mt_hh:EV('chair:Chair:member,agenda:Agenda:checklist','etype=Meeting'),
 mt_fin:EV('chair:Chair:member,agenda:Agenda:checklist','etype=Meeting; repeat=Monthly'),mt_vis:EV('chair:Chair:member,agenda:Agenda:checklist','etype=Meeting'),
 mt_dec:EV('chair:Chair:member,decision:Decision needed','etype=Meeting; prio=Important'),mt_par:EV('chair:Chair:member','etype=Meeting; visible=Parents only'),
 mt_pc:EV('child:Child:member','etype=Meeting'),mt_ext:EV('guests:Extended family','etype=Meeting'),mt_yr:EV('chair:Chair:member','etype=Meeting; repeat=Yearly'),mt_ret:EV('chair:Chair:member','etype=Meeting'),
 mt_ag:x(`meeting:Meeting,items:Agenda items:checklist,presenter:Presenter:member`,'dl=Meeting date; dated=1; act=task; access=Together'),
 mt_pt:x(`meeting:Meeting,member:Participant:member,role:Role:Chair/Secretary/Participant/Observer`,'dl=Meeting date; dated=1; access=Together'),
 mt_pr:RM('meeting:Meeting'),
 mt_min:x(`meeting:Meeting,minutes:Minutes:textarea,secretary:Secretary:member,status:Status:Draft/Approved`,'dl=Meeting date; mt=1; access=Together'),
 mt_dc:x(`meeting:Meeting,decision:Decision,owner:Owner:member,link:Family governance:Recorded in Governance/Calendar only`,'dl=Date; access=Together'),
 mt_ac:x(`meeting:Meeting,owner:Owner:member,action:Action`,'dl=Due; dated=1; act=task; xk=event; access=Together'),
 mt_fu:EV('meeting:Follow-up to','etype=Meeting'),
 mt_at:x(`meeting:Meeting,member:Member:member,status:Status:Present/Apologies/Absent`,'dl=Meeting date; access=Together'),
 // 8 spiritual
 sp:EV('','etype=Spiritual; repeat=Daily'),sp_ind:EV('','etype=Spiritual; repeat=Daily'),sp_pm:EV('','etype=Spiritual; repeat=Weekly'),sp_bs:EV('','etype=Spiritual; repeat=Weekly'),
 sp_ch:EV('transport:Taken by:member','etype=Spiritual; repeat=Weekly'),sp_mid:EV('','etype=Spiritual; repeat=Weekly'),sp_conf:EV('city:City','etype=Spiritual'),sp_ret:EV('city:Place','etype=Spiritual'),
 sp_fast:EV('fast:Fast:Full/Partial/Daniel fast','etype=Spiritual'),sp_int:EV('','etype=Spiritual; repeat=Weekly'),sp_cel:EV('','etype=Spiritual; repeat=Yearly'),
 sp_min:EV('ministry:Ministry','etype=Spiritual; repeat=Weekly'),sp_ev:EV('','etype=Spiritual'),sp_men:EV('mentor:Mentor','etype=Spiritual'),sp_thx:EV('','etype=Spiritual'),
 sp_ms:x(`${W},milestone:Milestone,place:Place`,'dl=Date; dated=1; xk=event; access=Together'),
 sp_sea:EV('season:Season','etype=Spiritual'),
 // 9 holidays and travel
 hl:EV('country:Country','etype=Family; fixed=Optional; prio=Ordinary; repeat=Yearly'),hl_rel:EV('faith:Faith','etype=Spiritual; fixed=Optional; repeat=Yearly'),hl_sch:EV('school:School','etype=School; fixed=Optional'),
 tr_fam:EV('dest:Destination,tz:Time zone','etype=Travel; prio=Important'),tr_ind:EV('dest:Destination,tz:Time zone','etype=Travel'),tr_ret:EV('dest:Destination','etype=Travel'),tr_wk:EV('dest:Destination','etype=Travel'),tr_ext:EV('who2:Visiting','etype=Travel'),
 tr:x(`${W},with:Travelling with,trip:Trip,kind:Kind:Domestic/International,from:From,to:To,tz:Destination time zone,stage:Status:Planned/Booked/Travelling/Home`,'dl=Departs; dated=1; act=stage; xk=event; access=Together'),
 tr_dep:x(`${W},trip:Trip,leg:Leg:Departure/Arrival/Return,place:Airport or station,time:Local time:time,tz:Time zone,home:Home time`,'dl=Date; dated=1; xk=event; access=Together'),
 tr_fl:x(`${W},trip:Trip,carrier:Airline or operator,number:Flight or train number,from:From,to:To,seat:Seats,ref:Booking reference`,'dl=Date; dated=1; xk=event; access=Together'),
 tr_acc:x(`trip:Trip,hotel:Accommodation,city:City,checkin:Check-in:date,checkout:Check-out:date,ref:Booking reference`,'dl=Check-in; dated=1; xk=event; access=Together'),
 tr_it:x(`trip:Trip,day:Day,plan:Plan:textarea`,'dl=Date; access=Together'),
 tr_doc:EV('doc:Document:Passport/Visa/Both,office:Office','etype=Travel; prio=Important'),
 tr_prep:x(`trip:Trip,steps:Preparation:checklist,${W}`,'dl=Start preparing; dated=1; act=task; access=Together'),
 tr_pack:x(`trip:Trip,${W},steps:Packing list:checklist`,'dl=Pack by; dated=1; act=task; xk=event; access=Together'),
 tr_pay:x(`trip:Trip,item:Payment,amount:Amount:money,link:Finance:Count in Family Finance/Calendar only,stage:Status:Due/Paid/Overdue`,'dl=Pay by; dated=1; act=stage; xk=event; access=Together; fin=exp; fincat=Transport; finwhen=stage:Paid'),
 tr_emg:x(`trip:Trip,contact:Contact,role:Role,phone:Phone`,'dl=Added; access=Together'),
 tr_cd:x(`trip:Trip,target:Departure date:date`,'dl=Departs; dated=1; access=Together'),
 tr_home:RM('trip:Trip'),
 tr_hh:x(`trip:Trip,task:Household task,${W},backup:Backup:member`,'dl=While away; dated=1; act=task; access=Together'),
 // 10 reminders
 rm:RM(),rm_multi:RM('second:Second reminder:text,third:Third reminder:text'),rm_adv:RM('','lead=1 week before'),rm_same:RM('','lead=Same day'),rm_dep:RM('leave:Leave by:time'),rm_prep:RM('task:Preparation'),
 rm_pay:RM('amount:Amount:money'),rm_doc:RM('doc:Document'),rm_fu:RM('about:Follow-up to'),rm_loc:RM('place:When near:text,enabled:Location reminders:Off/On'),
 rm_ass:RM('assigned:Assigned by:member'),rm_ack:RM('ackby:Acknowledged by:member,ackon:Acknowledged on:date'),
 rm_snz:RM('until:Snoozed until:date'),
 rm_esc:RM('escalate:Escalate to:member,after:After hours:number'),
 rm_ch:x(`${W},inapp:In-app:On/Off,email:Email:On/Off,push:Push:On/Off`,'dl=Set; access=Together'),
 rm_pref:x(`${W},quiet:Quiet hours,summary:Daily summary at:time,urgent:Urgent always breaks quiet hours:No/Yes`,'dl=Set; access=Together'),
 rm_sum:x(`${W},kind:Summary:Daily/Weekly,time:Sent at:time,day:Day`,'dl=Starts; access=Together; repeat=Weekly'),
 // 11 recurring
 rc:RT('','repeat=Daily'),rc_w:RT('','repeat=Weekly'),rc_m:RT('','repeat=Monthly'),rc_q:RT('','repeat=Quarterly'),rc_y:RT('','repeat=Yearly'),rc_c:RT('pattern:Custom pattern','repeat=Weekly'),
 rc_clean:RT('','repeat=Weekly'),rc_dev:RT('','repeat=Daily'),rc_meal:RT('','repeat=Daily'),rc_ex:RT('','repeat=Weekly'),rc_study:RT('','repeat=Weekly'),rc_mtg:RT('','repeat=Weekly'),
 rc_maint:RT('','repeat=Monthly'),
 rc_fin:x(`${W},obligation:Obligation,amount:Amount:money,repeat:Repeats:Monthly/Quarterly/Yearly,link:Finance:Count in Family Finance/Calendar only`,'dl=Next due; dated=1; act=task; xk=event; access=Together; repeat=Monthly'),
 rc_hc:RT('','repeat=Quarterly'),rc_bond:RT('','repeat=Weekly'),rc_term:RT('term:Term:First/Second/Third','repeat=Weekly'),rc_sea:RT('season:Season:Dry season/Rainy season/Harvest/Festive','repeat=Weekly'),
 rc_susp:x(`series:Series,from:From:date,to:Until:date,reason:Reason,stage:Status:Suspended/Resumed`,'dl=From; act=stage; access=Together'),
 rc_occ:x(`series:Series,occurrence:Occurrence:date,change:Change:Skip/Move/Edit,newdate:Moved to:date,reason:Reason`,'dl=Occurrence; access=Together'),
 rc_end:x(`series:Series,ends:Ends on:date,after:Or after how many times:number`,'dl=Ends; access=Together'),
 // 12 conflicts
 cf:CF(),cf_ov:CF('','kind=Overlap'),cf_db:CF('','kind=Double booking'),cf_tp:CF('','kind=Transport'),cf_pc:CF('','kind=Parent and child'),cf_wh:CF('','kind=Work and household'),
 cf_tt:CF('','kind=Travel time'),cf_pr:CF('','kind=Preparation'),cf_cg:CF('','kind=Congested day'),
 cf_rule:x(`rule:Rule,level:Alert from:${PRIO},minutes:Minimum gap minutes:number,applies:Applies to`,'dl=Set; access=Together'),
 cf_alt:x(`conflict:Conflict,option:Suggested time,by:Suggested by:member,stage:Status:Suggested/Accepted/Declined`,'dl=Date; act=stage; access=Together'),
 cf_sub:x(`conflict:Conflict,substitute:Substitute:member,role:To cover,stage:Status:Asked/Accepted/Declined`,'dl=Date; act=stage; access=Together'),
 cf_rec:x(`conflict:Conflict,proposal:Proposal,stage:Status:Proposed/Approved/Declined,approver:Approved by:member`,'dl=Date; act=stage; access=Together'),
 cf_track:CF('why:What was decided'),
 cf_note:x(`change:Change,told:Who was told,how:How:In-app/Email/Push`,'dl=Date; access=Together'),
 // 13 availability
 av:AV(),av_house:AV('','status=Available'),av_stat:AV(),av_work:AV('','status=Busy; days=Weekdays'),av_study:AV('','status=Busy; days=Weekdays'),av_rest:AV('','status=Unavailable'),
 av_prot:AV('','protect=Yes; status=Unavailable'),av_dnd:AV('','status=Unavailable'),av_tmp:AV('until:Until:date,reason:Reason','status=Unavailable'),av_vac:AV('until:Back on:date','status=Unavailable'),
 av_win:x(`${W},day:Day,from:From:time,to:To:time`,'dl=From; access=Together'),
 av_meet:x(`purpose:Purpose,who:Needed:text,length:Minutes needed:number,found:Time found`,'dl=Date; access=Together'),
 av_all:x(`day:Day,window:Window,note2:Note`,'dl=Date; access=Together'),
 av_poll:x(`question:Poll question,options:Options:textarea,votes:Votes so far:textarea,stage:Status:Open/Closed`,'dl=Closes; dated=1; act=stage; access=Together'),
 av_tz:x(`${W},zone:Time zone,note2:Note`,'dl=Set; access=Together'),
 av_asg:x(`task:Responsibility,${W},slot:When they are free`,'dl=Date; access=Together'),
 av_priv:x(`${W},share:Share:Free or busy only/Details with parents/Nothing`,'dl=Set; access=Together'),
 // 14 transport
 tp:TP(),tp_work:TP('','repeat=Daily'),tp_med:TP('visit:For appointment'),tp_ch:TP('','repeat=Weekly'),tp_act:TP('activity:Activity','repeat=Weekly'),
 tp_veh:x(`vehicle:Vehicle,${W},from:From:time,to:To:time,purpose:Purpose,stage:Status:Requested/Approved/Declined`,'dl=Date; dated=1; act=stage; xk=event; access=Together'),
 tp_drv:TP(),tp_car:TP('carpool:Carpool with'),tp_pub:x(`${W},route:Route,time:Leaves:time,mins:Journey minutes:number,fare:Fare:money`,'dl=Date; dated=1; access=Together'),
 tp_air:TP('airport:Airport,flight:Flight'),tp_book:x(`service:Service,${W},provider:Provider,ref:Booking reference,cost:Cost:money,stage:Status:Requested/Booked/Done`,'dl=Date; dated=1; act=stage; xk=event; access=Together'),
 tp_avail:x(`vehicle:Vehicle,state:State:Available/In use/Servicing,note2:Note`,'dl=Date; access=Together'),
 tp_dur:x(`route:Route,mins:Usual minutes:number,peak:Peak minutes:number`,'dl=Added; access=Together'),
 tp_dep:x(`event:Event,mins:Journey minutes:number,buffer:Buffer minutes:number,arrive:Arrive by:time,leave:Leave by:time`,'dl=Date; dated=1; access=Together'),
 tp_buf:x(`rule:Buffer rule,minutes:Minutes:number,applies:Applies to`,'dl=Set; access=Together'),
 tp_loc:x(`place:Place,address:Address,kind:Kind:Home/School/Work/Church/Clinic/Airport/Other`,'dl=Added; access=Together'),
 tp_conf:x(`trip:Trip,driver:Driver:member,confirmed:Confirmed:No/Yes`,'dl=Date; dated=1; access=Together'),
 tp_back:x(`trip:Trip,backup:Backup driver:member,plan:Plan`,'dl=Date; dated=1; access=Together'),
 tp_exp:x(`${W},what:What for,amount:Amount:money,link:Finance:Count in Family Finance/Calendar only`,'dl=Date; fin=exp; fincat=Transport; access=Together'),
 tp_chg:x(`trip:Trip,change:Change,told:Who was told`,'dl=Date; access=Together'),
 // 15 family time
 ft:FT(),ft_game:FT('','repeat=Weekly'),ft_mov:FT('film:Film','repeat=Weekly'),ft_out:FT(),ft_rec:FT(),ft_hol:FT(),ft_pc:FT('child:Child:member'),ft_one:FT('child:Child:member','repeat=Monthly'),
 ft_sib:FT(),ft_cou:FT('','repeat=Weekly; protect=Yes'),ft_date:FT('','repeat=Monthly; protect=Yes'),ft_ext:FT(),ft_trad:FT('tradition:Tradition','repeat=Yearly'),ft_learn:FT(),ft_vol:FT('cause:Cause'),
 ft_ret:FT('city:Place','protect=Yes'),ft_tech:FT('','repeat=Weekly; protect=Yes'),ft_rest:FT('','repeat=Weekly; protect=Yes'),ft_int:FT(),
 ft_chk:x(`${W},with:With whom,topic:What we talked about,next:Next time`,'dl=Date; dated=1; xk=event; access=Together; repeat=Monthly'),
 ft_ovr:x(`protected:Protected time,request:Request,by:Requested by:member,approver:Approver:member,reason:Reason,stage:Status:Pending/Approved/Declined`,'dl=Date; act=stage; access=Together'),
 // 16 event planning
 ep:EP('desc:Description:textarea,kind:Kind:Birthday/Anniversary/Holiday/Reunion/Dinner party/Religious/Other,organiser:Organiser:member,stage:Status:Idea/Planning/Booked/Happening/Done/Cancelled','dated=1; act=stage; xk=event'),
 ep_cat:EP('kind:Category:Birthday/Anniversary/Holiday/Reunion/Dinner party/Religious/Other'),
 ep_dt:EP('time:Starts:time,end:Ends:time,duration:Duration','dated=1; xk=event'),ep_loc:EP('place:Location,address:Address,booked:Booked:No/Yes'),
 ep_org:EP('organiser:Organiser:member,assistant:Assisting:member'),ep_pt:EP('people:Participating family members'),
 ep_gu:x(`event:Event,guest:Guest,phone:Phone,diet:Dietary needs,rsvp:RSVP:Pending/Yes/No`,'dl=Date; access=Together'),
 ep_inv:x(`event:Event,guest:Guest,sent:Invitation sent:No/Yes,rsvp:RSVP:Pending/Yes/No/Maybe,plus:Plus guests:number`,'dl=RSVP by; dated=1; access=Together'),
 ep_chk:x(`event:Event,steps:Checklist:checklist`,'dl=Complete by; dated=1; act=task; access=Together'),
 ep_mat:EP('materials:Materials:textarea,have:Already have:textarea'),ep_dress:EP('code:Dress code,note2:Details'),
 ep_bud:EP('budget:Budget:money,spent:Spent so far:money'),
 ep_ven:EP('vendor:Vendor,service:Service,phone:Phone,quote:Quote:money'),ep_tr:EP('driver:Driver:member,plan:Transport plan'),
 ep_res:x(`event:Event,task:Responsibility,${W},stage:Status:Offered/Accepted/Done`,'dl=Due; dated=1; act=stage; access=Together'),
 ep_dl:x(`event:Event,task:Deadline,${W}`,'dl=Due; dated=1; act=task; xk=event; access=Together'),
 ep_att:EP('doc:Document,where:Where kept'),
 ep_st:EP('stage:Status:Idea/Planning/Booked/Happening/Done/Cancelled','act=stage'),
 ep_fu:x(`event:Event,task:Follow-up,${W}`,'dl=Due; dated=1; act=task; access=Together'),
 ep_fb:EP('rating:How it went:1/2/3/4/5,learned:What we learned:textarea'),
 // 17 time blocking
 tb:TB(),tb_am:TB('','block=Morning routine; time=06:30; end=07:30'),tb_pm:TB('','block=Evening routine; time=18:00; end=20:00'),tb_bed:TB('','block=Bedtime; time=20:30; end=21:00'),
 tb_sch:TB('','block=School preparation; days=Weekdays'),tb_wk:TB('','block=Work preparation; days=Weekdays'),tb_cl:TB('','block=Cleaning; repeat=Weekly'),tb_meal:TB('','block=Meal preparation'),
 tb_study:TB('','block=Study and homework; days=Weekdays'),tb_dev:TB('','block=Personal development'),tb_ex:TB('','block=Exercise'),tb_sp:TB('','block=Spiritual time'),tb_rest:TB('','block=Rest and recovery'),
 tb_adm:TB('','block=Household administration; repeat=Weekly'),tb_wkd:TB('','block=Weekend routine; days=Weekends; repeat=Weekly'),tb_sea:TB('season:Season:Dry season/Rainy season/Harvest/Festive'),
 tb_fam:TB('','block=Family block'),
 tb_tpl:x(`name:Template,days:For:Weekday/Weekend/School term/Holiday,blocks:Blocks:textarea`,'dl=Created; access=Together'),
 tb_done:x(`${W},block:Block,done:Completed:Yes/Partly/No`,'dl=Date; access=Together'),
 tb_adj:x(`${W},block:Block,from:From:date,to:Until:date,change:Temporary change`,'dl=From; access=Together'),
 // 18 responsibilities
 rs:RS(),rs_pri:RS('role:Role:Primary/Secondary'),rs_sh:RS('with:Shared with'),
 rs_rot:x(`task:Responsibility,rotation:Rotation:Weekly/Fortnightly/Monthly,order:Order,current:This turn:member`,'dl=Next turn; dated=1; act=task; access=Together'),
 rs_acc:RS('accepted:Accepted:No/Yes'),rs_dl:RS(),rs_bk:RS(),rs_re:x(`task:Responsibility,from:From:member,to:To:member,reason:Reason`,'dl=Date; access=Together'),
 rs_ho:x(`task:Responsibility,from:From:member,to:To:member,notes2:Handover notes`,'dl=Date; access=Together'),
 rs_done:RS('done:Done on:date','stage=Done'),rs_out:RS(),rs_hist:x(`task:Responsibility,${W},outcome:Outcome:Done on time/Done late/Handed over/Not done`,'dl=Date; access=Together'),
 rs_wl:x(`${W},hours:Hours this week:number,note2:Note`,'dl=Week of; access=Together'),
 rs_age:RS('minage:Suitable from age:number'),rs_hh:RS('chore:Household task'),
 // 19 assistant (suggestions are worked out from your records; people decide)
 ai:x(`topic:Topic,for:For,suggestion:Suggestion:textarea,basis:Based on,stage:Status:Suggested/Accepted/Dismissed`,'dl=Date; act=stage; access=Together'),
 ai_find:x(`purpose:Purpose,people:People,suggestion:Time found,stage:Status:Suggested/Accepted/Dismissed`,'dl=Date; act=stage; access=Together'),
 ai_pref:x(`${W},likes:Prefers,avoid:Avoids`,'dl=Set; access=Together'),
 ai_nl:x(`text:Typed request,result:What was understood,stage:Status:Drafted/Created/Dismissed`,'dl=Date; act=stage; access=Together'),
 ai_set:x(`feature:Assistant feature,state:State:On/Off,who:For:member`,'dl=Set; access=Together')
}
for(const k of ['ai_plan','ai_conf','ai_best','ai_trip','ai_load','ai_rtn','ai_prot','ai_cel','ai_rem','ai_asg','ai_cong','ai_sub','ai_week','ai_seas','ai_fu'])RAW[k]=RAW.ai
export const CFORMS=Object.fromEntries(Object.entries(RAW).map(([k,v])=>['c_'+k,v]))
const f=(n,k)=>[n,'c_'+k]
// [title, prompt, view, default visibility, features]
export const CAL=[
['Shared Family Calendar','Sunday family lunch','c-shared','Together',[f('Centralised calendar for the entire household','ev'),f('Daily, weekly, monthly and annual calendar views','c_view'),f('Agenda and chronological timeline views','c_view2'),f('Colour-coded events by family member and category','c_colour'),f('Multiple family members assigned to a single event','ev_multi'),f('Household-wide announcements and important dates','c_ann'),f('Public, shared and restricted family events','ev_vis'),f('Calendar search and advanced filtering','c_search'),f('Create, edit, duplicate, reschedule and cancel events','ev_edit'),f('Synchronisation across authorised family members’ devices','c_sync'),f('Real-time calendar updates','c_rt'),f('Printable and downloadable family calendars','c_print')]],
['Individual Calendars','Kunle’s chess club','c-personal','Together',[f('Personal appointments','pe'),f('Individual commitments','pe_com'),f('Daily activities and routines','pe_rtn'),f('Personal goals and milestones','pe_goal'),f('Educational commitments','pe_edu'),f('Professional commitments','pe_pro'),f('Personal reminders','pe_rem'),f('Individual availability','pe_av'),f('Private and shared calendar entries','pe_priv'),f('Personal calendar customisation','c_pref'),f('Selective sharing of individual events','c_share'),f('Ability to display availability without revealing private event details','c_busy')]],
['Birthdays, Anniversaries and Special Occasions','Amara’s birthday','c-special','Together',[f('Family members’ birthdays','bd'),f('Wedding anniversaries','an'),f('Extended family birthdays','bd_ext'),f('Significant family milestones','ms'),f('Graduation anniversaries','gr'),f('Family commemorative dates','cm'),f('Spiritual milestones','sm'),f('Memorial and remembrance dates','mem'),f('Annual recurring celebrations','ce'),f('Birthday countdowns','cd'),f('Age and anniversary calculations','ag'),f('Celebration planning','cp'),f('Gift planning and tracking','gf'),f('Celebration budget allocation','cb'),f('Guest lists and invitations','gl'),f('Advance preparation reminders','pr'),f('Historical records of family celebrations','hs')]],
['School and Educational Scheduling','Kunle’s end of term exam','c-school','Together',[f('School academic calendars','sc_cal'),f('School opening and closing dates','sc_term'),f('Class schedules and timetables','sc_tt'),f('Examination schedules','sc_exam'),f('Assignment and project deadlines','sc_hw'),f('Parent-teacher conferences','sc_ptc'),f('School excursions','sc_trip'),f('School performances and ceremonies','sc_perf'),f('Sports and extracurricular activities','sc_act'),f('School holidays and breaks','sc_hol'),f('School admission deadlines','sc_adm'),f('Tuition and school fee payment deadlines','sc_fee'),f('Tutoring and supplementary learning schedules','sc_tut'),f('School pickup and drop-off schedules','sc_pick'),f('Graduation ceremonies','sc_grad'),f('Educational event reminders','sc_rem')]],
['Work and Professional Scheduling','Dami’s site visit','c-work','Together',[f('Individual work schedules','wk'),f('Working hours and shift schedules','wk_shift'),f('Business meetings','wk_mtg'),f('Remote working days','wk_rem'),f('Office attendance schedules','wk_off'),f('Business trips','wk_trip'),f('Professional examinations','wk_exam'),f('Conferences and networking events','wk_conf'),f('Professional development activities','wk_pd'),f('Annual leave schedules','wk_leave'),f('Work-related deadlines','wk_dl'),f('Employment commitments','wk_emp'),f('Professional availability','wk_av'),f('Return-to-work dates','wk_ret'),f('Coordination of work schedules with household responsibilities','wk_co')]],
['Medical and Healthcare Scheduling','Dentist for Amara','c-medical','Together',[f('Medical appointments','md'),f('Dental appointments','md_den'),f('Eye examinations','md_eye'),f('Specialist consultations','md_spec'),f('Therapy and counselling sessions','md_ther'),f('Vaccination appointments','md_vax'),f('Preventive health screenings','md_scr'),f('Annual medical examinations','md_ann'),f('Medication schedules','md_med'),f('Pregnancy and antenatal appointments','md_ante'),f('Postnatal appointments','md_post'),f('Elderly care appointments','md_eld'),f('Laboratory tests','md_lab'),f('Medical follow-up appointments','md_fu'),f('Treatment schedules','md_tx'),f('Healthcare transportation arrangements','md_tp'),f('Appointment preparation reminders','md_prep')]],
['Family Meetings and Governance','Sunday family council','c-meetings','Together',[f('Regular family meetings','mt'),f('Household planning meetings','mt_hh'),f('Family financial review meetings','mt_fin'),f('Family vision and goal-setting sessions','mt_vis'),f('Family decision-making meetings','mt_dec'),f('Parent-only meetings','mt_par'),f('Parent-child meetings','mt_pc'),f('Extended family meetings','mt_ext'),f('Annual family reviews','mt_yr'),f('Family retreat planning meetings','mt_ret'),f('Meeting agendas','mt_ag'),f('Participant assignments','mt_pt'),f('Meeting preparation reminders','mt_pr'),f('Meeting minutes','mt_min'),f('Decisions and resolutions','mt_dc'),f('Action items and assigned responsibilities','mt_ac'),f('Follow-up meeting scheduling','mt_fu'),f('Attendance tracking','mt_at')]],
['Spiritual and Religious Scheduling','Family devotion at 6:30','c-spiritual','Together',[f('Daily family devotion schedules','sp'),f('Individual devotion schedules','sp_ind'),f('Family prayer meetings','sp_pm'),f('Bible study sessions','sp_bs'),f('Church services','sp_ch'),f('Midweek fellowship meetings','sp_mid'),f('Religious conferences','sp_conf'),f('Spiritual retreats','sp_ret'),f('Family fasting schedules','sp_fast'),f('Prayer and intercession schedules','sp_int'),f('Religious celebrations','sp_cel'),f('Ministry commitments','sp_min'),f('Evangelism and outreach activities','sp_ev'),f('Spiritual mentorship sessions','sp_men'),f('Family thanksgiving gatherings','sp_thx'),f('Spiritual development milestones','sp_ms'),f('Special seasons of prayer and consecration','sp_sea')]],
['Holidays, Vacations and Travel','Christmas in Ibadan','c-travel','Together',[f('National and public holidays','hl'),f('Religious holidays','hl_rel'),f('School holidays','hl_sch'),f('Family vacations','tr_fam'),f('Individual vacations','tr_ind'),f('Family retreats','tr_ret'),f('Weekend getaways','tr_wk'),f('Extended family visits','tr_ext'),f('Domestic and international travel','tr'),f('Departure and arrival schedules','tr_dep'),f('Flight and transportation details','tr_fl'),f('Accommodation check-in and check-out dates','tr_acc'),f('Travel itineraries','tr_it'),f('Passport and visa appointment dates','tr_doc'),f('Travel preparation timelines','tr_prep'),f('Packing deadlines','tr_pack'),f('Travel-related payment deadlines','tr_pay'),f('Emergency travel contacts','tr_emg'),f('Vacation countdowns','tr_cd'),f('Return-home reminders','tr_home'),f('Coordination of household responsibilities during travel','tr_hh')]],
['Appointment and Event Reminders','Remind Dami about the dentist','c-reminders','Together',[f('Customisable event reminders','rm'),f('Multiple reminders for a single event','rm_multi'),f('Advance notifications','rm_adv'),f('Same-day notifications','rm_same'),f('Departure reminders','rm_dep'),f('Preparation reminders','rm_prep'),f('Payment deadline reminders','rm_pay'),f('Document submission reminders','rm_doc'),f('Follow-up reminders','rm_fu'),f('Location-based reminders where enabled','rm_loc'),f('Reminders assigned to specific family members','rm_ass'),f('Reminder acknowledgement','rm_ack'),f('Snooze and reschedule functionality','rm_snz'),f('Escalation of important unacknowledged reminders','rm_esc'),f('In-app, email and push notifications','rm_ch'),f('Personal notification preferences','rm_pref'),f('Daily and weekly calendar summaries','rm_sum')]],
['Recurring Events and Routines','Weekly bin night','c-recurring','Together',[f('Daily recurring events','rc'),f('Weekly recurring events','rc_w'),f('Monthly recurring events','rc_m'),f('Quarterly recurring events','rc_q'),f('Annual recurring events','rc_y'),f('Custom recurrence patterns','rc_c'),f('Household cleaning schedules','rc_clean'),f('Family devotion routines','rc_dev'),f('Meal schedules','rc_meal'),f('Exercise routines','rc_ex'),f('Study schedules','rc_study'),f('Family meeting routines','rc_mtg'),f('Regular household maintenance','rc_maint'),f('Recurring financial obligations','rc_fin'),f('Regular healthcare appointments','rc_hc'),f('Recurring family bonding activities','rc_bond'),f('School-term-specific routines','rc_term'),f('Seasonal schedules','rc_sea'),f('Temporary suspension of recurring events','rc_susp'),f('Editing individual occurrences without changing the entire series','rc_occ'),f('Automatic recurrence end dates','rc_end')]],
['Scheduling Conflict Detection and Resolution','Two places at once','c-conflicts','Together',[f('Automatic detection of overlapping events','cf_ov'),f('Identification of conflicting family commitments','cf'),f('Detection of double-booked family members','cf_db'),f('Transportation scheduling conflicts','cf_tp'),f('Parent and child scheduling conflicts','cf_pc'),f('Conflicts between work and household responsibilities','cf_wh'),f('Detection of insufficient travel time between appointments','cf_tt'),f('Detection of inadequate preparation time','cf_pr'),f('Identification of excessively congested schedules','cf_cg'),f('Priority-based conflict alerts','cf_rule'),f('Alternative date and time suggestions','cf_alt'),f('Identification of available substitute family members','cf_sub'),f('Rescheduling recommendations','cf_rec'),f('Conflict resolution tracking','cf_track'),f('Notification of affected family members following schedule changes','cf_note')]],
['Family Availability Management','When are we all free?','c-availability','Together',[f('Individual availability calendars','av'),f('Household-wide availability overview','av_house'),f('Available, busy, tentative and unavailable statuses','av_stat'),f('Working hours and non-working hours','av_work'),f('School and study hours','av_study'),f('Personal rest periods','av_rest'),f('Protected family time','av_prot'),f('Do-not-disturb periods','av_dnd'),f('Temporary unavailability','av_tmp'),f('Vacation availability','av_vac'),f('Shared availability windows','av_win'),f('Identification of suitable meeting times','av_meet'),f('Identification of periods when all family members are available','av_all'),f('Availability polls','av_poll'),f('Time-zone-aware availability','av_tz'),f('Availability-based responsibility assignments','av_asg'),f('Privacy-controlled availability sharing','av_priv')]],
['Transportation and Mobility Scheduling','School run','c-transport','Together',[f('School pickup and drop-off schedules','tp'),f('Work transportation schedules','tp_work'),f('Medical appointment transportation','tp_med'),f('Church and religious activity transportation','tp_ch'),f('Extracurricular activity transportation','tp_act'),f('Family vehicle reservations','tp_veh'),f('Driver assignments','tp_drv'),f('Carpool arrangements','tp_car'),f('Public transportation schedules','tp_pub'),f('Airport pickup and drop-off arrangements','tp_air'),f('Transportation service bookings','tp_book'),f('Vehicle availability','tp_avail'),f('Estimated journey durations','tp_dur'),f('Departure time calculations','tp_dep'),f('Travel buffer periods','tp_buf'),f('Pickup and drop-off locations','tp_loc'),f('Transportation responsibility confirmation','tp_conf'),f('Backup transportation arrangements','tp_back'),f('Transportation expenditure tracking','tp_exp'),f('Notifications when transportation arrangements change','tp_chg')]],
['Intentional Family Time Planning','Friday game night','c-familytime','Together',[f('Family dining schedules','ft'),f('Family game nights','ft_game'),f('Family movie nights','ft_mov'),f('Family outings','ft_out'),f('Family recreation','ft_rec'),f('Family holidays','ft_hol'),f('Parent-child bonding activities','ft_pc'),f('One-on-one time with each child','ft_one'),f('Sibling bonding activities','ft_sib'),f('Marriage and couple time','ft_cou'),f('Date nights','ft_date'),f('Extended family visits','ft_ext'),f('Family traditions','ft_trad'),f('Shared learning activities','ft_learn'),f('Family volunteering','ft_vol'),f('Family spiritual retreats','ft_ret'),f('Technology-free family time','ft_tech'),f('Family rest days','ft_rest'),f('Intergenerational bonding activities','ft_int'),f('Regular family relationship check-ins','ft_chk'),f('Approval to override protected family time','ft_ovr')]],
['Event Planning and Coordination','Amara’s birthday party','c-events','Together',[f('Event name and description','ep'),f('Event category','ep_cat'),f('Event date and duration','ep_dt'),f('Event location','ep_loc'),f('Event organiser','ep_org'),f('Participating family members','ep_pt'),f('External guests','ep_gu'),f('Invitations and RSVP management','ep_inv'),f('Event preparation checklists','ep_chk'),f('Required materials and resources','ep_mat'),f('Dress codes','ep_dress'),f('Event budgets','ep_bud'),f('Vendor and service provider information','ep_ven'),f('Transportation arrangements','ep_tr'),f('Event responsibilities','ep_res'),f('Preparation deadlines','ep_dl'),f('Event attachments and supporting documents','ep_att'),f('Event status tracking','ep_st'),f('Post-event follow-up activities','ep_fu'),f('Event feedback and reflections','ep_fb')]],
['Time Blocking and Household Routine Management','School morning routine','c-routines','Together',[f('Morning routines','tb_am'),f('Evening routines','tb_pm'),f('Bedtime schedules','tb_bed'),f('School preparation routines','tb_sch'),f('Work preparation routines','tb_wk'),f('Household cleaning periods','tb_cl'),f('Meal preparation periods','tb_meal'),f('Study and homework periods','tb_study'),f('Personal development periods','tb_dev'),f('Exercise and wellness periods','tb_ex'),f('Spiritual development periods','tb_sp'),f('Rest and recovery periods','tb_rest'),f('Household administration periods','tb_adm'),f('Weekend routines','tb_wkd'),f('Seasonal routines','tb_sea'),f('Individual time-blocking schedules','tb'),f('Family-wide time-blocking schedules','tb_fam'),f('Reusable routine templates','tb_tpl'),f('Routine completion tracking','tb_done'),f('Temporary routine adjustments','tb_adj')]],
['Responsibility Assignment and Scheduling','Who is bringing the cake?','c-duties','Together',[f('Assignment of event-related responsibilities','rs'),f('Primary and secondary responsibility holders','rs_pri'),f('Shared responsibilities','rs_sh'),f('Rotational household responsibilities','rs_rot'),f('Responsibility acceptance and confirmation','rs_acc'),f('Responsibility deadlines','rs_dl'),f('Backup responsibility holders','rs_bk'),f('Responsibility reassignment','rs_re'),f('Responsibility handover','rs_ho'),f('Completion tracking','rs_done'),f('Outstanding responsibility alerts','rs_out'),f('Responsibility history','rs_hist'),f('Workload visibility across family members','rs_wl'),f('Age-appropriate assignments for children','rs_age'),f('Coordination between scheduled events and household tasks','rs_hh')]],
['Intelligent Scheduling Assistant','Find a time for the family','c-assistant','Together',[f('Suggested family meeting times','ai_find'),f('Personalised scheduling suggestions','ai_plan'),f('Conflict resolution suggestions','ai_conf'),f('Best-time suggestions for new events','ai_best'),f('Departure time and travel buffer suggestions','ai_trip'),f('Workload balancing suggestions','ai_load'),f('Routine optimisation suggestions','ai_rtn'),f('Protected family time suggestions','ai_prot'),f('Celebration preparation suggestions','ai_cel'),f('Reminder timing suggestions','ai_rem'),f('Availability-based assignment suggestions','ai_asg'),f('Congested schedule warnings','ai_cong'),f('Substitute driver and helper suggestions','ai_sub'),f('Weekly planning summary','ai_week'),f('Seasonal planning prompts','ai_seas'),f('Suggested follow-ups','ai_fu'),f('Typed event requests','ai_nl'),f('Scheduling preferences','ai_pref'),f('Assistant settings','ai_set')]],
['Family Calendar and Scheduling Dashboard','Today in our family','c-dashboard','Together',['Today’s family schedule','This week at a glance','Upcoming birthdays and special occasions','School events and deadlines','Work and professional commitments','Medical and healthcare appointments','Family meetings and decisions','Spiritual and religious activities','Travel and holidays','Reminders awaiting acknowledgement','Recurring routines today','Scheduling conflicts needing attention','Family availability overview','Transportation assignments','Protected family time','Events being planned','Outstanding responsibilities','Household-wide announcements','Daily and weekly summaries','Calendar reports and exports'].map(n=>f(n,'dash'))]
]
