/* PhysicsLab v9.99zzzzzy — shared adaptive interface */
(function(){'use strict';
var d=document,w=window,root=d.documentElement,body=d.body;if(!body)return;root.setAttribute('data-plab-redesign','academic-intelligence');
function safeGet(k){try{return localStorage.getItem(k)}catch(e){return null}}function safeSet(k,v){try{localStorage.setItem(k,v)}catch(e){}}
var storedTheme=safeGet('theme'),night=storedTheme?storedTheme==='dark':safeGet('plab-redesign-theme')==='night';body.classList.toggle('plab-night',night);body.classList.toggle('dark-mode',night);
function icon(path){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+path+'</svg>'}
var progress=d.createElement('div');progress.className='plab-progress';progress.setAttribute('aria-hidden','true');progress.innerHTML='<i></i>';body.appendChild(progress);
var dock=d.createElement('aside');dock.className='plab-dock';dock.setAttribute('aria-label','PhysicsLab interface controls');
var home=(location.pathname.indexOf('/simulations/')>-1?'../':'')+'index.html';dock.innerHTML=
 '<a href="'+home+'" title="PhysicsLab home" aria-label="PhysicsLab home">'+icon('<path d="M3 11 12 3l9 8"/><path d="M5 10v10h14V10"/><path d="M9 20v-6h6v6"/>')+'</a>'+
 '<button type="button" data-plab-theme title="Switch appearance" aria-label="Switch light and dark appearance" aria-pressed="'+night+'">'+icon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.66 6.34l1.41-1.41"/>')+'</button>'+
 '<button type="button" data-plab-calm title="Calm focus" aria-label="Toggle calm focus" aria-pressed="false">'+icon('<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4"/>')+'</button>'+
 '<button type="button" data-plab-top title="Back to top" aria-label="Back to top">'+icon('<path d="m6 10 6-6 6 6M12 4v16"/>')+'</button>';
body.appendChild(dock);
dock.querySelector('[data-plab-theme]').onclick=function(){night=!body.classList.contains('plab-night');body.classList.toggle('plab-night',night);body.classList.toggle('dark-mode',night);this.setAttribute('aria-pressed',String(night));safeSet('plab-redesign-theme',night?'night':'light');safeSet('theme',night?'dark':'light')};
dock.querySelector('[data-plab-calm]').onclick=function(){var on=body.classList.toggle('plab-focus');this.setAttribute('aria-pressed',String(on))};
dock.querySelector('[data-plab-top]').onclick=function(){w.scrollTo({top:0,behavior:'smooth'})};
var ticking=0;function updateProgress(){var max=Math.max(1,d.documentElement.scrollHeight-w.innerHeight),pct=Math.min(100,w.scrollY/max*100);progress.firstChild.style.width=pct+'%';ticking=0}w.addEventListener('scroll',function(){if(!ticking)ticking=w.requestAnimationFrame(updateProgress)},{passive:true});updateProgress();
var pt=0;w.addEventListener('pointermove',function(e){if(pt)return;pt=w.requestAnimationFrame(function(){root.style.setProperty('--pl-x',e.clientX+'px');root.style.setProperty('--pl-y',e.clientY+'px');pt=0})},{passive:true});
/* Gentle reveal, never at the expense of reduced-motion users. */
var reveal=d.querySelectorAll('main>section,main>.card,main>.panel,.hero');if('IntersectionObserver'in w&&w.matchMedia('(prefers-reduced-motion: no-preference)').matches){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('plab-visible');io.unobserve(e.target)}})},{rootMargin:'0px 0px -7%'});Array.prototype.forEach.call(reveal,function(x){x.classList.add('plab-reveal');io.observe(x)})}
/* Keyboard affordances shared by every product surface. */
d.addEventListener('keydown',function(e){if(e.key==='/'&&!/input|textarea|select/i.test(d.activeElement&&d.activeElement.tagName)){var q=d.querySelector('input[type=search],#search');if(q){e.preventDefault();q.focus()}}if(e.key==='Escape'&&d.activeElement)d.activeElement.blur()});
/* Class X adaptive paper / focused-reader mode. */
if(/cbse-class10-science\.html$/i.test(location.pathname)){body.classList.add('plab-c10');setupClassTen();}
function setupClassTen(){var grid=d.getElementById('grid');if(!grid)return;var summary=d.querySelector('.summary');if(!summary)return;var mode=safeGet('plab-c10-view-v2')||'paper',index=Number(safeGet('plab-c10-focus-index')||0);
 var bar=d.createElement('section');bar.className='plab-reader-mode';bar.setAttribute('aria-label','Reading layout');bar.innerHTML='<div class="plab-mode-copy"><strong>Adaptive reading workspace</strong><small>Switch between the complete paper and one-question focus.</small></div><div class="plab-segment"><button type="button" data-view="paper">Complete paper</button><button type="button" data-view="focus">Focused reader</button></div>';summary.parentNode.insertBefore(bar,summary.nextSibling);
 var nav=d.createElement('nav');nav.className='plab-focus-nav';nav.setAttribute('aria-label','Focused question navigation');nav.innerHTML='<button type="button" data-prev>← Previous</button><span data-position>Question</span><button type="button" data-next>Next →</button>';grid.parentNode.insertBefore(nav,grid);
 function cards(){return Array.prototype.slice.call(grid.children).filter(function(x){return x.classList.contains('q')})}
 function apply(scroll){var a=cards();if(!a.length)return;index=Math.max(0,Math.min(index,a.length-1));body.classList.toggle('plab-reader-focus',mode==='focus');bar.querySelectorAll('[data-view]').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-view')===mode);b.setAttribute('aria-pressed',String(b.getAttribute('data-view')===mode))});a.forEach(function(x,i){x.classList.toggle('plab-current',mode==='focus'&&i===index)});var label=nav.querySelector('[data-position]'),q=a[index]&&a[index].querySelector('.num');label.textContent=(q?q.textContent:'Question '+(index+1))+' · '+(index+1)+' of '+a.length;nav.querySelector('[data-prev]').disabled=index===0;nav.querySelector('[data-next]').disabled=index===a.length-1;safeSet('plab-c10-view-v2',mode);safeSet('plab-c10-focus-index',index);if(scroll&&mode==='focus')bar.scrollIntoView({behavior:'smooth',block:'start'})}
 bar.onclick=function(e){var b=e.target.closest('[data-view]');if(!b)return;mode=b.getAttribute('data-view');apply(true)};nav.querySelector('[data-prev]').onclick=function(){index--;apply(true)};nav.querySelector('[data-next]').onclick=function(){index++;apply(true)};
 var mo=new MutationObserver(function(){index=0;setTimeout(function(){apply(false)},0)});mo.observe(grid,{childList:true});apply(false);
 d.addEventListener('keydown',function(e){if(mode!=='focus'||/input|textarea|select/i.test(d.activeElement&&d.activeElement.tagName))return;if(e.key==='ArrowRight'){index++;apply(true)}if(e.key==='ArrowLeft'){index--;apply(true)}})
}
})();
