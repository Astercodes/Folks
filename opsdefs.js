// Household Operations: every feature has its own form. Field syntax matches specs.js.
// An option key that matches a field name sets that field's default for the form.
const ROOMS='Kitchen/Living room/Dining room/Bathrooms/Bedrooms/Laundry area/Hallway/Garden/Garage/Whole house'
const PRI='Normal/Low/High/Urgent'
const REP='Once/Daily/Weekly/Monthly/Quarterly/Yearly'
const HH='Main home/Second home/Extended family home'
const REMIND='f=item:What,lead:Remind:Same day/1 day before/3 days before/7 days before,repeat:Repeats:Weekly/Monthly/Quarterly/Yearly; dl=Starts; dated=1'
const REVIEW='f=area:Area,outcome:Outcome:Keep/Adjust/Replace,change:What changes,reviewer:Reviewer:member; dl=Review date; dated=1'
const DOC='f=kind:Document,related:Related to,issuer:Issued by; dl=Date'
const REPORT='f=period:Period,kind:Report:Summary/Monthly/Annual/Custom,format:Format:On screen/PDF/Excel/CSV; dl=Date'
const TPL='f=tname:Template,applies:Applies to,steps:Steps:checklist; dl=Created'
const CH=x=>`f=assignee:Assigned to:member,room:Room:${ROOMS},activity:Activity:Cleaning/Tidying/Cooking/Laundry/Waste/Shopping/Maintenance/Pet care/Other,repeat:Repeats:${REP},space:Type:Shared/Individual,minage:Suitable from age:number,priority:Priority:${PRI},steps:Checklist:checklist; dl=Next due; dated=1; act=task; xk=task${x||''}`
const RS=x=>`f=area:Area:Home care/Children/Meals/Finances and admin/Pets/Garden/Transport/Security/Other,assignee:Responsible:member,backup:Backup:member,household:Household:${HH},kind:Type:Individual/Shared,hours:Hours per week:number,repeat:Repeats:${REP},priority:Priority:${PRI}; dl=Review date; dated=1; act=task; xk=task${x||''}`
const CL=x=>`f=room:Room:${ROOMS},ctype:Type:Daily surface/Weekly general/Monthly deep/Seasonal/Kitchen sanitation/Bathroom sanitation/Carpet and upholstery/Windows and curtains/Appliances/Outdoor,repeat:Repeats:${REP},assignee:Assigned to:member,provider:Cleaner or service,minutes:Minutes:number,supplies:Supplies needed,steps:Checklist:checklist; dl=Next due; dated=1; act=task; xk=task${x||''}`
const LD=x=>`f=owner2:Whose laundry:member,load:Load:Whites/Darks/Colours/Delicates/Bedding/Towels/School uniforms/Other,assignee:Done by:member,repeat:Repeats:${REP},day:Wash day,steps:Steps:checklist; dl=Next due; dated=1; act=task; xk=task${x||''}`
const RT=x=>`f=routine:Routine,when:Time of day:Morning/Evening/Night/Anytime,who:For:member,rtype:Type:Individual/Collective,minutes:Minutes:number,repeat:Repeats:${REP},steps:Checklist:checklist; dl=Next due; dated=1; act=task; xk=task${x||''}`
const GR=x=>`f=qty:Quantity:number,unit:Unit:pcs/kg/g/L/ml/pack/dozen/tin/bottle,gcat:Aisle:Produce/Dairy/Meat and fish/Bakery/Pantry/Frozen/Drinks/Household/Other,brand:Preferred brand,store:Store,est:Estimated price:money,actual:Actual price:money,requested:Requested by:member,state:Status:Needed/Bought/Skipped,repeat:Repeats:${REP}; dl=Needed by; dated=1; act=stage; xk=money${x||''}`
const ST=x=>`f=stype:Category:Cleaning/Toiletries/Kitchen/Laundry/Bathroom/Office and stationery/Emergency/Other,qty:On hand:number,min:Minimum level:number,unit:Unit,loc:Storage location,cost:Unit cost:money,supplier:Preferred supplier,expiry:Expires:date; dl=Last counted; xk=stock${x||''}`
const WS=x=>`f=stream:Stream:General/Recycling/Organic and compost/Electronic/Hazardous/Bulky/Garden,day:Collection day,provider:Collector,assignee:Takes it out:member,repeat:Repeats:${REP}; dl=Next collection; dated=1; act=task; xk=task${x||''}`
const UA=x=>`f=utype:Utility:Electricity/Water/Gas/Internet and broadband/Telephone/Heating and cooling/Sewage/Waste collection/Other,provider:Provider,acct:Account number,amount:Typical bill:money,cad:Billing:Monthly/Quarterly/Yearly,payer:Paid by:member,auto:Auto-pay:No/Yes,contract:Contract ends:date,household:Household:${HH}; dl=Next bill; dated=1; xk=bill${x||''}`
const SF=x=>`f=person:Staff member:member,role:Role,days:Days worked,hours:Hours per week:number,wage:Monthly pay:money,phone:Phone,start:Start date:date,contract:Contract ends:date,household:Household:${HH},sstate:Status:Active/On leave/Offboarded; dl=Contract ends; dated=1; sum=wage${x||''}`
const SS=(extra,x)=>`f=person:Staff member:member,${extra}${x||''}`
const SP=x=>`f=trade:Trade:Plumber/Electrician/Carpenter/Cleaner/Laundry and dry cleaning/Pest control/Gardener and landscaper/Security/Appliance repair/Internet and utility/Maintenance contractor/Movers/Other,contact:Contact person,phone:Phone,email:Email,area:Service area,rate:Typical rate:money,rating:Rating:3/1/2/4/5,preferred:Preferred:No/Yes; dl=Last used; xk=contact${x||''}`
const EX=x=>`f=ecat:Category:Cleaning/Laundry/Groceries/Consumables/Utilities/Domestic staff/Waste/Maintenance and repairs/Service providers/Transport/Other,amount:Amount:money,payer:Paid by:member,method:Method:Debit card/Cash/Credit card/Bank transfer/Mobile money,vendor:Paid to,receipt:Receipt kept:Yes/No,link:Finance link:Counts in Family Finance/Operations only,household:Household:${HH},pay:Payment:Paid/Pending; dl=Date; xk=money${x||''}`
const EV=x=>`f=ecolor:Category:Chores/Cleaning/Laundry/Groceries/Staff/Waste/Utilities/Appointments/Maintenance/Deliveries/Other,time:Starts:time,end:Ends:time,who:Who:member,household:Household:${HH},repeat:Repeats:${REP},place:Where; dl=Date; dated=1; xk=event${x||''}`
const SOP=x=>`f=area:Area:Operations manual/Cleaning/Laundry/Kitchen and food/Groceries/Inventory/Waste/Opening and closing/Visitors/Domestic staff/Appliances/Security/Emergency,version:Version,owner2:Owner:member,audience:Applies to,steps:Steps:checklist; dl=Review due; dated=1; ap=1${x||''}`
const AU=x=>`f=trigger:When,action:Then,assignee:Assign to:member,repeat:Repeats:${REP},state:State:Running/Paused,last:Last ran:date; dl=Next run; dated=1; act=stage${x||''}`
const MT=x=>`f=maint:Area:Appliance/Plumbing/Electrical/Heating and cooling/Pest control/Garden and outdoor/Structure/Security/Other,provider:Service provider,priority:Priority:${PRI},repeat:Repeats:${REP},cost:Estimated cost:money,state:Stage:Reported/Quoted/Scheduled/In progress/Done,household:Household:${HH},warranty:Warranty until:date; dl=Due; dated=1; act=stage; xk=task${x||''}`
const PR=x=>`f=item:Item,qty:Quantity:number,spec:Specification,supplier:Supplier,amount:Amount:money,requester:Requested by:member,state:Stage:Requested/Quoted/Approved/Ordered/Delivered/Received/Rejected,household:Household:${HH}; dl=Needed by; dated=1; act=stage${x||''}`

