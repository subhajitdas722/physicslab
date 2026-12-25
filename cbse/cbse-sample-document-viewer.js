/* Reliable in-page viewer for locally stored current CBSE sample papers. */
(function(){'use strict';
function esc(value){return String(value==null?'':value).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function init(){
  var viewer=document.getElementById('sampleDocumentViewer'),catalog=window.CBSE_SAMPLE_DOCUMENTS||{};
  if(!viewer)return;
  var title=viewer.querySelector('[data-doc-title]'),meta=viewer.querySelector('[data-doc-meta]'),pages=viewer.querySelector('[data-doc-pages]'),download=viewer.querySelector('[data-doc-download]'),close=viewer.querySelector('[data-doc-close]'),minus=viewer.querySelector('[data-doc-minus]'),plus=viewer.querySelector('[data-doc-plus]'),zoom=100;
  function setZoom(next){zoom=Math.max(70,Math.min(150,next));viewer.style.setProperty('--document-zoom',zoom+'%');viewer.querySelector('[data-doc-zoom]').textContent=zoom+'%';minus.disabled=zoom<=70;plus.disabled=zoom>=150}
  function open(key){
    var doc=catalog[key];if(!doc)return;
    title.textContent=doc.title;meta.textContent='Official CBSE 2026–27 · '+doc.pages.length+' pages · rendered locally';download.href=doc.pdf;download.setAttribute('download','');
    pages.innerHTML=doc.pages.map(function(page,i){return '<figure class="sample-document-page"><img src="'+esc(page.src)+'" width="'+esc(page.width)+'" height="'+esc(page.height)+'" alt="'+esc(doc.title)+' page '+(i+1)+'" loading="'+(i<2?'eager':'lazy')+'" decoding="async"><figcaption>Page '+(i+1)+' of '+doc.pages.length+'</figcaption></figure>'}).join('');
    viewer.classList.add('on');viewer.setAttribute('aria-hidden','false');setZoom(100);viewer.scrollIntoView({behavior:'smooth',block:'start'});setTimeout(function(){close.focus()},80)
  }
  function shut(){viewer.classList.remove('on');viewer.setAttribute('aria-hidden','true');pages.innerHTML='';var section=document.querySelector('[data-paper-section="sample"]');if(section)section.focus()}
  document.querySelectorAll('[data-sample-doc]').forEach(function(link){link.addEventListener('click',function(event){var key=link.getAttribute('data-sample-doc');if(!catalog[key])return;event.preventDefault();open(key)})});
  close.onclick=shut;minus.onclick=function(){setZoom(zoom-10)};plus.onclick=function(){setZoom(zoom+10)};
  document.addEventListener('keydown',function(event){if(event.key==='Escape'&&viewer.classList.contains('on')){event.preventDefault();shut()}})
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
