const $ = s => document.querySelector(s)
const ids=[[1,14],[2],[4,5,8,10],[3],[6],[7],[11,12,13],[9,16,17,18],[15],[19]]
const illustrations=["governance","relationships","household","finances","faith","health","safety","experiences","kinship","heritage","cobridey","folks","orchard"]
const descriptions=[
 'A compass finding its direction','Two hearts and interlocking rings','A home with a glowing heart','Coins dropping into a savings jar','An open Bible beneath a radiant cross','A heartbeat tracing across a heart','A shield and padlock','A kite flying in the sunshine','A circle of blossoms connected to a heart','A flowering family tree','Two wedding rings','A home surrounded by leaves','An apple with a green leaf'
]
function artwork(i){
 return `<img class="photo artwork" src="images/${illustrations[i]}.svg" alt="${descriptions[i]}" width="600" height="600" loading="lazy">`
}
const tasks=['Agree on three family values','Plan a date night','Make a weekly meal plan','Review the savings goal','Choose a reading for Sunday','Schedule annual checkups','Update emergency contacts','Plan a birthday picnic','Call the grandparents','Record Grandma’s story']
const num=n=>String(n).padStart(2,'0')
const link=(route,text)=>`<a href="#${route}">${text}</a>`
const cta=(route,text)=>`<a class="btn" href="#${route}">${text} <span>↗</span></a>`
const mark=$('.logo').innerHTML
const intro=(label,title,body='')=>`<small>${label}</small><h2>${title}</h2>${body?`<p>${body}</p>`:''}`
const split=(a,b,cls='')=>`<section class="split ${cls}"><div>${a}</div><div>${b}</div></section>`
const menu=topics.map((t,i)=>link('topic-'+i,t.name)).join('')
$('#dropdown').innerHTML=menu+link('platform','Explore all areas →')
const routes=['how','intelligence','features','privacy','faq','story','philosophy','suite','cobridey','orchard','resources','faq','contact','feedback','partnerships','policy','terms','cookies']
let routeIndex=0
$('footer').innerHTML=`<div class="brand"><a href="#home" class="logo">${mark}</a><p>${brief[14].slice(1,4).join('<br>')}</p></div><div><strong>Explore FOLKS</strong>${menu}</div>`+brief[14].slice(15,-2).map(l=>l.startsWith('**')?`</div><div><strong>${clean(l)}</strong>`:link(routes[routeIndex++],l)).join('').slice(6)+`</div><aside>${brief[14].slice(-2).join(' · ')}</aside>`
function closeMenus(){
 $('#dropdown').hidden=true
 $('nav').classList.remove('open')
 $('#platform').setAttribute('aria-expanded','false')
 $('#menu').setAttribute('aria-expanded','false')
}
document.addEventListener('click',e=>{
 if(e.target.closest('#platform')){
 $('#dropdown').hidden=!$('#dropdown').hidden
 $('#platform').setAttribute('aria-expanded',String(!$('#dropdown').hidden))
 }else if(e.target.closest('#menu')&&!$('nav').classList.contains('open')){
 $('nav').classList.add('open');$('#menu').setAttribute('aria-expanded','true')
 }else closeMenus()
})
document.onkeydown=e=>{if(e.key==='Escape')closeMenus()}
const hero=`<div class="stage"><section class="hero">
<img class="back" src="family.webp" alt="A family sharing a laugh at sunset">
<div class="headline"><small>Built for families. Designed for generations.</small>
<h1>Everything that<br>makes <em>a family.</em></h1><p>${brief[1][2]}</p></div>
</section><div class="controls"><div><span>↓</span> Scroll to discover</div></div></div>`
const paragraphs=lines=>lines.map(l=>`<p>${clean(l)}</p>`).join('')
const fullness=`<section id="fullness" class="center">${$('.logo svg').outerHTML}${intro('',"Family is life's <em>greatest undertaking.</em>",brief[1][1])}${paragraphs([brief[1][3],brief[2][7]])}${cta('story','About FOLKS')}</section>`
function directory(){
 return `<section class="directory">${intro('Explore the platform','One family. Every dimension.<br><em>One connected space.</em>',brief[3][2])}<div class="catalog"><div>${topics.map((t,i)=>`<button onclick="this.focus();selectTopic(${i})"><sup>${num(i+1)}</sup>${t.name}<span>↗</span></button>`).join('')}</div><article id="feature"></article></div></section>`
}
function selectTopic(i){
 document.querySelectorAll('.catalog button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 const t=topics[i]
 $('#feature').innerHTML=artwork(i)+`<div><h3>${t.headline}</h3><p>${t.copy}</p>${cta('topic-'+i,'Explore '+t.name)}</div>`
 if(document.activeElement.matches('.catalog button') && innerWidth<=850)$('#feature').scrollIntoView({block:'center'})
}
const accordion=n=>pairs(n).map(([q,a],i)=>`<details name="section${n}" ${i?'':'open'}><summary>${q}</summary><p>${a}</p></details>`).join('')
const chapter=(n,label,cls='')=>split(intro(label,brief[n][0],brief[n][1])+`<p>${brief[n][2]}</p>`,accordion(n),cls)
const philosophy=chapter(4,'Our philosophy','dark')
const focus=chapter(5,'Features & capabilities','sand')
const seasons=split(artwork(9),intro('Every generation',brief[6][0],brief[6][1])+accordion(6),'seasons')
const how=split(intro('How it works',brief[7][0],brief[7][3])+accordion(7)+cta('start','Create Your Family Space'),artwork(2),'sand')
const intelligence=split(intro(brief[8][0],'Thoughtful intelligence for the <em>life you share.</em>',brief[8][3])+cta('intelligence','Discover FOLKS Intelligence'),`<div class="orb" aria-hidden="true">${Array.from({length:22},(_,i)=>`<i style="--i:${i}"></i>`).join('')}</div>`,'dark')
const privacy=`<section class="center">${intro('Privacy & security',brief[9][0],brief[9][3])}${cta('privacy','Learn About Privacy & Security')}</section>`
const products=brief[10].join('\n').split('### ').slice(1).map(p=>p.split('**Discover')[0].trim().split('\n'))
const suite=`<section class="sand suite">${intro('CLANOR Group',brief[10][0],brief[10][1])}<div>${products.map(([a,b],i)=>`<article>${artwork(10+i)}<h3>${a}</h3><p>${clean(b)}</p>${link(['cobridey','platform','orchard'][i],'Discover '+a+' ↗')}</article>`).join('')}</div>${cta('suite','Explore CLANOR GROUP')}</section>`
const end=`<section class="center end"><h2>Build a family that flourishes <em>beyond your lifetime.</em></h2><p>${brief[12][1]}</p>${cta('start','Get Started with FOLKS')}<p>${brief[12].slice(5,9).join(' ')}</p></section>`
const newsletter=split(intro('Newsletter',brief[13][0],brief[13][1]),'<div class="subscribe"><input type="email" disabled placeholder="Email Address" aria-label="Email Address"><button disabled class="btn">Subscribe</button></div><p>Subscriptions are coming soon. No emails are collected.</p>','sand')

const list=(title,rows)=>`<section class="list">${intro('FOLKS',title)}${rows.map(([q,a],i)=>`<details ${i?'':'open'}><summary>${q}</summary>${a}</details>`).join('')}</section>`
function topic(i){
 const t=topics[i]
 return split(intro(t.name,t.headline,t.copy+" "+t.more)+cta('start-'+i,'Get Started'),artwork(i),'sand')+list('Inside '+t.name,[['Features & capabilities','<ul>'+t.features.map(x=>'<li>'+x+'</li>').join('')+'</ul>'],...ids[i].map(n=>[areas[n-1].title,`<p>${areas[n-1].description}</p><ul>${areas[n-1].features.map(x=>`<li>${x}</li>`).join('')}</ul>`])])+`<section class="center sand">${intro('A first step',tasks[i])}${cta('topic-'+((i+1)%10),'Next · '+topics[(i+1)%10].name)}</section>`
}
const faq=list(brief[11][0],pairs(11).map(([q,a],i)=>[q,`<p>${i===11?'Select Get Started to create a profile on this device, then open the family portal.':a}</p>`]).concat([['Still have questions?',link('contact','Contact Us →')]]))
const notices={
 contact:['Contact Us','Direct enquiries are not open yet. Find answers about the platform in our FAQs.'],
 feedback:['Feedback & Suggestions','The feedback channel is not open yet.'],
 partnerships:['Partnerships','Partnership enquiries are not open yet.'],
 policy:['Privacy Policy','The full policy is pending. Our privacy page explains how local profiles work.'],
 terms:['Terms of Service','Terms for household accounts are pending. This demo uses temporary sample data only.'],
 cookies:['Cookie Policy','The portal stores your local profile in this browser using IndexedDB. Clearing site data removes it.']
}
const privacyPage=privacy.split('<a class="btn"')[0]+'</section>'+list('Our principles',pairs(9))+list('Device profiles',[
 ['Household information','Your profile and records are stored in this browser. Clearing site data or losing the password means losing access.'],
 ['Access and sharing','Sign out to lock your profile. The local portal does not sync or share records with other family members.'],
 ['Site hosting','Vercel serves the website and receives standard web requests. Fonts and photos are hosted with the site. The portal has no advertising trackers.']])
// The landing page presents the full story in reading order.
function entries(rows){
 return rows.map(([title,body])=>`<article><h3>${title}</h3><p>${body}</p></article>`).join('')
}
function readingGrid(n,label,theme=''){
 return `<section class="reading ${theme}">${intro(label,brief[n][0],brief[n][n===7?3:1])}<div>${entries(pairs(n))}</div></section>`
}
function dimensions(){
 return topics.map((t,i)=>`<article class="chapter">
 <figure><div class="frame">${artwork(i)}</div>
 </figure>
 <div class="caption"><small>${num(i+1)} <i></i> ${t.name}</small><h3>${t.headline}</h3><p>${t.copy}</p><p>${t.more}</p></div>
 </article>`).join('')
}
const landing=hero+
 `<section id="fullness" class="center">${$('.logo svg').outerHTML}${intro('',"Family is life's <em>greatest undertaking.</em>",brief[1][1])}${paragraphs([brief[1][3],brief[2][7]])}</section>
 <section class="dimensions sand">${intro('Explore FOLKS','One family. Every dimension.<br><em>One connected space.</em>',brief[3][2])}
 ${dimensions()}</section>`+
 readingGrid(4,'Our philosophy','dark')+readingGrid(5,'Features & capabilities')+
 split(intro('Every generation',brief[6][0],brief[6][1])+artwork(11),entries(pairs(6)),'journal sand')+
 readingGrid(7,'How it works')+
 split(intro(brief[8][0],clean(brief[8][1]),brief[8][3])+`<div class="orb" aria-hidden="true">${Array.from({length:22},(_,i)=>`<i style="--i:${i}"></i>`).join('')}</div>`,entries(pairs(8)),'journal dark')+
 readingGrid(9,'Privacy & security')+
 `<section class="suite sand">${intro('CLANOR Group',brief[10][0],brief[10][1])}<div>${products.map(([name,title,...copy],i)=>`<article>${artwork(10+i)}<h3>${name}</h3><p><strong>${clean(title)}</strong></p><p>${copy.find(line=>line.startsWith(name))||copy[0]}</p></article>`).join('')}</div></section>
 <section class="reading answers">${intro('FAQs',brief[11][0],'Profiles are local to this browser. Shared accounts and invitations are planned.')}<div>${entries(pairs(11).map(([q,a],i)=>[q,i===11?'Select Get Started to create a profile on this device, then open the family portal.':a]))}</div></section>`
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}))
function render(){
 closeMenus();observer.disconnect()
 let [route,id]=location.hash.slice(1).split('-'),i=Number(id)
 if(['area','signin','preview','start','portal'].includes(route)){
 location.replace('portal.html'+(route==='start'?'#create':route==='area'&&i>=1&&i<=20?'#area-'+i:''));return
 }
 if(route==='group')route='platform'
 let content
 if(Object.hasOwn(notices,route))content=`<section class="center sand">${intro('FOLKS',...notices[route])}${cta(route==='policy'?'privacy':'faq',route==='policy'?'Privacy & security':'Read FAQs')}</section>`
 else switch(route){
 case 'features':content=focus;break
 case 'resources':content=seasons+directory();break
 case 'philosophy':content=philosophy+fullness;break
 case 'cobridey':case 'orchard':{
 const n=route==='orchard'?2:0,[name,title,...copy]=products[n]
 content=split(intro(name,clean(title))+paragraphs(copy)+cta('suite','Explore CLANOR GROUP'),artwork(10+n));break
 }
 case 'platform':content=directory();break
 case 'topic':content=topic(topics[i]?i:0);break
 case 'how':content=how+faq;break
 case 'intelligence':content=intelligence+list('How it helps',pairs(8))+list('Family insights',[[areas[19].title,'<p>The planned platform will help families review patterns over time. The current portal shows governance progress and upcoming reminders.</p><ul>'+areas[19].features.map(s=>'<li>'+s+'</li>').join('')+'</ul>']]);break
 case 'story':content=split(intro('About FOLKS',brief[2][0])+paragraphs(brief[2].slice(1)),artwork(11))+philosophy+suite;break
 case 'suite':content=suite+fullness;break
 case 'privacy':content=privacyPage;break
 case 'faq':content=faq;break
 default:content=landing
 }
 const home=content.startsWith(hero)
 document.body.classList.toggle('home',home)
 $('main').innerHTML=content+(home?end:end+newsletter)

 if($('#feature'))selectTopic(0)
 document.title='FOLKS — '+(home?'Everything that makes a family.':$('h2').innerText)
 window.scrollTo(0,0)
 $('main').focus({preventScroll:true})
 document.querySelectorAll('main>section:not(:first-child):not(.dimensions):not(.journal), .home main article:not(.suite article,.chapter)').forEach(el=>{el.classList.add('reveal');observer.observe(el)})
}
window.onhashchange=render
render()














