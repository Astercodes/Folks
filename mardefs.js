// Marriage and Relationship Administration: every feature has its own form. Field syntax matches specs.js.
const Q=(...a)=>a.map((q,i)=>`q${i+1}:${q}:1/2/3/4/5`).join(',')
export const ASSESS=[
 ['Communication assessment','Communication',['We listen without interrupting','We say what we really feel','We talk through hard topics calmly','I feel understood after we talk']],
 ['Emotional connection assessment','Emotional connection',['I feel emotionally close to my spouse','We share our inner lives often','I feel safe being vulnerable','We laugh and enjoy each other']],
 ['Trust and mutual respect assessment','Trust and respect',['I trust my spouse fully','We keep our promises','We speak respectfully when we disagree','I feel valued in our decisions']],
 ['Physical intimacy assessment','Physical intimacy',['I am content with our physical closeness','We talk openly about intimacy','Affection is shown daily','Our boundaries are respected']],
 ['Financial alignment assessment','Financial alignment',['We share the same money priorities','We plan and budget together','We are open about spending and debt','I feel secure about our finances']],
 ['Spiritual alignment assessment','Spiritual alignment',['We pray or reflect together often','We share core beliefs and values','We serve together','We grow spiritually side by side']],
 ['Conflict management assessment','Conflict management',['We resolve disagreements within a day or two','We repair after arguments','We avoid blame and name-calling','We seek help when stuck']]
]
export const EXPECT=['Spiritual expectations','Emotional and relational expectations','Financial expectations','Intimacy expectations','Parenting expectations','Career and professional expectations','Household responsibilities','Extended family expectations','Lifestyle expectations','Personal space and boundaries']
export const LANGS=['Words of affirmation','Quality time','Acts of service','Receiving gifts','Physical touch']
const PREF=['Preferred expressions of affection','Communication preferences','Quality time preferences','Acts of service preferences','Words of affirmation preferences','Emotional support preferences']
const COMMIT=['Personal marriage commitments','Mutual relationship commitments','Spiritual commitments','Emotional support commitments','Financial commitments','Communication commitments','Personal development commitments','Quality time commitments']
const CM='f=person:Whose commitment:member,commitment:Commitment,freq:How often:Daily/Weekly/Monthly/Yearly/One-off,since:Since:date,progress:Progress %:number; dl=Next review; dated=1; act=progress'
export const MFORMS={
 // 1 vision
 v_aspire:'f=horizon:Horizon:Short-term (1-2 years)/Long-term (5+ years),area:Area:Spiritual/Emotional/Financial/Relational,measure:How we will know; dl=Target date; dated=1',
 v_goal:'f=area:Area:Spiritual/Emotional/Financial/Relational,scope:Whose goal:Joint/Individual,who:Person:member,horizon:Horizon:Short-term/Long-term,progress:Progress %:number,steps:Milestones:checklist; dl=Target date; dated=1; act=progress',
 v_mile:'f=goal:Goal,progress:Progress %:number,owner2:Responsible:member; dl=Due; dated=1; act=progress',
 v_track:'f=goal:Goal,rag:Status:On track/At risk/Behind,note:Note; dl=Check date',
 v_review:'f=cycle:Cycle:Quarterly/Half-yearly/Annual,outcome:Outcome:Keep/Adjust/Retire,change:What changes:textarea,reviewer:Reviewer:member; dl=Review date; dated=1',
 // 2 assessments
 a_quest:'f=area:Area:Communication/Emotional connection/Trust and respect/Physical intimacy/Financial alignment/Spiritual alignment/Conflict management/Custom,questions:Questions (one per line):textarea,scale:Scale:1-5/1-10; dl=Next due; dated=1',
 a_joint:'f=area:Area:Communication/Emotional connection/Trust and respect/Physical intimacy/Financial alignment/Spiritual alignment/Conflict management,space:Space:Individual/Joint,taker:Taken by:member,score:Overall (1-5):1/2/3/4/5,strength:Strength,concern:Concern; dl=Taken on',
 a_plan:'f=area:Focus area,goal:Goal,actions:Actions:checklist,progress:Progress %:number,owner2:Lead:member; dl=Review by; dated=1; act=progress',
 // 3 check-ins
 k_check:'f=cadence:Cadence:Daily/Weekly/Monthly,taker:Checking in:member,mood:Mood (1-5):1/2/3/4/5,sat:Satisfaction (1-5):1/2/3/4/5,highlight:Highlight,concern:Concern,support:I need support with,priority:Shared priority,follow:Agreed follow-up; dl=Check-in date',
 k_prompt:'f=cat:Category:Connection/Gratitude/Concerns/Future/Spiritual/Fun,used:Times used:number',
 k_well:'f=taker:Checking in:member,mood:Mood (1-5):1/2/3/4/5,stress:Stress (1-5):1/2/3/4/5,energy:Energy (1-5):1/2/3/4/5,needs:What would help; dl=Date',
 k_sat:'f=taker:Reflecting:member,sat:Satisfaction (1-5):1/2/3/4/5,best:What is working,better:What could be better; dl=Date',
 k_concern:'f=raised:Raised by:member,severity:Weight:Light/Moderate/Serious,stage:Stage:Raised/Discussing/Resolved; dl=Date; act=stage',
 k_support:'f=person:Who needs it:member,need:Support needed,from:From:Spouse/Friends/Church/Counsellor/Family,urgency:Urgency:Whenever/Soon/Now,stage:Stage:Open/Met; dl=Date; act=stage',
 k_priority:'f=area:Area,rank:Rank:number,owner2:Led by:member; dl=Until; dated=1',
 k_follow:'f=from:From check-in,owner2:Owner:member,priority:Priority:Normal/High/Low,steps:Steps:checklist; dl=Due; dated=1; act=task',
 k_sched:'f=cadence:Cadence:Daily/Weekly/Monthly,freq:Repeats:Daily/Weekly/Monthly/Yearly,time:Time:time,who:Who:member,prompt:Opening prompt; dl=Starts; dated=1',
 // 4 milestones
 ms_event:'f=year:Year,kind:Kind:Met/Courtship/Engagement/Wedding/Home/Family/Faith/Career/Other,place:Place; dl=Date',
 ms_memory:'f=kind:Memory:Proposal/Engagement/Wedding/Honeymoon/Other,place:Place,people:Who was there,feeling:How it felt; dl=Date',
 ms_anniv:'f=nth:Anniversary number:number,freq:Repeats:Yearly/Once,plan:Plan,budget:Budget:money; dl=Date; dated=1',
 ms_ach:'f=kind:Kind:Joint/Individual,who:Who:member,area:Area:Faith/Family/Career/Home/Health/Service/Other,year:Year; dl=Date',
 ms_media:'f=event:Milestone,kind:Type:Photo/Video/Audio/Letter,caption:Caption; dl=Date taken',
 ms_remind:'f=what:What to remember,lead:Remind me:7 days before/14 days before/30 days before,freq:Repeats:Yearly/Once; dl=Date; dated=1',
 ms_celebrate:'f=occasion:Occasion,budget:Budget:money,guests:Guests,steps:Preparation:checklist,planner:Planned by:member; dl=Celebration date; dated=1; act=task',
 // 5 date nights
 d_idea:'f=cat:Category:Dining/Outdoors/At home/Culture/Adventure/Faith/Free,cost:Estimated cost:money,effort:Effort:Low/Medium/High,stage:Stage:Idea/Planned/Done,source:Inspired by; act=stage',
 d_pref:'f=person:Person:member,likes:Loves,dislikes:Dislikes,budget:Comfortable budget:money,dietary:Dietary needs',
 d_night:'f=kind:Kind:Planned/Surprise,planner:Planned by:member,venue:Where,time:Time:time,budget:Budget:money,spent:Spent:money,freq:Repeats:Once/Weekly/Monthly,stage:Stage:Planned/Booked/Done/Cancelled; dl=Date; dated=1; act=stage',
 d_plan:'f=night:Date night,place:Location,address:Address,travel:Travel time,steps:Plan:checklist; dl=Date; dated=1; act=task',
 d_book:'f=night:Date night,venue:Venue,ref:Booking reference,party:Party size:number,cost:Deposit or cost:money,conf:Confirmation:Pending/Confirmed/Cancelled; dl=Booking date; dated=1',
 d_budget:'f=period:Period,allowance:Monthly allowance:money,spent:Spent so far:money,note:Note; dl=Period ends',
 d_surprise:'f=planner:Planned by:member,reveal:Reveal on,venue:Where,budget:Budget:money,clues:Clues,steps:Preparation:checklist; dl=Date; dated=1; act=task',
 d_sched:'f=freq:Repeats:Weekly/Monthly/Yearly,time:Time:time,who:Plans it:member,rotate:Rotate planner:Yes/No; dl=Starts; dated=1',
 d_memory:'f=night:Date night,rating:Rating (1-5):1/2/3/4/5,highlight:Best moment,repeat:Would we repeat:Yes/Maybe/No; dl=Date',
 d_bucket:'f=where:Where,budget:Budget:money,stage:Stage:Dreaming/Planned/Done,with:With whom; dl=Target date; act=stage',
 // 6 journal
 j_entry:'f=kind:Space:Personal/Shared,mood:Mood:Peaceful/Hopeful/Grateful/Tense/Sad/Frustrated,topic:Topic; dl=Date',
 j_topic:'f=raiser:Raised by:member,urgency:Urgency:Low/Medium/High,stage:Stage:Parked/Ready to discuss/Discussed; dl=Discuss by; dated=1; act=stage',
 j_feel:'f=feeling:Feeling,intensity:Intensity (1-5):1/2/3/4/5,trigger:What prompted it; dl=Date',
 j_observe:'f=kind:Kind:Concern/Observation/Appreciation,about:About,wish:What I would love; dl=Date',
 j_prep:'f=topic:Conversation topic,goal:What I hope for,points:Key points:checklist,opening:Opening line,tone:Tone:Calm/Warm/Direct/Gentle; dl=Conversation date; dated=1; act=task',
 j_talk:'f=topic:Topic,with:Spoke with:member,outcome:Outcome:Understood/Agreed/Partly agreed/Needs more time,agreed:What we agreed; dl=Date',
 j_pref:'f=person:Person:member,best:Best time to talk,medium:Preferred medium:In person/Call/Message/Letter,avoid:Please avoid,style:What helps me; dl=Updated',
 j_follow:'f=topic:Topic,with:With:member,priority:Priority:Normal/High/Low; dl=Discussion date; dated=1; act=task',
 j_vis:'f=space:Space:Personal journal/Shared journal/Topics,default:Default visibility:Private/Shared with spouse,note:Why',
 // 7 conflict
 c_issue:'f=raised:Raised by:member,severity:Weight:Light/Moderate/Serious,area:Area:Money/Time/Family/Parenting/Intimacy/Faith/Work/Other,stage:Stage:Raised/Discussing/Agreed/Reconciled; dl=Raised on; act=stage',
 c_view:'f=issue:Concern,person:Person:member,view:My perspective:textarea; dl=Date',
 c_under:'f=issue:Concern,person:Person:member,need:Underlying need,fear:Underlying fear; dl=Date',
 c_reflect:'f=issue:Concern,person:Person:member,feeling:Feeling,intensity:Intensity (1-5):1/2/3/4/5,part:My part in it; dl=Date',
 c_guide:'f=rule:Guideline,why:Why it matters,agreed:Agreed by both:Yes/Not yet',
 c_prop:'f=issue:Concern,by:Proposed by:member,pros:Benefits,cons:Costs,stage:Stage:Proposed/Accepted/Declined; dl=Date; act=stage',
 c_agree:'f=issue:Concern,agreement:What we agreed,review:Review in:2 weeks/1 month/3 months; dl=Review date; ap=1; dated=1',
 c_recon:'f=issue:Concern,person:Who:member,commitment:Commitment,gesture:Gesture of repair; dl=By; dated=1; act=task',
 c_follow:'f=issue:Concern,owner2:Owner:member,steps:Steps:checklist; dl=Due; dated=1; act=task',
 c_track:'f=issue:Concern,rag:Progress:Improving/Steady/Slipping,note:Note; dl=Date',
 c_resource:'f=kind:Kind:Counsellor/Helpline/Book/Course/Article/Mentor couple,contact:Contact or link,cost:Cost:money; dl=Added',
 // 8 counselling
 n_dir:'f=kind:Kind:Counsellor/Therapist/Psychologist,practice:Practice,phone:Phone,email:Email,specialty:Speciality,rate:Rate per session:money,mode:Mode:In person/Online/Both',
 n_mentor:'f=couple:Couple or mentor,church:Church or organisation,phone:Phone,focus:Focus area,since:Since:date',
 n_appt:'f=provider:Provider,time:Time:time,mode:Mode:In person/Online,cost:Cost:money,stage:Stage:Booked/Attended/Cancelled,attending:Attending:Both/Individually/Single partner; dl=Appointment date; dated=1; act=stage',
 n_obj:'f=appointment:Session,objective:Objective,outcome:Outcome; dl=Session date',
 n_note:'f=appointment:Session,author:Shared by:member,summary:Shared summary:textarea; dl=Session date',
 n_rec:'f=appointment:Session,priority:Priority:Normal/High,recommendation:Recommendation,stage:Stage:To try/Trying/Done; dl=Date; act=stage',
 n_exercise:'f=appointment:Session,freq:How often:Daily/Weekly/Monthly/One-off,progress:Progress %:number,steps:Steps:checklist; dl=Next due; dated=1; act=progress',
 n_follow:'f=appointment:Session,owner2:Owner:member,priority:Priority:Normal/High/Low; dl=Due; dated=1; act=task',
 n_spend:'f=provider:Provider,amount:Amount:money,paidby:Paid by:member,claim:Insurance claim:None/To claim/Claimed; dl=Session date',
 n_doc:'f=kind:Document:Intake form/Report/Referral/Invoice/Consent form/Other,provider:Provider; dl=Date',
 n_consent:'f=person:Person:member,scope:Covers:Session notes/Exercises/Billing/Everything,grant:Access:Private to me/Summaries only/Share all; dl=Reviewed on',
 // 9 expectations (per area generated below) + discussion + review
 x_talk:'f=area:Area,led:Led by:member,outcome:Outcome:Aligned/Partly aligned/Needs more time; dl=Date',
 x_review:'f=outcome:Outcome:Keep as is/Update/Rewrite,reviewer:Reviewer:member; dl=Review date; dated=1',
 // 10 love languages (profile + generated prefs)
 l_profile:'f=person:Person:member,w:Words of affirmation (0-10):number,q:Quality time (0-10):number,a:Acts of service (0-10):number,g:Receiving gifts (0-10):number,t:Physical touch (0-10):number; dl=Updated',
 l_gift:'f=person:For:member,occasion:Occasion,budget:Budget:money,favourites:Favourite things,sizes:Sizes or details; dl=Next occasion; dated=1',
 l_like:'f=person:Person:member,likes:Likes,dislikes:Dislikes,favourites:Favourites',
 l_detail:'f=person:Person:member,label:Detail:Birthday/Allergy/Size/Favourite/Fear/Health/Other,value:Value; dl=Date',
 l_gesture:'f=for:For:member,language:Language:Words of affirmation/Quality time/Acts of service/Receiving gifts/Physical touch,effort:Effort:Small/Medium/Big,budget:Budget:money; dl=Do by; dated=1; act=task',
 l_update:'f=person:Person:member,what:What changed,why:Why; dl=Date',
 // 11 intimacy
 i_goal:'f=person:Whose goal:member,why:Why it matters,progress:Progress %:number,steps:Steps:checklist; dl=Target date; dated=1; act=progress',
 i_pref:'f=person:Person:member,comfort:Comfortable with,explore:Would like to explore,limits:Not comfortable with; dl=Updated',
 i_spirit:'f=practice:Practice,freq:How often:Daily/Weekly/Monthly,with:Together or alone:Together/Alone; dl=Next',
 i_activity:'f=kind:Kind:Affection/Touch/Connection/Play/Rest,freq:How often:Daily/Weekly/Monthly,effort:Effort:Low/Medium/High; dl=Next; dated=1; act=task',
 i_prompt:'f=cat:Category:Emotional/Physical/Spiritual/Practical,stage:Stage:To ask/Discussed,answer:What we learned; dl=Discussed on; act=stage',
 i_boundary:'f=person:Person:member,boundary:Boundary,level:Importance:Preference/Firm/Absolute; dl=Review date; ap=1; dated=1',
 i_comfort:'f=person:Person:member,area:Area:Emotional/Physical/Spiritual/Practical,level:Comfort (1-5):1/2/3/4/5,note:Note; dl=Date',
 i_resource:'f=kind:Kind:Article/Book/Course/Clinic/Video/Helpline,source:Source or link,topic:Topic:Relationship wellness/Intimacy/Reproductive health/Sexual wellness/Fertility,stage:Stage:To read/Read; dl=Added; act=stage',
 i_concern:'f=person:Raised by:member,since:Since:date,stage:Stage:Noted/Discussing/Seeking help/Resolved; dl=Date; act=stage',
 i_reflect:'f=person:Whose reflection:member,mood:Mood:Content/Hopeful/Uncertain/Distant/Close,topic:Topic; dl=Date',
 i_share:'f=item:Information to share,with:Share with:Spouse/Counsellor/Doctor,consent:Consent:Not yet/Granted/Withdrawn,expires:Until; dl=Decided on',
 // 12 appreciation
 p_thanks:'f=to:To:member,from:From:member,about:What for,kind:Kind:Gratitude/Affirmation/Recognition; dl=Date',
 p_message:'f=to:To:member,from:From:member,occasion:Occasion,delivery:Delivery:Sent/Scheduled; dl=Date',
 p_contrib:'f=person:Person:member,contribution:Contribution,impact:Impact on us; dl=Date',
 p_achieve:'f=person:Person:member,achievement:Achievement,celebrate:Celebrated:Yes/Not yet; dl=Date',
 p_gesture:'f=from:From:member,to:To:member,gesture:Gesture,cost:Cost:money; dl=Date',
 p_shared:'f=theme:Theme,both:Written together:Yes/No; dl=Date',
 p_letter:'f=from:From:member,to:To:member,occasion:Occasion,sealed:Sealed until:Delivered/Anniversary/Birthday; dl=Date',
 p_remind:'f=to:Remind:member,freq:How often:Daily/Weekly/Monthly,idea:Prompt; dl=Next; dated=1',
 // 13 retreats
 r_plan:'f=kind:Kind:Annual/Spiritual/Relationship development,theme:Theme,nights:Nights:number,budget:Total budget:money,stage:Stage:Dreaming/Planning/Booked/Completed; dl=Start date; dated=1; act=stage',
 r_obj:'f=retreat:Retreat,objective:Objective,measure:How we will know,met:Met:Not yet/Partly/Yes; dl=Date',
 r_dest:'f=retreat:Retreat,place:Destination,lodging:Accommodation,ref:Booking reference,cost:Cost:money,conf:Confirmation:Pending/Confirmed; dl=Check-in date; dated=1',
 r_budget:'f=retreat:Retreat,cat:Category:Travel/Lodging/Food/Activities/Childcare/Other,planned:Planned:money,actual:Actual:money; dl=Date',
 r_session:'f=retreat:Retreat,lead:Led by:member,time:Time:time,length:Minutes:number,steps:Outline:checklist; dl=Date; dated=1',
 r_topic:'f=retreat:Retreat,exercise:Reflection exercise,questions:Questions:checklist; dl=Date',
 r_itin:'f=retreat:Retreat,time:Time:time,place:Where,note:Notes; dl=Day; dated=1',
 r_resource:'f=retreat:Retreat,kind:Kind:Book/Workbook/Playlist/Scripture/Video,source:Source or link',
 r_lesson:'f=retreat:Retreat,who:Learned by:member,apply:How we will apply it; dl=Date',
 r_commit:'f=retreat:Retreat,who:Who:member,commitment:Commitment; dl=Start; dated=1; act=task',
 r_follow:'f=retreat:Retreat,owner2:Owner:member,steps:Steps:checklist; dl=Due; dated=1; act=task',
 // 14 commitments
 cm_time:'f=commitment:Commitment,freq:Frequency:Daily/Weekly/Monthly/Yearly,start:Starts:date; dl=Ends; dated=1',
 cm_log:'f=commitment:Commitment,person:Who:member,kept:Result:Kept/Partly/Missed,note:Note; dl=Date',
 cm_remind:'f=commitment:Commitment,lead:Remind:Same day/1 day before/3 days before,freq:Repeats:Daily/Weekly/Monthly; dl=Starts; dated=1',
 cm_review:'f=commitment:Commitment,outcome:Outcome:Renew/Adjust/Release,change:What changes,reviewer:Reviewer:member; dl=Review date; dated=1',
 m_report:'f=period:Period,kind:Report:Overview/Annual/Assessment/Retreat; dl=Date'
}
ASSESS.forEach(([,a],i)=>{MFORMS['as'+i]=`f=space:Space:Individual/Joint,taker:Taken by:member,${Q(...ASSESS[i][2])},strength:Strength,concern:Concern; dl=Taken on`})
EXPECT.forEach((e,i)=>{MFORMS['x'+i]='f=expectation:What I expect,priority:Importance:Essential/Important/Nice to have,alignment:Alignment:Aligned/Partly aligned/Needs discussion,partner:Spouse’s view,flex:Where I can flex; dl=Review date; ap=1; dated=1'})
PREF.forEach((e,i)=>{MFORMS['lp'+i]='f=person:Person:member,preference:Preference,example:A good example,avoid:Please avoid; dl=Updated'})
COMMIT.forEach((e,i)=>{MFORMS['cm'+i]=CM})
MFORMS.cm8=CM

