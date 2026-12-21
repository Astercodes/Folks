// Family Safety and Security: every feature has its own form (prefix y_).
// No passwords, alarm codes, lock codes or key details are stored. Forms only record who holds what and its status.
const W='who:Responsible:member',NOTE='notes:Notes:textarea'
const SEV='Low/Medium/High/Critical',RPT='Once/Weekly/Monthly/Quarterly/Yearly'
const j=(a,o)=>`f=${a.filter(Boolean).join(',')}; ${o}`
const sfx=o=>o?'; '+o:''
// information record
const rec=(e,o)=>j([W,e,NOTE],`dl=Date; access=Together${sfx(o)}`)
// contact entry (no responsible person)
const con=(e,o)=>j(['name:Name','org:Organisation',e,'phone:Phone','alt:Alternative phone','address:Address','avail:Available:24 hours/Office hours/On call','notes:Notes:textarea'],`dl=Verified; access=Together${sfx(o)}`)
// checklist task
const tsk=(e,o)=>j([W,e,'steps:Checklist:checklist',NOTE],`dl=Due; dated=1; act=task; access=Together${sfx(o)}`)
// status workflow
const stg=(e,vals,o)=>j([W,e,'stage:Status:'+vals,NOTE],`dl=Date; act=stage; access=Together${sfx(o)}`)
// scheduled event with status
const ev=(e,vals,o)=>j([W,e,'time:Starts:time','place:Where','repeat:Repeats:'+RPT,'stage:Status:'+vals,NOTE],`dl=Date; dated=1; act=stage; xk=event; etype=Family; access=Together${sfx(o)}`)
// inspection
const INS='Scheduled/Passed/Needs attention/Failed'
const insp=(e,o)=>j([W,e,'by:Inspector','repeat:Repeats:'+RPT,'stage:Result:'+INS,NOTE],`dl=Inspection date; dated=1; act=stage; xk=event; etype=Family; access=Together${sfx(o)}`)
// stock or equipment item
const inv=(e,o)=>j([W,'item:Item','where:Stored at',e,'qty:Quantity:number','min:Minimum needed:number','expiry:Expires or replace by:date','stage:Condition:Ready/Needs service/Replace/Missing',NOTE],`dl=Checked; access=Together${sfx(o)}`)
// incident
const inc=(e,o)=>j([W,'time:Time:time','place:Location','severity:Severity:'+SEV,e,'what:What happened:textarea','reported:Reported to authorities:No/Yes/Not needed','stage:Status:Reported/Responding/Investigating/Resolved/Closed',NOTE],`dl=Happened; act=stage; access=Private; conf=1${sfx(o)}`)
const cf='conf=1'
const RAW={
 dash:'f=period:Period,kind:Report:Summary/Weekly/Monthly/Annual/Custom,format:Format:On screen/PDF/Excel/CSV; dl=Date; access=Together',
 // 1 emergency response planning
 plan:j([W,'incident:Plan for','scope:Covers:Whole household/Home only/Away from home','review:Next review due:date','steps:Plan steps:checklist',NOTE],'dl=Adopted; act=task; access=Together'),
 procedure:j([W,'incident:Incident type:Fire/Flood/Medical emergency/Break-in/Power outage/Severe weather/Missing person/Other','steps:Procedure:checklist',NOTE],'dl=Reviewed; act=task; access=Together'),
 resp:rec('person:Person:member,role:Emergency role,tasks:What they do,backup:Backup person:member'),
 meeting:rec('place:Meeting point,kind:Type:Near home/Neighbourhood/Out of area,address:Address,suitable:Suitable for:Everyone/Adults only'),
 reunion:rec('situation:Situation,first:First step,fallback:If that fails,coordinator:Coordinator:member'),
 shelter:rec('place:Shelter,kind:Type:Relative/Public shelter/Community centre/Hotel/Place of worship,address:Address,capacity:Capacity:number,contact:Contact,phone:Phone,confirmed:Arrangement confirmed:No/Yes'),
 altaccom:stg('place:Place,host:Host,nights:Nights available:number,cost:Cost per night:money','Agreed/Needs confirming/Unavailable','dl=Agreed'),
 echeck:tsk('name:Checklist'),
 drill:ev('scenario:Drill,kind:Type:Fire/Flood/Medical/Intruder/Earthquake/Evacuation,duration:Minutes:number','Scheduled/Done/Postponed/Cancelled','dl=Drill date'),
 planreview:stg('plan:Plan,review:Review due:date','Due/Reviewed/Updated','dl=Review due; dated=1; xk=event; etype=Family'),
 // 2 contact directory
 ec_family:con('member:Family member:member,relation:Relationship'),ec_police:con('station:Station or unit'),ec_fire:con('station:Station'),ec_ambulance:con('service:Service'),
 ec_hospital:con('dept:Department or provider,kind:Type:Hospital/Clinic/Pharmacy/Family doctor/Specialist'),ec_poison:con('service:Service'),ec_neighbour:con('relation:Relationship,distance:Distance'),
 ec_school:con('school:School,child:Child:member'),ec_security:con('service:Service,response:Response time'),ec_utility:con('utility:Utility:Electricity/Gas/Water/Internet/Waste'),
 ec_embassy:con('country:Country,kind:Type:Embassy/Consulate'),
 ec_member:j(['person:Family member:member','primary:Primary contact','pphone:Primary phone','secondary:Secondary contact','sphone:Secondary phone',NOTE],'dl=Verified; access=Together'),
 // 3 home security (parents only)
 hs_assess:stg('property:Property:Family home/Ibadan flat,score:Score out of 10:number,findings:Findings','Scheduled/Done','dl=Assessment date; '+cf),
 hs_checklist:tsk('name:Checklist',cf),
 hs_doorwin:insp('door:Doors and windows checked',cf),
 hs_alarm:stg('system:System,provider:Provider,zones:Zones:number,installed:Installed:date,tested:Last tested:date','Working/Needs service/Faulty',cf+'; dl=Recorded'),
 hs_cctv:stg('camera:Camera,where:Where it points,recording:Recording:Continuous/Motion only/Off,days:Days kept:number','Working/Offline/Faulty',cf+'; dl=Recorded'),
 hs_light:insp('area:Area lit',cf),hs_perimeter:insp('boundary:Boundary section',cf),
 hs_maint:ev('equipment:Equipment,provider:Provider','Scheduled/Done/Postponed',cf),
 hs_provider:rec('provider:Provider,service:Service,phone:Phone,contract:Contract ends:date,cost:Monthly cost:money',cf+'; dl=Since'),
 hs_vuln:stg('where:Where,issue:Vulnerability,severity:Severity:'+SEV,'Open/Planned/Fixed/Accepted',cf+'; dl=Found'),
 hs_plan:stg('improvement:Improvement,cost:Cost:money,target:Target date:date','Proposed/Approved/In progress/Done',cf+'; dl=Proposed; fin=exp; fincat=Other; finwhen=stage:Done; fkind=Security improvement'),
 hs_sub:stg('service:Service,cost:Cost:money,renews:Renews on:date','Active/Renewal due/Renewed/Cancelled',cf+'; dl=Renews; dated=1; xk=event; etype=Family; fin=exp; fincat=Other; finwhen=stage:Renewed; fkind=Security subscription'),
 // 4 visitors
 vi_reg:stg('visitor:Visitor,host:Hosting family member:member,expecting:Expected time:time','Expected/Cancelled/Arrived','dl=Expected on; dated=1; xk=event; etype=Family'),
 vi_contact:rec('visitor:Visitor,phone:Phone,org:Organisation,consent:Details kept with consent:Yes/No,keepuntil:Delete after:date','dl=Added'),
 vi_purpose:rec('visitor:Visitor,purpose:Purpose:Social/Family/Delivery/Maintenance/Childcare/Business/Other,details:Details'),
 vi_host:rec('visitor:Visitor,host:Hosting family member:member,duty:What the host does'),
 vi_log:stg('visitor:Visitor,host:Hosting family member:member,arrived:Arrived:time,left:Left:time','On site/Departed','dl=Visit date'),
 vi_approve:stg('visitor:Visitor,host:Hosting family member:member,reason:Reason','Requested/Approved/Declined','dl=Requested'),
 vi_access:stg('visitor:Visitor,areas:Areas allowed,until:Until:date','Active/Expired/Revoked','dl=Granted'),
 vi_contractor:stg('company:Company,worker:Worker,work:Work to do,time:Starts:time,escorted:Escorted:Yes/No','Booked/Arrived/Done/Cancelled','dl=Visit date; dated=1; xk=event; etype=Family'),
 vi_recurring:ev('visitor:Visitor,purpose:Purpose,until:Until:date','Active/Paused/Ended','dl=Next visit'),
 vi_instr:rec('guest:Guest or group,instructions:Instructions:textarea,parking:Parking,arrival:Where to arrive','dl=Written'),
 vi_incident:stg('visitor:Visitor,what:What happened,severity:Severity:'+SEV,'Reported/Investigating/Resolved',cf+'; dl=Happened; access=Private'),
 // 5 home access (parents only; no credentials)
 ac_dir:stg('person:Person,relation:Relationship:Family/Staff/Relative/Contractor/Neighbour,level:Access:Full/Daytime/Specific areas/Escorted only','Active/Suspended/Revoked',cf+'; dl=Since'),
 ac_keys:stg('keyfor:Key for,holder:Held by,copies:Copies:number','Issued/Returned/Lost',cf+'; dl=Issued'),
 ac_cards:stg('cardfor:Card for,holder:Held by','Issued/Returned/Lost/Deactivated',cf+'; dl=Issued'),
 ac_smart:stg('lock:Lock,where:Door,brand:Brand,users:Authorised users:number,battery:Battery:Good/Low/Replace','Working/Needs service/Offline',cf+'; dl=Checked'),
 ac_temp:stg('person:Person,areas:Areas,until:Until:date','Active/Expired/Revoked',cf+'; dl=Granted'),
 ac_staff:stg('staff:Staff member,days:Days,hours:Hours,areas:Areas','Active/Suspended/Revoked',cf+'; dl=Since'),
 ac_guest:stg('guest:Guest,stay:Stay:Day visit/Overnight/Extended,areas:Areas','Arranged/Active/Ended',cf+'; dl=Arrival'),
 ac_property:stg('property:Property:Family home/Ibadan flat,person:Person,level:Access:Full/Daytime/Specific areas/Escorted only','Active/Suspended/Revoked',cf+'; dl=Since'),
 ac_lost:stg('item:Item lost,lastseen:Last seen,severity:Severity:'+SEV,'Reported/Replaced/Rekeyed/Closed',cf+'; dl=Lost on'),
 ac_revoke:stg('person:Person,item:Access removed,reason:Reason','Requested/Completed',cf+'; dl=Date'),
 ac_history:rec('person:Person,action:Action:Entered/Left/Denied/Unlocked,door:Door,source:Source:Smart lock/Gate log/Manual',cf+'; dl=When'),
 ac_review:ev('scope:Scope,findings:Findings','Scheduled/Done/Postponed',cf),
 // 6 fire
 fs_assess:stg('property:Property:Family home/Ibadan flat,score:Score out of 10:number,findings:Findings','Scheduled/Done','dl=Assessment date'),
 fs_smoke:inv('location:Location,tested:Last tested:date,battery:Battery changed:date'),fs_co:inv('location:Location,tested:Last tested:date'),fs_ext:inv('kind:Type:Water/Foam/CO2/Dry powder/Fire blanket,serviced:Last serviced:date'),
 fs_insp:insp('equipment:Equipment'),
 fs_expiry:stg('item:Item,expiry:Replace by:date','Tracking/Ordered/Replaced','dl=Replace by; dated=1; xk=event; etype=Family'),
 fs_exit:stg('exit:Exit,where:Where,clear:Kept clear:Yes/No,lit:Lit at night:Yes/No','Clear/Blocked/Needs work','dl=Checked'),
 fs_evac:tsk('property:Property:Family home/Ibadan flat,route:Main route'),
 fs_assembly:rec('place:Assembly point,property:Property:Family home/Ibadan flat,distance:Distance,backup:Backup point'),
 fs_drill:ev('property:Property,minutes:Minutes taken:number','Scheduled/Done/Postponed/Cancelled','dl=Drill date'),
 fs_train:rec('person:Person:member,course:Training,provider:Provider,expires:Refresh by:date','dl=Completed'),
 fs_assist:stg('person:Person who needs help:member,need:Need,helper:Helper:member,method:Method','Planned/Rehearsed','dl=Agreed'),
 // 7 digital
 ds_assess:stg('scope:Scope:Whole family/One person/Home network,score:Score out of 10:number,findings:Findings','Scheduled/Done','dl=Assessment date'),
 ds_devices:rec('device:Device,kind:Type:Phone/Tablet/Laptop/Desktop/Games console/Smart TV/Watch,os:System,user:Used by:member'),
 ds_status:stg('device:Device,lock:Screen lock:Yes/No,encrypted:Disk encrypted:Yes/No,locator:Find-my-device on:Yes/No','Protected/Needs attention/At risk','dl=Checked'),
 ds_updates:stg('device:Device,update:Update needed,severity:Importance:Routine/Important/Urgent','Due/Updated/Skipped','dl=Due; dated=1; xk=event; etype=Family'),
 ds_av:stg('device:Device,product:Security software,expires:Subscription ends:date','Active/Expired/Not installed',''),
 ds_mfa:stg('person:Person:member,account:Account,method:Method:App/Hardware key/Text message/None','Enabled/Not enabled/Planned','access=Private; dl=Checked'),
 ds_pm:rec('person:Person:member,product:Password manager,use:In use:Yes/No/Partly,shared:Family vault:Yes/No','dl=Checked; access=Private'),
 ds_network:tsk('name:Checklist',cf),
 ds_wifi:stg('network:Network,encryption:Encryption:WPA3/WPA2/Open,guest:Guest network:Yes/No,changed:Router password changed:date','Secure/Needs attention',cf+'; dl=Reviewed'),
 ds_smart:rec('device:Device,where:Where,brand:Brand,firmware:Firmware current:Yes/No,exposed:Camera or microphone:Yes/No'),
 ds_accounts:stg('person:Person:member,accounts:Accounts reviewed:number,issues:Issues found','Scheduled/Done','access=Private; dl=Review date'),
 ds_backup:ev('what:What is backed up,where:Where,kind:Type:Cloud/External drive/Both','Scheduled/Done/Missed','dl=Next backup'),
 ds_lost:tsk('name:Procedure'),
 ds_incident:inc('device:Device or account',''),
 ds_plan:stg('improvement:Improvement,cost:Cost:money,target:Target date:date','Proposed/Approved/In progress/Done','dl=Proposed'),
 // 8 awareness
 ca_edu:stg('group:Age group:Under 8/8 to 12/13 to 17/Adults/Elders,topic:Topic,method:Method','Planned/Taught/Reviewed','dl=Session date'),
 ca_privacy:stg('group:Audience,topic:Topic,keypoints:Key points','Planned/Taught/Reviewed','dl=Session date'),
 ca_phish:stg('group:Audience,topic:Topic,keypoints:Key points','Planned/Taught/Reviewed','dl=Session date'),
 ca_social:stg('group:Audience,topic:Topic,keypoints:Key points','Planned/Taught/Reviewed','dl=Session date'),
 ca_browse:stg('group:Audience,topic:Topic,keypoints:Key points','Planned/Taught/Reviewed','dl=Session date'),
 ca_socmedia:rec('platform:Platform,rule:Family guideline,minage:Minimum age:number'),
 ca_gaming:rec('game:Game or platform,rule:Family guideline,limit:Weekly hours:number,chat:Chat allowed:Yes/No/Friends only'),
 ca_bully:rec('topic:Topic,channel:Who to tell,steps:What to do','access=Private; dl=Written'),
 ca_comm:stg('group:Audience,topic:Topic,keypoints:Key points','Planned/Taught/Reviewed','dl=Session date'),
 ca_fraud:stg('group:Audience,topic:Topic,keypoints:Key points','Planned/Taught/Reviewed','dl=Session date'),
 ca_train:ev('topic:Topic,audience:Audience,format:Format:Family talk/Video/Game/Workshop','Scheduled/Done/Postponed','dl=Session date'),
 ca_resource:rec('title2:Resource,kind:Type:Video/Book/Game/Website/Guide,audience:Audience,use:Used by','dl=Added'),
 ca_review:ev('focus:Focus,findings:Findings','Scheduled/Done/Postponed','dl=Review date'),
 // 9 identity (parents only)
 id_check:tsk('name:Checklist',cf),
 id_theft:inc('what2:Identity affected',''),
 id_lostdoc:stg('document:Document lost,person:Owner:member,where:Where lost','Reported/Replacement requested/Replaced/Closed',cf+'; dl=Lost on'),
 id_fraud:inc('amount:Amount lost:money,bank:Bank or provider',''),
 id_suspicious:stg('account:Account,what:What looked wrong,severity:Severity:'+SEV,'Reported/Investigating/Cleared/Confirmed fraud',cf+'; dl=Noticed'),
 id_credit:rec('person:Person:member,provider:Provider,plan:Plan,cost:Cost:money',cf+'; dl=Since'),
 id_freeze:stg('person:Person:member,bureau:Bureau,kind:Type:Fraud alert/Credit freeze','Not set/Active/Lifted',cf+'; dl=Updated'),
 id_compromised:tsk('account:Account type',cf),
 id_recovery:tsk('case:Case',cf),
 id_subs:stg('service:Service,cost:Cost:money,renews:Renews on:date','Active/Renewal due/Renewed/Cancelled',cf+'; dl=Renews; dated=1; xk=event; etype=Family; fin=exp; fincat=Other; finwhen=stage:Renewed; fkind=Identity protection'),
 id_resource:rec('title2:Resource,kind:Type:Guide/Video/Website/Checklist,audience:Audience',cf+'; dl=Added'),
 id_progress:stg('case:Case,done:Percent complete:number,next:Next step','Not started/In progress/Waiting on bank/Recovered',cf+'; dl=Updated'),
 // 10 disaster
 dp_assess:stg('property:Property:Family home/Ibadan flat,score:Score out of 10:number,findings:Findings','Scheduled/Done','dl=Assessment date'),
 dp_hazard:rec('hazard:Hazard:Flood/Storm/Earthquake/Wildfire/Hurricane/Winter storm/Heat/Drought/Power outage,likelihood:Likelihood:Low/Medium/High,impact:Impact:Low/Medium/High,source:Source of information','dl=Identified'),
 dp_weather:tsk('risk:Local risk:Low/Medium/High'),dp_flood:tsk('risk:Local risk:Low/Medium/High'),dp_hurricane:tsk('risk:Local risk:Not applicable/Low/Medium/High'),dp_earthquake:tsk('risk:Local risk:Not applicable/Low/Medium/High'),
 dp_wildfire:tsk('risk:Local risk:Not applicable/Low/Medium/High'),dp_winter:tsk('risk:Local risk:Not applicable/Low/Medium/High'),dp_power:tsk('risk:Local risk:Low/Medium/High'),dp_water:tsk('risk:Local risk:Low/Medium/High'),
 dp_shelter:rec('place:Shelter,address:Address,distance:Distance,capacity:Capacity:number,official:Officially designated:Yes/No'),
 dp_evac:rec('hazard:For hazard,route:Route,destination:Destination,leave:Leave when,transport:Transport'),
 dp_continuity:tsk('area:Area:Income/Health/School/Home/Pets/Communication'),dp_checklist:tsk('name:Checklist'),
 dp_alerts:stg('source:Alert source,channel:Channel:SMS/App/Radio/TV/Siren,area:Area','Subscribed/Needs setup/Not available','dl=Set up'),
 // 11 travel
 tv_assess:stg('trip:Trip,score:Score out of 10:number,findings:Findings','Scheduled/Done','dl=Assessment date'),
 tv_dest:rec('destination:Destination,level:Risk level:Low/Medium/High,health:Health notes,laws:Local laws and customs,emergency:Emergency number'),
 tv_advisory:stg('destination:Destination,level:Advisory level:Normal/Exercise caution/Reconsider travel/Do not travel,source:Source,checked:Last checked:date','Monitoring/Changed/Ended','dl=Checked'),
 tv_contacts:con('trip:Trip,role:Role'),
 tv_accom:stg('trip:Trip,place:Backup accommodation,phone:Phone','Identified/Booked/Not needed','dl=Date'),
 tv_insure:rec('trip:Trip,insurer:Insurer,policy:Policy number,line:Emergency line,until:Cover ends:date'),
 tv_embassy:con('country:Country,kind:Type:Embassy/Consulate'),
 tv_check:tsk('trip:Trip'),
 tv_share:rec('trip:Trip,sharedwith:Shared with,consent:Consent given:Yes/No,until:Sharing ends:date','access=Private; dl=Shared'),
 tv_checkin:stg('traveller:Traveller:member,trip:Trip,kind:Check-in:Arrival/Departure,consent:Traveller agreed:Yes/No','Expected/Checked in/Missed','dl=Expected; dated=1; xk=event; etype=Travel'),
 tv_lostdoc:tsk('trip:Trip'),tv_medical:rec('trip:Trip,clinic:Nearest clinic,phone:Phone,insurer:Insurer line,conditions:Conditions to note'),
 tv_return:rec('trip:Trip,plan:Plan,cost:Estimated cost:money,who2:Who decides'),
 tv_incident:inc('trip:Trip',''),
 // 12 child and vulnerable
 cv_proof:tsk('where:Area',''),cv_hazard:stg('where:Where,hazard:Hazard,severity:Severity:'+SEV,'Open/Fixing/Fixed','dl=Found'),
 cv_pickup:stg('child:Child:member,person:Authorised person,relation:Relationship,phone:Phone,verified:Identity check agreed:Yes/No','Authorised/Suspended/Removed','dl=Authorised'),
 cv_safeguard:tsk('name:Procedure',cf),cv_missing:tsk('name:Plan',cf),
 cv_elder:insp('person:Person:member'),cv_fall:tsk('person:Person:member'),
 cv_disability:rec('person:Person:member,need:Need,arrangement:Arrangement,helper:Helper:member'),cv_assist:rec('person:Person:member,need:Assistance needed,equipment:Equipment,helper:Helper:member'),
 cv_caregiver:rec('person:For:member,caregiver:Caregiver,instructions:Instructions:textarea'),
 cv_edu:stg('child:Child:member,topic:Topic,method:Method','Planned/Taught/Reviewed','dl=Session date'),
 cv_concern:stg('about:About:member,concern:Concern,severity:Severity:'+SEV,'Reported/Under review/Escalated/Resolved',cf+'; dl=Raised; access=Private'),
 // 13 incidents (parents only)
 in_phys:inc('where2:Area'),in_unauth:inc('who2:Who was involved'),in_theft:inc('item:Item lost,value:Value:money'),in_suspect:inc('seen:What was seen'),in_accident:inc('injured:Who was hurt'),
 in_digital:inc('device:Device or account'),in_idfraud:inc('amount:Amount:money'),in_safeguard:inc('about:About:member'),
 in_when:rec('incident:Incident,time:Time:time,place:Location,property:Property:Family home/Ibadan flat/Elsewhere',cf+'; dl=Happened'),
 in_sev:rec('incident:Incident,level:Severity level:'+SEV+',reason:Why this level,classified:Classified by:member',cf+'; dl=Classified'),
 in_evidence:rec('incident:Incident,what:Photo or document,kept:Where it is kept',cf+'; dl=Added'),
 in_response:stg('incident:Incident,action:Action taken,by:Done by:member','Planned/Done',cf+'; dl=Date'),
 in_followup:stg('incident:Incident,task:Task,owner:Assigned to:member','Open/Done',cf+'; dl=Due; dated=1; xk=event; etype=Family'),
 in_authority:stg('incident:Incident,authority:Authority,ref:Reference','To report/Reported/Acknowledged',cf+'; dl=Reported'),
 in_cpa:stg('incident:Incident,action:Action,kind:Type:Corrective/Preventive,owner:Assigned to:member','Planned/In progress/Done',cf+'; dl=Due; dated=1; xk=event; etype=Family'),
 in_resolve:stg('incident:Incident,outcome:Outcome,lesson:Lesson learned','Open/Resolved/Closed',cf+'; dl=Resolved'),
 in_history:rec('incident:Incident,year:Year,summary:Summary',cf+'; dl=Happened'),
 // 14 communication
 cm_notify:stg('channel:Channel,audience:Who is reached,tested:Last tested:date','Active/Needs testing/Disabled','dl=Set up'),
 cm_broadcast:stg('message:Message,audience:Audience,kind:Type:Test/Real/Drill','Draft/Sent','dl=Date'),
 cm_coord:rec('coordinator:Coordinator:member,backup:Backup:member,area:Responsible for'),
 cm_channels:rec('purpose:Purpose,primary:Primary channel,alt:Alternative channel,tested:Last tested:date'),
 cm_tree:rec('caller:Calls:member,first:First contact:member,second:Second contact:member'),
 cm_checkin:stg('person:Person:member,place:Where,message:Message','Safe/Needs assistance/Unconfirmed','dl=Checked in'),
 cm_status:stg('event:Event,person:Person:member,since:Since','Safe/Needs assistance/Unconfirmed','dl=Updated'),
 cm_ack:stg('message:Message,person:Person:member','Sent/Acknowledged','dl=Sent'),
 cm_meetnotice:stg('point:Meeting point,message:Message','Draft/Sent','dl=Date'),
 cm_template:rec('name:Template,text:Message text:textarea,use:Use for','dl=Written'),
 cm_network:rec('situation:Situation,fallback:Fallback,steps:What to do:textarea,tested:Last tested:date'),
 // 15 supplies
 sp_food:inv('days:Days of supply:number'),sp_water:inv('litres:Litres:number'),sp_aid:inv('contents:Contents checked:Yes/No'),sp_meds:inv('person:For:member'),
 sp_light:inv(''),sp_batt:inv(''),sp_power:inv('kind:Type:Generator/Inverter/Solar/Power bank'),sp_comm:inv('kind:Type:Radio/Whistle/Spare phone/Walkie-talkie'),
 sp_ppe:inv(''),sp_cloth:inv(''),sp_sanit:inv(''),sp_cash:j([W,'amount:Amount:money','where:Stored at','denominations:Denominations','min:Target:money','stage:Condition:Ready/Low/Missing',NOTE],'dl=Counted; access=Together'),
 sp_docs:inv('docs:Documents'),sp_bags:inv('bagfor:Bag for:member,contents:Main contents'),
 sp_qty:rec('item:Item,where:Storage location,qty:Quantity:number','dl=Counted'),
 sp_min:rec('item:Item,min:Minimum needed:number,per:Counted:Per person/Per household,qty:Now have:number','dl=Set'),
 sp_expire:stg('item:Item,expiry:Expires:date','Tracking/Replaced','dl=Expires; dated=1; xk=event; etype=Family'),
 sp_replenish:j([W,'item:Item','repeat:Repeats:'+RPT,'cost:Cost:money','stage:Status:Scheduled/Bought/Postponed',NOTE],'dl=Next; dated=1; act=stage; xk=event; etype=Family; access=Together; fin=exp; fincat=Other; finwhen=stage:Bought; fkind=Emergency supplies'),
 sp_ready:stg('score:Readiness score:number,gaps:Main gaps','Scheduled/Done','dl=Assessment date'),
 // 16 inspections
 in_elec:insp('part:Part of the system'),in_gas:insp('appliance:Appliance'),in_water:insp('part:Part of the system'),in_struct:insp('part:Part of the building'),in_appl:insp('appliance:Appliance'),
 in_pool:insp('pool:Pool'),in_stairs:insp('where:Where'),in_hazsub:insp('substance:Substance'),in_secequip:insp('equipment:Equipment'),in_child:insp('room:Room'),
 in_prof:j([W,'trade:Professional,company:Company,fee:Fee:money,time:Starts:time,stage:Result:'+INS,NOTE],'dl=Visit date; dated=1; act=stage; xk=event; etype=Family; access=Together; fin=exp; fincat=Other; finwhen=stage:Passed; fkind=Professional inspection'),
 in_hazard:stg('where:Where,hazard:Hazard,severity:Severity:'+SEV,'Open/Fixing/Fixed','dl=Found'),
 in_fix:stg('hazard:Hazard,assignee:Assigned to:member','Assigned/In progress/Done','dl=Due; dated=1; xk=event; etype=Family'),
 in_record:rec('inspection:Inspection,result:Result:Passed/Needs attention/Failed,by:Inspector','dl=Inspected'),
}
export const SAFEFORMS=Object.fromEntries(Object.entries(RAW).map(([k,v])=>['y_'+k,v]))
const f=(n,k)=>[n,'y_'+k]
export const SAFE=[
['Emergency Response Planning','Family fire plan','y-planning','Together',[f('Family emergency response plans','plan'),f('Emergency procedures by incident type','procedure'),f('Individual emergency responsibilities','resp'),f('Emergency meeting points','meeting'),f('Family reunification plans','reunion'),f('Emergency shelter arrangements','shelter'),f('Alternative accommodation arrangements','altaccom'),f('Emergency response checklists','echeck'),f('Emergency drills and practice schedules','drill'),f('Emergency plan review and update reminders','planreview')]],
['Emergency Contact Directory','Add an emergency contact','y-contacts','Together',[f('Family emergency contacts','ec_family'),f('Police and law enforcement contacts','ec_police'),f('Fire and rescue services','ec_fire'),f('Ambulance and emergency medical services','ec_ambulance'),f('Hospitals and healthcare providers','ec_hospital'),f('Poison control services','ec_poison'),f('Trusted neighbours and relatives','ec_neighbour'),f('School emergency contacts','ec_school'),f('Security service providers','ec_security'),f('Utility emergency contacts','ec_utility'),f('Embassy and consulate contacts','ec_embassy'),f('Primary and secondary emergency contacts for each family member','ec_member')]],
['Home Security Management','Door and window check','y-security','Private',[f('Household security assessments','hs_assess'),f('Home security checklists','hs_checklist'),f('Door and window security inspections','hs_doorwin'),f('Security alarm system records','hs_alarm'),f('CCTV and security camera inventory','hs_cctv'),f('Security lighting inspections','hs_light'),f('Perimeter security assessments','hs_perimeter'),f('Security equipment maintenance schedules','hs_maint'),f('Security service provider records','hs_provider'),f('Identified security vulnerabilities','hs_vuln'),f('Security improvement plans','hs_plan'),f('Security system subscription and renewal tracking','hs_sub')]],
['Visitor Management','Register a visitor','y-visitors','Together',[f('Expected visitor registration','vi_reg'),f('Visitor contact information','vi_contact'),f('Purpose of visit','vi_purpose'),f('Hosting family member','vi_host'),f('Visitor arrival and departure records','vi_log'),f('Visitor approval','vi_approve'),f('Temporary visitor access permissions','vi_access'),f('Contractor and service provider visits','vi_contractor'),f('Recurring visitor records','vi_recurring'),f('Guest access instructions','vi_instr'),f('Visitor-related incident reporting','vi_incident')]],
['Home Access Administration','Key allocation','y-access','Private',[f('Authorised household access directory','ac_dir'),f('Physical key allocation','ac_keys'),f('Access card allocation','ac_cards'),f('Smart lock management where supported','ac_smart'),f('Temporary access permissions','ac_temp'),f('Household staff access permissions','ac_staff'),f('Guest access arrangements','ac_guest'),f('Property-specific access permissions','ac_property'),f('Lost key and access card reporting','ac_lost'),f('Access revocation','ac_revoke'),f('Access activity history where supported','ac_history'),f('Access permission reviews','ac_review')]],
['Fire Safety and Evacuation Management','Smoke detector check','y-fire','Together',[f('Household fire safety assessments','fs_assess'),f('Smoke detector inventory','fs_smoke'),f('Carbon monoxide detector inventory','fs_co'),f('Fire extinguisher inventory','fs_ext'),f('Fire safety equipment inspection schedules','fs_insp'),f('Equipment expiration and replacement reminders','fs_expiry'),f('Emergency exit identification','fs_exit'),f('Property-specific evacuation plans','fs_evac'),f('Designated assembly points','fs_assembly'),f('Family fire drill schedules','fs_drill'),f('Fire safety training records','fs_train'),f('Evacuation assistance plans for children, elderly family members and individuals with disabilities','fs_assist')]],
['Digital Security and Cybersecurity','Update the family laptop','y-digital','Together',[f('Family digital security assessments','ds_assess'),f('Household device inventory','ds_devices'),f('Device security status','ds_status'),f('Software and operating system update reminders','ds_updates'),f('Antivirus and security software records','ds_av'),f('Multi-factor authentication status','ds_mfa'),f('Password manager integration where supported','ds_pm'),f('Home network security checklists','ds_network'),f('Wi-Fi security reviews','ds_wifi'),f('Connected smart home device inventory','ds_smart'),f('Digital account security reviews','ds_accounts'),f('Data backup schedules','ds_backup'),f('Lost or stolen device response procedures','ds_lost'),f('Cybersecurity incident reporting','ds_incident'),f('Digital security improvement plans','ds_plan')]],
['Family Cybersecurity Awareness','Family phishing talk','y-awareness','Together',[f('Age-appropriate cybersecurity education','ca_edu'),f('Online privacy awareness','ca_privacy'),f('Phishing and scam awareness','ca_phish'),f('Social engineering awareness','ca_social'),f('Safe internet browsing practices','ca_browse'),f('Social media safety guidelines','ca_socmedia'),f('Online gaming safety','ca_gaming'),f('Cyberbullying awareness and reporting','ca_bully'),f('Responsible digital communication','ca_comm'),f('Online financial fraud awareness','ca_fraud'),f('Family cybersecurity training schedules','ca_train'),f('Cybersecurity learning resources','ca_resource'),f('Periodic family digital safety reviews','ca_review')]],
['Identity Protection and Fraud Prevention','Lost ID report','y-identity','Private',[f('Identity protection checklists','id_check'),f('Identity theft incident records','id_theft'),f('Lost or stolen identification document reporting','id_lostdoc'),f('Financial fraud incident records','id_fraud'),f('Suspicious account activity reporting','id_suspicious'),f('Credit monitoring service records where applicable','id_credit'),f('Fraud alert and credit freeze status where supported','id_freeze'),f('Compromised account response checklists','id_compromised'),f('Identity recovery action plans','id_recovery'),f('Identity protection service subscriptions','id_subs'),f('Identity protection awareness resources','id_resource'),f('Fraud recovery progress tracking','id_progress')]],
['Disaster Preparedness','Flood plan','y-disaster','Together',[f('Household disaster risk assessments','dp_assess'),f('Location-specific natural hazard identification','dp_hazard'),f('Severe weather preparedness','dp_weather'),f('Flood preparedness','dp_flood'),f('Hurricane preparedness','dp_hurricane'),f('Earthquake preparedness','dp_earthquake'),f('Wildfire preparedness','dp_wildfire'),f('Winter storm preparedness','dp_winter'),f('Extended power outage preparedness','dp_power'),f('Water supply disruption preparedness','dp_water'),f('Emergency shelter identification','dp_shelter'),f('Disaster evacuation arrangements','dp_evac'),f('Household continuity plans','dp_continuity'),f('Disaster preparedness checklists','dp_checklist'),f('Official emergency alert integration where supported','dp_alerts')]],
['Travel and Personal Safety','Cape Town safety check','y-travel','Together',[f('Family travel safety assessments','tv_assess'),f('Destination-specific safety information','tv_dest'),f('Travel advisory monitoring where supported','tv_advisory'),f('Travel emergency contact directory','tv_contacts'),f('Emergency accommodation arrangements','tv_accom'),f('Travel insurance information','tv_insure'),f('Embassy and consulate information','tv_embassy'),f('Travel safety checklists','tv_check'),f('Voluntary travel itinerary sharing','tv_share'),f('Consent-based arrival and departure check-ins','tv_checkin'),f('Lost travel document response procedures','tv_lostdoc'),f('Medical emergency arrangements during travel','tv_medical'),f('Emergency return-home arrangements','tv_return'),f('Travel incident reporting','tv_incident')]],
['Child and Vulnerable Family Member Safety','Childproofing check','y-vulnerable','Together',[f('Childproofing checklists','cv_proof'),f('Household hazard identification','cv_hazard'),f('Authorised child pickup arrangements','cv_pickup'),f('Child safeguarding procedures','cv_safeguard'),f('Missing family member response plans','cv_missing'),f('Elderly family member safety assessments','cv_elder'),f('Fall prevention checklists','cv_fall'),f('Disability-related safety arrangements','cv_disability'),f('Emergency assistance requirements','cv_assist'),f('Caregiver safety instructions','cv_caregiver'),f('Age-appropriate personal safety education','cv_edu'),f('Safeguarding concern reporting','cv_concern')]],
['Security Incident Reporting and Management','Report an incident','y-incidents','Private',[f('Physical security incidents','in_phys'),f('Unauthorised access incidents','in_unauth'),f('Theft and property loss','in_theft'),f('Suspicious activity reports','in_suspect'),f('Household accidents','in_accident'),f('Digital security incidents','in_digital'),f('Identity theft and fraud incidents','in_idfraud'),f('Safeguarding concerns','in_safeguard'),f('Incident date, time and location','in_when'),f('Incident severity classification','in_sev'),f('Supporting photographs and documents','in_evidence'),f('Immediate response actions','in_response'),f('Assigned follow-up responsibilities','in_followup'),f('Relevant authority reporting records','in_authority'),f('Corrective and preventive actions','in_cpa'),f('Incident resolution tracking','in_resolve'),f('Historical incident records','in_history')]],
['Family Emergency Communication','Safety check-in','y-comms','Together',[f('Family emergency notification system','cm_notify'),f('Emergency broadcast messages','cm_broadcast'),f('Designated emergency communication coordinators','cm_coord'),f('Primary and alternative communication channels','cm_channels'),f('Emergency contact trees','cm_tree'),f('Family safety status check-ins','cm_checkin'),f('Safe, needs assistance and unconfirmed status indicators','cm_status'),f('Emergency message acknowledgement','cm_ack'),f('Emergency meeting point notifications','cm_meetnotice'),f('Emergency communication templates','cm_template'),f('Communication arrangements during network disruptions','cm_network')]],
['Emergency Supply Inventory','Water stock check','y-supplies','Together',[f('Emergency food supplies','sp_food'),f('Emergency drinking water','sp_water'),f('First aid kits','sp_aid'),f('Essential medication supplies','sp_meds'),f('Emergency lighting','sp_light'),f('Batteries and portable chargers','sp_batt'),f('Backup power supplies','sp_power'),f('Emergency communication equipment','sp_comm'),f('Personal protective equipment','sp_ppe'),f('Emergency clothing and blankets','sp_cloth'),f('Sanitation and hygiene supplies','sp_sanit'),f('Emergency cash','sp_cash'),f('Essential document copies','sp_docs'),f('Emergency evacuation bags','sp_bags'),f('Supply quantities and storage locations','sp_qty'),f('Minimum stock requirements','sp_min'),f('Supply expiration reminders','sp_expire'),f('Replenishment schedules','sp_replenish'),f('Emergency inventory readiness assessments','sp_ready')]],
['Safety Inspections and Preventive Maintenance','Electrical inspection','y-inspections','Together',[f('Electrical safety inspections','in_elec'),f('Gas appliance safety inspections','in_gas'),f('Water and plumbing safety inspections','in_water'),f('Structural safety assessments','in_struct'),f('Household appliance safety checks','in_appl'),f('Swimming pool safety inspections','in_pool'),f('Staircase and balcony safety checks','in_stairs'),f('Hazardous household substance storage checks','in_hazsub'),f('Security equipment inspections','in_secequip'),f('Childproofing inspections','in_child'),f('Scheduled professional inspections','in_prof'),f('Identified hazard tracking','in_hazard'),f('Corrective maintenance assignments','in_fix'),f('Inspection history and documentation','in_record')]],
['Family Safety and Security Dashboard','Safety overview','y-dashboard','Together',['Household safety and preparedness status','Outstanding security vulnerabilities','Active security incidents','Upcoming safety inspections','Emergency equipment status','Expiring emergency supplies','Emergency contact completeness','Emergency response plan review dates','Upcoming safety drills','Digital security concerns','Outstanding cybersecurity updates','Upcoming travel safety requirements','Unresolved household hazards','Outstanding corrective actions'].map(n=>f(n,'dash'))],
]
