/* Shared year-wise official CBSE sample-paper library for Class X Science and Class XII Physics. */
(function(){'use strict';
function esc(value){return String(value==null?'':value).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function linksFor(level,row){
  if(level==='class10'&&row.year==='2026-27')return{paper:'https://seqafrzlsvbzhswoemgi.supabase.co/storage/v1/object/public/resources/physicslab-static-v1/cbse10/sample-papers/class-x-science-sqp-2026-27.pdf',scheme:'https://seqafrzlsvbzhswoemgi.supabase.co/storage/v1/object/public/resources/physicslab-static-v1/cbse10/sample-papers/class-x-science-ms-2026-27.pdf',local:true};
  if(level==='class12'&&row.year==='2026-27')return{paper:'https://seqafrzlsvbzhswoemgi.supabase.co/storage/v1/object/public/resources/physicslab-static-v1/cbse/sample-papers/class-xii-physics-sqp-2026-27.pdf',scheme:'https://seqafrzlsvbzhswoemgi.supabase.co/storage/v1/object/public/resources/physicslab-static-v1/cbse/sample-papers/class-xii-physics-ms-2026-27.pdf',local:true};
  return{paper:row.sqp,scheme:row.ms,local:false};
}
function figuresFor(level,row){var data=window.CBSE_SAMPLE_FIGURES||{},group=data[level]||{};return group[row.year+'::'+row.variant]||[]}
function figureGallery(level,row){var figures=figuresFor(level,row);if(!figures.length)return'';return '<details class="sample-figure-gallery"><summary><span>▧</span>'+figures.length+' official figure'+(figures.length===1?'':'s')+'</summary><div class="sample-figure-grid">'+figures.map(function(fig){var label=row.subject+' '+row.year+' '+row.variant+' · source page '+fig.page+' · figure '+fig.number;return '<a href="'+esc(fig.src)+'" title="'+esc(label)+'"><img src="'+esc(fig.src)+'" alt="'+esc(label)+'" width="'+esc(fig.width)+'" height="'+esc(fig.height)+'" loading="lazy" decoding="async"><small>Page '+fig.page+'</small></a>'}).join('')+'</div></details>'}
function init(){
  var host=document.getElementById('allSampleGrid'),input=document.getElementById('allSampleSearch'),count=document.getElementById('allSampleCount');
  if(!host||!input||!window.CBSE_SAMPLE_PAPERS)return;
  var level=document.body.classList.contains('cbse-reader-xii')?'class12':'class10',catalogAll=window.CBSE_SAMPLE_PAPERS[level]||[],current=catalogAll.filter(function(row){return row.year==='2026-27'})[0],all=catalogAll.filter(function(row){return row.year!=='2026-27'});
  var featured=document.querySelector('.sample-workspace>.official-sqp-shelf');if(featured&&current&&!featured.querySelector('.sample-figure-gallery'))featured.insertAdjacentHTML('beforeend',figureGallery(level,current));
  function render(){
    var term=input.value.trim().toLocaleLowerCase(),rows=all.filter(function(row){return !term||[row.subject,row.year,row.variant].join(' ').toLocaleLowerCase().indexOf(term)>=0}),sessions=new Set(rows.map(function(row){return row.year})).size;
    count.textContent=rows.length+' papers · '+sessions+' sessions';
    host.innerHTML=rows.map(function(row){
      var links=linksFor(level,row),featured=links.local?' featured':'',status=links.local?'Available offline':'Official CBSE link';
      return '<article class="all-sample-card'+featured+'"><div class="all-sample-top"><span>'+esc(row.year)+'</span><em>'+esc(status)+'</em></div><h3>'+esc(row.subject)+' Sample Paper</h3><p>Academic session '+esc(row.year)+' · '+esc(row.variant)+'. Official question paper with marking scheme.</p>'+figureGallery(level,row)+'<div class="all-sample-actions"><a class="primary" href="'+esc(links.paper)+'">Sample paper →</a><a href="'+esc(links.scheme)+'">Marking scheme →</a></div></article>';
    }).join('')||'<div class="all-sample-empty">No session matches “'+esc(input.value.trim())+'”.</div>';
  }
  input.addEventListener('input',render);render();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
