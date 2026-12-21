// Feature specifications for categories 3-20.
// Each line: kind; option=value; ... ; f=extra fields ; s=seed titles (demo only)
// Field syntax: key:Label:type  (type = text|money|number|date|time|member|textarea|checklist or a/b/c options)
const T=new Set(['text','money','number','date','time','member','textarea','checklist'])
export const parseFields=s=>s?s.split(',').map(p=>{const [k,l,t]=p.split(':');return {k,l:l||k,t:!t?'text':T.has(t)?t:'select',o:t&&!T.has(t)?t.split('/'):null}}):[]
export const KINDS={
 money:{f:'flow:Type:Expense/Income,amount:Amount:money,party:Payee or source,cat:Category,method:Method:Card/Cash/Bank transfer/Standing order',dl:'Date',dated:0},
 budget:{f:'cat:Budget line,planned:Planned:money,actual:Actual so far:money,period:Period:Monthly/Quarterly/Yearly',dl:'Month',dated:0},
 account:{f:'atype:Account type:Savings/Current/Fixed deposit/Emergency/Retirement/Education/Other,institution:Institution,balance:Balance:money,target:Target:money,rate:Interest %:number,monthly:Monthly contribution:money',dl:'Balance as at',dated:0},
 debt:{f:'lender:Lender,balance:Balance owed:money,original:Original amount:money,rate:Interest rate %:number,payment:Monthly payment:money',dl:'Next payment due',dated:1},
 holding:{f:'cls:Asset class:Equities/Bonds/Cash/Property/Funds/Crypto/Other,platform:Platform,cost:Amount invested:money,value:Current value:money,units:Units:number',dl:'Valued on',dated:0},
 bill:{f:'payee:Payee,amount:Amount:money,cad:Frequency:Monthly/Weekly/Quarterly/Yearly,pay:Payment:Manual/Auto-pay,acct:Account or reference',dl:'Next due',dated:1},
 goal:{f:'target:Target:number,current:Current:number,unit:Unit',dl:'Target date',dated:1},
 task:{f:'assignee:Assigned to:member,repeat:Repeats:Once/Daily/Weekly/Monthly/Yearly,priority:Priority:Normal/High/Low,steps:Steps:checklist',dl:'Next due',dated:1},
 event:{f:'time:Starts:time,end:Ends:time,who:Who:member,place:Location,repeat:Repeats:Once/Daily/Weekly/Monthly/Yearly',dl:'Date',dated:1},
 contact:{f:'org:Organisation,role:Role,phone:Phone,email:Email,address:Address,rating:Rating:/1/2/3/4/5',dl:'Last contacted',dated:0},
 document:{f:'dtype:Document type,number:Reference number,holder:Holder:member,issuer:Issued by,issued:Issue date:date,keep:Where it is kept',dl:'Expires',dated:1},
 asset:{f:'atype:Type,value:Current value:money,price:Purchase price:money,acquired:Acquired:date,place:Location,serial:Serial or reference,warranty:Warranty ends:date,insured:Insured:Yes/No',dl:'Valued on',dated:0},
 stock:{f:'qty:Quantity:number,unit:Unit,min:Reorder at:number,place:Stored in',dl:'Best before',dated:1},
 journal:{f:'rating:Rating:/1/2/3/4/5,tags:Tags',dl:'Date',dated:0},
 prayer:{f:'for:For whom,raised:Requested by:member,answered:Answered on:date',dl:'Date raised',dated:0},
 project:{f:'budget:Budget:money,spent:Spent so far:money,start:Start date:date,progress:Progress %:number,risk:Risk:Low/Medium/High,steps:Milestones:checklist',dl:'Target completion',dated:1},
 mealplan:{f:'meal:Meal:Dinner/Breakfast/Lunch/Snack,cook:Cook:member,prep:Prep minutes:number,ingredients:Ingredients',dl:'Date',dated:1},
 trip:{f:'where:Destination,back:Return date:date,budget:Budget:money,spent:Spent:money,with:Travelling,booked:Booking:Planning/Booked/Confirmed',dl:'Departure',dated:1},
 kin:{f:'relation:Relationship,side:Side:Maternal/Paternal/In-law/Friend,parent:Parent (name),born:Born:date,city:Lives in,phone:Phone,support:Monthly support:money',dl:'Next contact',dated:0},
 entry:{f:'',dl:'Due or review date',dated:1},
 report:{f:'',dl:'Date',dated:0}
}
const STAFF='role:Role,wage:Monthly pay:money,phone:Phone,days:Days worked,start:Start date:date,contract:Contract ends:date'
const GROCERY='store:Store,budget:Budget:money,items:Shopping list:checklist'
const TAX='taxType:Tax type:Income tax/Property tax/VAT/Other,member:Taxpayer:member,amount:Amount due:money,reference:Reference'
const SUPPORT='recipient:Recipient,amount:Amount:money,purpose:Purpose,frequency:Frequency:Monthly/Quarterly/Yearly/One-off'
const PLAN='scenario:Scenario,steps:Steps:checklist,point:Meeting point'
const raw=[
// 3 Financial management
[
'money; flow=Income; dl=Received; s=Kemi design commission::Kemi|Dami monthly salary::Dami|Kemi freelance retainer|Rental room income|Child benefit payment',
'budget; s=Groceries and food|Utilities and bills|Transport and fuel|Children and school|Home maintenance|Giving and tithes',
'money; flow=Expense; dl=Spent; s=Weekly supermarket shop|Boiler service call|Amara swim club fees|Pharmacy and school supplies|Family cinema evening',
'entry; dl=Date; sum=amount; grp=member; f=member:Contributor:member,amount:Amount:money,towards:Towards,account:Account:Joint/Individual; s=Kemi to joint account|Dami to joint account|Kemi to kitchen fund|Dami personal savings',
'account; atype=Savings; s=Joint savings::Cobalt Credit Union|Kitchen fund|Reunion travel pot|Children education savings',
'holding; s=Index fund portfolio::Equities|Government bond ladder::Bonds|Dividend shares::Equities|Property fund::Property',
'debt; s=Car loan (hatchback)|Mortgage top-up|Store credit card|Student loan',
'account; atype=Emergency; s=Three months of essentials|Home repairs buffer|Medical emergency pot',
'goal; unit=$; s=Kitchen fund 2027|Cookbook print run|Children education fund|Family holiday fund|Debt-free by 2029',
'bill; s=Mortgage payment|Broadband and phone|Home insurance|Streaming and music|Gym membership|Council tax',
'entry; dl=Deadline; sum=amount; grp=taxType; f='+TAX+'; s=Self-assessment return::Income tax|Property tax instalment::Property tax|Quarterly VAT filing::VAT',
'document; doc=Policy; f=premium:Annual premium:money,cover:Cover amount:money; s=Home and contents policy|Family life insurance|Car insurance|Travel insurance (annual)',
'account; v=networth; atype=Other; s=Cash on hand|Pension pot (Dami)|Pension pot (Kemi)',
'goal; unit=$; dl=Retire by; s=Retirement pot (Dami)|Retirement pot (Kemi)|Joint retirement income target',
'entry; dl=Next payment; sum=amount; grp=recipient; f='+SUPPORT+'; s=Support for Grandma Sade|School fees for cousin Tolu|Uncle Bode medical help',
'entry; dl=Needed by; sum=amount; grp=decision; act=decision; f=amount:Amount:money,requester:Requested by:member,decision:Decision:Pending/Approved/Declined,approver:Approver:member,reason:Reason; s=Second car repair|New laptop for Amara|Reunion catering deposit|Kitchen appliance upgrade',
'money; flow=Expense; dl=Given; cat=Giving; party=Recipient; s=Monthly tithe|Pantry food drive|School fundraiser|Church building fund',
'entry; v=finreport; dl=Month; sum=saved; f=income:Take-home pay:money,bills:Bills and regular costs:money,food:Food:money,other:Other spending:money,saved:Available to save:money; s=Monthly cash flow report'
],
// 4 Household operations
[
'task; f=room:Area; s=Take out the recycling::Tobi|Water the herbs::Amara|Set the dinner table|Sweep the porch',
'entry; dl=Review date; grp=assignee; f=assignee:Assigned to:member,area:Area,frequency:Frequency:Daily/Weekly/Monthly,backup:Backup:member; s=Kitchen clean-up|Pet and garden care|Laundry folding',
'task; f=room:Room; s=Deep clean the kitchen|Bathrooms and mirrors|Bedrooms and bedding|Windows and skirting',
'task; f=load:Load:Whites/Colours/Bedding/Towels/Delicates; s=Towels and bedding|School uniforms|Delicates and wool',
'entry; dl=Start date; grp=routine; f=routine:Routine:Morning/School run/Evening/Bedtime/Weekend,time:Time:time,steps:Steps:checklist; s=Morning launch|Bedtime wind-down|Sunday reset',
'entry; dl=Shop date; sum=budget; grp=store; f='+GROCERY+'; s=Weekly market shop::Mile End Market|Bulk supermarket run::Fairprice|Corner shop top-up',
'stock; place=Supplies cupboard; s=Laundry detergent::bottle|Dish soap::bottle|Toilet paper::rolls|Light bulbs::pack|Batteries AA::pack',
'task; f=stream:Stream:General/Recycling/Compost/Bulk; s=Bins out (Tuesday)|Recycling sort|Garden waste collection',
'bill; f=meter:Meter reading:number; s=Electricity|Gas heating|Water and sewerage|Broadband|Mobile plans',
'entry; dl=Contract ends; sum=wage; grp=role; f='+STAFF+'; s=Rosa (Friday housekeeping)::Housekeeper|Jo (errands and driving)::Driver|Mr Adel (gardener)::Gardener',
'contact; s=Plumber::Hassan Plumbing|Electrician::Bright Sparks|Boiler engineer::HeatCare|Locksmith::24/7 Locks|Handyman::Mr Okoro',
'money; flow=Expense; dl=Spent; cat=Home; s=Sink repair|Replacement door handles|Garden tools|Paint and brushes',
'entry; dl=Review date; grp=area; f=area:Area,steps:Procedure steps:checklist; s=Guest room reset|Weekly fridge clear-out|Storm preparation|Holiday house shut-down',
'task; dl=Next run; repeat=Weekly; f=room:Trigger; s=Monthly smoke-alarm test|Seasonal gutter check|Quarterly filter changes',
'event; type=Household; s=Gardener visit|Plumber appointment|Bulk waste collection|Window cleaner'
],
// 5 Property and assets
[
'asset; atype=Residential; s=14 Maple Street::Home|Parking space',
'asset; atype=Land; s=Plot at Ikoyi Heights|Family land (Ibadan)',
'asset; atype=Vehicle; f=plate:Plate,mileage:Mileage:number,regExpiry:Registration expiry:date; s=Hatchback (family car)::AB12 CDE|Dami’s bicycle',
'asset; atype=Appliance; s=Fridge-freezer|Washing machine|Oven (new)|Dishwasher',
'asset; atype=Valuables; s=Grandma’s gold jewellery|Camera and lenses|Piano|Art collection',
'document; doc=Title deed; s=Maple Street deed|Land title Ikoyi|Vehicle logbook',
'entry; dl=Valuation date; sum=value; grp=asset; f=asset:Asset,value:Valuation:money,valuer:Valuer,method:Method:Professional/Market comparison/Self-assessed; s=Home valuation 2026|Jewellery appraisal|Piano valuation',
'task; dl=Next service; f=asset:Asset,cost:Est. cost:money; s=Boiler annual service|Roof and gutter check|Hatchback MOT|Chimney sweep',
'project; type=Renovation; s=Kitchen renovation|Bathroom refit|Loft insulation',
'document; doc=Warranty; f=product:Product; s=Oven warranty|Washing machine warranty|Roof guarantee|Laptop warranty',
'bill; cad=Yearly; payee=Council; s=Property tax (Maple Street)|Land rates|Water rates',
'entry; dl=Date; sum=price; grp=action; f=action:Action:Acquired/Sold/Gifted/Disposed,asset:Asset,price:Price:money,counterparty:Counterparty; s=Bought the oven|Sold the old sofa|Donated the bicycle',
'debt; s=Home mortgage|Equity release|Car finance',
'entry; dl=Lease ends; sum=rent; grp=property; f=property:Property,tenant:Tenant,rent:Monthly rent:money,deposit:Deposit:money; s=Garden flat tenancy|Annexe room let',
'document; doc=Policy; f=premium:Annual premium:money,cover:Cover amount:money; s=Buildings insurance|Contents insurance|Valuables cover|Vehicle cover'
],
// 6 Spiritual
[
'entry; dl=Review date; f=season:Season theme,scripture:Anchor scripture; s=Our family vision for the year|A home of prayer',
'journal; rl=Atmosphere; s=Evening altar: gratitude|Sunday altar: worship|Altar for the new school term|Altar in the kitchen',
'event; type=Prayer; repeat=Weekly; s=Morning prayer|Friday family prayer|Sunday intercession',
'prayer; s=Grandma’s hip surgery|Dami’s work decision|Amara’s exams|Provision for the kitchen',
'prayer; ans=1; s=Safe travels to the reunion|Healing for Tobi’s ear|Favour on the new house',
'entry; dl=Session date; grp=book; f=book:Book,passage:Passage,leader:Leader:member,takeaway:Key takeaway:textarea; s=Philippians 4|Psalm 91|Proverbs 3|Ruth',
'entry; dl=Recite by; grp=member; avg=progress; f=verse:Verse,member:Memoriser:member,progress:Progress %:number; s=Psalm 23::Tobi|John 3:16::Amara|Proverbs 3:5-6::Kemi',
'event; type=Fast; s=Monthly family fast|Daniel fast|Day of prayer and fasting',
'entry; dl=Received on; grp=state; f=source:Given by,state:State:Waiting/In progress/Fulfilled,scripture:Reference; s=Word about the home|Promise for the children|Word for Grandma',
'entry; dl=Retreat date; sum=cost; f=venue:Venue,cost:Cost:money,attendees:Attendees,theme:Theme; s=Family retreat at the lakehouse|Marriage retreat|Church conference',
'entry; dl=Added; grp=type; f=author:Author,type:Type:Book/Devotional/Audio/Video,progress:Reading:Not started/Reading/Finished,pages:Pages:number; s=Our Daily Bread|The Case for Christ|Children’s Bible storybook',
'entry; dl=Next date; grp=ministry; sum=hours; f=ministry:Ministry,role:Role,frequency:Frequency:Weekly/Monthly/Quarterly,hours:Hours per month:number; s=Choir (Amara)|Ushering team (Dami)|Food pantry volunteering|Sunday school',
'project; type=Service; s=Pantry volunteering rota|Neighbourhood prayer walk|Christmas hamper drive',
'entry; dl=Date; grp=type; f=type:Milestone:Baptism/Dedication/Confirmation/Commissioning/Other,member:Member:member,place:Place; s=Tobi’s dedication|Amara’s baptism|Family commissioning prayer',
'entry; dl=Date; f=person:Person,generation:Generation,story:Story:textarea; s=Grandma’s conversion story|Grandpa’s prayer notebook|The family altar begins'
],
// 7 Health
[
'entry; v=health; grp=member; f=member:Member:member,blood:Blood group:A+/A-/B+/B-/AB+/AB-/O+/O-,height:Height cm:number,weight:Weight kg:number,conditions:Conditions,allergies:Allergies,gp:Primary clinician; s=Kemi’s health profile|Dami’s health profile|Amara’s health profile|Tobi’s health profile|Grandma Sade’s health profile',
'entry; dl=Date; grp=member; f=member:Member:member,condition:Condition,provider:Provider,outcome:Outcome:Resolved/Ongoing/Monitoring; s=Tobi’s ear infection|Dami’s knee strain|Grandma’s hypertension review',
'event; type=Medical; f=provider:Provider; s=Dental check-up|GP review|Eye test|Paediatric check',
'entry; v=meds; dl=Refill due; grp=member; f=member:Member:member,drug:Medication,dose:Dose,frequency:Frequency:Daily/Twice daily/Weekly/As needed,supply:Days of supply left:number,prescriber:Prescriber; s=Grandma blood-pressure tablets|Amara inhaler|Dami vitamin D',
'entry; dl=Next dose due; grp=member; f=member:Member:member,vaccine:Vaccine,dose:Dose,given:Date given:date,provider:Clinic; s=Tobi MMR booster|Amara HPV|Grandma flu jab|Family COVID booster',
'document; doc=Policy; f=premium:Annual premium:money,cover:Cover amount:money; s=Family health plan|Dental cover|Grandma’s supplementary plan',
'entry; dl=Next due; grp=member; f=member:Member:member,test:Screening,last:Last done:date,result:Result:Normal/Follow-up/Pending; s=Dami blood pressure|Kemi eye screening|Grandma bone density',
'entry; dl=Date; grp=relative; f=relative:Relative,condition:Condition,age:Age at onset:number; s=Grandpa: heart condition|Auntie Bisi: diabetes|Uncle Bode: high blood pressure',
'journal; rl=Mood; s=Weekly mood check|After the busy week|Quiet Sunday reflection|Before school returns',
'goal; unit=km; s=Family 5K in spring|Dami 10,000 steps|Amara swim 40 lengths',
'contact; s=Dr Okafor (GP)::Maple Surgery|Dr Lim (dentist)::Smile Dental|Optician::ClearView|Pharmacy::Greenleaf',
'entry; grp=member; f=member:Member:member,blood:Blood group,allergies:Allergies,medications:Current medications,contact:Emergency contact,insurer:Insurer; s=Kemi emergency card|Dami emergency card|Amara emergency card|Tobi emergency card|Grandma Sade emergency card',
'entry; dl=Next appointment; f=week:Weeks:number,provider:Midwife or doctor,checkup:Check-up type:Scan/Blood test/Antenatal class/Postnatal,plan:Birth plan:textarea; s=Antenatal planning notes',
'entry; dl=Next visit; grp=carer; f=carer:Carer:member,need:Support need:Mobility/Medication/Meals/Company/Transport,frequency:Frequency:Daily/Weekly/Monthly; s=Grandma Sade’s weekly check-in|Grandma’s medication support|Transport to hospital visits',
'money; flow=Expense; dl=Spent; cat=Health; s=Dental fillings|Optician glasses|Pharmacy items|Physiotherapy session'
],
// 8 Food and nutrition
[
'mealplan; s=Jollof rice and chicken|Egusi soup and pounded yam|Pasta night|Saturday pancakes|Grilled fish and plantain',
'entry; grp=cuisine; avg=prep; f=cuisine:Cuisine,serves:Serves:number,prep:Prep minutes:number,source:Passed down by,ingredients:Ingredients:checklist; s=Grandma’s jollof rice|Moi moi|Banana bread|Pepper soup',
'entry; grp=diet; f=member:Member:member,likes:Likes,dislikes:Dislikes,diet:Diet:None/Vegetarian/Vegan/Halal/Kosher/Low-sugar; s=Kemi preferences|Tobi preferences|Amara preferences|Grandma preferences',
'entry; grp=severity; warn=severity=Severe:Severe allergy; f=member:Member:member,allergen:Allergen,severity:Severity:Mild/Moderate/Severe,reaction:Reaction,plan:Action plan; s=Tobi: peanuts|Amara: shellfish|Kemi: penicillin (not food)',
'stock; place=Pantry; s=Long-grain rice::kg|Black-eyed beans::kg|Tinned tomatoes::tins|Cooking oil::litres|Plain flour::kg|Oats::kg',
'stock; place=Fridge or freezer; s=Chicken pieces::kg|Frozen spinach::bags|Milk::litres|Eggs::dozen|Yoghurt::tubs',
'entry; dl=Shop date; sum=budget; f='+GROCERY+'; s=Saturday market list|Midweek top-up|Party supplies list',
'money; flow=Expense; dl=Spent; cat=Food; party=Store; s=Weekly shop|Market vegetables|Bakery order|Takeaway Friday|Grocery envelope',
'stock; place=Fridge; s=Milk (opened)::litres|Leftover stew::tubs|Fresh fish::kg|Salad greens::bags',
'task; f=dish:Dish; s=Sunday batch cooking|Freeze soup portions|Prep school lunches',
'entry; grp=member; dl=Review date; f=member:Member:member,calories:Daily calories:number,protein:Protein g:number,water:Water litres:number,focus:Focus; s=Dami fitness plan|Tobi growth plan|Grandma low-salt plan',
'contact; s=Mile End Market::Fresh produce|Mama Nkechi::Spices|Harvest Bakery::Bread|Fishmonger::Seafood',
'event; type=Dining; s=Friday family dinner|Sunday lunch|Birthday supper|Guests for dinner',
'entry; dl=Date; sum=cost; grp=reason; f=item:Item,cost:Value wasted:money,reason:Reason:Expired/Left over/Spoiled/Over-bought; s=Bread went stale|Unused vegetables|Expired yoghurt'
],
// 9 Calendar
[
'event; v=calendar; s=Family meeting|Parent-teacher evening|Grandma visit|Garden day',
'event; v=people; s=Kemi: client call|Dami: late shift|Amara: choir rehearsal|Tobi: swim practice|Kunle: chess club|Ife: dance class|Grandpa Femi: garden club',
'event; type=Birthday; repeat=Yearly; s=Amara’s birthday|Tobi’s birthday|Grandma Sade’s birthday|Dami’s birthday|Grandpa Femi’s birthday|Kunle’s birthday|Ife’s birthday',
'event; type=School; s=Amara’s concert|Sports day|Parents’ evening|Last day of term',
'event; type=Work; s=Dami night shift|Kemi site visit|Quarterly review|Client workshop',
'event; type=Medical; f=provider:Provider; s=Dental check-up|GP review|Eye test|Vaccination clinic',
'event; type=Meeting; repeat=Weekly; s=Sunday family council|Cookbook committee|Monthly budget review',
'event; type=Faith; repeat=Weekly; s=Sunday service|Midweek prayer|Choir practice',
'event; type=Holiday; f=budget:Budget:money; s=Summer holiday|Half-term break|Christmas at Bisi’s|Bank holiday weekend',
'event; v=reminders; s=Pay the gas bill|Return library books|Call the plumber',
'event; v=recurring; repeat=Weekly; s=Weekly shop|Thursday walk|Bins out|Swim practice',
'event; v=conflicts; s=Concert clashes with night shift|Dentist and parents’ evening',
'event; v=availability; s=Away: Dami’s conference|Kemi: client trip',
'event; type=Transport; f=driver:Driver:member; s=School run (morning)|Airport pickup|Choir lift',
'event; type=Family time; v=timebalance; s=Board game night|Saturday walk|Cooking together'
],
// 10 HR
[
'entry; dl=Interview date; grp=stage; f=role:Role,candidate:Candidate,stage:Stage:Applied/Interview/Trial/Offer/Hired/Declined,expected:Expected pay:money,phone:Phone; s=Part-time housekeeper search|Driver interview|After-school helper',
'entry; dl=Contract ends; sum=wage; grp=role; f='+STAFF+'; s=Nanny for the children',
'entry; dl=Contract ends; sum=wage; grp=role; f='+STAFF+'; s=Rosa (Friday housekeeping)::Housekeeper|Cleaning service lead',
'entry; dl=Contract ends; sum=wage; grp=role; f='+STAFF+'; s=Jo (errands and driving)::Driver',
'entry; dl=Contract ends; sum=wage; grp=role; f='+STAFF+'; s=Weekend caregiver for Grandma::Caregiver',
'entry; dl=Contract ends; sum=wage; grp=role; f='+STAFF+',idno:ID number; s=Rosa profile::Housekeeper|Jo profile::Driver|Mr Adel profile::Gardener',
'document; doc=Contract; f=wage:Monthly pay:money; s=Rosa employment contract|Jo employment contract|Mr Adel service agreement',
'entry; dl=Check date; grp=result; f=person:Person,check:Check type:ID/Criminal record/References/Medical,result:Result:Clear/Pending/Concern,agency:Agency; s=Rosa reference check|Jo ID verification|Weekend caregiver check',
'money; flow=Expense; dl=Paid; cat=Payroll; party=Staff member; s=Rosa monthly pay|Jo monthly pay|Mr Adel monthly pay',
'entry; dl=Date; sum=hours; grp=staff; f=staff:Staff member,hours:Hours worked:number,attend:Attendance:Present/Late/Absent; s=Rosa Friday|Jo Tuesday|Mr Adel Saturday',
'entry; dl=Leave starts; sum=days; grp=type; act=approval; f=staff:Staff member,type:Leave type:Annual/Sick/Unpaid/Compassionate,days:Days:number,returns:Returns on:date,approval:Approval:Pending/Approved/Declined; s=Rosa annual leave|Jo sick leave|Mr Adel unpaid leave',
'entry; dl=Review date; avg=score; grp=staff; f=staff:Staff member,score:Score (1-5):1/2/3/4/5,strengths:Strengths,improve:Improvement areas; s=Rosa annual review|Jo six-month review|Mr Adel review',
'entry; dl=Session date; sum=cost; f=staff:Staff member,course:Course,cost:Cost:money,hours:Hours:number; s=First aid course|Defensive driving|Food hygiene',
'task; f=staff:Duty area; s=Rosa: kitchen and laundry|Jo: school run|Mr Adel: garden and bins',
'contact; s=Rosa’s emergency contact|Jo’s emergency contact|Mr Adel’s emergency contact',
'entry; dl=Last day; sum=final; f=staff:Staff member,reason:Reason:Resignation/End of contract/Dismissal/Retirement,handover:Handover checklist:checklist,final:Final payment:money; s=Handover plan: housekeeper|Notice and final pay template'
],
// 11 Records
[
'document; doc=Birth certificate; s=Amara birth certificate|Tobi birth certificate|Kemi birth certificate|Dami birth certificate|Kunle birth certificate|Ife birth certificate',
'document; doc=Marriage certificate; s=Kemi and Dami marriage certificate',
'document; doc=Passport; s=Kemi passport|Dami passport|Amara passport|Tobi passport|Grandma passport|Grandpa Femi passport|Kunle passport|Ife passport',
'document; doc=ID; s=Driving licence (Dami)|National ID (Kemi)|Student cards',
'document; doc=Immigration; s=Residence permit (Grandma)|Settlement papers|Entry stamps',
'document; doc=Certificate; s=Degree certificates|Swimming grade certificates|Choir diploma',
'document; doc=Medical; s=Vaccination booklet|Hospital discharge note|Prescription history',
'document; doc=Employment; s=Dami employment contract|Kemi freelance terms|Payslip archive',
'document; doc=Property; s=Maple Street mortgage deed|Survey report|Utilities setup letters',
'document; doc=Policy; f=premium:Annual premium:money; s=Home insurance|Life insurance|Travel insurance',
'document; doc=Financial; s=Bank statements 2026|Tax return 2025|Pension statement',
'document; doc=Agreement; s=Tenancy agreement (annexe)|Childcare agreement|Contractor agreement',
'document; v=expiry; s=Passport renewal watch|Insurance renewal watch',
'entry; dl=Renewal due; grp=stage; sum=fee; f=document:Document,stage:Stage:Not started/Submitted/Awaiting/Collected,fee:Fee:money,agency:Agency; s=Tobi passport renewal|Car insurance renewal|Driving licence renewal',
'entry; dl=Shared on; grp=method; f=document:Document,sharedWith:Shared with,until:Access until:date,method:Method:Link/Print/In person; s=Birth certificate copy to school|Property deed to solicitor|Passport copies to travel agent',
'entry; grp=level; f=document:Document,member:Member:member,level:Access:View/Edit/None,reason:Reason; s=Tobi: school forms|Kemi: financial documents|Grandma: medical documents'
],
// 12 Safety
[
'entry; dl=Review date; grp=scenario; f='+PLAN+'; s=Fire in the house|Medical emergency|Flood or burst pipe|Storm and power cut',
'contact; s=Auntie Bisi (backup)::Family|Neighbour Mrs Okoye::Neighbour|Out-of-hours GP::Medical|Gas emergency line::Utility',
'entry; dl=Check date; f=area:Area,items:Checklist:checklist; s=Doors and windows check|Garage and shed lock-up|Garden gate and lights',
'entry; dl=Date; grp=purpose; f=visitor:Visitor,purpose:Purpose,host:Host:member,in:Time in:time,out:Time out:time; s=Contractor visit|Delivery driver|Friend dropping by',
'entry; dl=Access until; grp=type; f=person:Person,type:Access type:Key/Code/Fob/Remote,item:Identifier,issued:Issued:date; s=Rosa: front door key|Neighbour spare key|Alarm code (Jo)',
'task; dl=Next test; repeat=Monthly; f=item:Equipment; s=Smoke alarm test|Fire extinguisher check|Carbon monoxide alarm',
'entry; dl=Review date; grp=exit; f=floor:Floor,exit:Exit route,point:Meeting point,steps:Steps:checklist; s=Downstairs exit plan|Upstairs exit plan|Grandma’s ground-floor route',
'task; dl=Review date; f=service:Service; s=Update passwords|Switch on two-step sign-in|Review shared accounts',
'entry; dl=Session date; f=topic:Topic,attendees:Attendees,takeaway:Key takeaway; s=Spotting scam messages|Children and screen safety|Password manager setup',
'entry; dl=Check date; grp=status; f=service:Service,status:Status:Monitoring/Frozen/Alert/Resolved,notes2:Notes; s=Credit report check|Bank alerts|Data breach check',
'entry; dl=Review date; f=hazard:Hazard,steps:Preparedness steps:checklist; s=Flood preparedness|Heatwave plan|Power cut plan',
'entry; dl=Trip date; f=destination:Destination,advice:Advisory:Normal/Caution/Avoid,steps:Checklist:checklist; s=Coastal rail trip|Lagos family visit|Lake retreat',
'entry; dl=Date; grp=severity; f=what:What happened,severity:Severity:Low/Medium/High,reported:Reported to,action:Action taken; s=Package stolen from porch|Suspicious phone call|Garden gate left open',
'entry; grp=channel; f=channel:Channel:Phone tree/Group chat/Radio/Email,order:Who calls whom,point:Meeting point; s=Family phone tree|Group chat protocol|Storm-day rendezvous',
'stock; place=Emergency kit; s=Bottled water::litres|Torch::pcs|First aid kit::kit|Batteries::packs|Tinned food::tins'
],
// 13 Legal
[
'document; doc=Marriage; s=Marriage certificate (certified copy)|Name change deed',
'document; doc=Will; f=executor:Executor,storage:Stored with; s=Kemi’s will|Dami’s will|Family trust deed',
'document; doc=Power of attorney; s=Lasting power of attorney (Dami)|Lasting power of attorney (Kemi)',
'document; doc=Guardianship; s=Guardianship for Amara and Tobi',
'document; doc=Immigration; s=Grandma’s visa|Residence permit|Citizenship application',
'entry; dl=Deadline; sum=amount; grp=taxType; f='+TAX+'; s=Self-assessment return::Income tax|Property tax instalment::Property tax|Quarterly VAT filing::VAT',
'document; doc=Agreement; s=Land co-ownership agreement|Mortgage terms|Boundary agreement',
'entry; dl=Due date; grp=obligation; f=staff:Staff member,obligation:Obligation:Contract/Insurance/Pension/Tax,state:State:Due/Done/Overdue; s=Rosa pension contribution|Jo payroll tax|Annual contract review',
'task; dl=Deadline; f=matter:Matter; s=File annual return|Renew will review|Respond to solicitor letter',
'entry; grp=account; v=beneficiary; f=account:Account or policy,beneficiary:Beneficiary,share:Share %:number,confirmed:Last confirmed:date; s=Life insurance: Kemi|Pension: Dami|Savings account: joint',
'contact; s=Okafor and Co Solicitors::Wills|Tax adviser::Accountant|Immigration adviser::Visa support',
'entry; dl=Date; grp=direction; f=with:With,direction:Direction:Received/Sent,ref:Reference,response:Response due:date; s=Letter from solicitor|Reply to HMRC|Notice from council',
'document; doc=Contract; f=value:Value:money; s=Builder contract (kitchen)|Phone contract|Childcare contract',
'entry; dl=Next step; grp=stage; f=estate:Estate or matter,stage:Stage:Not started/Preparing/With solicitor/Complete,tasks:Tasks:checklist; s=Grandpa’s estate follow-up|Family trust set-up'
],
// 14 Projects
[
'project; v=portfolio; type=Portfolio; s=Grandma’s Cookbook|Kitchen refresh|Pantry volunteering|Garden reunion|School term plan',
'project; type=Construction; s=Garden room build|Extension plans',
'project; type=Renovation; s=Kitchen renovation|Bathroom refit|Loft conversion',
'project; type=Relocation; s=Move to Maple Street|Unpack and settle',
'project; type=Business; s=Cookbook sales|Family catering side-business',
'project; type=Investment; s=Index fund portfolio|Rental annexe fit-out',
'project; type=Education; s=Cousin Tolu’s school fees|Children’s education fund',
'project; type=Philanthropy; s=Pantry food drive|Christmas hamper drive',
'project; v=budgets; s=Budget summary',
'project; v=milestones; s=Milestone tracker',
'project; v=timeline; s=Timeline view',
'entry; grp=assignee; f=project:Project,assignee:Assigned to:member,role:Role; s=Cookbook: photography|Cookbook: recipe editing|Kitchen: builder liaison',
'entry; grp=level; v=risk; dl=Review date; f=risk:Risk,project:Project,likelihood:Likelihood:Low/Medium/High,impact:Impact:Low/Medium/High,mitigation:Mitigation:textarea; s=Print quote rises|Builder delay|Photo permission gaps|Storage fills up',
'project; v=performance; s=Performance summary',
'entry; dl=Added; grp=project; f=project:Project,doctype:Document type,link:Where stored; s=Kitchen quotes|Cookbook proof files|Planning permission'
],
// 15 Kinship
[
'kin; s=Auntie Bisi::Maternal|Uncle Bode::Paternal|Cousin Tolu::Paternal|Grandma Sade::Maternal|Cousin Funmi::In-law',
'kin; v=tree; s=Grandpa Femi|Grandma Sade|Kemi|Dami|Amara|Tobi|Kunle|Ife',
'entry; dl=Next contact; grp=closeness; f=person:Person,closeness:Closeness:Close/Regular/Distant,last:Last contact:date,next:Next step; s=Auntie Bisi|Uncle Bode|Cousin Tolu',
'entry; dl=Due; grp=member; f=member:Member:member,commitment:Commitment,frequency:Frequency:Weekly/Monthly/Quarterly/Yearly; s=Monthly call to Grandma|Quarterly cousins’ call|Annual reunion fund',
'entry; dl=Next payment; sum=amount; grp=recipient; f='+SUPPORT+'; s=Support for Grandma Sade|School fees for cousin Tolu',
'entry; dl=Next visit; grp=carer; f=carer:Carer:member,need:Support need:Mobility/Medication/Meals/Company/Transport,frequency:Frequency:Daily/Weekly/Monthly; s=Weekly visit to Grandma|Doctor’s run|Meals on Wednesday',
'event; type=Reunion; f=budget:Budget:money,guests:Expected guests:number; s=Family garden reunion|Christmas gathering',
'event; type=Meeting; s=Cousins’ cookbook call|Extended family council|Reunion planning call',
'entry; dl=Date; sum=amount; grp=contributor; f=contributor:Contributor,amount:Amount:money,purpose:Purpose; s=Reunion fund: Femi|Welfare pot: Bisi|Funeral support fund',
'event; type=Family occasion; s=Auntie Bisi’s 60th|Cousin’s graduation|Naming ceremony',
'entry; dl=Needed by; sum=amount; grp=state; act=state; f=who:Who,need:Need,amount:Amount:money,state:State:Requested/Approved/Paid; s=School fee support|Medical bill help|Funeral costs',
'entry; dl=Raised; grp=stage; f=parties:Parties,stage:Stage:Raised/Mediation/Agreed/Closed,mediator:Mediator; s=Visiting arrangement disagreement|Inheritance conversation',
'entry; grp=generation; f=pair:Pairing,activity:Activity,frequency:Frequency; s=Grandma and Tobi: story time|Femi and Amara: music|Bisi and Kemi: cooking'
],
// 16 Hospitality
[
'contact; s=Auntie Bisi::Family|The Okoyes::Neighbours|Pastor John::Church|Cousin Tolu::Family|Mr and Mrs Lim::Friends',
'event; type=Visit; s=Grandma stays the weekend|Cousins visiting|Pastor’s dinner',
'entry; dl=Arrival; sum=nights; f=guest:Guest,room:Room,nights:Nights:number,departure:Departure:date,needs:Needs; s=Grandma Sade: weekend|Bisi’s family: three nights|Cousin Tolu: reunion week',
'project; type=Event; s=Family reunion|Anniversary party|Cookbook launch',
'entry; dl=Date; sum=budget; f=occasion:Occasion,guests:Guests:number,menu:Menu:checklist,budget:Budget:money; s=Sunday lunch for twelve|Pastor’s dinner|Birthday supper',
'entry; dl=Event date; sum=heads; grp=rsvp; act=rsvp; f=guest:Guest,event:Event,rsvp:RSVP:Pending/Yes/No/Maybe,heads:Total attending:number; s=Auntie Bisi|The Okoyes|Pastor John|Cousin Tolu',
'entry; dl=Occasion date; sum=cost; grp=direction; f=person:Person,direction:Direction:Given/Received,gift:Gift,cost:Cost:money,thanks:Thank-you sent:Yes/No; s=Tobi’s birthday gift to Chidi|Wedding gift (Femi’s son)|Christmas hamper received',
'event; type=Social; s=Church fellowship lunch|Neighbours’ street party|School coffee morning',
'entry; dl=Date; sum=hours; grp=group; f=group:Group,role:Role,hours:Hours:number; s=Street clean-up|Residents’ association|School library helper',
'contact; s=Mrs Okoye::Next door|Mr Lim::Across the road|Residents’ association::Chair',
'money; flow=Expense; dl=Spent; cat=Hospitality; s=Reunion catering|Party supplies|Guest room linen|Welcome gifts',
'entry; grp=guest; f=guest:Guest,diet:Diet or allergy,room:Room preference,drink:Favourite drink; s=Auntie Bisi preferences|Pastor John preferences|Cousin Tolu preferences',
'event; type=Celebration; s=Amara’s birthday|Wedding anniversary|Christmas lunch|Cookbook launch',
'entry; dl=Date; sum=hours; grp=group; f=group:Group,role:Role,hours:Hours:number; s=Pantry volunteering|Hospital visiting|Christmas hamper packing'
],
// 17 Travel
[
'trip; s=Summer by the coast|Lake retreat weekend|Christmas visit to Lagos|Autumn city break',
'event; type=Itinerary; f=trip:Trip; s=Day 1: travel and settle|Day 2: boat trip|Day 3: market and museum',
'money; flow=Expense; dl=Spent; cat=Travel; party=Provider; s=Coastal rail tickets|Cottage deposit|Spending money envelope|Travel insurance',
'entry; dl=Departure or check-in; sum=cost; grp=type; f=type:Booking:Flight/Hotel/Train/Car hire,provider:Provider,ref:Confirmation,cost:Cost:money,traveller:Traveller; s=Coastal rail outbound|Cottage booking|Airport parking',
'document; doc=Visa; s=Tobi’s visa|Grandma’s visit visa|Family transit visas',
'document; doc=Passport; v=passport; s=Kemi passport|Dami passport|Amara passport|Tobi passport|Grandma passport',
'document; doc=Policy; f=premium:Premium:money; s=Annual family travel cover|Single-trip cover|Medical evacuation add-on',
'entry; dl=Trip date; f=trip:Trip,list:Packing list:checklist; s=Coast trip packing|Winter packing|Day-bag essentials',
'entry; dl=Next service; sum=cost; f=vehicle:Vehicle,mileage:Mileage:number,cost:Cost:money,garage:Garage; s=Hatchback annual service|Tyres and brakes|Pre-trip check',
'document; doc=Registration; s=Hatchback registration|Road tax|Parking permit',
'event; type=Transport; s=Airport pickup|Hire car collection|Taxi to station',
'event; type=Pickup; repeat=Weekly; f=driver:Driver:member,child:Child:member,backup:Backup:member; s=Amara swim pickup|Tobi after-school pickup|Choir lift',
'entry; f=trip:Trip,embassy:Embassy or consulate,insurer:Insurer helpline,contact:Contact at destination; s=Coast trip contacts|Lagos trip contacts',
'entry; dl=Travelled; sum=cost; grp=year; f=destination:Destination,with:Who went,cost:Cost:money,highlight:Highlight,year:Year; s=First coastal train journey|Lake cabin weekend|Reunion in Ibadan'
],
// 18 Culture and recreation
[
'entry; dl=When; grp=season; f=season:Frequency:Weekly/Monthly/Annual/Seasonal,origin:Origin,steps:Steps:checklist; s=Friday family dinner|Sunday dominoes|Christmas Eve readings|New Year thanksgiving',
'entry; dl=When; grp=season; f=season:Frequency:Weekly/Monthly/Annual/Seasonal,origin:Origin,steps:Steps:checklist; s=Thursday walk|Saturday pancakes|Blessing the children',
'entry; dl=Target date; sum=cost; grp=state; act=state; f=state:State:Dreaming/Planning/Done,cost:Estimated cost:money,who:Who; s=See the northern lights|Visit Grandpa’s village|Camp by the lake|Learn to sail',
'event; type=Recreation; s=Swim session|Park picnic|Museum afternoon',
'entry; dl=Date; grp=winner; f=game:Game,winner:Winner:member,score:Score,host:Host:member; s=Dominoes championship|Scrabble Sunday|Monopoly marathon|Charades night',
'event; type=Outing; f=cost:Cost:money; s=Botanical garden|Beach day|Open-air cinema',
'entry; dl=When; grp=season; f=season:Frequency:Weekly/Monthly/Annual/Seasonal,origin:Origin,steps:Steps:checklist; s=Advent calendar|Easter egg hunt|Harvest supper|Boxing Day walk',
'entry; dl=Added; grp=reader; f=book:Book,author:Author,reader:Reader:member,progress:Status:To read/Reading/Finished,rating:Rating:/1/2/3/4/5; s=Anansi Boys|Things Fall Apart|Matilda|Children of Blood and Bone',
'entry; dl=Next session; grp=hobby; f=hobby:Hobby,members:Who,next:Next step; s=Gardening club|Photography walk|Drumming lessons|Baking Saturdays',
'entry; dl=Date; grp=type; f=practice:Practice,origin:Origin,type:Type:Food/Music/Dress/Story/Language; s=Naming ceremony customs|Traditional dress day|Folk stories at bedtime',
'entry; dl=Recorded; grp=language; f=phrase:Phrase,meaning:Meaning,language:Language,speaker:Recorded from; s=Yoruba greeting|Counting to ten|Proverb of the week',
'entry; dl=Date; grp=type; f=activity:Activity,type:Type:Creative/Outdoor/Learning/Service,lead:Led by:member; s=Build a den|Cook together|Star gazing',
'journal; rl=Joy; s=Day at the lake|First snow|Coastal train ride|Cookbook photo shoot',
'entry; dl=Date; sum=budget; f=occasion:Occasion,budget:Budget:money,guests:Guests:number,tasks:Tasks:checklist; s=Amara’s birthday|Anniversary dinner|Cookbook launch',
'entry; dl=Date; grp=album; sum=photos; f=album:Album,people:People,photos:Photos:number,caption:Caption; s=Reunion 2026|Kitchen build diary|Grandma’s recipes'
],
// 19 Legacy
[
'entry; dl=Year; grp=era; f=era:Era,people:People,source:Source; s=The move to Maple Street|Grandpa’s early years|How Kemi and Dami met',
'entry; dl=Born; grp=generation; f=name:Name,born:Born,died:Died,place:Place,source:Source,generation:Generation; s=Grandpa Femi Adeyemi|Grandma Sade Adeyemi|Great-grandmother Folake',
'entry; dl=Date; grp=type; f=item:Item,type:Type:Recipe/Song/Place/Proverb/Object,story:Story:textarea; s=Grandma’s jollof recipe|Yoruba lullaby|The family farm',
'entry; f=meaning:Meaning,origin:Origin,motto:Motto; s=Adeyemi: the crown suits the child|Our family motto',
'entry; f=symbol:Symbol,meaning:Meaning; s=The oak and the palm|Our family colours|The crest sketch',
'entry; dl=Review date; grp=horizon; f=horizon:Horizon:10 years/25 years/50 years,vision:Vision:textarea; s=Our 25-year vision|Education for every child|A home that welcomes',
'entry; dl=Date; f=author:Author:member,audience:Audience,statement:Statement:textarea; s=What we want to be remembered for|Our promise to the next generation',
'goal; unit=$; s=Education legacy fund|Property for the next generation|Family giving fund',
'entry; dl=Target date; grp=readiness; f=role:Role,successor:Successor,readiness:Readiness:Not ready/In training/Ready,training:Plan; s=Family treasurer|Keeper of the recipes|Home steward',
'entry; dl=Planned date; grp=state; f=topic:Topic,from:From:member,to:To:member,format:Format:Recording/Writing/Apprenticeship,state:State:Planned/In progress/Done; s=Grandma’s recipes|Budgeting skills|Gardening know-how',
'entry; dl=Date; grp=author; f=author:Author,theme:Theme,wisdom:Wisdom:textarea; s=On patience|On generosity|On work',
'entry; dl=Open on; v=letters; grp=to; f=to:To,occasion:Occasion,sealed:Sealed:Yes/No; s=Letter to Amara at 18|Letter to Tobi at 18|Letter to grandchildren',
'entry; dl=Date; sum=amount; grp=cause; f=cause:Cause,amount:Amount:money,pledge:Pledge:One-off/Annual/Monthly; s=Pantry endowment|Scholarship fund|Church building',
'entry; dl=Added; grp=medium; f=item:Item,medium:Format:Photo/Video/Audio/Document/Object,location:Location,digitised:Digitised:Yes/No/Partly; s=Grandma’s recipe cards|Wedding photo album|Grandpa’s camera',
'entry; dl=Next session; grp=mentor; f=mentor:Mentor:member,mentee:Mentee:member,topic:Topic,frequency:Frequency; s=Grandma and Amara: recipes|Femi and Tobi: music|Dami and Kemi: finances',
'entry; dl=Recorded; grp=speaker; f=speaker:Speaker,topic:Topic,recorded:Recorded:Yes/No; s=Grandma’s testimony|Auntie Bisi’s testimony|Dami’s testimony'
],
// 20 Intelligence
[
'report; v=i-health; s=Health overview',
'report; v=i-review; s=Annual review',
'report; v=i-finance; s=Financial indicators',
'report; v=i-goals; s=Goal achievement',
'report; v=i-ops; s=Operational efficiency',
'report; v=i-relationship; s=Relationship wellness',
'report; v=i-spiritual; s=Spiritual overview',
'report; v=i-time; s=Time distribution',
'report; v=i-projects; s=Project performance',
'report; v=i-risk; s=Risk assessment',
'report; v=i-obligations; s=Upcoming obligations',
'report; v=i-resources; s=Resource utilisation',
'report; v=i-insights; s=Insights',
'report; v=i-recs; s=Recommendations',
'report; v=i-annual; s=Annual report'
]
]
const cache=new Map()
export function specFor(category,m){
 const key=category+'.'+m
 if(cache.has(key))return cache.get(key)
 const line=raw[category-2]?.[m]
 if(!line)return null
 const [kind,...rest]=line.split(';').map(s=>s.trim())
 const o={}
 rest.forEach(p=>{const i=p.indexOf('=');if(i>0)o[p.slice(0,i)]=p.slice(i+1)})
 const base=KINDS[kind]
 const fields=[...parseFields(base.f),...parseFields(o.f)]
 const def={}
 fields.forEach(f=>{if(o[f.k]!==undefined)def[f.k]=o[f.k]})
 if(o.doc)def.dtype=o.doc
 if(o.type){fields.unshift({k:'ptype',l:'Type',t:'text'});def.ptype=o.type}
 if(o.rl){const f=fields.find(f=>f.k==='rating');if(f)f.l=o.rl}
 if(o.party){const f=fields.find(f=>f.k==='party');if(f)f.l=o.party}
 const spec={kind,o,fields,def,dl:o.dl||base.dl,dated:base.dated,v:o.v||'',seeds:(o.s||'').split('|').filter(Boolean).map(s=>s.split('::'))}
 cache.set(key,spec)
 return spec
}
export const count=c=>raw[c-2]?.length||0
