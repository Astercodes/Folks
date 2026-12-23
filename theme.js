// Light / dark background, shared by the website and the portal (remembered in this browser)
try{if(localStorage.getItem('cklanTheme')==='dark')document.documentElement.classList.add('dark')}catch(e){}
addEventListener('DOMContentLoaded',()=>{
 const b=document.getElementById('siteTheme');if(!b)return
 const moon='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/></svg>'
 const sun='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'
 const paint=()=>{const d=document.documentElement.classList.contains('dark');b.innerHTML=d?sun:moon;b.setAttribute('aria-label',d?'Switch to light background':'Switch to dark background')}
 b.onclick=()=>{const d=document.documentElement.classList.toggle('dark');try{localStorage.setItem('cklanTheme',d?'dark':'light')}catch(e){};paint()}
 paint()
})
