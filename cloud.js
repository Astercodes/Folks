// Clanor cloud vault: the same {data, save} shape as vault.js, backed by Supabase (Auth + Postgres + RLS).
// Privacy is enforced by the database. Records a person may not read never reach this browser.
import {CLOUD} from './config.js'
import {govFeatureSpec} from './govdefs.js'

export const enabled=()=>!!(CLOUD.url&&CLOUD.anonKey)
const KEY='clanorSession'
let session=null
const uuid=()=>crypto.randomUUID()
const fail=async res=>{let m='';try{const j=await res.json();m=j.msg||j.message||j.error_description||j.error||''}catch{}throw Error(m||`Request failed (${res.status})`)}

async function auth(path,body){
 const res=await fetch(`${CLOUD.url}/auth/v1/${path}`,{method:'POST',headers:{apikey:CLOUD.anonKey,'content-type':'application/json'},body:JSON.stringify(body)})
 if(!res.ok)await fail(res)
 return res.json()
}
const keep=s=>{session=s?{access:s.access_token,refresh:s.refresh_token,user:s.user}:null;try{session?localStorage.setItem(KEY,JSON.stringify({refresh:session.refresh})):localStorage.removeItem(KEY)}catch{}}
async function refresh(){
 if(!session?.refresh)throw Error('Sign in again.')
 keep(await auth('token?grant_type=refresh_token',{refresh_token:session.refresh}))
}
export async function signUp(email,password){
 const s=await auth('signup',{email,password})
 if(!s.access_token)throw Error('Check your email to confirm the account, then sign in.')
 keep(s)
}
export async function signIn(email,password){keep(await auth('token?grant_type=password',{email,password}))}
export async function resume(){
 let r;try{r=JSON.parse(localStorage.getItem(KEY)||'null')?.refresh}catch{}
 if(!r)return false
 session={refresh:r};try{await refresh();return true}catch{keep(null);return false}
}
export const signOut=async()=>{try{await fetch(`${CLOUD.url}/auth/v1/logout`,{method:'POST',headers:{apikey:CLOUD.anonKey,authorization:`Bearer ${session?.access}`}})}catch{};keep(null)}

async function api(path,{method='GET',body,prefer}={},retry=true){
 const res=await fetch(`${CLOUD.url}/rest/v1/${path}`,{method,headers:{apikey:CLOUD.anonKey,authorization:`Bearer ${session.access}`,'content-type':'application/json',...(prefer?{prefer}:{})},body:body===undefined?undefined:JSON.stringify(body)})
 if(res.status===401&&retry){await refresh();return api(path,{method,body,prefer},false)}
 if(!res.ok)await fail(res)
 return res.status===204?null:res.json()
}

// ---- mapping between the portal's shapes and the database ----
const serverRole=(p,first)=>{const r=String(p.role||'');return /head|parent/i.test(r)?(first?'head':'spouse'):/teen/i.test(r)?'teen':/child|kid|baby/i.test(r)?'child':/guest|visitor/i.test(r)?'guest':/elder|adult|grand/i.test(r)?'adult':'extended'}
const confidential=r=>{try{return govFeatureSpec(r.m,r.feature,r.category??0)?.o?.conf==='1'}catch{return false}}
const rowOf=(h,hid,ids)=>{const r=h.at(-1)||{};return {household_id:hid,category:r.category??0,module:r.m??0,owner_id:ids.get(r.owner)||null,access:r.access||'Private',confidential:confidential(r),reminder_date:r.remind&&/^\d{4}-\d\d-\d\d$/.test(r.date||'')?r.date:null,history:h}}

export async function openHousehold({create,household,myName}={}){
 if(!session)throw Error('Sign in first.')
 let hid
 if(create){hid=await api('rpc/create_household',{method:'POST',body:{household_name:household,my_name:myName}})}
 else{
  const mine=await api('members?select=household_id&user_id=eq.'+session.user.id+'&limit=1')
  if(!mine.length)throw Error('This account has no household yet. Create one, or accept an invitation.')
  hid=mine[0].household_id
 }
 const [hh,members,recs]=await Promise.all([api(`households?id=eq.${hid}&select=name,settings`),api(`members?household_id=eq.${hid}&select=id,user_id,name,role,profile&order=created_at`),api(`records?household_id=eq.${hid}&select=id,revision,history&order=created_at`)])
 const ids=new Map(members.map(m=>[m.name,m.id]))
 const LABEL={head:'Head of household',spouse:'Parent',teen:'Teen',child:'Child',adult:'Adult',extended:'Extended family',guest:'Guest'}
 const people=members.map(m=>({...m.profile,name:m.name,role:m.profile?.role||LABEL[m.role],id:m.id}))
 const data={household:hh[0].name,settings:hh[0].settings||{},members:people,records:recs.map(r=>r.history)}
 const recId=new WeakMap(),synced=new Map(),rev=new Map()
 recs.forEach(r=>{recId.set(r.history,r.id);synced.set(r.id,JSON.stringify(r.history));rev.set(r.id,r.revision)})
 let mem=new Map(people.map(({name,id,...pr})=>[id,JSON.stringify([name,pr])])),setJson=JSON.stringify([hh[0].name,hh[0].settings||{}])
 const me=members.find(m=>m.user_id===session.user.id)
 const parent=['head','spouse'].includes(me?.role)

 async function save(){
  // household name and shared settings
  const sj=JSON.stringify([data.household,data.settings||{}])
  if(parent&&sj!==setJson){await api(`households?id=eq.${hid}`,{method:'PATCH',body:{name:data.household,settings:data.settings||{}}});setJson=sj}
  // roster
  if(parent){
   const keepIds=new Set()
   for(const [i,p] of (data.members||[]).entries()){
    const {name,id,...profile}=p
    if(id)keepIds.add(id)
    const j=JSON.stringify([name,profile])
    if(!id){const [row]=await api('members',{method:'POST',prefer:'return=representation',body:{household_id:hid,name,role:serverRole(p,false),profile}});p.id=row.id;keepIds.add(row.id);ids.set(name,row.id);mem.set(row.id,j)}
    else if(mem.get(id)!==j){await api(`members?id=eq.${id}`,{method:'PATCH',body:{name,profile}});ids.set(name,id);mem.set(id,j)}
   }
   for(const id of [...mem.keys()])if(!keepIds.has(id)&&id!==me?.id){await api(`members?id=eq.${id}`,{method:'DELETE'});mem.delete(id)}
  }
  // records
  const live=new Set()
  for(const h of data.records){
   let id=recId.get(h);const j=JSON.stringify(h)
   if(!id){id=uuid();recId.set(h,id);await api('records',{method:'POST',body:{id,...rowOf(h,hid,ids)}});synced.set(id,j);rev.set(id,1)}
   else if(synced.get(id)!==j){
    const out=await api(`records?id=eq.${id}&revision=eq.${rev.get(id)}`,{method:'PATCH',prefer:'return=representation',body:rowOf(h,hid,ids)})
    if(!out.length)throw Error('Someone else changed this record. Reload to see their version before saving again.')
    synced.set(id,j);rev.set(id,out[0].revision)
   }
   live.add(id)
  }
  for(const id of [...synced.keys()])if(!live.has(id)){await api(`records?id=eq.${id}`,{method:'DELETE'});synced.delete(id);rev.delete(id)}
 }
 return {data,save,cloud:true,me:me?.name,role:me?.role}
}
