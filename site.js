const $ = s => document.querySelector(s)
const ids=[[1,14],[2],[4,5,8,10],[3],[6],[7],[11,12,13],[9,16,17,18],[15],[19]]
const photos=['family','kitchen','album']
const scenes=[0,1,1,1,2,0,0,1,2,2]
const tasks=['Agree on three family values','Plan a date night','Make a weekly meal plan','Review the savings goal','Choose a reading for Sunday','Schedule annual checkups','Update emergency contacts','Plan a birthday picnic','Call the grandparents','Record Grandma’s story']
const num=n=>String(n).padStart(2,'0')
const link=(route,text)=>`<a href="#${route}">${text}</a>`
const cta=(route,text)=>`<a class="btn" href="#${route}">${text} <span>↗</span></a>`
const photo=i=>`<img class="photo" loading="lazy" src="${photos[i]}.webp" alt="${['Parents and daughter enjoying the sunset','A couple cooking together','Grandmother and grandson looking through an album'][i]}">`
const mark=$('.logo').innerHTML
const intro=(label,title,body='')=>`<small>${label}</small><h2>${title}</h2>${body?`<p>${body}</p>`:''}`
const split=(a,b,cls='')=>`<section class="split ${cls}"><div>${a}</div><div>${b}</div></section>`
const menu=topics.map((t,i)=>link('topic-'+i,t.name)).join('')
$('#dropdown').innerHTML=menu+link('platform','Explore all areas →')
$('footer').innerHTML=`<div><a href="#home" class="logo">${mark}</a><p>Cultivating homes.<br>Sustaining generations.</p></div><div><strong>Platform</strong>${link('platform','Explore FOLKS')}${link('how','How it works')}${link('intelligence','Intelligence')}</div><div><strong>Company</strong>${link('story','About us')}${link('suite','CLANOR Group')}${link('privacy','Privacy & security')}${link('faq','FAQs')}</div><div><strong>Family space</strong>${link('start','Get started')}${link('preview','Try the preview')}</div><aside>© FOLKS · A CLANOR GROUP product.</aside>`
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
const slides=[
 ['Everything that<br>makes <em>a family.</em>','FOLKS brings your relationships, responsibilities, finances and family legacy together in one connected space.','start','Get started'],
 ['The home<br>you <em>build.</em>','Plan meals, share responsibilities and make room in the week for the people around your table.','topic-2','Explore your home'],
 ['The stories<br>you <em>pass on.</em>','Keep the voices, recipes and traditions that tell the next generation where they came from.','topic-9','Explore heritage']
]
let current=0
function slide(n){
 current=(n+3)%3
 const [title,body,url,label]=slides[current]
 $('.hero').innerHTML=`<img class="back" src="${photos[current]}.webp" alt=""><div class="headline"><h1>${title}</h1><p>${body}</p><div class="actions">${cta(url,label)}<a class="outline" href="#platform">Explore FOLKS <span>→</span></a></div></div>`
 $('#count').textContent=num(current+1)
 $('.track').style.setProperty('--pos',current)
}
const hero=`<div class="stage"><section class="hero" aria-live="polite"></section>
<div class="controls"><a href="#fullness" onclick="event.preventDefault();$('#fullness').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})"><span>↓</span> Scroll to discover</a><div><strong id="count"></strong><i class="track"></i>03<button aria-label="Previous story" onclick="slide(current-1)">←</button><button aria-label="Next story" onclick="slide(current+1)">→</button></div></div></div>`
const fullness=`<section id="fullness" class="center">${$('.logo svg').outerHTML}${intro('','Family, in its <em>fullness.</em>',"The people you love. The home you build. The relationships you nurture. The resources you steward. The future you envision.")}<p>FOLKS brings structure to the complexities of family life, giving you the tools to manage the everyday, prepare for the extraordinary and build for generations.</p></section>`
function directory(){
 return `<section class="directory">${intro('Explore the platform','Everything your family needs.<br><em>All in one place.</em>')}<div class="catalog"><div>${topics.map((t,i)=>`<button onclick="this.focus();selectTopic(${i})"><sup>${num(i+1)}</sup>${t.name}<span>↗</span></button>`).join('')}</div><article id="feature"></article></div></section>`
}
function selectTopic(i){
 document.querySelectorAll('.catalog button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 const t=topics[i]
 $('#feature').innerHTML=photo(scenes[i])+`<div><h3>${t.headline}</h3><p>${t.copy}</p>${cta('topic-'+i,'Explore '+t.name)}</div>`
 if(document.activeElement.matches('.catalog button') && innerWidth<=850)$('#feature').scrollIntoView({block:'center'})
}
const steps=[
 ['Establish your family space.','Give your household a name and a place to plan together.'],
 ['Bring your folks together.','Decide who will take the lead on each commitment.'],
 ['Make it your own.','Choose the areas that matter to you and set your first priorities.'],
 ['Flourish together.','Review what you’ve accomplished and decide what comes next.']]
const how=split(intro('How it works','Built around the way <em>your family lives.</em>')+steps.map(([s,d],i)=>`<details ${i?'':'open'} name="steps"><summary>${num(i+1)} &nbsp; ${s}</summary><p>${d}</p></details>`).join('')+cta('start','Create your family space'),photo(1))
const legacy=split(photo(2),intro('One family. Every season.','From the everyday to the <em>generational.</em>','Whether you’re establishing your first home, caring for ageing parents or passing on a lifetime of knowledge, FOLKS grows with you.')+cta('topic-9','Explore heritage & legacy'),'sand')
const intelligence=split(intro('FOLKS Intelligence','Thoughtful intelligence for the <em>life you share.</em>','See what needs your attention, prepare for upcoming commitments and spot opportunities to share the load.')+cta('intelligence','Discover FOLKS Intelligence'),`<div class="orb" aria-hidden="true">${Array.from({length:22},(_,i)=>`<i style="--i:${i}"></i>`).join('')}</div>`,'dark')
const privacy=`<section class="center">${intro('Privacy & security','Your family. Your information.<br><em>Your boundaries.</em>','A family calendar can be shared. A private reflection should stay personal. Explore how we approach privacy and what this preview stores.')}${cta('privacy','Learn about privacy')}</section>`
const suite=`<section class="sand suite">${intro('CLANOR Group','Part of something <em>greater.</em>','A connected family of products for every chapter of life.')}<div>${[['COBRIDEY','From proposal to wedding day, plan the beginning of your life together.'],['FOLKS','Build, nurture and sustain the home you share.'],['ORCHARD','Follow each child’s growth, development and flourishing.']].map(([a,b],i)=>`<article>${photo([1,2,0][i])}<h3>${a}</h3><p>${b}</p></article>`).join('')}</div></section>`
const end=`<section class="center end"><h2>The future of your family begins with what you <em>build today.</em></h2>${cta('start','Get started with FOLKS')}<p>For today. For tomorrow. For generations.</p></section>`
let family='The Martins', priorities=[2,8,9], completed=new Set([2])
const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
function board(){
 const remaining=priorities.filter(i=>!completed.has(i))
 return `<article id="board"><small>Family space · Preview</small><h3>${escapeText(family)}</h3><div class="meter"><i style="width:${100*completed.size/priorities.length}%"></i></div><strong>${completed.size} of ${priorities.length} ${priorities.length===1?"priority":"priorities"} complete</strong>
 ${priorities.map(i=>`<label><input type="checkbox" ${completed.has(i)?'checked':''} onchange="toggleTask(${i})">${tasks[i]}</label>`).join('')}
 <aside>✦ &nbsp; ${remaining.length?'Up next · '+tasks[remaining[0]]:'All done. Celebrate together!'}</aside>${link('start','Edit priorities →')}</article>`
}
function toggleTask(i){
 if(completed.has(i))completed.delete(i)
 else completed.add(i)
 const index=priorities.indexOf(i)
 $('#board').outerHTML=board()
 document.querySelectorAll('#board input')[index].focus({preventScroll:true})
}
function preview(){
 return split(intro('Interactive preview','Less administration.<br><em>More meaningful living.</em>','Try checking off a commitment. Your family’s progress and next priority update together.')+cta('start','Personalise your space'),board(),'sand')
}
function start(n){
 return split(intro('Try FOLKS','Create your <em>family space.</em>','Choose a household nickname and one or more priorities. This preview lasts until you refresh or close this tab. Use sample details only.')+link('preview','View current space →'),`<form id="setup"><label>Household nickname<input required name="house" maxlength="36" pattern=".*\\S.*" value="${escapeText(family)}"></label><strong>Choose your priorities</strong>${topics.map((t,i)=>`<label><input type="checkbox" name="topic" value="${i}" ${(topics[n]?n===i:priorities.includes(i))?'checked':''}>${t.name}</label>`).join('')}<output role="alert"></output><button class="btn">Open family space →</button></form>`,'sand')
}
document.onsubmit=e=>{
 e.preventDefault()
 const data=new FormData(e.target), selected=data.getAll('topic').map(Number)
 if(!selected.length){$('output').textContent='Choose at least one priority.';return}
 const same=family===data.get('house').trim();family=data.get('house').trim()
 completed=new Set(selected.filter(i=>completed.has(i)&&priorities.includes(i)&&same))
 priorities=selected
 location.hash='preview'
}
const list=(title,rows)=>`<section class="list">${intro('FOLKS',title)}${rows.map(([q,a],i)=>`<details ${i?'':'open'}><summary>${q}</summary>${a}</details>`).join('')}</section>`
function topic(i){
 const t=topics[i]
 return split(intro(t.name,t.headline,t.copy)+cta('start-'+i,'Try this priority'),photo(scenes[i]),'sand')+list('Inside '+t.name,ids[i].map(n=>[areas[n-1].title,`<p>${areas[n-1].description}</p><ul>${areas[n-1].features.map(x=>`<li>${x}</li>`).join('')}</ul>`]))+`<section class="center sand">${intro('A first step',tasks[i])}${cta('topic-'+((i+1)%10),'Next · '+topics[(i+1)%10].name)}</section>`
}
const faq=list('Common questions',[
 ['Who is FOLKS for?','Couples, caregivers, parents and extended families can start with the responsibilities they share.'],
 ['Can I invite someone?','This interactive preview is for one browser tab. Accounts, syncing and invitations are still planned.'],
 ['What happens to my choices?','Refreshing the page resets the sample household. Your entries are never submitted to a server.'],
 ['How do I begin?',link('start','Choose your first priorities →')]])
const privacyPage=privacy.split('<a class="btn"')[0]+'</section>'+list('How the preview works',[
 ['Household information','The nickname and checkboxes stay in page memory. Closing the tab or reloading clears them. Use fictional details on shared devices.'],
 ['Access and sharing','Anyone looking at this tab can see the preview. There are no accounts or access controls. Please keep sensitive records out of the demo.'],
 ['Site hosting','Vercel serves the website and receives standard web requests. Fonts and photos are hosted with the site. The preview has no advertising trackers.']])
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}))
function render(){
 closeMenus();observer.disconnect()
 let [route,id]=location.hash.slice(1).split('-'),i=Number(id)
 if(route==='area'){route=i===20?'intelligence':'topic';i=ids.findIndex(a=>a.includes(i))}
 if(route==='group')route='platform'
 let content
 switch(route){
 case 'platform':content=directory()+preview();break
 case 'topic':content=topic(topics[i]?i:0);break
 case 'how':content=how+preview()+faq;break
 case 'intelligence':content=intelligence+preview()+list('Family insights',[[areas[19].title,'<p>The planned platform will help families review patterns over time. This preview uses simple rules to show the next open task.</p><ul>'+areas[19].features.map(s=>'<li>'+s+'</li>').join('')+'</ul>']]);break
 case 'story':content=fullness+legacy+suite;break
 case 'suite':content=suite+fullness;break
 case 'privacy':content=privacyPage;break
 case 'faq':content=faq;break
 case 'start':content=start(i);break
 case 'preview':content=preview();break
 default:content=hero+fullness+preview()+directory()+legacy+how+intelligence+privacy+suite
 }
 const home=content.startsWith(hero)
 document.body.classList.toggle('home',home)
 $('main').innerHTML=content+(['start','preview'].includes(route)?'':end)
 if(home)slide(0)
 if($('#feature'))selectTopic(0)
 document.title='FOLKS — '+(home?'Everything that makes a family.':$('h2').innerText)
 window.scrollTo(0,0)
 $('main').focus({preventScroll:true})
 document.querySelectorAll('main>section:not(:first-child)').forEach(el=>{el.classList.add('reveal');observer.observe(el)})
}
window.onhashchange=render
render()


