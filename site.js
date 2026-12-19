const $ = s => document.querySelector(s)
const groups = [
 ['Shared direction',[1,6,14,20],'What do we want our home to stand for?','Agree on one value and a decision it will guide this month.'],
 ['Relationships',[2,15,16,18],'Who needs more of our time?','Choose a person to reconnect with and plan a visit or call.'],
 ['Daily life',[4,8,9,10,17],'Which part of the week feels rushed?','Pick one recurring task and agree on who will handle it next week.'],
 ['Money & property',[3,5],'What are we saving for together?','Name one shared goal and decide how often to review progress.'],
 ['Care & protection',[7,11,12,13],'Who would know what to do in an emergency?','Choose a backup contact and review the household emergency plan together.'],
 ['Family legacy',[19],'What do we want the next generation to remember?','Ask a relative to tell the story behind a family tradition and record it with permission.']
]
const num = n => String(n).padStart(2,'0')
const button = (url,label) => `<a class="btn" href="#${url}">${label} <b>→</b></a>`
const links = groups.map(([name],i)=>`<a href="#group-${i}">${name} ↗</a>`).join('')
$('#dropdown').innerHTML = links + '<a href="#platform">Explore all 20 areas →</a>'
function toggle(id,open){
 $(id).setAttribute('aria-expanded',String(open))
 if(id==='#platform') $('#dropdown').hidden=!open
 else $('nav').classList.toggle('open',open)
}
function closeMenus(){toggle('#menu',false);toggle('#platform',false)}
document.onclick=e=>{
 const trigger=e.target.closest('button[id]')
 if(trigger) toggle('#'+trigger.id,trigger.getAttribute('aria-expanded')!=='true')
 else closeMenus()
}
document.onkeydown=e=>{if(e.key==='Escape')closeMenus()}
const hero = `<section class="hero">
<img src="canyon.png" alt="A family walking together through a canyon at sunset">
<div><h1>Cultivating homes.<br><em>Sustaining generations.</em></h1>
<p>One place to run your household, make decisions together,<br class="wide"> and pass on what matters most.</p>
<div class="actions">${button('platform','Explore the platform')}<a class="btn light" href="#how"><i>▶</i> See how it works</a></div></div></section>`
function directory(i=0){
 const [name,ids,question]=groups[i]
 return `<section class="page directory"><small>The FOLKS platform</small><h2>One home, <em>20 connected areas.</em></h2>
 <div class="tabs">${groups.map(([g],j)=>`<a class="${i===j?'active':''}" href="#group-${j}">${g}</a>`).join('')}</div>
 <h3>${question}</h3>${ids.map(n=>`<a class="row" href="#area-${n}"><small>${num(n)}</small>${areas[n-1].title}<b>↗</b></a>`).join('')}</section>`
}
const intro=(k,t,p)=>`<small>${k}</small><h2>${t}</h2><p>${p}</p>`
const steps=[
 ['Set a direction','The Martins want their children to grow up close to their grandparents. At a family meeting, they decide to protect one Sunday each month for a shared meal.',1,'Family resolution','First Sunday of every month'],
 ['Make it a routine','They add lunch to the family calendar. The cousins take turns hosting, and each household brings a dish.',9,'Sunday lunch','12 noon · Grandma’s kitchen'],
 ['Keep the story','Over lunch, Grandma shares how she learned to make her stew. The family saves her recipe alongside a recording of her story.',19,'Family archive','Grandma’s stew · Recipe and voice note']
]
const faq=[
 ['What does FOLKS bring together?','FOLKS connects household routines, shared decisions, care, finances and family history. A goal agreed at a family meeting can shape the calendar and become a tradition.'],
 ['Who is it designed for?','Couples, parents, caregivers and extended families can each start with the part of home life they share, even when they live in different places.'],
 ['Do we need all 20 areas?','Start with one question your household wants to answer. Explore related areas as your family’s needs change.'],
 ['Can I create an account today?','This site previews the platform. You can explore the planned features and print a family meeting guide today. Account registration is not available here.'],
 ['Where is my information stored?','The guide runs in your browser. It asks for no personal details and sends no answers to a server.']
]
function render(){
 closeMenus()
 const [route,id]=location.hash.slice(1).split('-'), i=Number(id)||0
 let body=''
 if(route==='platform'||route==='group')body=directory(groups[i]?i:0)
 else if(route==='area'&&areas[i-1]){
 const a=areas[i-1], g=groups.findIndex(x=>x[1].includes(i))
 body=`<a href="#group-${g}">← ${groups[g][0]}</a><article>${intro('Area '+num(i)+' / 20',a.title,a.description)}
 <ul>${a.features.map(f=>'<li>'+f+'</li>').join('')}</ul>${button('start-'+g,'Plan a family conversation')}</article>`
 }else if(route==='how'){
 const n=steps[i]?i:0,[title,p,area,label,value]=steps[n]
 body=intro('How it works · 0'+(n+1)+' / 03',title,p)+`<aside><small>The Martins · ${label}</small><h3>${value}</h3><a href="#area-${area}">${areas[area-1].title} ↗</a></aside><div class="actions">${n?'<a href="#how-'+(n-1)+'">← Back</a>':''}${n===2?button('start','Start your own plan'):button('how-'+(n+1),'Next step')}</div>`
 }else if(route==='story')body=intro('Our story','What makes a house <em>feel like home?</em>','Sometimes it’s a recipe in a grandmother’s handwriting. Sometimes it’s knowing who will pick up the children when a shift runs late.')+`<img class="story" src="canyon.png" alt="Family walking into the sunset"><p>FOLKS grew from a simple question. How can a family keep its promises to one another when the details live in one person’s head?</p><p>We designed FOLKS to give families a shared place for those details, from the reasons behind a decision to the routines that keep it alive. Over time, that record gives the next generation a way to understand what came before and decide what to carry forward.</p>${button('how','See how it works')}`
 else if(route==='faq')body=intro('FAQs','Common questions','')+faq.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')
 else if(route==='start'){
 const g=groups[i]
 body=g?intro('Family meeting guide · '+g[0],g[2],g[3])+`<ol><li>Give each person a turn to answer.</li><li>Write down one decision and who will follow through.</li><li>Set a date to check in together.</li></ol><div class="actions"><a href="#start">Change topic</a><button class="btn" onclick="window.print()">Print guide</button></div>`:intro('Get started','Plan your first family meeting.','Choose a topic for a printable conversation guide.')+groups.map(([name],j)=>`<a class="row" href="#start-${j}">${name}<b>→</b></a>`).join('')
 }
 $('main').innerHTML=body?(body.startsWith('<section')?body:'<section class="page inner">'+body+'</section>'):hero+directory()
 document.title='FOLKS — '+(body?$('h2').textContent:'Cultivating homes. Sustaining generations.')
 $('main').focus({preventScroll:true})
 window.scrollTo(0,0)
}
window.onhashchange=render
render()
