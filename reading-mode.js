/* One-button reading comfort mode. No settings panel and no extra workflow. */
(function(){'use strict';
var KEY='plab-reading-comfort';
function active(){try{return localStorage.getItem(KEY)==='on'}catch(e){return false}}
function apply(on){document.documentElement.classList.toggle('plab-reading-mode',!!on);document.querySelectorAll('[data-reading-mode-toggle],#readingModeBtn').forEach(function(b){b.setAttribute('aria-pressed',String(!!on));b.title=on?'Use standard reading size':'Use comfortable reading size';b.classList.toggle('on',!!on)});try{localStorage.setItem(KEY,on?'on':'off')}catch(e){}}
function toggle(){apply(!document.documentElement.classList.contains('plab-reading-mode'))}
function addReaderButton(){if(document.querySelector('[data-reading-mode-toggle],#readingModeBtn'))return;var host=document.querySelector('.qchips,.topbar,.ex-topbar>div');if(!host)return;var b=document.createElement('button');b.type='button';b.className='plab-reading-button';b.dataset.readingModeToggle='';b.textContent='Aa';b.setAttribute('aria-label','Toggle comfortable reading mode');if(host.classList.contains('qchips'))host.appendChild(b);else host.appendChild(b)}
function init(){addReaderButton();document.querySelectorAll('[data-reading-mode-toggle],#readingModeBtn').forEach(function(b){b.onclick=toggle});apply(active())}
window.PLAB_READING_MODE={toggle:toggle,apply:apply,active:active};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