const A=ASSESS.map((a,i)=>[a[0],'as'+i])
const X=EXPECT.map((e,i)=>[e,'x'+i])
const P=PREF.map((e,i)=>[e,'lp'+i])
const C=COMMIT.map((e,i)=>[e,'cm'+i])
// [title, prompt, view, default access, features]
export const MAR=[
['Marriage Vision and Goals','What do we want to build together?','m-vision','Together',[['Marriage vision and mission statements','statement'],['Shared purpose and aspirations','v_aspire'],['Spiritual, emotional, financial and relational goals','v_goal'],['Short-term and long-term marriage goals','v_goal'],['Individual and collective development goals','v_goal'],['Goal milestones and timelines','v_mile'],['Progress tracking','v_track'],['Periodic goal review','v_review']]],
['Relationship Health Assessments','Communication check-up','m-assess','Private',[['Customisable relationship assessment questionnaires','a_quest'],...A.slice(0,7),['Individual and joint assessments','a_joint'],['Relationship improvement plans','a_plan'],['Historical assessment comparison','m_report']]],
['Couple Check-ins','Weekly check-in','m-checkins','Private',[['Daily, weekly and monthly check-ins','k_check'],['Customisable conversation prompts','k_prompt'],['Emotional wellbeing check-ins','k_well'],['Relationship satisfaction reflections','k_sat'],['Current concerns and challenges','k_concern'],['Individual support needs','k_support'],['Shared priorities','k_priority'],['Agreed follow-up actions','k_follow'],['Check-in history','k_check'],['Recurring reminders','k_sched']]],
['Marriage Milestones','Our wedding day','m-milestones','Together',[['Relationship timeline','ms_event'],['Proposal and engagement memories','ms_memory'],['Wedding anniversary','ms_anniv'],['Significant relationship achievements','ms_ach'],['Shared accomplishments','ms_ach'],['Milestone photographs and videos','ms_media'],['Anniversary reminders','ms_remind'],['Milestone celebration planning','ms_celebrate'],['Marriage memory archive','ms_memory']]],
['Date Night Planning','Friday dinner out','m-dates','Together',[['Date ideas and inspiration','d_idea'],['Individual date preferences','d_pref'],['Date night calendar','d_night'],['Activity and location planning','d_plan'],['Reservations and booking records','d_book'],['Date night budgeting','d_budget'],['Surprise date planning','d_surprise'],['Recurring date schedules','d_sched'],['Date memories and reflections','d_memory'],['Shared experience bucket list','d_bucket']]],
['Communication Journal','A conversation I want to have','m-journal','Private',[['Personal and shared journal entries','j_entry'],['Conversation topics','j_topic'],['Thoughts and feelings','j_feel'],['Concerns and observations','j_observe'],['Conversation preparation','j_prep'],['Meaningful conversation records','j_talk'],['Communication preferences','j_pref'],['Agreed follow-up discussions','j_follow'],['Private and shared visibility settings','j_vis'],['Journal history','j_entry']]],
['Conflict Resolution Framework','Disagreement about weekends','m-conflict','Private',[['Concern and disagreement documentation','c_issue'],['Individual perspectives','c_view'],['Identification of underlying concerns','c_under'],['Emotional reflection','c_reflect'],['Conflict resolution guidelines','c_guide'],['Proposed solutions','c_prop'],['Mutually agreed resolutions','c_agree'],['Reconciliation commitments','c_recon'],['Follow-up actions','c_follow'],['Resolution progress tracking','c_track'],['Professional support resources','c_resource']]],
['Marriage Counselling Records','Session with our counsellor','m-counselling','Private',[['Counsellor and therapist directory','n_dir'],['Marriage mentor directory','n_mentor'],['Counselling appointment scheduling','n_appt'],['Session objectives','n_obj'],['Voluntarily shared session notes','n_note'],['Professional recommendations','n_rec'],['Assigned exercises and activities','n_exercise'],['Follow-up commitments','n_follow'],['Counselling expenditure','n_spend'],['Confidential document storage','n_doc'],['Individual consent and access controls','n_consent']]],
['Shared Expectations','What we expect of each other','m-expect','Together',[...X.slice(0,10),['Expectation alignment discussions','x_talk'],['Periodic review and updates','x_review']]],
['Love Languages and Preferences','How I feel most loved','m-love','Together',[['Individual love language profiles','l_profile'],...P.slice(0,1),...P.slice(1,2),['Gift preferences','l_gift'],...P.slice(2,3),...P.slice(3,4),...P.slice(4,5),...P.slice(5,6),['Personal interests and dislikes','l_like'],['Important personal details','l_detail'],['Personalised gesture suggestions','l_gesture'],['Preference updates','l_update']]],
['Intimacy and Relationship Wellness','Our emotional closeness','m-intimacy','Private',[['Emotional intimacy goals','i_goal'],['Physical intimacy preferences','i_pref'],['Spiritual intimacy','i_spirit'],['Affection and connection activities','i_activity'],['Intimacy conversation prompts','i_prompt'],['Mutual consent and personal boundaries','i_boundary'],['Individual comfort levels','i_comfort'],['Relationship wellness resources','i_resource'],['Reproductive and sexual wellness resources','i_resource'],['Intimacy-related concerns','i_concern'],['Private reflections','i_reflect'],['Consent-based information sharing','i_share']]],
['Appreciation Journal','Thank you for today','m-appreciation','Together',[['Daily expressions of gratitude','p_thanks'],['Appreciation messages','p_message'],['Words of affirmation','p_thanks'],['Recognition of individual contributions','p_contrib'],['Celebration of personal achievements','p_achieve'],['Meaningful gestures','p_gesture'],['Shared gratitude reflections','p_shared'],['Love letters','p_letter'],['Appreciation reminders','p_remind'],['Appreciation history','p_thanks']]],
['Marriage Retreats','Our annual retreat','m-retreats','Together',[['Annual marriage retreat planning','r_plan'],['Spiritual retreat planning','r_plan'],['Relationship development retreats','r_plan'],['Retreat objectives','r_obj'],['Retreat destination and accommodation','r_dest'],['Retreat budgeting','r_budget'],['Activity and session planning','r_session'],['Discussion topics and reflection exercises','r_topic'],['Retreat itineraries','r_itin'],['Retreat resources','r_resource'],['Lessons and reflections','r_lesson'],['Post-retreat commitments','r_commit'],['Follow-up action tracking','r_follow']]],
['Individual and Collective Commitments','A promise I am making','m-commit','Together',[...C.slice(0,8),['Commitment frequency and timelines','cm_time'],['Recurring commitments','cm8'],['Progress tracking','cm_log'],['Reminders and notifications','cm_remind'],['Commitment review and renewal','cm_review']]],
['Marriage and Relationship Dashboard','Annual marriage review','m-dashboard','Together',['Marriage vision and goals overview','Upcoming marriage milestones','Upcoming date nights','Scheduled couple check-ins','Shared relationship assessment summaries','Active relationship development goals','Outstanding mutual commitments','Upcoming counselling appointments','Marriage retreat plans','Recent shared appreciation messages','Shared relationship memories','Annual marriage review','Reminders and notifications'].map(f=>[f,'m_report'])]
]
