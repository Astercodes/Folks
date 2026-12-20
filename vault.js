const encoder=new TextEncoder()
const random=n=>crypto.getRandomValues(new Uint8Array(n))
function database(){
 return new Promise((resolve,reject)=>{
 const req=indexedDB.open('folks-device',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('profiles')
 req.onerror=()=>reject(Error('Browser storage is unavailable.'))
 req.onsuccess=()=>resolve(req.result)
 })
}
function read(db,id){
 return new Promise((resolve,reject)=>{
 const req=db.transaction('profiles').objectStore('profiles').get(id)
 req.onsuccess=()=>resolve(req.result)
 req.onerror=()=>reject(req.error)
 })
}
function commit(db,id,previous,next){
 return new Promise((resolve,reject)=>{
 const tx=db.transaction('profiles','readwrite')
 const store=tx.objectStore('profiles')
 const req=store.get(id)
 req.onsuccess=()=>{
 if(req.result?.revision!==previous){tx.abort();return}
 store.put(next,id)
 }
 tx.oncomplete=resolve
 tx.onabort=()=>reject(Error('Save failed. Check storage or sign in again if another tab changed the profile.'))
 })
}
export async function unlock(username,password,household){
 const db=await database()
 const id=await crypto.subtle.digest('SHA-256',encoder.encode(username.trim().toLowerCase()))
 const existing=await read(db,id)
 if(existing&&household)throw Error('That profile already exists here. Sign in instead.')
 const salt=existing?.salt||random(16)
 const source=await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveKey'])
 const key=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt},source,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
 let revision=existing?.revision
 const data={household,records:[]}
 if(!household){
 try{
 const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:existing.iv,additionalData:id},key,existing.ciphertext)
 Object.assign(data,JSON.parse(new TextDecoder().decode(bytes)))
 }catch{throw Error('Check your profile name and password. Use the browser where you created the profile.')}
 }
 async function save(){
 const iv=random(12)
 const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:id},key,encoder.encode(JSON.stringify(data)))
 const next={salt,iv,ciphertext,revision:crypto.randomUUID()}
 await commit(db,id,revision,next)
 revision=next.revision
 }
 if(household)await save()
 return {data,save}
}
