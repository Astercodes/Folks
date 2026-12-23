import {unlock} from './vault.js'
import {enabled,signUp,signIn,resume,openHousehold} from './cloud.js'
const $ = s => document.querySelector(s)
const ids=[[1,14],[2],[4,5,8,10],[3],[6],[7],[11,12,13],[9,16,17,18],[15],[19]]
const illustrations=["governance","relationships","household","finances","faith","health","safety","experiences","kinship","heritage","cobridey","folks","orchard"]
const descriptions=[
 'A compass finding its direction','Two hearts and interlocking rings','A home with a glowing heart','Coins dropping into a savings jar','An open Bible beneath a radiant cross','A heartbeat tracing across a heart','A shield and padlock','A kite flying in the sunshine','A circle of blossoms connected to a heart','A flowering family tree','Two wedding rings','A home surrounded by leaves','An apple with a green leaf'
]
function artwork(i){
 return `<img class="photo artwork" src="images/${illustrations[i]}.svg" alt="${descriptions[i]}" width="600" height="600" loading="lazy">`
}

const num=n=>String(n).padStart(2,'0')
const main=$('main')
const lock=()=>{document.body.replaceChildren();location.replace('portal.html')}
window.addEventListener('pageshow',e=>{if(e.persisted)lock()})
function login(){
 const create=location.hash==='#create',cloud=enabled()
 $('#session').innerHTML='<a href="./">← Back to website</a>'
 main.innerHTML=`<div class="gate"><aside>${artwork(11)}<div><small>Clanor · Family portal</small><h1>One home.<br><em>One shared purpose.</em></h1></div></aside>
 <form><small>${cloud?'Your family account':'On this device'}</small><h2>${create?'Create your profile':'Welcome back'}</h2>
 <p>${create?'Set up your private family portal in this browser.':'Sign in to your family portal.'}</p>
 ${create?'<label>Household name<input name="house" placeholder="The Martins" maxlength="56" required></label>':''}
 ${cloud&&create?'<label>Your name<input name="me" required maxlength="64" autocomplete="name"></label>':''}
 ${cloud?'<label>Email<input type="email" name="user" required maxlength="120" autocomplete="email" autocapitalize="none"></label>':'<label>Profile name<input name="user" required maxlength="64" autocomplete="username" autocapitalize="none"></label>'}
 <label>Password<input type="password" name="pass" required minlength="12" autocomplete="${create?'new':'current'}-password" placeholder="${create?'At least 12 characters':''}"></label>
 ${create?'<label>Confirm password<input name="confirm" type="password" required autocomplete="new-password"></label>':''}
 <output role="alert"></output><button class="btn">${create?'Create profile':'Sign in'} →</button>
 <a href="${create?'#signin':'#create'}">${create?'Already have a profile? Sign in':'New here? Create a profile'}</a>
 <a class="demoLink" href="portal.html?demo">Explore a demo family →</a>
 <p class="notice">${cloud?'Your records are stored securely online and sync across your devices. Private records stay private to the person they belong to.':'This browser only. No cloud sync or password recovery. Clearing site data removes your profile and records.'}</p></form></div>`
 const form=$('form')
 form.onsubmit=async e=>{
 e.preventDefault()
 const d=new FormData(form),username=d.get('user').trim(),household=d.get('house')?.trim()
 const output=form.querySelector('output')
 if(!username||create&&!household){output.textContent='Enter a name.';return}
 if(create&&d.get('pass')!==d.get('confirm')){output.textContent='Passwords do not match.';return}
 form.querySelector('button').disabled=true
 try{
 let vault
 if(cloud){create?await signUp(username,d.get('pass')):await signIn(username,d.get('pass'));vault=await openHousehold({create,household,myName:d.get('me')?.trim()})}
 else vault=await unlock(username,d.get('pass'),household)
 if(!form.isConnected)return
 const {portal}=await import('./governance.js')
 if(form.isConnected)portal(vault,{artwork,num,ids,lock})
 }catch(err){
 output.textContent=err.message
 form.querySelector('button').disabled=false
 }
 }
}
if(new URLSearchParams(location.search).has('demo')){
 const [{portal},{demoHousehold}]=await Promise.all([import('./governance.js'),import('./demo.js')])
 portal(null,{artwork,num,ids,lock,demoHousehold})
}else{
 window.onhashchange=login
 login()
 if(enabled()&&await resume()){try{const vault=await openHousehold();const {portal}=await import('./governance.js');portal(vault,{artwork,num,ids,lock})}catch{}}
}


