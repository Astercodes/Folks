// Food and Nutrition Management: every feature has its own form. Syntax matches hdefs.js.
// Options: access=Private|Together sets who sees a new record, sens=1 marks medical or maternal nutrition records
// (parents do not see these for teens), fin=exp sends the amount to Family Financial Management as a Food expense.
const W='who:Person:member'
const NOTE='notes:Notes:textarea'
const REP='Once/Daily/Weekly/Monthly/Quarterly/Yearly'
const REPORT='f=period:Period,kind:Report:Summary/Monthly/Annual/Custom,format:Format:On screen/PDF/Excel/CSV; dl=Date; access=Together'
const MEAL='Breakfast/Lunch/Dinner/Snack'
const x=(f,o)=>'f='+f+(o?'; '+o:'')
const D=o=>(o?'; '+o:'')
const UNITS='kg/g/litres/ml/cups/tins/packs/pieces/bags/bottles'
// ---- builders
const MP=(extra,o)=>x(`scope:For:Whole family/Individual,${W},meal:Meal:${MEAL},dish:Dish,recipe:Recipe,cook:Cook:member,servings:Servings:number,ingredients:Ingredients:textarea,cost:Estimated cost:money${extra?','+extra:''},stage:Status:Planned/Cooked/Skipped,${NOTE}`,`dl=Date; dated=1; act=stage; xk=event${D(o)}`)
const RC=(extra,o)=>x(`dish:Dish,cuisine:Cuisine,rcat:Category:Breakfast/Main dish/Soup or stew/Side/Snack/Dessert/Drink/Baking,serves:Serves:number,prep:Prep minutes:number,cook:Cook minutes:number,level:Difficulty:Easy/Medium/Hard,ingredients:Ingredients:textarea,method:Method:textarea,allergens:Allergens,kcal:Energy per serving (kcal):number,cost:Cost per serving:money,source:Contributed by:member,trad:Traditional family recipe:No/Yes,fav:Favourite:No/Yes${extra?','+extra:''}`,`dl=Added${D(o)}`)
const RS=(extra,o)=>x(`dish:Dish${extra?','+extra:''},${NOTE}`,`dl=Date${D(o)}`)
const DP=(extra,o)=>x(`${W}${extra?','+extra:''},${NOTE}`,`dl=Updated; access=Together${D(o)}`)
const DM=(extra,o)=>x(`${W}${extra?','+extra:''},${NOTE}`,`dl=Updated; sens=1; access=Private${D(o)}`)
const AL=(extra,o)=>x(`${W},allergen:Allergen,group:Allergen group:Peanuts/Tree nuts/Milk/Egg/Wheat/Soy/Fish/Shellfish/Sesame/Other,akind:Kind:Allergy/Intolerance,severity:Severity:Mild/Moderate/Severe${extra?','+extra:''},${NOTE}`,`dl=Recorded; access=Together${D(o)}`)
const AX=(extra,o)=>x(`${W}${extra?','+extra:''},${NOTE}`,`dl=Date; access=Together${D(o)}`)
const STK=(kind,o)=>x(`item:Item,kind:Kind:${kind},qty:Quantity:number,unit:Unit:${UNITS},min:Keep at least:number,loc:Where kept,bought:Bought:date,expiry:Use by or best before:date,price:Unit price:money,brand:Brand,barcode:Barcode`,`dl=Counted; xk=stock; access=Together${D(o)}`)
const CS=['Fresh produce','Meat and poultry','Fish and seafood','Dairy','Frozen food','Prepared meal','Leftovers','Beverage','Other']
const FR=(kind,o)=>x(`item:Item,zone:Where:Fridge/Freezer,kind:Kind:${CS.join('/')},qty:Quantity:number,unit:Unit:${UNITS},min:Keep at least:number,loc:Shelf or drawer,bought:Bought or made:date,frozen:Frozen on:date,expiry:Use by:date,price:Unit price:money`,`dl=Counted; xk=stock; access=Together${kind?'; kind='+kind:''}${D(o)}`)
const GL=(extra,o)=>x(`item:Item,qty:Quantity:number,unit:Unit:${UNITS},gcat:Aisle:Produce/Meat and fish/Dairy and eggs/Grains and bakery/Tins and jars/Frozen/Drinks/Household/Other,glist:List:Household/Individual,requester:Requested by:member,store:Store,est:Estimated cost:money,stage:Status:To buy/In basket/Bought${extra?','+extra:''}`,`dl=Needed by; dated=1; act=stage; access=Together${D(o)}`)
const GX=(extra,o)=>x(`${extra},${NOTE}`,`dl=Date; access=Together${D(o)}`)
const EXF=(cat,o)=>x(`payer:Paid by:member,item:What for,vendor:Supplier or shop,amount:Amount:money,scope:Spent on:Shared/Individual,method:Payment method:Cash/Debit card/Credit card/Bank transfer/Mobile money,receipt:Receipt kept:No/Yes,link:Finance:Count in Family Finance/Food only,${NOTE}`,`dl=Date; fin=exp; fincat=Food; fkind=${cat}; access=Together${D(o)}`)
const XP=(extra,o)=>x(`item:Item${extra?','+extra:''},${NOTE}`,`dl=Date; access=Together${D(o)}`)
const MQ=(extra,o)=>x(`cook:Cook:member,meal:Meal:${MEAL},dish:Dish${extra?','+extra:''},time:Time:time,stage:Status:Planned/Prepped/Done,${NOTE}`,`dl=Date; dated=1; act=stage; xk=event; access=Together${D(o)}`)
const NU=(extra,o)=>x(`${W}${extra?','+extra:''},${NOTE}`,`dl=Date; access=Together${D(o)}`)
const NM=(extra,o)=>x(`${W}${extra?','+extra:''},${NOTE}`,`dl=Date; sens=1; access=Private${D(o)}`)
const SP=(kind,o)=>x(`name:Supplier,stype:Type:Grocery store/Market/Farm/Butcher/Fish supplier/Fruit and vegetables/Dairy/Grain supplier/Organic/Specialty/International foods/Wholesale/Bakery/Caterer or chef/Delivery service,phone:Phone,email:Email,address:Address,hours:Hours,delivers:Delivers:No/Yes,rating:Rating:1/2/3/4/5,preferred:Preferred:No/Yes,${NOTE}`,`dl=Added; access=Together${kind?'; stype='+kind:''}${D(o)}`)
const DN=(extra,o)=>x(`meal:Meal:${MEAL},dish:Dish,host:Host:member,time:Time:time${extra?','+extra:''},${NOTE}`,`dl=Date; dated=1; access=Together; xk=event${D(o)}`)
const WT=(extra,o)=>x(`item:Item,wcat:Food type:Produce/Meat and fish/Dairy/Grains and bakery/Cooked food/Drinks/Other,qty:Quantity,value:Estimated value:money,reason:Reason:Spoiled/Expired/Leftover not eaten/Too much cooked/Unused ingredient/Other${extra?','+extra:''},${NOTE}`,`dl=Date; access=Together${D(o)}`)
const PC=(extra,o)=>x(`item:Item${extra?','+extra:''},${NOTE}`,`dl=Date; access=Together${D(o)}`)
const KT=(extra,o)=>x(`item:Item${extra?','+extra:''},${NOTE}`,`dl=Date; access=Together${D(o)}`)
const CU=(extra,o)=>x(`title2:Subject${extra?','+extra:''},${NOTE}`,`dl=Date; access=Together${D(o)}`)
const OC=(extra,o)=>x(`event:Occasion,kind:Kind:Birthday/Anniversary/Holiday/Reunion/Guest meal/Dinner party/Religious celebration/Other,host:Host:member${extra?','+extra:''},${NOTE}`,`dl=Date; dated=1; access=Together${D(o)}`)
const AI=(topic,o)=>x(`topic:Topic,for:For,suggestion:Suggestion:textarea,basis:Based on,stage:Status:Suggested/Accepted/Dismissed`,`dl=Date; act=stage; access=Together; topic=${topic}${D(o)}`)
const RAW={
 report:REPORT,
 // 1 meal planning
 mp:MP(),mp_meals:MP('','meal=Dinner'),mp_snack:MP('','meal=Snack'),mp_ind:MP('','scope=Individual'),
 mp_age:MP('agegroup:Age group:Toddler/Child/Teen/Adult/Elder'),mp_cult:MP('tradition:Tradition or occasion'),mp_diet:MP('diet:Diet:Vegetarian/Halal/Low sugar/Low salt/Nut free/Dairy free/Other'),
 mp_season:MP('season:Season:Dry season/Rainy season/Harvest/Festive'),mp_occ:MP('occasion:Occasion'),
 mp_rot:x(`rotation:Rotation:Weekly/Fortnightly/Monthly,dishes:Dishes in rotation:textarea,start:Starts:date`,'dl=Next rotation; dated=1; act=task; access=Together'),
 mp_left:x(`leftover:Leftover from,dish:Plan to make,use:Use by:date,${W},stage:Status:Planned/Used/Discarded`,'dl=Date; dated=1; act=stage; access=Together'),
 mp_tpl:x(`tname:Template,days:Days covered:Week/Fortnight/Month,meals:Meals:textarea`,'dl=Created; access=Together'),
 mp_avail:x(`dish:Meal,missing:Missing ingredients:textarea,stage:Status:To check/Available/Need to buy`,'dl=Date; dated=1; act=stage; access=Together'),
 mp_gen:x(`week:Week starting:date,items:Items added:number,glist:List:Household/Individual,stage:Status:Drafted/Sent to list/Shopped`,'dl=Generated; act=stage; access=Together'),
 mp_bud:x(`period:Period:Weekly/Monthly,amount:Budget:money,spent:Spent so far:money`,'dl=Starts; access=Together'),
 mp_hist:x(`meal:Meal:${MEAL},dish:Dish,cook:Cook:member,rating:How it went:1/2/3/4/5,${NOTE}`,'dl=Date; access=Together'),
 // 2 recipes
 rc:RC(),rc_trad:RC('','trad=Yes'),rc_cat:RS('rcat:Category:Breakfast/Main dish/Soup or stew/Side/Snack/Dessert/Drink/Baking,collection:Collection:Personal/Shared'),
 rc_ing:RS('ingredients:Ingredients:textarea,units:Measures:Metric/Cups and spoons'),
 rc_step:x(`dish:Dish,steps:Steps:checklist,${NOTE}`,'dl=Added; act=task; access=Together'),
 rc_time:RS('prep:Prep minutes:number,cook:Cook minutes:number,rest:Resting minutes:number'),
 rc_serv:RS('base:Recipe serves:number,want:You need:number,factor:Multiply by'),
 rc_nutr:RS('kcal:Energy per serving (kcal):number,protein:Protein (g):number,carb:Carbohydrate (g):number,fat:Fat (g):number,fibre:Fibre (g):number'),
 rc_all:RS('allergens:Contains,traces:May contain,safe:Safe for'),
 rc_sub:x(`dish:Dish,ingredient:Ingredient,swap:Swap for,reason:Reason:Allergy/Out of stock/Preference/Cost,${NOTE}`,'dl=Added; access=Together'),
 rc_media:x(`dish:Dish,kind:Kind:Photo/Video,where:Where kept,by:Taken by:member`,'dl=Added; access=Together'),
 rc_diff:RS('level:Difficulty:Easy/Medium/Hard,skills:Skills needed'),
 rc_rate:x(`dish:Dish,by:Rated by:member,stars:Stars:1/2/3/4/5,feedback:Feedback`,'dl=Date; access=Together'),
 rc_fav:x(`dish:Dish,by:Favourite of:member,why:Why we love it`,'dl=Added; access=Together'),
 rc_imp:x(`dish:Dish,source:Imported from,stage:Status:Imported/Checked/Added to library`,'dl=Imported; act=stage; access=Together'),
 rc_cost:RS('ingredients:Ingredient costs:textarea,total:Total cost:money,serves:Serves:number'),
 rc_contrib:x(`dish:Dish,by:Contributed by:member,stage:Status:Suggested/Tested/Added,${NOTE}`,'dl=Date; act=stage; access=Together'),
 rc_gen:x(`dish:Dish,generation:Passed down from,keeper:Kept by:member,stage:Status:Remembered/Written down/Cooked together`,'dl=Recorded; act=stage; access=Together'),
 // 3 dietary preferences
 dp:DP('likes:Likes,dislikes:Dislikes,diet:Eating style:Everything/Vegetarian/Vegan/Pescatarian/Halal/Other,summary:Summary:textarea'),
 dp_fav:DP('food:Favourite food,meal:Favourite meal'),dp_dis:DP('food:Dislikes,reason:Why'),dp_ing:DP('ingredient:Preferred ingredients'),
 dp_cui:DP('cuisine:Preferred cuisines'),dp_cul:DP('practice:Cultural preference'),dp_rel:DP('requirement:Requirement,when:When it applies'),
 dp_veg:DP('style:Style:Vegetarian/Vegan/Flexitarian,note2:Details'),
 dp_med:DM('diet:Medically recommended diet,by:Recommended by,until:Until:date'),
 dp_tex:DP('texture:Texture preference:Soft/Smooth/Crunchy/No preference,reason:Reason'),dp_por:DP('portion:Portion:Small/Regular/Large,note2:Details'),
 dp_cook:DP('method:Preferred methods,avoid:Methods to avoid'),dp_res:DP('restriction:Restriction,reason:Reason:Medical/Allergy/Religious/Personal'),
 dp_match:x(`dish:Meal,fits:Fits:Everyone/Most people/A few people,who2:Who it works for,issue:Who it does not suit`,'dl=Checked; access=Together'),
 dp_upd:x(`${W},change:What changed:textarea,reason:Reason`,'dl=Updated; access=Together'),
 // 4 allergies
 al:AL(),al_int:AL('','akind=Intolerance'),al_cat:AL('','group=Other'),al_sev:AL('action:What to do'),
 al_rx:AX('allergen:Allergen,reaction:Reaction,treatment:What was done,informed:Clinician told:No/Yes'),
 al_res:AX('ingredient:Restricted ingredient,hidden:Also appears as,reason:Reason'),
 al_cc:x(`${W},allergen:Allergen,steps:Precautions:checklist`,'dl=Date; act=task; access=Together'),
 al_rec:x(`dish:Recipe,allergens:Allergens found,checker:Checked by:member,stage:Status:Needs check/Checked`,'dl=Date; act=stage; access=Together'),
 al_alert:x(`dish:Meal,who2:Affects,allergen:Allergen,stage:Status:Open/Changed/Accepted by clinician advice`,'dl=Date; act=stage; access=Together'),
 al_sub:AX('allergen:Avoid,swap:Safe swap,use:Used in'),
 al_plan:AX('plan:Emergency instructions:textarea,approver:Approved by clinician,approved:Approved on:date,review:Review by:date','sens=1'),
 al_med:AX('medicine:Emergency medicine,dose:Dose,where:Where kept,expiry:Expires:date,approver:Prescribed by'),
 al_coll:x(`collection:Collection,allergen:Free from,dishes:Dishes:textarea`,'dl=Added; access=Together'),
 al_guide:x(`guideline:Guideline,steps:Steps:checklist`,'dl=Added; act=task; access=Together'),
 al_share:x(`${W},carer:Shared with,what:What was shared,stage:Status:Shared/Withdrawn`,'dl=Shared on; act=stage; access=Together'),
 al_health:x(`${W},item:Item,status:Status:Matches Health record/Needs update`,'dl=Checked; access=Together'),
 // 5 pantry
 pn:STK('Grains and cereals/Flour and baking/Tinned and packaged/Spices and seasonings/Cooking oils/Beverages/Snacks/Preserved/Other'),
 pn_gr:STK('Grains and cereals/Other','kind=Grains and cereals'),pn_fl:STK('Flour and baking/Other','kind=Flour and baking'),
 pn_can:STK('Tinned and packaged/Other','kind=Tinned and packaged'),pn_sp:STK('Spices and seasonings/Other','kind=Spices and seasonings'),
 pn_oil:STK('Cooking oils/Other','kind=Cooking oils'),pn_bev:STK('Beverages/Other','kind=Beverages'),pn_snk:STK('Snacks/Other','kind=Snacks'),pn_pre:STK('Preserved/Other','kind=Preserved'),
 pn_qty:STK('Grains and cereals/Flour and baking/Tinned and packaged/Spices and seasonings/Cooking oils/Beverages/Snacks/Preserved/Other'),
 pn_unit:x(`from:Convert from:${UNITS},to:To:${UNITS},factor:Multiply by:number,item:Applies to`,'dl=Added; access=Together'),
 pn_loc:x(`loc:Storage location,shelf:Shelf or bin,holds:Holds,${NOTE}`,'dl=Added; access=Together'),
 pn_buy:x(`item:Item,bought:Bought:date,store:Store,price:Price:money,qty:Quantity:number`,'dl=Bought; access=Together'),
 pn_exp:STK('Grains and cereals/Flour and baking/Tinned and packaged/Spices and seasonings/Cooking oils/Beverages/Snacks/Preserved/Other'),
 pn_min:STK('Grains and cereals/Flour and baking/Tinned and packaged/Spices and seasonings/Cooking oils/Beverages/Snacks/Preserved/Other'),
 pn_alert:x(`item:Item,level:Level:Low/Out,stage:Status:Open/Added to list/Restocked`,'dl=Date; act=stage; access=Together'),
 pn_use:x(`item:Item,used:Used:number,unit:Unit:${UNITS},by:Used by:member,for:For`,'dl=Date; access=Together'),
 pn_bar:x(`item:Item,barcode:Barcode,brand:Brand,size:Size`,'dl=Added; access=Together'),
 pn_rep:x(`item:Item,qty:Quantity needed:number,unit:Unit:${UNITS},stage:Status:To buy/Bought`,'dl=Needed by; dated=1; act=stage; access=Together'),
 pn_val:x(`item:Item,qty:Quantity:number,price:Unit price:money,${NOTE}`,'dl=Valued; access=Together'),
 // 6 fridge and freezer
 fr:FR(),fr_pro:FR('Fresh produce'),fr_meat:FR('Meat and poultry'),fr_fish:FR('Fish and seafood'),fr_dairy:FR('Dairy'),fr_froz:FR('Frozen food','zone=Freezer'),
 fr_prep:FR('Prepared meal'),fr_left:FR('Leftovers'),fr_bev:FR('Beverage'),fr_qty:FR(),fr_loc:FR(),fr_dates:FR(),fr_freeze:FR('Frozen food','zone=Freezer'),fr_use:FR(),
 fr_temp:x(`zone:Appliance:Fridge/Freezer,temp:Temperature (°C):number,ok:Within safe range:Yes/No,by:Checked by:member`,'dl=Checked; access=Together'),
 fr_defrost:x(`item:Item,for:For meal,cook:Cook:member,stage:Status:Planned/Defrosting/Ready`,'dl=Take out on; dated=1; act=stage; xk=event; access=Together'),
 fr_cons:x(`item:Item,used:Used:number,by:Used by:member,for:For`,'dl=Date; access=Together'),
 fr_rep:x(`item:Item,qty:Quantity needed:number,stage:Status:Open/Added to list/Restocked`,'dl=Date; act=stage; access=Together'),
 fr_val:x(`item:Item,qty:Quantity:number,price:Unit price:money`,'dl=Valued; access=Together'),
 // 7 grocery lists
 gl:GL(),gl_req:GL('','glist=Individual'),gl_cat:GL(),gl_qty:GL(),
 gl_meal:GX(`week:Week starting:date,items:Items added:number,glist:List:Household/Individual`),
 gl_inv:GX(`item:Item,why:Because:Low stock/Out of stock/Used up/Expiring`),
 gl_rec:x(`item:Item,qty:Quantity:number,unit:Unit:${UNITS},repeat:Repeats:Weekly/Fortnightly/Monthly,store:Store`,'dl=Next purchase; dated=1; act=task; access=Together'),
 gl_brand:GX(`item:Item,brand:Preferred brand,why:Why`),gl_store:GX(`store:Store,for:Best for,distance:Distance`),
 gl_est:GX(`item:Item,est:Estimated cost:money`),gl_bud:GX(`period:Period:Weekly/Monthly,amount:Allocated:money,spent:Spent:money`),
 gl_asg:x(`shopper:Shopper:member,store:Store,list:List,time:Time:time`,'dl=Shopping day; dated=1; act=task; xk=event; access=Together'),
 gl_chk:x(`trip:Trip,steps:Checklist:checklist`,'dl=Date; act=task; access=Together'),
 gl_cmp:GX(`item:Item,storea:Store A,pricea:Price at A:money,storeb:Store B,priceb:Price at B:money`),
 gl_on:GX(`store:Store,order:Order number,total:Total:money,stage:Status:Placed/Delivered/Cancelled`,'act=stage'),
 gl_del:x(`order:Order,courier:Delivery by,window:Delivery window,stage:Status:Ordered/Out for delivery/Delivered/Late`,'dl=Expected; dated=1; act=stage; xk=event; access=Together'),
 gl_hist:x(`payer:Paid by:member,store:Store,items:What was bought,amount:Total:money,receipt:Receipt kept:No/Yes,link:Finance:Count in Family Finance/Food only`,'dl=Date; fin=exp; fincat=Food; fkind=Groceries; access=Together'),
 gl_auto:GX(`item:Item,qty:Quantity added:number,to:Added to:Pantry/Fridge and freezer,stage:Status:To add/Stock updated`,'act=stage'),
 // 8 food expenditure
 ex_bud:x(`period:Period:Weekly/Monthly,amount:Budget:money,scope:For:Whole family/Individual,${W}`,'dl=Starts; access=Together'),
 ex_gro:EXF('Groceries'),ex_pro:EXF('Fresh produce'),ex_meat:EXF('Meat and seafood'),ex_bev:EXF('Beverages'),ex_snk:EXF('Snacks and refreshments'),
 ex_dine:EXF('Dining out'),ex_del:EXF('Food delivery'),ex_cat:EXF('Catering'),ex_occ:EXF('Special occasion'),ex_sup:EXF('Supplier payment'),ex_ind:EXF('Individual','scope=Individual'),
 ex_rec:x(`doc:Document,vendor:Supplier,amount:Amount:money,kind:Kind:Receipt/Invoice`,'dl=Date; access=Together'),
 ex_meal:x(`dish:Meal,total:Total ingredient cost:money,serves:Serves:number`,'dl=Date; access=Together'),
 ex_srv:x(`dish:Meal,total:Total cost:money,serves:Serves:number,${NOTE}`,'dl=Date; access=Together'),
 ex_bva:x(`period:Period,budget:Budget:money,actual:Actual:money,${NOTE}`,'dl=Date; access=Together'),
 ex_price:x(`item:Item,price:Price:money,unit:Unit:${UNITS},store:Store`,'dl=Date; access=Together'),
 ex_fc:x(`period:Period,expected:Expected spend:money,basis:Based on`,'dl=Date; access=Together'),
 ex_rep:REPORT,
 ex_fin:x(`what:What is linked:Grocery purchases/Dining and delivery/Supplier payments/Catering,stage:Status:Linked/Paused,${NOTE}`,'dl=Date; access=Together'),
 // 9 expiration
 xp:XP('where:Where kept,expiry:Expires:date'),xp_bb:XP('expiry:Best before:date,where:Where kept'),xp_ub:XP('expiry:Use by:date,where:Where kept'),
 xp_open:XP('opened:Opened on:date,days:Good for (days):number,useby:Use by:date'),xp_prep:XP('made:Made on:date,days:Safe for (days):number,stored:Stored in:Fridge/Freezer'),
 xp_left:XP('made:Made on:date,useby:Use by:date,stored:Stored in:Fridge/Freezer'),xp_froz:XP('frozen:Frozen on:date,months:Best within (months):number'),
 xp_rem:x(`item:Item or group,lead:Remind me:Same day/1 day before/3 days before/7 days before,repeat:Repeats:Daily/Weekly/Monthly`,'dl=Starts; dated=1; act=task; access=Together'),
 xp_near:x(`item:Item,expiry:Expires:date,plan:Plan:Cook it/Freeze it/Share it`,'dl=Flagged; dated=1; act=task; access=Together'),
 xp_exp:x(`item:Item,expired:Expired on:date,action:Action:Discard/Check label/Composted,${NOTE}`,'dl=Date; access=Together'),
 xp_fifo:XP('batches:Batches in order,rule:Use first'),
 xp_prio:x(`item:Use first,for:For which meal,by:Use by:date`,'dl=Use by; dated=1; act=task; access=Together'),
 xp_rec:x(`item:Ingredient,idea:Recipe idea,stage:Status:Idea/Planned/Cooked`,'dl=Date; act=stage; access=Together'),
 xp_disp:x(`item:Item,qty:Quantity,reason:Reason:Expired/Spoiled/Unsafe/Other,value:Value:money`,'dl=Date; access=Together'),
 xp_hist:x(`item:Item,expired:Expired on:date,outcome:Outcome:Used in time/Discarded`,'dl=Recorded; access=Together'),
 xp_auto:x(`item:Item,change:Adjustment,reason:Reason`,'dl=Date; access=Together'),
 // 10 meal preparation
 mq:MQ(),mq_cal:MQ(),mq_asg:MQ(),mq_batch:MQ('batch:Portions made:number,store:Stored in'),
 mq_chk:x(`dish:Dish,steps:Preparation checklist:checklist,cook:Cook:member`,'dl=Date; dated=1; act=task; access=Together'),
 mq_def:x(`item:Item,for:For meal,cook:Cook:member`,'dl=Take out on; dated=1; act=task; xk=event; access=Together'),
 mq_adv:MQ('advance:Prepared ahead:Marinade/Chopped/Cooked base/Dough'),
 mq_est:x(`dish:Dish,prep:Prep minutes:number,cook:Cook minutes:number`,'dl=Added; access=Together'),
 mq_rem:x(`dish:Dish,who2:Remind:member,lead:Remind:Same day/1 day before/3 days before`,'dl=Remind on; dated=1; act=task; access=Together'),
 mq_lunch:MQ('for:Packed for:member,contents:Contents'),mq_sw:MQ('where:Where:School/Work,for:For:member'),mq_occ:MQ('occasion:Occasion'),
 mq_chef:x(`chef:Cook or chef,days:Days,hours:Hours,tasks:Tasks,pay:Pay:money`,'dl=Starts; access=Together'),
 mq_eq:x(`dish:Dish,equipment:Equipment needed`,'dl=Added; access=Together'),
 mq_store:x(`dish:Dish,container:Container,days:Keeps for (days):number,how:How to store`,'dl=Added; access=Together'),
 mq_done:x(`dish:Dish,by:Cooked by:member,rating:How it went:1/2/3/4/5,${NOTE}`,'dl=Date; access=Together'),
 // 11 nutritional planning
 nu:NU('goal:Goal,notes2:Considerations,summary:Summary:textarea','access=Private'),
 nu_fam:x(`goal:Family goal,progress:Progress %:number,steps:Steps:checklist`,'dl=Review date; dated=1; act=progress; access=Together'),
 nu_age:NU('agegroup:Age group:Toddler/Child/Teen/Adult/Elder,guidance:Guidance,source:Source'),
 nu_bal:x(`meal:Meal,groups:Food groups covered:checklist,balance:Balance:Well balanced/Mostly balanced/Needs variety`,'dl=Date; access=Together'),
 nu_en:NU('low:Typical range from (kcal):number,high:To (kcal):number,basis:Basis,note2:Estimates only'),
 nu_pro:NU('grams:Protein (g):number,source:Main sources'),nu_carb:NU('grams:Carbohydrate (g):number,source:Main sources'),
 nu_fat:NU('grams:Fat (g):number,source:Main sources'),nu_fib:NU('grams:Fibre (g):number,source:Main sources'),
 nu_vit:NU('nutrient:Vitamin or mineral,source:Main sources,note2:Details'),
 nu_fv:NU('portions:Portions of fruit and vegetables:number,what:What was eaten'),
 nu_hyd:NU('glasses:Glasses of water:number'),
 nu_por:NU('meal:Meal,portion:Portion planned,note2:Details'),
 nu_mat:NM('stage:Stage:Trying to conceive/Pregnant/Breastfeeding,advice:Advice from midwife,foods:Food focus'),
 nu_eld:NU('need:Need,advice:Advice,help:Meal help','access=Together'),
 nu_medplan:NM('plan:Plan,by:Recommended by,until:Until:date'),
 nu_diet:NU('dietitian:Dietitian,advice:Recommendation:textarea,review:Review on:date'),
 nu_rec:x(`dish:Recipe,kcal:Energy per serving (kcal):number,protein:Protein (g):number,carb:Carbohydrate (g):number,fat:Fat (g):number,fibre:Fibre (g):number`,'dl=Added; access=Together'),
 nu_an:x(`week:Week of:date,balance:Balance:Well balanced/Mostly balanced/Needs variety,finding:What we found:textarea,change:What to change`,'dl=Date; access=Together'),
 nu_rev:x(`${W},finding:What we found:textarea,next:Next step`,'dl=Review date; dated=1; act=task; access=Together'),
 nu_health:x(`${W},item:Item,status:Status:Matches Health record/Needs update`,'dl=Checked; access=Together'),
 // 12 suppliers
 sp:SP(),sp_groc:SP('Grocery store'),sp_mkt:SP('Market'),sp_farm:SP('Farm'),sp_but:SP('Butcher'),sp_fish:SP('Fish supplier'),sp_fv:SP('Fruit and vegetables'),sp_dairy:SP('Dairy'),
 sp_grain:SP('Grain supplier'),sp_org:SP('Organic'),sp_spec:SP('Specialty'),sp_intl:SP('International foods'),sp_whl:SP('Wholesale'),sp_bak:SP('Bakery'),sp_cat:SP('Caterer or chef'),sp_del:SP('Delivery service'),
 sp_con:x(`name:Supplier,person:Contact person,phone:Phone,email:Email`,'dl=Added; access=Together'),
 sp_cata:x(`supplier:Supplier,product:Product,unit:Unit,price:Price:money`,'dl=Added; access=Together'),
 sp_price:x(`supplier:Supplier,product:Product,price:Price:money,unit:Unit`,'dl=Date; access=Together'),
 sp_sched:x(`supplier:Supplier,items:Delivering,window:Delivery window`,'dl=Next delivery; dated=1; act=task; xk=event; access=Together'),
 sp_min:x(`supplier:Supplier,minimum:Minimum order:money,note2:Details`,'dl=Added; access=Together'),
 sp_qual:x(`supplier:Supplier,stars:Quality:1/2/3/4/5,finding:What we noticed`,'dl=Date; access=Together'),
 sp_rel:x(`supplier:Supplier,stars:Reliability:1/2/3/4/5,finding:What we noticed`,'dl=Date; access=Together'),
 sp_pref:x(`supplier:Supplier,for:Preferred for,rank:Rank:number`,'dl=Added; access=Together'),
 sp_hist:x(`supplier:Supplier,what:What was bought or delivered,amount:Amount:money,outcome:Outcome:On time/Late/Short`,'dl=Date; access=Together'),
 // 13 family dining
 dn:DN(),dn_b:DN('','meal=Breakfast'),dn_l:DN('','meal=Lunch'),dn_d:DN('','meal=Dinner'),dn_wk:DN('guests:Guests:number'),
 dn_trad:x(`tradition:Tradition,when:When,${NOTE}`,'dl=Added; access=Together'),
 dn_av:x(`${W},meal:Meal:${MEAL},can:Can join:Yes/No/Late`,'dl=Date; dated=1; access=Together'),
 dn_co:x(`${W},schedule:Work or school schedule,effect:Effect on meals`,'dl=Date; access=Together'),
 dn_inv:x(`guest:Guest,by:Invited by:member,rsvp:RSVP:Pending/Yes/No`,'dl=Date; dated=1; access=Together'),
 dn_guest:x(`guest:Guest,diet:Dietary needs,allergies:Allergies,seat:Seating`,'dl=Date; dated=1; access=Together'),
 dn_occ:DN('occasion:Occasion'),
 dn_res:x(`place:Restaurant,party:Party size:number,time:Time:time,stage:Status:Requested/Confirmed/Attended/Cancelled`,'dl=Date; dated=1; act=stage; xk=event; access=Together'),
 dn_out:x(`place:Place,party:Party size:number,budget:Budget:money,who2:Going`,'dl=Date; dated=1; access=Together'),
 dn_rem:x(`meal:Meal:${MEAL},lead:Remind:Same day/1 hour before,repeat:Repeats:Daily/Weekly`,'dl=Starts; dated=1; act=task; access=Together'),
 dn_prompt:x(`prompt:Conversation prompt,theme:Theme:Gratitude/Faith/School/Stories/Fun`,'dl=Added; access=Together'),
 dn_pref:x(`${W},preference:Preference`,'dl=Added; access=Together'),
 dn_mem:x(`story:Memory:textarea,people:Who was there`,'dl=Date; access=Together'),
 // 14 food waste
 wt:WT(),wt_cat:WT(),wt_sp:WT('','reason=Spoiled'),wt_ex:WT('','reason=Expired'),wt_left:WT('','reason=Leftover not eaten'),wt_exc:WT('','reason=Too much cooked'),wt_un:WT('','reason=Unused ingredient'),
 wt_qty:WT(),wt_val:WT(),wt_why:WT(),
 wt_trend:x(`period:Period,amount:Estimated value:money,observation:What we notice`,'dl=Date; access=Together'),
 wt_goal:x(`goal:Goal,target:Target,progress:Progress %:number`,'dl=Review date; dated=1; act=progress; access=Together'),
 wt_plan:x(`leftover:Leftover,plan:Plan,by:Use by:date`,'dl=Use by; dated=1; act=task; access=Together'),
 wt_red:x(`item:Item,to:Shared with,stage:Status:Offered/Collected`,'dl=Date; act=stage; access=Together'),
 wt_don:x(`item:Item,qty:Quantity,recipient:Recipient`,'dl=Date; access=Together'),
 wt_comp:x(`material:Material,amount:Amount,where:Where composted`,'dl=Date; access=Together'),
 wt_rep:REPORT,
 wt_rec:x(`advice:Advice,basis:Based on`,'dl=Date; access=Together'),
 // 15 procurement and storage
 pc:PC('amount:Estimated cost:money,supplier:Supplier,when:Buy by:date'),pc_bulk:PC('qty:Quantity,supplier:Supplier,amount:Estimated cost:money,storage:Where it will be stored'),
 pc_seas:PC('season:Season:Dry season/Rainy season/Harvest/Festive,supplier:Supplier,amount:Estimated cost:money'),
 pc_req:x(`item:Item,requester:Requested by:member,amount:Estimated cost:money,stage:Status:Requested/Approved/Declined/Ordered`,'dl=Date; act=stage; access=Together'),
 pc_quote:x(`item:Item,supplier:Supplier,price:Quote:money,unit:Unit,chosen:Chosen:No/Yes`,'dl=Date; access=Together'),
 pc_app:x(`request:Request,approver:Approver:member,amount:Amount:money,stage:Status:Pending/Approved/Declined`,'dl=Date; act=stage; access=Together'),
 pc_insp:x(`order:Order,checks:Inspection:checklist,result:Result:Accepted/Part accepted/Rejected`,'dl=Delivered; act=task; access=Together'),
 pc_qual:PC('supplier:Supplier,grade:Quality:Excellent/Good/Fair/Poor'),
 pc_guide:PC('guideline:Guideline,where:Applies to'),
 pc_cont:x(`container:Container,qty:Quantity:number,size:Size,loc:Where kept`,'dl=Counted; access=Together'),
 pc_pres:PC('method:Method:Freezing/Drying/Smoking/Pickling/Canning/Salting,food:Food'),
 pc_cold:PC('guideline:Guideline,temp:Temperature'),pc_dry:PC('where:Where,guideline:Guideline'),
 pc_rot:PC('rule:Rotation rule,applies:Applies to'),
 pc_cap:x(`space:Space:Pantry/Fridge/Freezer/Store room,used:Used %:number,note2:Details`,'dl=Checked; access=Together'),
 pc_hist:x(`item:Item,supplier:Supplier,amount:Amount:money`,'dl=Date; access=Together'),
 // 16 kitchen
 kt:KT('kind:Kind:Appliance/Cookware/Utensil/Other,loc:Where kept,condition:Condition:Good/Worn/Needs repair/Replace'),
 kt_app:KT('kind:Kind:Cooker/Oven/Fridge/Freezer/Blender/Kettle/Microwave/Other,brand:Brand,bought:Bought:date,warranty:Warranty until:date'),
 kt_ware:KT('qty:Quantity:number,condition:Condition:Good/Worn/Replace'),
 kt_mnt:x(`item:Item,task:Task,repeat:Repeats:${REP}`,'dl=Next due; dated=1; act=task; access=Together'),
 kt_cln:x(`area:Area,repeat:Repeats:${REP},by:Cleaned by:member`,'dl=Next due; dated=1; act=task; access=Together'),
 kt_hyg:x(`checklist:Checklist,steps:Steps:checklist`,'dl=Date; act=task; access=Together'),
 kt_hand:KT('procedure:Procedure,steps:Steps:textarea'),kt_safe:KT('procedure:Procedure,steps:Steps:textarea'),kt_cc:KT('risk:Risk,prevention:Prevention'),
 kt_cons:x(`item:Item,qty:Quantity:number,min:Keep at least:number,loc:Where kept,expiry:Expires:date`,'dl=Counted; xk=stock; access=Together'),
 kt_org:KT('area:Area,layout:Layout'),
 kt_staff:x(`staff:Person:member,duties:Duties,days:Days`,'dl=Starts; access=Together'),
 kt_sop:KT('procedure:Procedure,steps:Steps:textarea'),
 kt_rep:x(`item:Item,why:Why,budget:Budget:money,stage:Status:Idea/Quoted/Bought`,'dl=Replace by; dated=1; act=stage; access=Together'),
 kt_exp:x(`payer:Paid by:member,item:What for,amount:Amount:money,link:Finance:Count in Family Finance/Food only`,'dl=Date; fin=exp; fincat=Housing; fkind=Kitchen; access=Together'),
 // 17 food culture
 cu:CU('origin:Origin,occasion:When we eat it'),cu_prac:CU('practice:Practice,meaning:Meaning'),cu_gen:CU('generation:Passed down from,recipe:Recipe'),
 cu_sig:CU('cook:Made best by:member,occasion:When'),cu_fest:CU('festival:Festival,dishes:Dishes'),cu_rel:CU('celebration:Celebration,dishes:Dishes'),
 cu_cust:CU('custom:Custom,meaning:Meaning'),cu_tech:CU('technique:Technique,steps:Steps:textarea'),
 cu_know:CU('from:Taught by:member,to:Taught to:member,skill:Skill'),
 cu_act:x(`activity:Activity,with:Who,repeat:Repeats:${REP}`,'dl=Next; dated=1; act=task; xk=event; access=Together'),
 cu_less:x(`lesson:Lesson,teacher:Teacher:member,learners:Learners`,'dl=Date; dated=1; access=Together'),
 cu_mem:x(`story:Memory:textarea,people:Who was there`,'dl=Date; access=Together'),
 cu_ing:x(`ingredient:Ingredient,local:Local name,use:Used in,where:Where to buy`,'dl=Added; access=Together'),
 cu_book:x(`chapter:Chapter,recipes:Recipes,stage:Status:Drafting/Reviewing/Printed`,'dl=Target; act=stage; access=Together'),
 cu_arch:CU('kind:Kind:Recipe card/Photo/Audio/Video/Document,where:Where kept'),
 // 18 special occasion
 oc:OC('guests:Guests:number'),oc_bday:OC('guests:Guests:number','kind=Birthday'),oc_ann:OC('guests:Guests:number','kind=Anniversary'),oc_hol:OC('guests:Guests:number','kind=Holiday'),
 oc_reun:OC('guests:Guests:number','kind=Reunion'),oc_guest:OC('guests:Guests:number','kind=Guest meal'),oc_party:OC('guests:Guests:number','kind=Dinner party'),oc_rel:OC('guests:Guests:number','kind=Religious celebration'),
 oc_cat:OC('caterer:Caterer,quote:Quote:money'),
 oc_diet:OC('guest:Guest,needs:Dietary needs'),oc_alg:OC('guest:Guest,allergen:Allergen,severity:Severity:Mild/Moderate/Severe'),
 oc_menu:OC('menu:Menu:textarea'),
 oc_serv:OC('adults:Adults:number,children:Children:number,per:Portions per guest:number,total:Total portions'),
 oc_proc:OC('items:Ingredients to buy:textarea,stage:Status:To buy/Bought'),
 oc_time:x(`event:Occasion,steps:Timeline:checklist`,'dl=Event date; dated=1; act=task; access=Together'),
 oc_sup:OC('supplier:Supplier,task:What they provide'),
 oc_bud:OC('budget:Budget:money,spent:Spent so far:money'),
 oc_arr:OC('seating:Seating,serving:Serving style'),
 oc_rep:x(`event:Occasion,spent:Spent:money,note2:What we learned`,'dl=Date; access=Together'),
 // 19 intelligence
 ai:AI('Plan'),ai_plan:AI('Meal plan'),ai_inv:AI('Recipes from stock'),ai_bud:AI('Budget'),ai_pref:AI('Preferences'),ai_alg:x(`topic:Filtered out,ingredient:Ingredient,who:Because of:member,stage:Status:Active/Paused`,'dl=Date; act=stage; access=Together'),
 ai_bal:AI('Balance'),ai_sub:AI('Substitution'),ai_left:AI('Leftovers'),ai_gro:AI('Grocery list'),ai_fc:AI('Forecast'),ai_rep:AI('Replenishment'),ai_sea:AI('Seasonal'),ai_opt:AI('Preparation'),ai_exp:AI('Expenditure'),ai_wst:AI('Waste'),ai_trend:AI('Trends'),
 dash:REPORT
}
export const NFORMS=Object.fromEntries(Object.entries(RAW).map(([k,v])=>['n_'+k,v]))
const f=(n,k)=>[n,'n_'+k]
// [title, prompt, view, default visibility, features]
export const FOOD=[
['Weekly and Monthly Meal Planning','Jollof and plantain on Sunday','n-plan','Together',[f('Daily, weekly and monthly meal plans','mp'),f('Breakfast, lunch and dinner planning','mp_meals'),f('Snacks and refreshments','mp_snack'),f('Individual and collective meal plans','mp_ind'),f('Age-appropriate meal planning','mp_age'),f('Cultural and traditional meal plans','mp_cult'),f('Special dietary meal plans','mp_diet'),f('Seasonal meal planning','mp_season'),f('Special occasion meal planning','mp_occ'),f('Meal rotation schedules','mp_rot'),f('Leftover meal planning','mp_left'),f('Customisable meal plan templates','mp_tpl'),f('Ingredient availability checking','mp_avail'),f('Automatic grocery list generation','mp_gen'),f('Meal planning budget','mp_bud'),f('Meal plan history','mp_hist')]],
['Family Recipe Library','Grandma Sade’s pepper soup','n-recipes','Together',[f('Personal and shared recipe collections','rc'),f('Traditional family recipes','rc_trad'),f('Recipe categorisation','rc_cat'),f('Ingredient lists and measurements','rc_ing'),f('Step-by-step cooking instructions','rc_step'),f('Preparation and cooking duration','rc_time'),f('Serving sizes and portion adjustments','rc_serv'),f('Nutritional information','rc_nutr'),f('Allergen information','rc_all'),f('Ingredient substitution suggestions','rc_sub'),f('Recipe photographs and videos','rc_media'),f('Recipe difficulty levels','rc_diff'),f('Recipe ratings and feedback','rc_rate'),f('Favourite recipes','rc_fav'),f('Recipe imports','rc_imp'),f('Recipe cost estimation','rc_cost'),f('Family recipe contributions','rc_contrib'),f('Generational recipe preservation','rc_gen')]],
['Dietary Preferences','Tobi’s favourite foods','n-prefs','Together',[f('Individual dietary profiles','dp'),f('Favourite foods and meals','dp_fav'),f('Food dislikes','dp_dis'),f('Preferred ingredients','dp_ing'),f('Preferred cuisines','dp_cui'),f('Cultural dietary preferences','dp_cul'),f('Religious dietary requirements','dp_rel'),f('Vegetarian and vegan preferences','dp_veg'),f('Medically recommended diets','dp_med'),f('Food texture preferences','dp_tex'),f('Individual portion preferences','dp_por'),f('Preferred cooking methods','dp_cook'),f('Dietary restrictions','dp_res'),f('Meal preference matching','dp_match'),f('Dietary preference updates','dp_upd')]],
['Food Allergies','Tobi’s peanut allergy','n-allergy','Together',[f('Individual food allergy profiles','al'),f('Food intolerance records','al_int'),f('Allergen categorisation','al_cat'),f('Allergy severity records','al_sev'),f('Known allergic reactions','al_rx'),f('Restricted ingredients','al_res'),f('Cross-contamination precautions','al_cc'),f('Allergen identification in recipes','al_rec'),f('Meal plan allergy alerts','al_alert'),f('Ingredient substitution suggestions','al_sub'),f('Clinician-approved emergency allergy instructions','al_plan'),f('Prescribed emergency medication information','al_med'),f('Allergy-friendly recipe collections','al_coll'),f('Food preparation safety guidelines','al_guide'),f('Allergy information sharing with caregivers','al_share'),f('Integration with Health and Wellness','al_health')]],
['Pantry Inventory','Rice and beans stock','n-pantry','Together',[f('Dry food inventory','pn'),f('Grains and cereals','pn_gr'),f('Flour and baking ingredients','pn_fl'),f('Canned and packaged foods','pn_can'),f('Spices and seasonings','pn_sp'),f('Cooking oils','pn_oil'),f('Beverages','pn_bev'),f('Snacks','pn_snk'),f('Preserved foods','pn_pre'),f('Ingredient quantities','pn_qty'),f('Measurement units','pn_unit'),f('Storage locations','pn_loc'),f('Purchase dates','pn_buy'),f('Expiration dates','pn_exp'),f('Minimum stock levels','pn_min'),f('Low-stock alerts','pn_alert'),f('Inventory consumption tracking','pn_use'),f('Barcode scanning','pn_bar'),f('Pantry replenishment lists','pn_rep'),f('Pantry inventory valuation','pn_val')]],
['Refrigerator and Freezer Inventory','Chicken in the chest freezer','n-fridge','Together',[f('Fresh produce inventory','fr_pro'),f('Meat and poultry inventory','fr_meat'),f('Fish and seafood inventory','fr_fish'),f('Dairy product inventory','fr_dairy'),f('Frozen food inventory','fr_froz'),f('Prepared meal inventory','fr_prep'),f('Leftover food inventory','fr_left'),f('Beverage inventory','fr_bev'),f('Individual food quantities','fr_qty'),f('Refrigerator and freezer storage locations','fr_loc'),f('Purchase and preparation dates','fr_dates'),f('Freezing dates','fr_freeze'),f('Expiration and recommended use-by dates','fr_use'),f('Food storage temperature records','fr_temp'),f('Defrosting schedules','fr_defrost'),f('Food consumption tracking','fr_cons'),f('Inventory replenishment alerts','fr_rep'),f('Inventory valuation','fr_val')]],
['Grocery Lists','Saturday market list','n-grocery','Together',[f('Shared household grocery lists','gl'),f('Individual grocery requests','gl_req'),f('Grocery categorisation','gl_cat'),f('Ingredient quantities and measurements','gl_qty'),f('Automatic grocery list generation from meal plans','gl_meal'),f('Inventory-based grocery suggestions','gl_inv'),f('Recurring grocery purchases','gl_rec'),f('Preferred brands and products','gl_brand'),f('Preferred grocery stores','gl_store'),f('Estimated grocery costs','gl_est'),f('Grocery budget allocation','gl_bud'),f('Shopping responsibility assignments','gl_asg'),f('Shopping completion checklists','gl_chk'),f('Grocery price comparison','gl_cmp'),f('Online grocery order records','gl_on'),f('Grocery delivery tracking','gl_del'),f('Grocery purchase history','gl_hist'),f('Automatic inventory updates following purchases','gl_auto')]],
['Food Expenditure','Monthly food budget','n-spend','Together',[f('Weekly and monthly food budgets','ex_bud'),f('Grocery expenditure','ex_gro'),f('Fresh produce expenditure','ex_pro'),f('Meat and seafood expenditure','ex_meat'),f('Beverage expenditure','ex_bev'),f('Snacks and refreshments expenditure','ex_snk'),f('Dining-out expenses','ex_dine'),f('Food delivery expenses','ex_del'),f('Catering expenses','ex_cat'),f('Special occasion food expenses','ex_occ'),f('Food supplier payments','ex_sup'),f('Individual and collective food expenses','ex_ind'),f('Receipt and invoice attachments','ex_rec'),f('Meal cost calculations','ex_meal'),f('Cost per serving','ex_srv'),f('Budget versus actual expenditure','ex_bva'),f('Food price trends','ex_price'),f('Food expenditure forecasting','ex_fc'),f('Monthly and annual food expenditure reports','ex_rep'),f('Integration with Family Financial Management','ex_fin')]],
['Food Expiration Reminders','Milk use-by date','n-expiry','Together',[f('Food expiration date tracking','xp'),f('Best-before date tracking','xp_bb'),f('Use-by date tracking','xp_ub'),f('Opened product shelf-life records','xp_open'),f('Prepared meal storage duration','xp_prep'),f('Leftover food expiration tracking','xp_left'),f('Frozen food storage duration','xp_froz'),f('Customisable expiration reminders','xp_rem'),f('Near-expiration food alerts','xp_near'),f('Expired food notifications','xp_exp'),f('First-in, first-out inventory management','xp_fifo'),f('Priority ingredient usage suggestions','xp_prio'),f('Recipe suggestions for near-expiration ingredients','xp_rec'),f('Food disposal records','xp_disp'),f('Expiration history','xp_hist'),f('Automatic inventory adjustments','xp_auto')]],
['Meal Preparation Schedules','Sunday batch cooking','n-prep','Together',[f('Daily and weekly cooking schedules','mq'),f('Meal preparation calendar','mq_cal'),f('Cooking responsibility assignments','mq_asg'),f('Batch cooking schedules','mq_batch'),f('Ingredient preparation checklists','mq_chk'),f('Food defrosting schedules','mq_def'),f('Advance meal preparation','mq_adv'),f('Cooking time estimates','mq_est'),f('Meal preparation reminders','mq_rem'),f('Packed lunch preparation','mq_lunch'),f('School and work meal preparation','mq_sw'),f('Special occasion meal preparation','mq_occ'),f('Domestic cook and chef schedules','mq_chef'),f('Kitchen equipment requirements','mq_eq'),f('Prepared meal storage instructions','mq_store'),f('Meal preparation completion tracking','mq_done')]],
['Nutritional Planning','Family fruit and vegetable goal','n-nutrition','Private',[f('Individual nutritional profiles','nu'),f('Family nutritional goals','nu_fam'),f('Age-appropriate nutritional requirements','nu_age'),f('Balanced meal planning','nu_bal'),f('Calorie and energy intake estimates','nu_en'),f('Protein intake tracking','nu_pro'),f('Carbohydrate intake tracking','nu_carb'),f('Fat intake tracking','nu_fat'),f('Fibre intake tracking','nu_fib'),f('Vitamin and mineral intake estimates','nu_vit'),f('Fruit and vegetable consumption','nu_fv'),f('Hydration tracking','nu_hyd'),f('Portion planning','nu_por'),f('Maternal nutritional requirements','nu_mat'),f('Elderly nutritional requirements','nu_eld'),f('Medically recommended nutritional plans','nu_medplan'),f('Dietitian recommendations','nu_diet'),f('Nutritional information by recipe','nu_rec'),f('Nutritional analysis of meal plans','nu_an'),f('Nutrition progress reviews','nu_rev'),f('Integration with Health and Wellness','nu_health')]],
['Food Supplier Directory','Mama Ngozi’s market stall','n-suppliers','Together',[f('Grocery stores and supermarkets','sp_groc'),f('Local food markets','sp_mkt'),f('Farmers and agricultural suppliers','sp_farm'),f('Butchers and meat suppliers','sp_but'),f('Fish and seafood suppliers','sp_fish'),f('Fruit and vegetable suppliers','sp_fv'),f('Dairy suppliers','sp_dairy'),f('Grain and dry food suppliers','sp_grain'),f('Organic food suppliers','sp_org'),f('Specialty food suppliers','sp_spec'),f('International and cultural food suppliers','sp_intl'),f('Wholesale food suppliers','sp_whl'),f('Bakeries','sp_bak'),f('Caterers and private chefs','sp_cat'),f('Food delivery services','sp_del'),f('Supplier contact information','sp_con'),f('Product catalogues','sp_cata'),f('Supplier pricing records','sp_price'),f('Delivery schedules','sp_sched'),f('Minimum order requirements','sp_min'),f('Supplier quality assessments','sp_qual'),f('Supplier reliability ratings','sp_rel'),f('Preferred supplier lists','sp_pref'),f('Purchase and delivery history','sp_hist')]],
['Family Dining Schedules','Sunday lunch together','n-dining','Together',[f('Daily family dining schedules','dn'),f('Shared breakfast schedules','dn_b'),f('Shared lunch schedules','dn_l'),f('Shared dinner schedules','dn_d'),f('Weekend family meals','dn_wk'),f('Family dining traditions','dn_trad'),f('Individual meal availability','dn_av'),f('Work and school schedule coordination','dn_co'),f('Family dining invitations','dn_inv'),f('Guest dining arrangements','dn_guest'),f('Special occasion dining','dn_occ'),f('Restaurant reservations','dn_res'),f('Dining-out plans','dn_out'),f('Family dining reminders','dn_rem'),f('Mealtime conversation prompts','dn_prompt'),f('Family dining preferences','dn_pref'),f('Shared dining experiences and memories','dn_mem')]],
['Food Waste Monitoring','Leftover rice','n-waste','Together',[f('Food waste register','wt'),f('Food waste categorisation','wt_cat'),f('Spoiled food records','wt_sp'),f('Expired food records','wt_ex'),f('Leftover food waste','wt_left'),f('Excess meal preparation records','wt_exc'),f('Unused ingredient records','wt_un'),f('Food waste quantities','wt_qty'),f('Estimated financial value of food waste','wt_val'),f('Reasons for food disposal','wt_why'),f('Food waste trends','wt_trend'),f('Food waste reduction goals','wt_goal'),f('Leftover utilisation planning','wt_plan'),f('Surplus food redistribution','wt_red'),f('Food donation records','wt_don'),f('Composting records','wt_comp'),f('Monthly and annual food waste reports','wt_rep'),f('Food waste reduction recommendations','wt_rec')]],
['Food Procurement and Storage Management','Bulk rice order','n-procure','Together',[f('Food procurement planning','pc'),f('Bulk food purchase planning','pc_bulk'),f('Seasonal food procurement','pc_seas'),f('Food purchase requests','pc_req'),f('Supplier quotation comparison','pc_quote'),f('Food purchase approvals','pc_app'),f('Food delivery inspection','pc_insp'),f('Food quality assessment','pc_qual'),f('Food storage guidelines','pc_guide'),f('Storage container inventory','pc_cont'),f('Food preservation methods','pc_pres'),f('Freezing and refrigeration guidelines','pc_cold'),f('Dry food storage management','pc_dry'),f('Food stock rotation','pc_rot'),f('Food storage capacity monitoring','pc_cap'),f('Procurement history','pc_hist')]],
['Kitchen Management','Deep clean the oven','n-kitchen','Together',[f('Kitchen equipment inventory','kt'),f('Cooking appliance register','kt_app'),f('Cookware and utensil inventory','kt_ware'),f('Kitchen equipment maintenance','kt_mnt'),f('Kitchen cleaning schedules','kt_cln'),f('Kitchen hygiene checklists','kt_hyg'),f('Food handling procedures','kt_hand'),f('Food preparation safety procedures','kt_safe'),f('Cross-contamination prevention','kt_cc'),f('Kitchen consumables inventory','kt_cons'),f('Kitchen organisation','kt_org'),f('Kitchen staff responsibilities','kt_staff'),f('Kitchen operating procedures','kt_sop'),f('Kitchen equipment replacement planning','kt_rep'),f('Kitchen operational expenditure','kt_exp')]],
['Family Food Culture and Traditions','Christmas jollof','n-culture','Together',[f('Traditional family meals','cu'),f('Cultural food practices','cu_prac'),f('Generational recipes','cu_gen'),f('Family signature dishes','cu_sig'),f('Festive and seasonal meals','cu_fest'),f('Religious celebration meals','cu_rel'),f('Family dining customs','cu_cust'),f('Traditional cooking techniques','cu_tech'),f('Culinary knowledge transfer','cu_know'),f('Intergenerational cooking activities','cu_act'),f('Family cooking lessons','cu_less'),f('Food-related family memories','cu_mem'),f('Cultural ingredient directory','cu_ing'),f('Family cookbook creation','cu_book'),f('Culinary heritage archives','cu_arch')]],
['Special Occasion and Hospitality Meal Planning','Amara’s birthday dinner','n-occasion','Together',[f('Birthday meal planning','oc_bday'),f('Anniversary meal planning','oc_ann'),f('Holiday meal planning','oc_hol'),f('Family reunion menus','oc_reun'),f('Guest meal planning','oc_guest'),f('Dinner party menus','oc_party'),f('Religious celebration menus','oc_rel'),f('Event catering arrangements','oc_cat'),f('Guest dietary requirements','oc_diet'),f('Guest food allergy information','oc_alg'),f('Menu selection','oc_menu'),f('Guest numbers and serving calculations','oc_serv'),f('Ingredient procurement','oc_proc'),f('Food preparation timelines','oc_time'),f('Catering supplier coordination','oc_sup'),f('Special occasion food budgets','oc_bud'),f('Dining and serving arrangements','oc_arr'),f('Event meal expenditure reports','oc_rep')]],
['Food and Nutrition Intelligence','What can we cook tonight?','n-intel','Together',[f('Personalised meal plan suggestions','ai_plan'),f('Inventory-based recipe suggestions','ai_inv'),f('Budget-based meal planning','ai_bud'),f('Dietary preference-based meal recommendations','ai_pref'),f('Allergy-aware ingredient filtering','ai_alg'),f('Nutritionally balanced meal suggestions','ai_bal'),f('Ingredient substitution suggestions','ai_sub'),f('Leftover utilisation suggestions','ai_left'),f('Automatic grocery list generation','ai_gro'),f('Food consumption forecasting','ai_fc'),f('Inventory replenishment recommendations','ai_rep'),f('Seasonal ingredient suggestions','ai_sea'),f('Meal preparation optimisation','ai_opt'),f('Food expenditure insights','ai_exp'),f('Food waste reduction insights','ai_wst'),f('Household food consumption trends','ai_trend')]],
['Food and Nutrition Management Dashboard','Today in our kitchen','n-dashboard','Together',['Today’s family meals','Weekly and monthly meal plans','Upcoming meal preparation activities','Assigned cooking responsibilities','Pending grocery shopping lists','Pantry inventory overview','Refrigerator and freezer inventory overview','Low-stock food items','Near-expiration food items','Expired food notifications','Family dietary requirements','Food allergy alerts','Shared nutritional goals','Food budget utilisation','Monthly food expenditure','Average meal preparation cost','Upcoming food deliveries','Upcoming family dining activities','Food waste summary','Food consumption trends','Food supplier overview','Nutritional planning insights','Monthly and annual food administration reports','Reminders and notifications'].map(n=>f(n,'dash'))]
]