const RAW={
 // 1 chores
 chore:CH(),chore_room:CH(),chore_d:CH('; repeat=Daily'),chore_w:CH('; repeat=Weekly'),chore_m:CH('; repeat=Monthly'),chore_ind:CH('; space=Individual'),chore_sh:CH('; space=Shared'),chore_age:CH('; minage=6'),chore_hi:CH('; priority=High'),
 rot:'f=chore:Chore,members:Rotates among,every:Rotates:Daily/Weekly/Monthly,current:With now:member,next:Next turn:member; dl=Next rotation; dated=1; act=task; xk=task',
 clog:'f=chore:Chore,by:Completed by:member,minutes:Minutes:number,check:Checked:Not checked/Done well/Needs redo; dl=Completed',
 remind:REMIND,review:REVIEW,doc:DOC,report:REPORT,tpl:TPL,
 // 2 responsibilities
 resp:RS(),resp_ind:RS('; kind=Individual'),resp_sh:RS('; kind=Shared'),resp_hh:RS('; household=Second home'),
 resp_rot:'f=area:Responsibility,members:Rotates among,every:Rotates:Weekly/Monthly/Quarterly,current:With now:member,next:Next turn:member; dl=Next rotation; dated=1; act=task; xk=task',
 deleg:'f=area:Responsibility,from:Delegated by:member,to:Delegated to:member,reason:Reason,until:Until:date; dl=Starts; dated=1',
 realloc:'f=area:Responsibility,from:From:member,to:To:member,reason:Reason,approver:Agreed by:member; dl=Effective',
 workload:'f=person:Member:member,hours:Hours per week:number,capacity:Capacity hours:number,note:Note; dl=Measured',
 avail:'f=person:Member:member,days:Days available,hours:Hours per week:number,away:Away from:date,back:Back on:date,note:Note; dl=Updated',
 // 3 cleaning
 clean:CL(),clean_room:CL(),clean_d:CL('; ctype=Daily surface; repeat=Daily'),clean_w:CL('; ctype=Weekly general; repeat=Weekly'),clean_m:CL('; ctype=Monthly deep; repeat=Monthly'),clean_s:CL('; ctype=Seasonal; repeat=Quarterly'),
 clean_kb:CL('; ctype=Kitchen sanitation; room=Kitchen; repeat=Weekly'),clean_cp:CL('; ctype=Carpet and upholstery; repeat=Quarterly'),clean_win:CL('; ctype=Windows and curtains; repeat=Monthly'),clean_ap:CL('; ctype=Appliances; room=Kitchen; repeat=Monthly'),clean_out:CL('; ctype=Outdoor; room=Garden; repeat=Weekly'),
 csup:'f=item:Item,qty:Quantity:number,usedfor:Used for,state:Status:Have it/Running low/Need to buy,cost:Unit cost:money; dl=Needed by',
 cstaff:'f=person:Cleaner:member,rooms:Rooms,days:Days,hours:Hours per week:number,provider:Employer or agency; dl=Starts',
 cdone:'f=room:Room:'+ROOMS+',ctype:Type:Daily surface/Weekly general/Monthly deep/Seasonal/Other,by:Done by:member,result:Result:Done well/Needs redo/Partly done; dl=Completed',
 // 4 laundry
 ld:LD(),ld_ind:LD('; repeat=Weekly'),ld_hh:LD('; owner2=Everyone; repeat=Weekly'),
 garm:'f=owner2:Owner:member,gtype:Clothing type:Everyday/Formal/School uniform/Sportswear/Delicates/Outerwear/Children/Other,fabric:Fabric,colour:Colour,care:Care label,loc:Stored in; dl=Added',
 wash:'f=item:Item or fabric,temp:Wash:Cold/30°C/40°C/60°C/Hand wash,dry:Drying:Line dry/Tumble low/Tumble normal/Dry flat,iron:Ironing:No iron/Low/Medium/High,notes:Notes; dl=Updated',
 dry:'f=item:Item,service:Dry cleaner,cost:Cost:money,pickup:Collect on:date,state:Stage:To take/At cleaners/Ready/Collected; dl=Drop-off; dated=1; act=stage; xk=money',
 linen:'f=bed:Bed or set,every:Change every:Weekly/Fortnightly/Monthly,assignee:Changed by:member,sets:Spare sets:number,steps:Checklist:checklist; dl=Next change; dated=1; act=task; xk=task',
 iron:'f=person:Ironed by:member,load:Items,pieces:Pieces:number,repeat:Repeats:'+REP+'; dl=Next due; dated=1; act=task; xk=task',
 lcol:'f=provider:Laundry service,kind:Kind:Collection/Delivery,items:Items,cost:Cost:money,state:Stage:Scheduled/Collected/Delivered; dl=Date; dated=1; act=stage; xk=money',
 lprov:'f=contact:Contact person,phone:Phone,rate:Rate,turnaround:Turnaround,rating:Rating:3/1/2/4/5,area:Collection area; dl=Last used',
 lsup:ST('; stype=Laundry'),
 lcost:'f=amount:Amount:money,kind:Spend on:Detergent and softener/Dry cleaning/Laundry service/Repairs/Other,payer:Paid by:member; dl=Date; xk=money',
 lresp:'f=person:Responsible:member,scope:Covers,backup:Backup:member,repeat:Repeats:'+REP+'; dl=Starts',
 // 5 routines
 rt:RT(),rt_am:RT('; when=Morning; repeat=Daily'),rt_pm:RT('; when=Evening; repeat=Daily'),rt_wd:RT('; repeat=Daily; routine=Weekday'),rt_we:RT('; repeat=Weekly; routine=Weekend'),rt_sc:RT('; repeat=Daily; routine=School day'),rt_wk:RT('; repeat=Daily; routine=Workday'),rt_meal:RT('; routine=Meal preparation; repeat=Daily'),rt_bed:RT('; when=Night; routine=Bedtime; repeat=Daily'),rt_oc:RT('; routine=Opening and closing; repeat=Daily'),rt_sea:RT('; routine=Seasonal; repeat=Quarterly'),
 rt_ind:RT('; rtype=Individual; repeat=Daily'),rt_col:RT('; rtype=Collective; repeat=Daily'),
 rlog:'f=routine:Routine,by:Done by:member,done:Steps completed %:number,note:Note; dl=Date',
 // 6 groceries
 gr:GR(),gr_req:GR('; state=Needed'),gr_rec:GR('; repeat=Weekly'),
 gbrand:'f=item:Product,brand:Preferred brand,why:Why,avoid:Avoid,who:Preferred by:member; dl=Updated',
 gstore:'f=name:Store,kind:Kind:Supermarket/Market/Butcher/Bakery/Wholesale/Online,distance:Distance,days:Best days,notes:Notes,phone:Phone; dl=Last used',
 gbud:'f=month:Month,budget:Budget:money,spent:Spent so far:money,fixed:Fixed items:money,note:Note; dl=Period ends; xk=money',
 gcmp:'f=item:Product,store:Store,price:Price:money,qty:Quantity:number,unit:Unit,note:Note; dl=Checked',
 gtrip:'f=store:Store,shopper:Shopper:member,budget:Budget:money,list:Shopping list:checklist,repeat:Repeats:'+REP+'; dl=Trip date; dated=1; act=task; xk=task',
 gorder:'f=store:Store,ref:Order number,total:Total:money,eta:Arrives,state:Stage:Placed/Packed/Out for delivery/Delivered/Problem,payer:Paid by:member; dl=Placed; act=stage; xk=money',
 gdel:'f=provider:Provider,slot:Slot,repeat:Repeats:Weekly/Monthly/Once,fee:Delivery fee:money,state:Status:Active/Paused; dl=Next delivery; dated=1',
 grcpt:'f=store:Store,total:Total:money,payer:Paid by:member,ref:Receipt number,items:Items; dl=Date; xk=money',
 ghist:'f=store:Store,total:Total:money,items:Items,payer:Paid by:member; dl=Date',
 // 7 stock
 stk:ST(),stk_cl:ST('; stype=Cleaning'),stk_to:ST('; stype=Toiletries'),stk_kit:ST('; stype=Kitchen'),stk_ld:ST('; stype=Laundry'),stk_ba:ST('; stype=Bathroom'),stk_of:ST('; stype=Office and stationery'),stk_em:ST('; stype=Emergency'),
 sloc:'f=place:Storage location,room:Room,holds:What is kept,contact:Responsible:member,capacity:Capacity; dl=Updated',
 spur:'f=item:Item,qty:Quantity:number,cost:Cost:money,store:Bought from,by:Bought by:member; dl=Date; xk=money',
 suse:'f=item:Item,qty:Quantity used:number,by:Used by:member,reason:Reason; dl=Date',
 salert:'f=item:Item,threshold:Alert when below:number,notify:Notify:Both parents/Everyone/Staff,state:State:Active/Muted; dl=Created',
 ssup:'f=name:Supplier,phone:Phone,email:Email,terms:Delivery and terms,items:Supplies; dl=Updated',
 sval:'f=area:Area,value:Value:money,items:Items:number,method:Method:Cost/Estimate; dl=Counted',
 // 8 waste
 ws:WS(),ws_gen:WS('; stream=General'),ws_rec:WS('; stream=Recycling'),ws_org:WS('; stream=Organic and compost'),ws_ele:WS('; stream=Electronic'),ws_haz:WS('; stream=Hazardous'),ws_bulk:WS('; stream=Bulky'),
 wguide:'f=stream:Stream,accepted:What goes in,rejected:What does not,prep:How to prepare,bin:Bin colour; dl=Updated',
 wprov:'f=stream:Streams,contact:Contact,phone:Phone,fee:Fee:money,day:Collection day,rating:Rating:3/1/2/4/5; dl=Since; xk=contact',
 wexp:'f=amount:Amount:money,kind:Kind:Collection fee/Skip hire/Bags and bins/Disposal fee/Other,payer:Paid by:member; dl=Date; xk=money',
 wgoal:'f=metric:Measure,baseline:Baseline:number,target:Target:number,current:Current:number,unit:Unit; dl=Target date; dated=1; act=measure',
 wlog:'f=month:Month,general:General waste kg:number,recycled:Recycled kg:number,composted:Composted kg:number,note:Note; dl=Logged',
 // 9 utilities
 ua:UA(),ua_el:UA('; utype=Electricity'),ua_wa:UA('; utype=Water'),ua_gas:UA('; utype=Gas'),ua_net:UA('; utype=Internet and broadband'),ua_tel:UA('; utype=Telephone'),ua_hc:UA('; utype=Heating and cooling'),ua_sew:UA('; utype=Sewage'),ua_waste:UA('; utype=Waste collection'),
 uprov:'f=utype:Utility,contact:Contact,phone:Phone,email:Email,portal:Customer portal,emergency:Fault line; dl=Updated; xk=contact',
 meter:'f=utype:Utility:Electricity/Water/Gas/Other,reading:Reading:number,prev:Previous reading:number,unit:Unit,by:Read by:member; dl=Read on',
 ucons:'f=utype:Utility:Electricity/Water/Gas/Internet and broadband/Other,units:Units used:number,cost:Cost:money,period:Period; dl=Period ends',
 uout:'f=utype:Utility,started:Started,resolved:Resolved,impact:Impact,ref:Fault reference,state:Stage:Reported/In progress/Resolved; dl=Date; act=stage',
 urenew:'f=utype:Utility,provider:Provider,action:Plan:Keep/Negotiate/Switch/Cancel,saving:Possible saving:money; dl=Renewal date; dated=1; act=task; xk=task',
 ugoal:'f=utype:Utility:Electricity/Water/Gas/Other,baseline:Baseline per month:number,target:Target per month:number,current:Latest month:number,unit:Unit; dl=Target date; dated=1; act=measure',
 // 10 staff
 sf:SF(),
 srec:'f=candidate:Candidate,role:Role,source:Found through,phone:Phone,wage:Expected pay:money,stage:Stage:Applied/Interviewed/Offered/Hired/Declined; dl=Interview date; dated=1; act=stage',
 sonb:'f=person:New staff member:member,role:Role,steps:Onboarding checklist:checklist; dl=Start date; dated=1; act=task; xk=task',
 scon:'f=person:Staff member:member,terms:Terms,pay:Monthly pay:money,start:Starts:date,notice:Notice period,ends:Ends:date; dl=Signed; sg=1',
 sid:'f=person:Staff member:member,idtype:Document:National ID/Passport/Work permit/Driving licence/Other,number:Number,verified:Verified:Pending/Yes/No; dl=Expires; dated=1',
 sref:'f=person:Staff member:member,referee:Referee,phone:Phone,outcome:Outcome:Pending/Satisfactory/Concern; dl=Checked',
 sjob:'f=person:Staff member:member,role:Role,duties:Duties:textarea,reports:Reports to:member; dl=Effective',
 ssched:'f=person:Staff member:member,days:Days,from:Starts:time,to:Ends:time,repeat:Repeats:Weekly/Daily/Monthly; dl=From; dated=1',
 satt:'f=person:Staff member:member,status:Status:Present/Late/Absent/On leave,hours:Hours:number,note:Note; dl=Date',
 spay:'f=person:Staff member:member,gross:Gross pay:money,amount:Net pay:money,deduct:Deductions:money,period:Pay period,stage:Stage:Due/Paid; dl=Pay day; dated=1; act=stage; xk=money',
 sben:'f=person:Staff member:member,kind:Kind:Transport/Meals/Housing/Bonus/Health/Other,amount:Amount:money,repeat:Repeats:Monthly/Yearly/Once; dl=From',
 sleave:'f=person:Staff member:member,kind:Kind:Annual/Sick/Compassionate/Unpaid,days:Days:number,stage:Stage:Requested/Approved/Declined; dl=From; act=stage',
 sot:'f=person:Staff member:member,hours:Hours:number,rate:Rate:money,amount:Amount:money,stage:Stage:Logged/Approved/Paid; dl=Date; act=stage',
 str:'f=person:Staff member:member,course:Course,provider:Trainer,stage:Stage:Planned/Attended/Certified; dl=Date; act=stage',
 sperf:'f=person:Staff member:member,rating:Rating:3/1/2/4/5,strengths:Strengths,goals:Goals,reviewer:Reviewer:member; dl=Review date; dated=1',
 swel:'f=person:Staff member:member,kind:Support:Health/Housing/Family/Transport/School fees/Other,detail:Detail,cost:Cost:money; dl=Date',
 sem:'f=person:Staff member:member,contact:Emergency contact,relation:Relationship,phone:Phone,alt:Alternative phone; dl=Updated',
 sren:'f=person:Staff member:member,decision:Decision:Renew/Revise terms/End,newpay:New pay:money,note:Note; dl=Contract ends; dated=1; act=task; xk=task',
 soff:'f=person:Staff member:member,last:Last day:date,steps:Handover checklist:checklist,settlement:Final pay:money; dl=Handover date; dated=1; act=task; xk=task',
 // 11 providers
 sp:SP(),sp_pl:SP('; trade=Plumber'),sp_el:SP('; trade=Electrician'),sp_ca:SP('; trade=Carpenter'),sp_cl:SP('; trade=Cleaner'),sp_ld:SP('; trade=Laundry and dry cleaning'),sp_pe:SP('; trade=Pest control'),sp_ga:SP('; trade=Gardener and landscaper'),sp_se:SP('; trade=Security'),sp_ap:SP('; trade=Appliance repair'),sp_ut:SP('; trade=Internet and utility'),sp_mc:SP('; trade=Maintenance contractor'),sp_mv:SP('; trade=Movers'),
 quote:'f=provider:Provider,work:Work,amount:Amount:money,valid:Valid until:date,stage:Stage:Requested/Received/Accepted/Declined; dl=Quoted; act=stage',
 scont:'f=provider:Provider,scope:Scope,value:Value:money,ends:Ends:date,renews:Renews:Manual/Automatic; dl=Starts; sg=1',
 book:'f=provider:Provider,job:Job,cost:Estimated cost:money,contact:Home contact:member,stage:Stage:Booked/Confirmed/Done/Cancelled; dl=Appointment; dated=1; act=stage; xk=task',
 rate:'f=provider:Provider,rating:Rating:3/1/2/4/5,punctual:On time:Yes/No,quality:Quality:Good/Fair/Poor,comment:Comment,by:Rated by:member; dl=Date',
 shist:'f=provider:Provider,job:Job,cost:Cost:money,by:Arranged by:member,outcome:Outcome; dl=Date; xk=money',
 // 12 expenses
 ex:EX(),ex_cl:EX('; ecat=Cleaning'),ex_ld:EX('; ecat=Laundry'),ex_gr:EX('; ecat=Groceries'),ex_cs:EX('; ecat=Consumables'),ex_ut:EX('; ecat=Utilities'),ex_st:EX('; ecat=Domestic staff'),ex_ws:EX('; ecat=Waste'),ex_mr:EX('; ecat=Maintenance and repairs'),ex_sp:EX('; ecat=Service providers'),ex_tr:EX('; ecat=Transport'),
 obud:'f=ecat:Category,period:Period:Monthly/Quarterly/Yearly,planned:Planned:money,actual:Actual so far:money,household:Household:'+HH+'; dl=Period ends',
 inv:'f=vendor:Vendor,invoice:Invoice number,amount:Amount:money,stage:Stage:Unpaid/Paid/Disputed,payer:Paid by:member; dl=Due; dated=1; act=stage',
 ccmp:'f=item:Item or service,vendor:Vendor,price:Price:money,unit:Per,note:Note; dl=Compared',
 // 13 SOPs
 sop:SOP(),sop_man:SOP('; area=Operations manual'),sop_cl:SOP('; area=Cleaning'),sop_ld:SOP('; area=Laundry'),sop_kit:SOP('; area=Kitchen and food'),sop_gr:SOP('; area=Groceries'),sop_inv:SOP('; area=Inventory'),sop_ws:SOP('; area=Waste'),sop_oc:SOP('; area=Opening and closing'),sop_vis:SOP('; area=Visitors'),sop_st:SOP('; area=Domestic staff'),sop_ap:SOP('; area=Appliances'),sop_sec:SOP('; area=Security'),sop_em:SOP('; area=Emergency'),
 sack:'f=procedure:Procedure,person:Member:member,ack:Acknowledged:Yes/Not yet,role:Role:Family/Staff; dl=Date; sg=1',
 sver:'f=procedure:Procedure,version:Version,change:What changed,by:Approved by:member; dl=Date',
 // 14 automation
 au:AU(),au_d:AU('; repeat=Daily'),au_w:AU('; repeat=Weekly'),au_m:AU('; repeat=Monthly'),au_q:AU('; repeat=Quarterly'),au_cust:AU('; repeat=Once'),
 au_cond:'f=condition:If,action:Then create task,assignee:Assign to:member,state:State:Running/Paused; dl=Created; act=stage',
 au_dep:'f=task:Task,after:Only after,assignee:Assign to:member,state:State:Running/Paused; dl=Created; act=stage',
 au_esc:'f=task:Task,after:If not done in days:number,escalate:Escalate to:member,state:State:Running/Paused; dl=Created; act=stage',
 au_tpl:TPL,
 alog:'f=automation:Automation,result:Result:Created task/Sent reminder/Escalated/Skipped,detail:Detail; dl=Ran',
 // 15 calendar
 ev:EV(),ev_cl:EV('; ecolor=Cleaning'),ev_ld:EV('; ecolor=Laundry'),ev_gr:EV('; ecolor=Groceries'),ev_st:EV('; ecolor=Staff'),ev_ws:EV('; ecolor=Waste'),ev_ut:EV('; ecolor=Utilities'),ev_ap:EV('; ecolor=Appointments'),ev_mt:EV('; ecolor=Maintenance'),ev_dl:EV('; ecolor=Deliveries'),ev_rec:EV('; repeat=Weekly'),ev_hh:EV('; household=Second home'),
 sync:'f=provider:Calendar:Google/Apple/Outlook/Other,direction:Direction:Both ways/Export only/Import only,state:State:Connected/Paused,note:Note; dl=Connected',
 // 16 maintenance
 mt:MT(),mt_pre:MT('; state=Scheduled; repeat=Quarterly'),mt_cor:MT('; state=Reported'),mt_ap:MT('; maint=Appliance'),mt_pl:MT('; maint=Plumbing'),mt_el:MT('; maint=Electrical'),mt_hc:MT('; maint=Heating and cooling'),mt_pe:MT('; maint=Pest control; repeat=Quarterly'),mt_ga:MT('; maint=Garden and outdoor'),
 mrep:'f=maint:Area,issue:Issue,room:Where,priority:Priority:'+PRI+',state:Stage:Reported/Quoted/Scheduled/In progress/Done,reporter:Reported by:member; dl=Reported; act=stage; xk=task',
 mquo:'f=job:Job,provider:Provider,amount:Amount:money,state:Stage:Requested/Received/Accepted/Declined; dl=Quoted; act=stage',
 mbud:'f=area:Area,planned:Budget:money,spent:Spent:money,period:Period:Yearly/Quarterly/Monthly; dl=Period ends',
 mwar:'f=item:Item,provider:Provider,ref:Reference,cover:What is covered,until:Covered until; dl=Expires; dated=1',
 // 17 procurement
 pr:PR(),pr_req:PR('; state=Requested'),pr_need:'f=item:Requirement,why:Why needed,qty:Quantity:number,budget:Budget:money,requester:Requested by:member; dl=Needed by; dated=1',
 pr_spec:'f=item:Product,spec:Specification,size:Size or capacity,brand:Brand,notes:Notes; dl=Updated',
 psup:'f=name:Supplier,kind:Supplies,contact:Contact,phone:Phone,email:Email,terms:Terms,rating:Rating:3/1/2/4/5; dl=Since; xk=contact',
 pquo:'f=item:Item,supplier:Supplier,amount:Amount:money,delivery:Delivery time,stage:Stage:Requested/Received/Accepted/Declined; dl=Quoted; act=stage',
 pcmp:'f=item:Item,supplier:Supplier,price:Price:money,delivery:Delivery fee:money,note:Note; dl=Compared',
 pappr:'f=item:Purchase,amount:Amount:money,requester:Requested by:member,reason:Reason,rule:Approval rule:Parents decide/Unanimous/Simple majority,outcome:Outcome:Open/Approved/Declined; dl=Decide by; dated=1; vote=1',
 pord:'f=item:Order,supplier:Supplier,ref:Order number,amount:Amount:money,stage:Stage:Ordered/Shipped/Delivered/Cancelled,eta:Expected; dl=Ordered; act=stage; xk=money',
 pgrn:'f=order:Order,qty:Quantity received:number,condition:Condition:Good/Damaged/Incomplete,by:Received by:member; dl=Received',
 pret:'f=item:Item,reason:Reason,kind:Kind:Return/Exchange,state:Stage:Requested/Sent back/Completed,refund:Refund due:money; dl=Date; act=stage',
 pref:'f=item:Item,amount:Refund:money,state:Stage:Expected/Received/Disputed,from:From; dl=Expected on; dated=1; act=stage',
 ppay:'f=supplier:Supplier,amount:Amount:money,order:Order number,method:Method:Debit card/Bank transfer/Cash/Credit card,payer:Paid by:member; dl=Paid on; xk=money',
 psperf:'f=supplier:Supplier,delivery:On time:Yes/Mostly/No,quality:Quality:Good/Fair/Poor,rating:Rating:3/1/2/4/5,comment:Comment; dl=Assessed',
 pinv:'f=item:Item,qty:Quantity:number,loc:Storage location,min:Minimum level:number,state:Stage:To add/Added; dl=Received; act=stage',
 // 18 dashboard
 dash:REPORT
}
export const OFORMS=Object.fromEntries(Object.entries(RAW).map(([k,v])=>['o_'+k,v]))
const f=(n,k)=>[n,'o_'+k]
// [title, prompt, view, access, features]
export const OPS=[
['Household Chores','Wipe the kitchen counters','o-chores','Can view',[f('Customisable household chore lists','chore'),f('Chore categorisation by room and activity','chore_room'),f('Daily, weekly and monthly chores','chore_w'),f('Individual and shared chores','chore_ind'),f('Age-appropriate chore assignments','chore_age'),f('Chore priority levels','chore_hi'),f('Completion checklists','chore'),f('Chore rotation schedules','rot'),f('Completion tracking','clog'),f('Outstanding chore reminders','remind'),f('Chore history','clog')]],
['Responsibility Allocation','Who looks after the pets','o-resp','Can view',[f('Household responsibility register','resp'),f('Individual responsibility assignments','resp_ind'),f('Shared responsibilities','resp_sh'),f('Responsibility allocation by household','resp_hh'),f('Workload distribution','workload'),f('Responsibility rotation','resp_rot'),f('Temporary delegation','deleg'),f('Responsibility reassignment','realloc'),f('Availability-based allocation','avail'),f('Completion and accountability tracking','resp'),f('Periodic responsibility review','review')]],
['Cleaning Schedules','Weekly bathroom clean','o-clean','Can view',[f('Room-by-room cleaning schedules','clean_room'),f('Daily surface cleaning','clean_d'),f('Weekly general cleaning','clean_w'),f('Monthly deep cleaning','clean_m'),f('Seasonal cleaning','clean_s'),f('Kitchen and bathroom sanitation','clean_kb'),f('Carpet and upholstery cleaning','clean_cp'),f('Window and curtain cleaning','clean_win'),f('Appliance cleaning','clean_ap'),f('Outdoor cleaning','clean_out'),f('Cleaning checklists','clean'),f('Cleaning supplies requirements','csup'),f('Cleaning personnel assignments','cstaff'),f('Cleaning completion records','cdone')]],
['Laundry Management','Sunday wash day','o-laundry','Can view',[f('Individual and household laundry schedules','ld'),f('Clothing categorisation','garm'),f('Washing instructions','wash'),f('Dry cleaning requirements','dry'),f('Bedding and linen schedules','linen'),f('Ironing and garment care','iron'),f('Laundry collection and delivery','lcol'),f('Laundry service provider records','lprov'),f('Laundry supplies inventory','lsup'),f('Laundry expenditure','lcost'),f('Laundry responsibility assignments','lresp'),f('Laundry completion tracking','clog')]],
['Household Routines','Morning routine','o-routines','Can view',[f('Morning routines','rt_am'),f('Evening routines','rt_pm'),f('Weekday routines','rt_wd'),f('Weekend routines','rt_we'),f('School-day routines','rt_sc'),f('Workday routines','rt_wk'),f('Meal preparation routines','rt_meal'),f('Bedtime routines','rt_bed'),f('Household opening and closing routines','rt_oc'),f('Seasonal routines','rt_sea'),f('Individual and collective routines','rt_ind'),f('Routine checklists','rt'),f('Routine reminders','remind'),f('Routine completion tracking','rlog')]],
['Grocery Shopping','Saturday market list','o-grocery','Can view',[f('Shared grocery shopping lists','gr'),f('Grocery categorisation','gr'),f('Individual shopping requests','gr_req'),f('Grocery quantities and measurements','gr'),f('Preferred brands and products','gbrand'),f('Preferred grocery stores','gstore'),f('Grocery budget allocation','gbud'),f('Estimated and actual prices','gr'),f('Recurring grocery purchases','gr_rec'),f('Shopping responsibility assignments','gtrip'),f('Online order tracking','gorder'),f('Grocery delivery schedules','gdel'),f('Receipt attachments','grcpt'),f('Purchase history','ghist'),f('Grocery price comparison','gcmp')]],
['Household Supplies Inventory','Cupboard stock count','o-stock','Can view',[f('Household consumables register','stk'),f('Cleaning supplies','stk_cl'),f('Toiletries and personal care supplies','stk_to'),f('Kitchen supplies','stk_kit'),f('Laundry supplies','stk_ld'),f('Bathroom supplies','stk_ba'),f('Office and stationery supplies','stk_of'),f('Emergency supplies','stk_em'),f('Storage locations','sloc'),f('Available stock quantities','suse'),f('Minimum stock levels','stk'),f('Stock replenishment alerts','salert'),f('Purchase and consumption records','spur'),f('Product expiration dates','stk'),f('Preferred suppliers','ssup'),f('Inventory valuation','sval'),f('Inventory review','review')]],
['Waste Management','Bin day on Thursday','o-waste','Can view',[f('Household waste collection schedules','ws'),f('General waste management','ws_gen'),f('Recycling management','ws_rec'),f('Organic waste and composting','ws_org'),f('Electronic waste disposal','ws_ele'),f('Hazardous household waste disposal','ws_haz'),f('Bulky item disposal','ws_bulk'),f('Waste segregation guidelines','wguide'),f('Waste collection service providers','wprov'),f('Waste disposal responsibilities','ws'),f('Waste collection reminders','remind'),f('Waste management expenses','wexp'),f('Waste reduction goals','wgoal'),f('Sustainability tracking','wlog')]],
['Utility Management','Electricity bill','o-utility','Can view',[f('Electricity','ua_el'),f('Water','ua_wa'),f('Gas','ua_gas'),f('Internet and broadband','ua_net'),f('Telephone services','ua_tel'),f('Heating and cooling','ua_hc'),f('Sewage services','ua_sew'),f('Waste collection services','ua_waste'),f('Utility provider directory','uprov'),f('Utility account information','ua'),f('Meter reading records','meter'),f('Utility consumption tracking','ucons'),f('Billing and payment schedules','ua'),f('Utility expenditure analysis','ucons'),f('Service interruption records','uout'),f('Contract and subscription renewals','urenew'),f('Energy and water conservation goals','ugoal')]],
['Domestic Staff Management','Housekeeper','o-staff','Can view',[f('Domestic staff register','sf'),f('Staff recruitment and onboarding','srec'),f('Employment contracts','scon'),f('Identification and verification records','sid'),f('References and background checks','sref'),f('Job descriptions','sjob'),f('Roles and responsibilities','sjob'),f('Work schedules and shifts','ssched'),f('Attendance and timesheets','satt'),f('Salary and payroll administration','spay'),f('Allowances and benefits','sben'),f('Leave and absence management','sleave'),f('Overtime tracking','sot'),f('Staff training','str'),f('Performance assessments','sperf'),f('Staff welfare','swel'),f('Emergency contact information','sem'),f('Employment renewal','sren'),f('Offboarding and handover','soff')]],
['Service Provider Directory','Plumber on call','o-providers','Can view',[f('Plumbers','sp_pl'),f('Electricians','sp_el'),f('Carpenters','sp_ca'),f('Cleaners','sp_cl'),f('Laundry and dry-cleaning services','sp_ld'),f('Pest control services','sp_pe'),f('Gardening and landscaping services','sp_ga'),f('Security service providers','sp_se'),f('Appliance repair technicians','sp_ap'),f('Internet and utility providers','sp_ut'),f('Home maintenance contractors','sp_mc'),f('Moving and relocation services','sp_mv'),f('Provider contact information','sp'),f('Service quotations and pricing','quote'),f('Service contracts','scont'),f('Service booking records','book'),f('Provider performance ratings','rate'),f('Service history','shist'),f('Preferred provider lists','sp')]],
['Home Operational Expenses','Cleaning supplies receipt','o-expenses','Can view',[f('Cleaning expenses','ex_cl'),f('Laundry expenses','ex_ld'),f('Grocery expenses','ex_gr'),f('Household consumables expenses','ex_cs'),f('Utility expenses','ex_ut'),f('Domestic staff expenses','ex_st'),f('Waste management expenses','ex_ws'),f('Maintenance and repair expenses','ex_mr'),f('Service provider expenses','ex_sp'),f('Transportation expenses','ex_tr'),f('Expense categorisation','ex'),f('Household operational budgets','obud'),f('Budget versus actual expenditure','obud'),f('Receipt and invoice records','inv'),f('Payment tracking','inv'),f('Cost comparison','ccmp'),f('Monthly operational expense reports','report'),f('Integration with Family Financial Management','ex')]],
['Household Standard Operating Procedures','Opening the house each day','o-sops','Can view',[f('Household operations manual','sop_man'),f('Cleaning procedures','sop_cl'),f('Laundry procedures','sop_ld'),f('Kitchen and food handling procedures','sop_kit'),f('Grocery procurement procedures','sop_gr'),f('Inventory replenishment procedures','sop_inv'),f('Waste disposal procedures','sop_ws'),f('Household opening and closing procedures','sop_oc'),f('Visitor management procedures','sop_vis'),f('Domestic staff procedures','sop_st'),f('Appliance operating instructions','sop_ap'),f('Home security procedures','sop_sec'),f('Emergency response procedures','sop_em'),f('Step-by-step instructions','sop'),f('Supporting photographs and videos','doc'),f('Procedure checklists','sop'),f('Staff and family member acknowledgement','sack'),f('Procedure approval and version history','sver'),f('Periodic procedure review','review')]],
['Recurring Task Automation','Every Friday: bathroom clean','o-automation','Can view',[f('Automated daily task creation','au_d'),f('Weekly recurring tasks','au_w'),f('Monthly recurring tasks','au_m'),f('Quarterly and annual tasks','au_q'),f('Custom recurrence schedules','au_cust'),f('Automatic responsibility assignments','au'),f('Automated chore rotation','rot'),f('Scheduled reminders','remind'),f('Overdue task notifications','au_esc'),f('Automatic grocery list replenishment','au'),f('Low-stock notifications','salert'),f('Utility payment reminders','remind'),f('Service renewal reminders','remind'),f('Conditional task creation','au_cond'),f('Task dependency management','au_dep'),f('Automated escalation','au_esc'),f('Workflow templates','au_tpl'),f('Automation history','alog'),f('Pause and resume automation','au')]],
['Household Operational Calendar','Week at a glance','o-calendar','Can view',[f('Daily household activities','ev'),f('Weekly household schedules','ev'),f('Monthly operational schedules','ev'),f('Cleaning schedules','ev_cl'),f('Laundry schedules','ev_ld'),f('Grocery shopping schedules','ev_gr'),f('Domestic staff schedules','ev_st'),f('Waste collection schedules','ev_ws'),f('Utility payment dates','ev_ut'),f('Service provider appointments','ev_ap'),f('Maintenance schedules','ev_mt'),f('Household deliveries','ev_dl'),f('Recurring operational activities','ev_rec'),f('Individual and shared calendar views','ev'),f('Multi-household calendar views','ev_hh'),f('Scheduling conflict detection','ev'),f('Colour-coded activity categories','ev'),f('Calendar synchronisation','sync'),f('Event reminders','remind')]],
['Household Maintenance and Repairs','Fix the leaking tap','o-maintenance','Can view',[f('Preventive maintenance schedules','mt_pre'),f('Corrective maintenance requests','mrep'),f('Household repair register','mrep'),f('Appliance maintenance','mt_ap'),f('Plumbing maintenance','mt_pl'),f('Electrical maintenance','mt_el'),f('Heating and cooling maintenance','mt_hc'),f('Pest control schedules','mt_pe'),f('Garden and outdoor maintenance','mt_ga'),f('Maintenance priority levels','mt'),f('Service provider assignments','mt'),f('Repair quotations','mquo'),f('Maintenance budgets','mbud'),f('Warranty records','mwar'),f('Maintenance completion tracking','mt'),f('Maintenance and repair history','shist')]],
['Household Procurement Management','Replace the washing machine','o-procurement','Can view',[f('Purchase requests','pr_req'),f('Purchase requirements','pr_need'),f('Product specifications','pr_spec'),f('Supplier directory','psup'),f('Supplier quotations','pquo'),f('Price comparison','pcmp'),f('Purchase approvals','pappr'),f('Purchase orders','pord'),f('Order and delivery tracking','pord'),f('Goods received records','pgrn'),f('Product returns and exchanges','pret'),f('Refund tracking','pref'),f('Supplier payment records','ppay'),f('Purchase history','ppay'),f('Supplier performance assessment','psperf'),f('Integration with household inventory','pinv')]],
['Household Operational Dashboard','Today in the home','o-dashboard','Can view',[f('Today’s household activities','dash'),f('Upcoming household responsibilities','dash'),f('Assigned and unassigned chores','dash'),f('Completed and outstanding tasks','dash'),f('Household workload distribution','dash'),f('Cleaning and laundry schedules','dash'),f('Grocery shopping requirements','dash'),f('Low-stock household supplies','dash'),f('Upcoming utility payments','dash'),f('Utility consumption overview','dash'),f('Domestic staff attendance','dash'),f('Upcoming service appointments','dash'),f('Pending maintenance requests','dash'),f('Outstanding purchase requests','dash'),f('Household operational expenditure','dash'),f('Budget utilisation','dash'),f('Household operational performance','dash'),f('Multi-household overview','dash'),f('Operational reports','report'),f('Reminders and notifications','remind')]]
]
