// Family Governance: every feature has its own form. Field syntax matches specs.js.
import {parseFields} from './specs.js'
import {MFORMS,MAR} from './mardefs.js'
import {FFORMS,FIN} from './findefs.js'
import {OFORMS,OPS} from './opsdefs.js'
import {SFORMS,SPI} from './spidefs.js'
import {HFORMS,HEALTH} from './hdefs.js'
import {NFORMS,FOOD} from './ndefs.js'
import {CFORMS,CAL} from './cdefs.js'
import {HRFORMS,HR} from './hrdefs.js'
import {DFORMS,DOCS} from './ddefs.js'
import {SAFEFORMS,SAFE} from './sdefs.js'
import {LEGALFORMS,LEGAL} from './ldefs.js'
import {PROJFORMS,PROJ} from './pdefs.js'
import {EXTFORMS,EXT} from './xdefs.js'
import {HOSPFORMS,HOSP} from './qdefs.js'
import {TRAVFORMS,TRAV} from './tdefs.js'
import {CULTFORMS,CULT} from './udefs.js'
import {PCWFORMS,PCW} from './wdefs.js'
import {PROPFORMS,PROP} from './zdefs.js'
import {BFORMS,BIRTH} from './bdefs.js'
const FORMS={
 template:'f=tname:Template:Faith-centred/Secular/Concise,scope:Applies to; dl=Adopted on; sg=1',
 article:'f=ref:Number,atype:Type:Article/Clause/Provision/Preamble,heading:Heading; dl=Effective from; ap=1',
 right:'f=ref:Number,holder:Applies to:Everyone/Parents/Children/Elders/Extended family,rtype:Kind:Right/Obligation,enforce:How it is upheld; dl=Effective from; ap=1',
 review:'f=about:Reviewing,reviewer:Reviewer:member,verdict:Verdict:Pending/Approved/Changes requested/Declined; dl=Review by; ap=1',
 signature:'f=doc:Document,signer:Signer:member,method:Method:Typed signature/In person; dl=Signed on; sg=1',
 amendment:'f=article:Article amended,proposer:Proposed by:member,change:Proposed wording:textarea,reason:Reason,outcome:Outcome:Proposed/Adopted/Rejected; dl=Effective from; ap=1; act=outcome',
 version:'f=version:Version,summary:What changed,approvedBy:Approved by; dl=Date',
 statement:'f=stype:Statement:Vision/Mission/Purpose,contributor:Contributor:member; dl=Next review; ap=1; dated=1',
 aspiration:'f=horizon:Horizon:Short-term (1-2 years)/Long-term (5+ years),dimension:Area:Faith/Marriage/Children/Finance/Home/Health/Legacy,measure:How we will know; dl=Target date; dated=1',
 contribution:'f=statement:About which statement,contributor:Contributor:member,verdict:Status:Suggested/Accepted/Declined; dl=Date; act=verdict',
 reviewdue:'f=statement:Statement,reviewer:Reviewer:member,outcome:Outcome:Keep as is/Update/Rewrite; dl=Review date; dated=1',
 value:'f=definition:Definition,rank:Priority (1 is highest):number; dl=Review date; ap=1; dated=1',
 belief:'f=value:Supports which value,belief:Conviction',
 expression:'f=value:Value,who:Practised by:member,frequency:Frequency:Daily/Weekly/Monthly,example:Example; dl=Next practice',
 scripture:'f=value:Value,ref:Reference,verse:Verse:textarea',
 ack:'f=value:Document,member:Member:member,ack:Acknowledged:Yes/Not yet; dl=Date; sg=1',
 reflection:'f=value:Value,score:How well are we living it? (1-5):1/2/3/4/5,evidence:What shows it,nextstep:Next step; dl=Reflection date',
 name:'f=item:Item:Family name/Motto/Meaning of the name,meaning:Meaning,origin:Origin; dl=Date',
 symbol:'f=symbol:Symbol,meaning:Meaning,colours:Colours; dl=Adopted on',
 anthem:'f=author:Composed by:member,usage:When we use it,lines:Declaration:textarea; dl=Adopted on',
 phrase:'f=phrase:Phrase,meaning:Meaning,language:Language,speaker:Used by',
 tradition:'f=season:Frequency:Weekly/Monthly/Annual/Seasonal,origin:Origin,steps:Steps:checklist; dl=Next occurrence; dated=1',
 history:'f=year:Year,people:People,place:Place,source:Source; dl=Date',
 celebration:'f=occasion:Occasion,season:Frequency:Weekly/Monthly/Annual/Seasonal,budget:Budget:money,steps:Preparation:checklist; dl=Next occurrence; dated=1',
 policy:'f=area:Policy area:Financial/Communication/Parenting/Education/Household/Technology/Hospitality/Extended family/Privacy,version:Version,applies:Applies to,owner:Policy owner:member; dl=Review due; ap=1; dated=1',
 policyrev:'f=policy:Policy,stage:Stage:Drafted/Consultation/Approved/Revised/Retired,approver:Approver:member,summary:Change summary:textarea; dl=Decision date',
 position:'f=holder:Holder:member,reports:Reports to:member,start:Term starts:date,oversight:Areas of oversight,authority:Spending authority:money; dl=Term ends; dated=1',
 chart:'f=person:Person:member,role:Role,reports:Reports to:member',
 appointment:'f=position:Position,appointee:Appointee:member,by:Appointed by:member,start:Starts:date; dl=Ends; dated=1',
 oversight:'f=area:Area of oversight,lead:Lead:member,cadence:Reports:Weekly/Monthly/Quarterly; dl=Next report; dated=1',
 delegation:'f=from:Delegated by:member,to:Delegated to:member,scope:Scope,limit:Limit:money; dl=Expires; dated=1',
 accountability:'f=leader:Leader:member,measure:Measure,rating:Rating (1-5):1/2/3/4/5,reviewer:Reviewed by:member; dl=Review date; dated=1',
 succession:'f=position:Position,successor:Successor:member,readiness:Readiness:Not ready/In training/Ready,plan:Development plan; dl=Handover by; dated=1',
 term:'f=position:Position,holder:Holder:member,change:Change:Starts/Ends/Renewed/Handover; dl=Date',
 profile:'f=member:Member:member,role:Family role,strengths:Strengths,availability:Availability,skills:Skills',
 duty:'f=assignee:Assigned to:member,shared:Shared with,repeat:Repeats:Once/Daily/Weekly/Monthly,priority:Priority:Normal/High/Low,steps:Steps:checklist; dl=Next due; dated=1; act=task',
 delegate:'f=from:From:member,to:To:member,duty:Responsibility,reason:Reason; dl=Effective from',
 respreview:'f=member:Member:member,score:Score (1-5):1/2/3/4/5,feedback:Feedback; dl=Review date',
 decision:'f=dcat:Category:Financial/Education/Household/Spiritual/Health/Travel/Other,authority:Authority level:Head of household/Parents/Family council/Whole family,rule:Approval rule:Simple majority/Two-thirds/Unanimous/Parents decide,submitter:Submitted by:member,options:Options,cost:Cost:money,outcome:Outcome:Open/Approved/Declined/Deferred,rationale:Rationale:textarea; dl=Decide by; dated=1; vote=1',
 consult:'f=decision:Decision,member:Consulted:member,stance:Position:Support/Concerns/Oppose/No view,comment:Comment; dl=Date',
 escalation:'f=decision:Decision,issue:Disagreement,mediator:Mediator:member,stage:Stage:Raised/Mediation/Resolved,resolution:Resolution; dl=Date',
 meeting:'f=mtype:Type:Family council/Marriage council/Children’s meeting/Review/Emergency/Annual,freq:Frequency:One-off/Weekly/Monthly/Quarterly/Annual,time:Starts:time,place:Location,chair:Chair:member,secretary:Secretary:member,agenda:Agenda:checklist,actions:Action items:checklist,minutes:Minutes:Draft/Approved; dl=Meeting date; dated=1; mt=1',
 invite:'f=meeting:Meeting,invitee:Invitee:member,rsvp:RSVP:Pending/Yes/No,note:Note; dl=Meeting date; dated=1',
 attendance:'f=meeting:Meeting,member:Member:member,status:Status:Present/Apologies/Absent; dl=Meeting date',
 agendaitem:'f=meeting:Meeting,presenter:Presenter:member,minutes:Minutes allowed:number',
 minutes:'f=meeting:Meeting,minutes:Minutes:Draft/Approved,secretary:Secretary:member; dl=Meeting date; mt=1',
 actionitem:'f=meeting:Meeting,owner:Owner:member,priority:Priority:Normal/High/Low; dl=Due; dated=1; act=task',
 resolution:'f=owner:Responsible:member,priority:Priority:Low/Medium/High/Critical,plan:Implementation plan:textarea,progress:Progress %:number,evidence:Evidence,steps:Action items:checklist,closure:Closure notes; dl=Due date; dated=1; act=progress',
 action:'f=resolution:Resolution,owner:Owner:member,priority:Priority:Low/Medium/High/Critical,steps:Steps:checklist; dl=Deadline; dated=1; act=task',
 yearreview:'f=area:Area:Vision and goals/Spiritual life/Financial/Marriage and relationship/Household/Health and wellbeing/Family projects,year:Year,score:Score (1-5):1/2/3/4/5,wins:What went well,challenges:Challenges; dl=Review date',
 achievement:'f=year:Year,member:Member:member,kind:Kind:Achievement/Milestone',
 lesson:'f=year:Year,kind:Kind:Challenge/Lesson/Improvement,owner:Owner:member,action:Action to take; dl=Date',
 nextyear:'f=year:For year,rank:Priority:number,owner:Owner:member,dimension:Area; dl=Target date; dated=1',
 annual:'f=year:Year,status:Report status:Draft/Final; dl=Published',
 standard:'f=area:Area:Behaviour/Communication/Integrity/Conflict/Boundaries/Resources/Digital,applies:Applies to; dl=Review date; ap=1; sg=1; dated=1',
 commitment:'f=member:Member:member,standard:Standard,since:Since:date; dl=Review date; sg=1; dated=1',
 grievance:'f=raised:Raised by:member,about:About,handler:Handler:member,stage:Stage:Raised/Heard/Resolved/Closed,outcome:Outcome; dl=Date; act=stage',
 strategy:'f=horizon:Horizon:Generational/Lifetime/10-year/5-year/Annual/Quarterly,dimension:Area:Faith/Marriage/Children/Finance/Home/Health/Legacy/Relationships,owner:Owner:member,progress:Progress %:number,steps:Milestones:checklist; dl=Target date; dated=1; act=progress',
 kpi:'f=dimension:Area,unit:Unit,baseline:Baseline:number,target:Target:number,current:Current:number,owner:Owner:member; dl=Next measurement; dated=1; act=measure',
 budget:'f=objective:Objective,amount:Allocated:money,spent:Spent:money,source:Source; dl=Period ends',
 milestone:'f=objective:Objective,owner:Owner:member,progress:Progress %:number; dl=Due; dated=1; act=progress',
 risk:'f=rtype:Type:Risk/Opportunity,likelihood:Likelihood:Low/Medium/High,impact:Impact:Low/Medium/High,response:Response,owner:Owner:member; dl=Review date; dated=1',
 track:'f=objective:Objective,rag:Status:On track/At risk/Behind,note:Note; dl=Check date',
 stratreview:'f=outcome:Outcome:Keep/Adjust/Reset,change:What changes:textarea,approver:Approved by:member; dl=Review date; dated=1',
 report:'f=period:Period,kind:Report:Governance/Annual/Meeting/Decision; dl=Date'
}
const parse=line=>{const o={};line.split(';').map(s=>s.trim()).forEach(p=>{const i=p.indexOf('=');if(i>0)o[p.slice(0,i)]=p.slice(i+1)});return o}
const cache={}
export const formSpec=key=>cache[key]||(cache[key]=(()=>{const o=parse(FORMS[key]||MFORMS[key]||FFORMS[key]||OFORMS[key]||SFORMS[key]||HFORMS[key]||NFORMS[key]||CFORMS[key]||HRFORMS[key]||DFORMS[key]||SAFEFORMS[key]||LEGALFORMS[key]||PROJFORMS[key]||EXTFORMS[key]||HOSPFORMS[key]||TRAVFORMS[key]||CULTFORMS[key]||PCWFORMS[key]||PROPFORMS[key]||BFORMS[key]),fields=parseFields(o.f),def={};fields.forEach(f=>{if(o[f.k]!==undefined)def[f.k]=o[f.k]});return {kind:'gov',form:key,o,fields,def,xkind:o.xk||'',dl:o.dl||'Due or review date',dated:o.dated==='1'?1:0,ap:o.ap==='1',sg:o.sg==='1',vote:o.vote==='1',mt:o.mt==='1',act:o.act||'',v:'',cat:FORMS[key]?0:MFORMS[key]?1:FFORMS[key]?2:OFORMS[key]?3:SFORMS[key]?5:HFORMS[key]?6:NFORMS[key]?7:CFORMS[key]?8:HRFORMS[key]?9:DFORMS[key]?10:SAFEFORMS[key]?11:LEGALFORMS[key]?12:PROJFORMS[key]?13:EXTFORMS[key]?14:HOSPFORMS[key]?15:TRAVFORMS[key]?16:PROPFORMS[key]?4:CULTFORMS[key]?17:PCWFORMS[key]?18:19}})())
// [module title, prompt, view, [feature, form]...]
export const GOV=[
['Family Constitution','Article 1 · Our purpose','constitution',[['Constitution creation and customisable templates','template'],['Articles, clauses and provisions','article'],['Family rights and obligations','right'],['Member review and approval','review'],['Digital acknowledgement and signatures','signature'],['Amendments and version history','amendment']]],
['Family Vision and Mission Statements','The home we want to build','statements',[['Family vision statement','statement'],['Family mission statement','statement'],['Family purpose statement','statement'],['Short-term and long-term aspirations','aspiration'],['Member contributions and approval','contribution'],['Periodic review and updates','reviewdue']]],
['Family Core Values','How we practise generosity','values',[['Core values selection and definition','value'],['Supporting beliefs and convictions','belief'],['Practical expressions of each value','expression'],['Scriptural foundations','scripture'],['Family values acknowledgement','ack'],['Values reflection and review','reflection']]],
['Family Identity and Culture','Our family traditions','identity',[['Family name and motto','name'],['Family crest, emblem and symbols','symbol'],['Family anthem or declaration','anthem'],['Family language and expressions','phrase'],['Family traditions and customs','tradition'],['Cultural practices','tradition'],['Family history and origin','history'],['Family celebrations and rituals','celebration']]],
['Family Policies and Principles','Our technology agreement','policies',[['Financial policies','policy'],['Communication policies','policy'],['Parenting principles','policy'],['Education policies','policy'],['Household policies','policy'],['Technology and social media policies','policy'],['Hospitality policies','policy'],['Extended family support policies','policy'],['Privacy and confidentiality policies','policy'],['Policy approval and revision','policyrev']]],
['Family Leadership Structure','Who leads our family council','leadership',[['Family organisational chart','chart'],['Leadership positions','position'],['Leadership appointments','appointment'],['Areas of oversight','oversight'],['Delegated authority','delegation'],['Leadership accountability','accountability'],['Leadership succession','succession'],['Leadership terms and transitions','term']]],
['Roles and Responsibilities','Weekly meal planning','roles',[['Family member profiles','profile'],['Individual and shared responsibilities','duty'],['Responsibility assignment','duty'],['Recurring responsibilities','duty'],['Delegation and reassignment','delegate'],['Completion tracking','duty'],['Reminders and notifications','duty'],['Responsibility review','respreview']]],
['Family Decision-Making Framework','Choosing our next family project','decisions',[['Decision submission','decision'],['Decision categorisation','decision'],['Supporting information and documents','decision'],['Member consultation','consult'],['Voting and consensus','decision'],['Approval requirements','decision'],['Decision authority levels','decision'],['Disagreement resolution','escalation'],['Decision register and history','decision']]],
['Family Meetings and Minutes','Sunday family council','meetings',[['Family meeting calendar','meeting'],['Meeting types and frequency','meeting'],['Agenda creation','agendaitem'],['Meeting invitations','invite'],['Attendance tracking','attendance'],['Supporting documents','minutes'],['Meeting notes and minutes','minutes'],['Decisions and action items','actionitem'],['Minutes approval','minutes'],['Meeting archives','meeting']]],
['Family Resolutions and Action Tracking','Set up our education fund','resolutions',[['Family resolution register','resolution'],['Resolution descriptions','resolution'],['Responsible members','resolution'],['Implementation plans','resolution'],['Action items and deadlines','action'],['Priority levels','resolution'],['Progress tracking','resolution'],['Supporting evidence','resolution'],['Completion and closure','resolution'],['Outstanding action reminders','action']]],
['Annual Family Performance Review','Our year in review','annual',[['Annual family review templates','yearreview'],['Family vision and goal assessment','yearreview'],['Spiritual life review','yearreview'],['Financial performance review','yearreview'],['Marriage and relationship review','yearreview'],['Household administration review','yearreview'],['Health and wellbeing review','yearreview'],['Family project review','yearreview'],['Achievements and milestones','achievement'],['Challenges and lessons learned','lesson'],['Areas for improvement','lesson'],['Next year’s priorities','nextyear'],['Annual family report','annual']]],
['Family Code of Conduct','Our commitment to respectful speech','conduct',[['Standards of behaviour','standard'],['Communication and mutual respect','standard'],['Personal integrity and accountability','standard'],['Conflict management','standard'],['Respect for individual boundaries','standard'],['Responsible use of family resources','standard'],['Public and digital conduct','standard'],['Family member commitments','commitment'],['Concerns and grievance resolution','grievance'],['Code acknowledgement and review','ack']]],
['Family Strategic Planning','A five-year plan for our home','strategy',[['Generational vision','strategy'],['Lifetime family plan','strategy'],['10-year strategic plan','strategy'],['5-year strategic plan','strategy'],['Annual family plan','strategy'],['Quarterly objectives','strategy'],['Strategic priorities','strategy'],['Goals across all dimensions of family life','strategy'],['Key performance indicators','kpi'],['Resource and budget allocation','budget'],['Milestones and timelines','milestone'],['Risk and opportunity assessment','risk'],['Implementation tracking','track'],['Strategic plan review and adjustment','stratreview']]],
['Family Governance Dashboard','Quarterly governance summary','dashboard',[['Family vision and mission overview','report'],['Active strategic goals','report'],['Upcoming family meetings','report'],['Pending decisions and approvals','report'],['Outstanding resolutions','report'],['Assigned responsibilities','report'],['Policies due for review','report'],['Strategic plan progress','report'],['Family achievements','report'],['Governance reports','report'],['Recent governance activities','report'],['Reminders and notifications','report']]]
]
export const MARS=MAR.map(([t,p,v,a,f])=>[t,p,v,f])
export const MAR_ACCESS=MAR.map(m=>m[3])
export const FINS=FIN.map(([t,p,v,a,f])=>[t,p,v,f])
export const FIN_ACCESS=FIN.map(m=>m[3])
export const OPSM=OPS.map(([t,p,v,a,f])=>[t,p,v,f])
export const OPS_ACCESS=OPS.map(m=>m[3])
export const SPIM=SPI.map(([t,p,v,a,f])=>[t,p,v,f])
export const SPI_ACCESS=SPI.map(m=>m[3])
export const HEALTHM=HEALTH.map(([t,p,v,a,f])=>[t,p,v,f])
export const HEALTH_ACCESS=HEALTH.map(m=>m[3])
export const FOODM=FOOD.map(([t,p,v,a,f])=>[t,p,v,f])
export const FOOD_ACCESS=FOOD.map(m=>m[3])
export const CALM=CAL.map(([t,p,v,a,f])=>[t,p,v,f])
export const CAL_ACCESS=CAL.map(m=>m[3])
export const HRM=HR.map(([t,p,v,a,f])=>[t,p,v,f])
export const HR_ACCESS=HR.map(m=>m[3])
export const DOCM=DOCS.map(([t,p,v,a,f])=>[t,p,v,f])
export const DOC_ACCESS=DOCS.map(m=>m[3])
export const SAFEM=SAFE.map(([t,p,v,a,f])=>[t,p,v,f])
export const SAFE_ACCESS=SAFE.map(m=>m[3])
export const LEGALM=LEGAL.map(([t,p,v,a,f])=>[t,p,v,f])
export const LEGAL_ACCESS=LEGAL.map(m=>m[3])
export const PROJM=PROJ.map(([t,p,v,a,f])=>[t,p,v,f])
export const PROJ_ACCESS=PROJ.map(m=>m[3])
export const EXTM=EXT.map(([t,p,v,a,f])=>[t,p,v,f])
export const EXT_ACCESS=EXT.map(m=>m[3])
export const HOSPM=HOSP.map(([t,p,v,a,f])=>[t,p,v,f])
export const HOSP_ACCESS=HOSP.map(m=>m[3])
export const TRAVM=TRAV.map(([t,p,v,a,f])=>[t,p,v,f])
export const TRAV_ACCESS=TRAV.map(m=>m[3])
export const CULTM=CULT.map(([t,p,v,a,f])=>[t,p,v,f])
export const CULT_ACCESS=CULT.map(m=>m[3])
export const PROPM=PROP.map(([t,p,v,a,f])=>[t,p,v,f])
export const PROP_ACCESS=PROP.map(m=>m[3])
export const PCWM=PCW.map(([t,p,v,a,f])=>[t,p,v,f])
export const PCW_ACCESS=PCW.map(m=>m[3])
export const BIRTHM=BIRTH.map(([t,p,v,a,f])=>[t,p,v,f])
export const BIRTH_ACCESS=BIRTH.map(m=>m[3])
export const MODS=[GOV,MARS,FINS,OPSM,PROPM,SPIM,HEALTHM,FOODM,CALM,HRM,DOCM,SAFEM,LEGALM,PROJM,EXTM,HOSPM,TRAVM,CULTM,PCWM,BIRTHM]
export const govCatalog=(c=0)=>MODS[c].map(([title,prompt,view,feats])=>({title,prompt,features:feats.map(f=>f[0]),spec:{kind:'gov',gov:true,cat:c,view,v:'gov-'+view,forms:feats.map(f=>f[1]),fields:[],def:{},o:{},dl:'Date',dated:0}}))
export const govFeatureSpec=(m,feature,c=0)=>{const mod=MODS[c]?.[m];if(!mod)return null;const i=Math.max(0,mod[3].findIndex(f=>f[0]===feature));return formSpec(mod[3][i][1])}
