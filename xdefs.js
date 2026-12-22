// Extended Family and Kinship Management: every feature has its own form (prefix x_).
// Money recorded as Paid flows into Family Financial Management.
const PE='person:Relative',W='who:Responsible:member',NOTE='notes:Notes:textarea'
const j=(a,o)=>`f=${a.filter(Boolean).join(',')}; ${o}`
const sfx=o=>o?'; '+o:''
const CF='conf=1'
const rec=(e,o)=>j([PE,e,NOTE],`dl=Date; access=Together${sfx(o)}`)
const crec=(e,o)=>rec(e,CF+sfx(o))
const stg=(e,vals,o)=>j([PE,W,e,'stage:Status:'+vals,NOTE],`dl=Date; act=stage; access=Together${sfx(o)}`)
const cstg=(e,vals,o)=>stg(e,vals,CF+sfx(o))
const ev=(e,vals,o)=>j([PE,W,e,'time:Starts:time','place:Where','stage:Status:'+vals,NOTE],`dl=Date; dated=1; act=stage; xk=event; etype=Family; access=Together${sfx(o)}`)
const cev=(e,vals,o)=>ev(e,vals,CF+sfx(o))
const FQ='freq:Frequency:One-time/Monthly/Quarterly/Yearly'
const pay=(cat,kind,e,o)=>j(['payer:Paid by:member','person:Beneficiary',e,'amount:Amount:money',FQ,'stage:Status:Planned/Approved/Paid/Declined',NOTE],`dl=Date; act=stage; access=Together; ${CF}; fin=exp; fincat=${cat}; finwhen=stage:Paid; fkind=${kind}${sfx(o)}`)
const CM=(e,o)=>j([PE,W,'to:Committed to',e,'stage:Status:Active/Fulfilled/Paused/Withdrawn',NOTE],`dl=Due; dated=1; act=stage; access=Together${sfx(o)}`)
const EVT='Planned/Confirmed/Held/Cancelled'
const RAW={
 dash:'f=period:Period,kind:Report:Summary/Weekly/Monthly/Annual,format:Format:On screen/PDF/Excel/CSV; dl=Date; access=Together',
 // 1 directory
 dr_profile:rec('relation:Relationship,branch:Branch:Maternal/Paternal/In-law/Both,born:Born:date,status:Status:Living/Deceased,household:Household'),
 dr_branch:rec('branch:Branch:Maternal/Paternal/In-law/Both,subbranch:Sub-branch,head:Head of the branch'),
 dr_inlaw:rec('relation:Relationship,through:Related through,side:Side:Maternal/Paternal/Both'),
 dr_grand:rec('generation:Generation:Grandparent/Great-grandparent,status:Status:Living/Deceased,branch:Branch:Maternal/Paternal'),
 dr_kin:rec('relation:Relationship:Uncle/Aunt/Cousin/Niece/Nephew/Other,through:Related through,branch:Branch:Maternal/Paternal/In-law'),
 dr_contact:rec('phone:Phone,email:Email,whatsapp:Messaging handle'),
 dr_loc:rec('city:City,country:Country,address:Address,timezone:Time zone'),
 dr_occ:rec('occupation:Occupation,employer:Employer,skills:Skills'),
 dr_dates:ev('occasion:Occasion:Birthday/Anniversary/Other,born:Born or married:date','Upcoming/Marked'),
 dr_channel:rec('channel:Preferred channel:Phone call/WhatsApp/SMS/Email/Letter,besttime:Best time,language:Language'),
 dr_emerg:rec('contact:Emergency contact,relation:Their relationship,phone:Their phone'),
 dr_class:rec('name:Classification,meaning:What it means,colour:Colour:Plum/Lime/Leaf/Rose/Sky/Amber'),
 // 2 tree
 tr_tree:rec('view:Saved view,root:Starting person,depth:Generations shown:number'),
 tr_lineage:rec('side:Side:Maternal/Paternal,line:Line of descent,founder:Earliest known ancestor'),
 tr_multi:j([PE,'parents:Parents,spouse:Spouse','branch:Branch:Maternal/Paternal/In-law/Household','born:Born:date','died:Died:date','status:Status:Living/Deceased','kind:Link to parents:Biological/Adoptive/Step/Guardian',NOTE],'dl=Date; access=Together'),
 tr_rel:rec('with:Related to,kind:Kind:Biological/Adoptive/Marital/Step/Guardian,since:Since:date'),
 tr_branch:rec('branch:Branch,subbranch:Sub-branch,founder:Founder'),
 tr_ancestor:rec('ancestor:Ancestor,born:Born,place:Place,knownfor:Known for'),
 tr_map:rec('with:Related to,label:Relationship label,strength:Closeness:Close/Occasional/Distant'),
 tr_deceased:rec('died:Died:date,place:Place,buried:Buried at,remembered:Remembered for'),
 tr_history:rec('story:Historical information:textarea'),
 tr_media:j([PE,'title2:Document or photograph','kept:Kept in:Family Records/Family History/This record','kind:Type:Photograph/Document/Video',NOTE],'dl=Date; access=Together'),
 tr_share:stg('with:Shared with,what:What is shared,format:Format:On screen/PDF/Image','Prepared/Shared/Withdrawn','dl=Date'),
 tr_update:stg('event:Event:Birth/Marriage/Adoption/Death/Divorce,effect:Change to the tree','Pending/Applied','dl=Date'),
 // 3 commitments
 cm_ind:CM('commitment:Commitment'),cm_coll:CM('commitment:Collective commitment,members:Who shares it'),cm_recur:CM('commitment:Recurring obligation,freq:How often:Weekly/Monthly/Quarterly/Yearly'),
 cm_fin:CM('commitment:Financial commitment,amount:Amount:money,freq:Frequency:One-time/Monthly/Quarterly/Yearly'),cm_nonfin:CM('commitment:Time or service commitment'),
 cm_parents:CM('commitment:Commitment to a parent or grandparent'),cm_sib:CM('commitment:Commitment to a sibling or relative'),cm_edu:CM('commitment:Education sponsorship,amount:Amount:money'),
 cm_health:CM('commitment:Healthcare support,amount:Amount:money'),cm_event:CM('commitment:Event participation'),cm_house:CM('commitment:Household responsibility'),
 cm_deadline:stg('commitment:Commitment','Open/Met/Missed','dl=Deadline; dated=1'),cm_fulfil:rec('commitment:Commitment,done:How it was fulfilled,percent:Percent fulfilled:number'),cm_review:rec('commitment:Commitment,outcome:Outcome:Keep/Change/End,next:Next review:date'),
 // 4 financial support (parents only)
 fs_regular:pay('Giving','Family support','reason:Reason'),fs_allow:pay('Giving','Allowance','elder:Parent or grandparent:member'),fs_edu:pay('Education','Educational assistance','school:School,level:Level'),
 fs_med:pay('Health','Medical assistance','condition:For'),fs_housing:pay('Housing','Housing support','rent:Rent or accommodation'),fs_emerg:pay('Giving','Emergency assistance','emergency:Emergency'),
 fs_biz:pay('Other','Business support','business:Business,kind:Support:Gift/Loan/Seed capital'),fs_contrib:pay('Giving','Family contribution','purpose:Purpose'),
 fs_benef:crec('relation:Relationship,need:Need,since:Since:date,consent:Knows and agrees:Yes/No'),fs_budget:crec('category:Support category,monthly:Monthly budget:money,yearly:Yearly budget:money'),
 fs_schedule:j(['payer:Paid by:member','person:Beneficiary','amount:Amount:money','freq:Frequency:Monthly/Quarterly/Yearly','nextdue:Next payment:date','stage:Status:Active/Paused/Ended',NOTE],`dl=Started; act=stage; access=Together; ${CF}`),
 fs_outstanding:cstg('person:Beneficiary,amount:Amount:money,reason:Reason','Open/Settled','dl=Due; dated=1'),fs_approval:cstg('person:Beneficiary,amount:Amount:money,approver:Approver:member','Requested/Approved/Declined','dl=Requested'),
 fs_history:crec('amount:Amount:money,purpose:Purpose,paid:Paid on:date'),
 // 5 elderly
 el_profile:crec('age:Age:number,lives:Lives,conditions:Health conditions,independence:Independence:Independent/Needs some help/Needs daily help'),
 el_needs:crec('needs:Support needs,priority:Priority:Low/Medium/High'),el_health:cstg('provider:Doctor or clinic,matter:Matter,cost:Cost:money','Scheduled/Done/Missed','dl=Date; dated=1; xk=event; etype=Family'),
 el_caregiver:crec('caregiver:Caregiver,type:Arrangement:Family/Paid carer/Neighbour,days:Days,phone:Caregiver phone'),el_allow:pay('Giving','Allowance','elder:Parent or grandparent:member'),
 el_accom:crec('place:Where they live,arrangement:Arrangement:Own home/With family/Care home,notes2:Adaptations needed'),el_food:cstg('supply:Supply,provider:Who provides it,cost:Cost:money','Planned/Delivered','dl=Date'),
 el_transport:cstg('trip:Trip,driver:Who takes them','Planned/Done','dl=Date'),el_visit:ev('visitor:Visitor:member','Planned/Done/Missed'),el_checkin:ev('caller:Caller:member,how:How:Call/Visit/Video','Scheduled/Done/Missed'),
 el_share:crec('sibling:Sibling:member,duty:Duty,share:Share of the effort'),el_emerg:crec('plan:What to do,contact:Who to call,hospital:Preferred hospital'),
 el_longterm:crec('plan:Long-term care plan,review:Review on:date,funding:How it is funded'),el_quality:crec('score:Quality of life out of 10:number,good:What is going well,concern:Concerns'),
 // 6 welfare (parents only)
 wf_prog:crec('programme:Programme,purpose:Purpose,budget:Budget:money'),wf_identify:crec('need:Need noticed,how:How it came to light,by:Noticed by:member'),
 wf_request:cstg('need:Need,amount:Amount:money,requestedby:Requested by','Received/Considering/Approved/Declined','dl=Received'),
 wf_edu:cstg('need:Need,amount:Amount:money','Planned/Delivered','dl=Date'),wf_health:cstg('need:Need,amount:Amount:money','Planned/Delivered','dl=Date'),wf_career:cstg('need:Need','Planned/Delivered','dl=Date'),
 wf_housing:cstg('need:Need,amount:Amount:money','Planned/Delivered','dl=Date'),wf_food:cstg('need:Need,amount:Amount:money','Planned/Delivered','dl=Date'),wf_widow:cstg('need:Support given,amount:Amount:money','Planned/Delivered','dl=Date'),
 wf_orphan:cstg('need:Support given,guardian:Guardian','Planned/Delivered','dl=Date'),wf_disab:cstg('need:Support given,amount:Amount:money','Planned/Delivered','dl=Date'),wf_bereave:cstg('need:Support given','Planned/Delivered','dl=Date'),
 wf_contrib:pay('Giving','Welfare contribution','programme:Programme'),wf_alloc:crec('who2:Responsible:member,duty:Duty'),wf_review:crec('programme:Programme,outcome:Outcome,next:Next step'),
 // 7 reunions
 ru_annual:ev('reunion:Reunion','Planned/Confirmed/Held/Cancelled'),ru_gather:ev('gathering:Gathering','Planned/Confirmed/Held/Cancelled'),ru_retreat:ev('retreat:Retreat','Planned/Confirmed/Held/Cancelled'),ru_holiday:ev('holiday:Holiday','Planned/Confirmed/Held/Cancelled'),
 ru_committee:rec('event:Event,role:Role,member:Committee member:member'),ru_invite:stg('event:Event,guests:Guests:number,attend:Attendance:Invited/Confirmed/Declined','Invited/Confirmed/Declined','dl=Sent'),
 ru_venue:stg('event:Event,venue:Venue,rooms:Rooms:number,cost:Cost:money','Shortlisted/Booked/Cancelled','dl=Date'),
 ru_budget:pay('Entertainment','Reunion contribution','event:Event'),ru_transport:stg('event:Event,who2:Who travels,how:How','Planned/Arranged','dl=Date'),ru_activity:rec('event:Event,activity:Activity,time2:Time,lead:Led by'),
 ru_resp:stg('event:Event,duty:Duty','Open/Done','dl=Due; dated=1'),ru_photos:rec('event:Event,album:Album,kept:Kept in:Family History/This record'),ru_report:pay('Entertainment','Reunion expense','event:Event,vendor:Spent on'),
 // 8 meetings
 mt_sched:ev('topic:Topic,mode:Mode:In person/Virtual/Both','Scheduled/Held/Cancelled'),mt_invite:stg('meeting:Meeting,sentto:Sent to','Drafted/Sent','dl=Date'),mt_agenda:rec('meeting:Meeting,agenda:Agenda:textarea'),
 mt_attend:rec('meeting:Meeting,present:Present,apologies:Apologies,count:Attendance:number'),mt_minutes:rec('meeting:Meeting,minutes:Minutes:textarea'),mt_topics:stg('topic:Topic,raisedby:Raised by','Proposed/Discussed/Closed','dl=Raised'),
 mt_decisions:stg('decision:Decision,votes:Agreed by','Proposed/Agreed/Dropped','dl=Date'),mt_resp:rec('meeting:Meeting,person2:Assigned to:member,duty:Duty'),mt_action:stg('action:Action,owner:Owner:member','Open/Done','dl=Due; dated=1'),
 mt_outstanding:stg('matter:Matter,since:Open since:date','Open/Resolved','dl=Raised'),mt_link:rec('meeting:Meeting,link:Meeting link,passcode:Passcode hint'),mt_history:rec('meeting:Meeting,outcome:Outcome'),
 // 9 events
 ev_birth:ev('occasion:Occasion,age:Turning:number','Upcoming/Marked'),ev_anniv:ev('occasion:Occasion,years:Years:number','Upcoming/Marked'),ev_wedding:ev('occasion:Wedding or engagement,couple:Couple','Planned/Confirmed/Held'),
 ev_naming:ev('occasion:Birth or naming,child:Child','Planned/Confirmed/Held'),ev_grad:ev('occasion:Graduation,school:School','Planned/Confirmed/Held'),ev_prof:ev('achievement:Achievement','Planned/Confirmed/Held'),
 ev_relig:ev('occasion:Religious milestone','Planned/Confirmed/Held'),ev_retire:ev('occasion:Retirement from','Planned/Confirmed/Held'),ev_funeral:ev('occasion:Funeral or memorial,venue:Venue','Planned/Confirmed/Held'),
 ev_cultural:ev('ceremony:Ceremony','Planned/Confirmed/Held'),ev_remind:rec('event:Event,lead:Remind me days before:number,channel:Channel:In-app/Email/Push'),
 ev_gift:stg('event:Event,gift:Gift or contribution,amount:Amount:money','Planned/Bought/Given','dl=Date'),ev_attend:stg('event:Event,travel:Travel needed,who2:Who goes','Planned/Confirmed/Attended/Unable','dl=Date'),
 // 10 emergency
 em_network:rec('role:Role in the network,phone:Phone,city:City,available:Available:Day/Night/Always'),em_request:cstg('need:What is needed,urgency:Urgency:Urgent/Soon/Routine','Open/Responding/Resolved','dl=Raised'),
 em_medical:cstg('need:Medical need,hospital:Hospital,cost:Cost:money','Open/Responding/Resolved','dl=Raised'),em_bereave:cstg('need:Support needed','Open/Responding/Resolved','dl=Raised'),
 em_accom:stg('need:Who needs a place,place:Where,nights:Nights:number','Needed/Arranged/Ended','dl=From'),em_transport:stg('need:Trip,driver:Driver','Needed/Arranged/Done','dl=Date'),
 em_fin:pay('Giving','Emergency contribution','emergency:Emergency'),em_fundraise:cstg('cause:Cause,target:Target:money,raised:Raised so far:money','Open/Closed','dl=Started'),
 em_caregiving:stg('who2:Who needs care,carer:Carer,days:Days:number','Needed/Arranged/Ended','dl=From'),em_resp:stg('duty:Duty','Open/Done','dl=Due; dated=1'),em_comm:rec('message:Message sent,to:To'),
 em_delivery:cstg('support:Support delivered,by:Delivered by:member','Planned/Delivered','dl=Date'),em_followup:cstg('matter:Follow-up,outcome:Outcome','Open/Done','dl=Due; dated=1'),
 // 11 conflict (parents only; voluntary)
 cf_concern:crec('matter:Concern,consent:Person agrees to this being recorded:Yes/No/Not asked,safety:Safety concern:No/Yes'),
 cf_unresolved:cstg('matter:Unresolved matter,since:Since:date','Open/Resolved/Set aside','dl=Raised'),
 cf_mediation:cstg('matter:Matter,agreed:All parties agreed:Yes/No/Not asked,format:Format:In person/Virtual/Through a mediator','Offered/Agreed/Declined/Held','dl=Date'),
 cf_mediator:crec('mediator:Mediator,trusted:Trusted by both sides:Yes/No/Not asked,phone:Contact'),
 cf_meeting:cev('matter:Matter,agreed:All parties agreed:Yes/No/Not asked','Proposed/Scheduled/Held/Declined'),cf_resolution:crec('matter:Matter,resolution:What was agreed:textarea,agreed:Agreed by all:Yes/No'),
 cf_reconcile:cstg('matter:Matter,commitment:Commitment made','Offered/Agreed/Kept','dl=Date'),cf_follow:cstg('matter:Matter,action:Follow-up,owner:Owner:member','Open/Done','dl=Due; dated=1'),
 cf_restore:crec('matter:Matter,plan:Plan,pace:Pace the person chose,boundaries:Boundaries to respect'),cf_referral:cstg('matter:Matter,professional:Professional,type:Type:Counsellor/Mediator/Lawyer/Pastor','Suggested/Accepted/Declined','dl=Date'),
 cf_history:crec('matter:Matter,outcome:Outcome,closed:Closed on:date'),
 // 12 intergenerational
 ig_activity:ev('elder:Grandparent,child:Grandchild,activity:Activity','Planned/Done'),ig_mentor:rec('mentor:Mentor,mentee:Mentee,focus:Focus,frequency:Frequency'),ig_share:rec('topic:Topic,sharedby:Shared by,audience:Audience'),
 ig_culture:rec('tradition:Tradition or knowledge,from:Passed from,to:Passed to'),ig_story:ev('storyteller:Storyteller,theme:Theme','Planned/Done'),ig_spirit:rec('mentor:Mentor,mentee:Mentee,focus:Focus'),
 ig_career:rec('mentor:Mentor,mentee:Mentee,field:Field'),ig_skills:rec('skill:Skill,level:Level:Learning/Skilled/Expert,willing:Happy to teach:Yes/No'),ig_comm:rec('between:Between,channel:Channel,rhythm:How often'),
 ig_visit:ev('visitors:Visitors,hosts:Hosts','Planned/Done/Missed'),ig_bond:ev('activity:Activity,generations:Generations','Planned/Done'),ig_goal:rec('goal:Goal,generations:Generations,progress:Progress percent:number'),
 // 13 communication
 co_dir:rec('channel:Main channel,phone:Phone,email:Email,group:Group'),co_announce:rec('message:Announcement,audience:Audience'),co_news:stg('issue:Issue,editor:Editor:member','Drafting/Sent','dl=Date'),
 co_groups:rec('group:Group,channel:Channel,members:Members'),co_update:rec('update:Update,audience:Audience'),co_checkin:ev('with:Check in with,how:How:Call/Video/Message','Scheduled/Done/Missed'),
 co_remind:rec('what:Reminder,lead:Days before:number,channel:Channel:In-app/Email/Push'),co_appreciate:rec('to:To,message:Message'),co_celebrate:rec('to:To,occasion:Occasion,message:Message'),
 co_condole:rec('to:To,occasion:Occasion,message:Message'),co_pref:rec('channel:Preferred channel,frequency:How often,avoid:Please avoid'),co_engage:ev('activity:Activity','Planned/Done'),
 // 14 development
 dv_edu:stg('initiative:Initiative,beneficiary:For','Planned/In progress/Completed','dl=Started'),dv_career:stg('initiative:Support,beneficiary:For','Planned/In progress/Completed','dl=Started'),
 dv_jobs:stg('role:Opportunity,company:Company,contact:Contact','Shared/Applied/Placed','dl=Shared'),dv_network:rec('field:Field,connector:Connector:member,introduced:Introduced to'),
 dv_skills:rec('skill:Skill,teacher:Teacher,learner:Learner'),dv_bizmentor:stg('mentor:Mentor,mentee:Mentee,business:Business','Planned/In progress/Completed','dl=Started'),
 dv_entre:stg('business:Business,support:Support given,stage2:Stage','Planned/In progress/Completed','dl=Started'),dv_fin:stg('session:Session,audience:Audience','Planned/Held','dl=Date'),
 dv_spirit:stg('initiative:Initiative,audience:Audience','Planned/In progress/Completed','dl=Started'),dv_talent:rec('talent:Talent,notes2:How to nurture it'),dv_collective:stg('programme:Programme,members:Participants:number','Planned/In progress/Completed','dl=Started'),
 dv_indep:rec('goal:Goal toward independence,support:Support still needed,target:Target date:date,percent:Percent independent:number'),dv_progress:rec('initiative:Initiative,percent:Percent complete:number,outcome:Outcome so far'),
}
export const EXTFORMS=Object.fromEntries(Object.entries(RAW).map(([k,v])=>['x_'+k,v]))
const f=(n,k)=>[n,'x_'+k]
export const EXT=[
['Extended Family Directory','Add a relative','x-directory','Together',[f('Extended family member profiles','dr_profile'),f('Maternal and paternal family branches','dr_branch'),f('In-laws and relatives by marriage','dr_inlaw'),f('Grandparents and great-grandparents','dr_grand'),f('Uncles, aunts, cousins, nieces and nephews','dr_kin'),f('Contact information','dr_contact'),f('Residential locations','dr_loc'),f('Occupations and professional backgrounds','dr_occ'),f('Important personal dates','dr_dates'),f('Preferred communication channels','dr_channel'),f('Emergency contact information','dr_emerg'),f('Custom relationship classifications','dr_class')]],
['Family Tree and Relationship Mapping','Add a person to the tree','x-tree','Together',[f('Interactive family tree','tr_tree'),f('Maternal and paternal lineage','tr_lineage'),f('Multigenerational family relationships','tr_multi'),f('Biological, adoptive and marital relationships','tr_rel'),f('Family branches and sub-branches','tr_branch'),f('Ancestral relationships','tr_ancestor'),f('Relationship mapping between family members','tr_map'),f('Deceased family member records','tr_deceased'),f('Historical family information','tr_history'),f('Supporting photographs and documents','tr_media'),f('Family tree sharing and export','tr_share'),f('Family tree updates following births, marriages and other significant life events','tr_update')]],
['Extended Family Commitments','Add a commitment','x-commitments','Together',[f('Individual and collective family commitments','cm_ind'),f('Recurring family obligations','cm_recur'),f('Financial and non-financial commitments','cm_fin'),f('Commitments to parents and grandparents','cm_parents'),f('Commitments to siblings and relatives','cm_sib'),f('Educational sponsorship commitments','cm_edu'),f('Healthcare support commitments','cm_health'),f('Family event participation commitments','cm_event'),f('Assigned household responsibilities','cm_house'),f('Commitment deadlines','cm_deadline'),f('Fulfilment tracking','cm_fulfil'),f('Periodic commitment reviews','cm_review')]],
['Financial Support Administration','Record support','x-support','Private',[f('Regular financial support to relatives','fs_regular'),f('Parent and grandparent allowances','fs_allow'),f('Educational financial assistance','fs_edu'),f('Medical financial assistance','fs_med'),f('Housing and accommodation support','fs_housing'),f('Emergency financial assistance','fs_emerg'),f('Business and entrepreneurial support','fs_biz'),f('One-time and recurring contributions','fs_contrib'),f('Beneficiary records','fs_benef'),f('Support budgets','fs_budget'),f('Payment schedules','fs_schedule'),f('Outstanding financial commitments','fs_outstanding'),f('Financial support approval workflows','fs_approval'),f('Financial support history','fs_history')]],
['Elderly Parent and Grandparent Support','Care record','x-elderly','Private',[f('Elderly family member profiles','el_profile'),f('Individual support requirements','el_needs'),f('Healthcare and medical assistance coordination','el_health'),f('Caregiver arrangements','el_caregiver'),f('Financial maintenance and allowances','el_allow'),f('Accommodation arrangements','el_accom'),f('Food and essential supply support','el_food'),f('Transportation assistance','el_transport'),f('Visitation schedules','el_visit'),f('Regular welfare check-ins','el_checkin'),f('Responsibility sharing among siblings','el_share'),f('Emergency care arrangements','el_emerg'),f('Long-term care planning','el_longterm'),f('Quality-of-life assessments','el_quality')]],
['Extended Family Welfare Management','Welfare record','x-welfare','Private',[f('Family welfare programmes','wf_prog'),f('Identification of relatives requiring assistance','wf_identify'),f('Welfare support requests','wf_request'),f('Educational support','wf_edu'),f('Healthcare support','wf_health'),f('Employment and career support','wf_career'),f('Housing assistance','wf_housing'),f('Food and essential needs assistance','wf_food'),f('Widow and widower support','wf_widow'),f('Orphan and dependent family member support','wf_orphan'),f('Disability-related assistance','wf_disab'),f('Bereavement support','wf_bereave'),f('Welfare contribution tracking','wf_contrib'),f('Support responsibility allocation','wf_alloc'),f('Welfare programme reviews','wf_review')]],
['Family Reunions and Gatherings','Plan a gathering','x-reunions','Together',[f('Annual family reunions','ru_annual'),f('Extended family gatherings','ru_gather'),f('Family retreats','ru_retreat'),f('Holiday celebrations','ru_holiday'),f('Family reunion planning committees','ru_committee'),f('Event invitations and attendance confirmation','ru_invite'),f('Venue and accommodation arrangements','ru_venue'),f('Event budgets and contributions','ru_budget'),f('Transportation coordination','ru_transport'),f('Activity schedules','ru_activity'),f('Responsibility allocation','ru_resp'),f('Family photographs and memories','ru_photos'),f('Event expenditure and completion reports','ru_report')]],
['Extended Family Meetings','Schedule a meeting','x-meetings','Together',[f('Extended family meeting schedules','mt_sched'),f('Meeting invitations','mt_invite'),f('Meeting agendas','mt_agenda'),f('Attendance records','mt_attend'),f('Meeting minutes','mt_minutes'),f('Family matters and discussion topics','mt_topics'),f('Collective decisions and resolutions','mt_decisions'),f('Assigned responsibilities','mt_resp'),f('Action item tracking','mt_action'),f('Outstanding family matters','mt_outstanding'),f('Virtual meeting links','mt_link'),f('Historical meeting records','mt_history')]],
['Important Extended Family Events','Add an event','x-events','Together',[f('Birthdays','ev_birth'),f('Wedding anniversaries','ev_anniv'),f('Weddings and engagements','ev_wedding'),f('Births and naming ceremonies','ev_naming'),f('Graduations','ev_grad'),f('Professional achievements','ev_prof'),f('Religious milestones','ev_relig'),f('Retirement celebrations','ev_retire'),f('Funerals and memorial services','ev_funeral'),f('Cultural and traditional ceremonies','ev_cultural'),f('Family event reminders','ev_remind'),f('Gift and contribution planning','ev_gift'),f('Attendance and participation arrangements','ev_attend')]],
['Family Emergency Support','Emergency request','x-emergency','Together',[f('Extended family emergency contact network','em_network'),f('Emergency assistance requests','em_request'),f('Medical emergency support','em_medical'),f('Bereavement assistance','em_bereave'),f('Emergency accommodation arrangements','em_accom'),f('Emergency transportation assistance','em_transport'),f('Financial emergency contributions','em_fin'),f('Emergency fundraising coordination','em_fundraise'),f('Temporary caregiving arrangements','em_caregiving'),f('Emergency responsibility allocation','em_resp'),f('Emergency communication','em_comm'),f('Support delivery tracking','em_delivery'),f('Post-emergency follow-up','em_followup')]],
['Family Conflict Resolution','Private concern','x-conflict','Private',[f('Confidential family concern records','cf_concern'),f('Identification of unresolved family matters','cf_unresolved'),f('Voluntary mediation arrangements','cf_mediation'),f('Designated family mediators','cf_mediator'),f('Conflict resolution meeting schedules','cf_meeting'),f('Agreed resolutions','cf_resolution'),f('Reconciliation commitments','cf_reconcile'),f('Follow-up actions','cf_follow'),f('Relationship restoration plans','cf_restore'),f('Professional counselling and mediation referrals','cf_referral'),f('Confidential resolution history','cf_history')]],
['Intergenerational Relationship Management','Plan an activity','x-generations','Together',[f('Grandparent-grandchild relationship activities','ig_activity'),f('Intergenerational mentorship programmes','ig_mentor'),f('Family knowledge and experience sharing','ig_share'),f('Cultural and traditional knowledge transmission','ig_culture'),f('Family storytelling sessions','ig_story'),f('Spiritual mentorship','ig_spirit'),f('Career and professional mentorship','ig_career'),f('Family skills and expertise directory','ig_skills'),f('Regular communication across generations','ig_comm'),f('Intergenerational visitation schedules','ig_visit'),f('Family bonding activities','ig_bond'),f('Generational relationship development goals','ig_goal')]],
['Extended Family Communication and Engagement','Send an update','x-communication','Together',[f('Extended family communication directory','co_dir'),f('Family announcements','co_announce'),f('Family newsletters','co_news'),f('Family communication groups','co_groups'),f('Important family updates','co_update'),f('Scheduled family check-ins','co_checkin'),f('Communication reminders','co_remind'),f('Family appreciation messages','co_appreciate'),f('Celebration and congratulatory messages','co_celebrate'),f('Condolence and encouragement messages','co_condole'),f('Communication preferences','co_pref'),f('Family engagement activities','co_engage')]],
['Extended Family Development and Empowerment','Development initiative','x-development','Together',[f('Family educational development initiatives','dv_edu'),f('Career development support','dv_career'),f('Employment opportunity sharing','dv_jobs'),f('Professional networking within the family','dv_network'),f('Skills and knowledge exchange','dv_skills'),f('Business mentorship','dv_bizmentor'),f('Entrepreneurship support','dv_entre'),f('Financial literacy initiatives','dv_fin'),f('Spiritual development initiatives','dv_spirit'),f('Family talent identification','dv_talent'),f('Collective development programmes','dv_collective'),f('Support towards individual independence and sustainability','dv_indep'),f('Development initiative progress tracking','dv_progress')]],
['Extended Family and Kinship Dashboard','Family overview','x-dashboard','Together',['Registered extended family members','Family branches and generations','Upcoming birthdays and anniversaries','Upcoming family events and reunions','Scheduled extended family meetings','Active family commitments','Outstanding family obligations','Monthly extended family support expenditure','Upcoming financial contributions','Elderly family members requiring support','Active welfare initiatives','Outstanding emergency assistance requests','Ongoing family development initiatives','Assigned family responsibilities','Upcoming intergenerational activities'].map(n=>f(n,'dash'))],
]
