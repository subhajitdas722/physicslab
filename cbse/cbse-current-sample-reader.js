/* One-question-at-a-time reader for current official CBSE sample papers. */
(function(){'use strict';
function esc(value){return String(value==null?'':value).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function tidy(text){
  var fixes={'c opper':'copper','requi red':'required','senso r':'sensor','Justif y':'Justify','th e':'the','t he':'the','oxy gen':'oxygen','consta ntly':'constantly','smel ling':'smelling','poin t':'point','c hange':'change','c urled':'curled','dista nt':'distant','chemica l':'chemical','mag nesium':'magnesium','t wo':'two','r ecessive':'recessive','second s':'seconds','o ther':'other','thicke r':'thicker','a s':'as','pro cesses':'processes','Dristhti':'Drishti','A a 30 seconds':'A in 30 seconds'};
  text=String(text||'').replace(/\r/g,'').replace(/([A-Za-z])\s+-\s*([A-Za-z])/g,'$1-$2').replace(/\s+([,.;:?])/g,'$1').replace(/[ \t]{2,}/g,' ');
  Object.keys(fixes).forEach(function(from){text=text.replace(new RegExp('\\b'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b','g'),fixes[from])});
  return text
}
function content(text){
  var lines=tidy(text).split(/\n+/).map(function(x){return x.trim()}).filter(function(x){return x&&!/^\*{3,}$/.test(x)}),out=[],buf=[],option=null;
  function flush(){if(buf.length){out.push('<p>'+esc(buf.join(' '))+'</p>');buf=[]}}
  function flushOption(){if(option){out.push('<div class="current-sample-option"><b>'+esc(option.label)+'</b><span>'+esc(option.text.join(' '))+'</span></div>');option=null}}
  lines.forEach(function(line){
    if(/^(?:-\s*){4,}$/.test(line)){flush();flushOption();out.push('<hr class="current-sample-divider">')}
    else if(/^\[\[EQ\]\]/.test(line)){flush();flushOption();out.push('<div class="current-sample-eq">'+esc(line.replace(/^\[\[EQ\]\]\s*/,''))+'</div>')}
    else if(/^OR$/i.test(line)){flush();flushOption();out.push('<div class="current-sample-or">OR</div>')}
    else if(/^(?:For visually impaired students|Students? to attempt|Attempt either)/i.test(line)){flush();flushOption();out.push('<div class="current-sample-note">'+esc(line)+'</div>')}
    else if(/^[A-D][.)]\s+/.test(line)){flush();flushOption();option={label:line.charAt(0),text:[line.slice(2).trim()]}}
    else if(/^[-•·]\s*/.test(line)){flush();flushOption();out.push('<div class="current-sample-point"><i>•</i><span>'+esc(line.replace(/^[-•·]\s*/,''))+'</span></div>')}
    else if(option){option.text.push(line)}
    else{buf.push(line);if(/[.!?)]$/.test(line)&&buf.join(' ').length>120)flush()}
  });flush();flushOption();return out.join('')
}
function init(){
  var root=document.getElementById('currentSampleReader'),data=window.CBSE_CURRENT_SAMPLE_QUESTIONS||{};if(!root)return;
  var level=document.body.classList.contains('cbse-reader-xii')?'class12':'class10',rows=(data[level]||[]).slice().sort(function(a,b){return Number(a.number)-Number(b.number)});if(!rows.length)return;
  var key='plab-current-sample-'+level,state={index:0,done:{}};try{state=Object.assign(state,JSON.parse(localStorage.getItem(key)||'{}'));state.done=state.done||{}}catch(e){}
  var stage=root.querySelector('[data-current-stage]'),jump=root.querySelector('[data-current-jump]'),position=root.querySelector('[data-current-position]'),progress=root.querySelector('[data-current-progress]'),prev=root.querySelector('[data-current-prev]'),next=root.querySelector('[data-current-next]'),doneCount=root.querySelector('[data-current-done-count]');
  var figureMeta={};Object.keys(window.CBSE_SAMPLE_FIGURES||{}).forEach(function(group){Object.keys(window.CBSE_SAMPLE_FIGURES[group]||{}).forEach(function(paper){(window.CBSE_SAMPLE_FIGURES[group][paper]||[]).forEach(function(f){figureMeta[f.src]=f})})});
  function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch(e){}}
  function figures(row,items){
    items=items||row.figures||[];if(!items.length)return'';
    return '<div class="current-sample-figures">'+items.map(function(item){
      var src=typeof item==='string'?item:item.src,f=figureMeta[src]||{},label=(item&&item.label)||('Official figure for Question '+row.number+(f.page?' · source page '+f.page:''));
      return '<figure><img src="'+esc(src)+'" '+(f.width?'width="'+f.width+'" height="'+f.height+'"':'')+' alt="'+esc(label)+'" loading="eager" decoding="async"><figcaption>'+esc(label)+'</figcaption></figure>'
    }).join('')+'</div>'
  }
  function table(block){
    return '<div class="current-sample-table-wrap"><table class="current-sample-table"><thead><tr>'+block.headers.map(function(x){return'<th>'+esc(x)+'</th>'}).join('')+'</tr></thead><tbody>'+block.rows.map(function(row){return'<tr>'+row.map(function(x){return'<td>'+esc(x)+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div>'
  }
  function question(row){
    var text=String(row.question||'').split('\n').filter(function(line){return line.trim()!==String(row.marks)}).join('\n');
    if(/Assertion/i.test(row.type||'')&&!/^[A-D][.)]\s+/m.test(text))text+='\nA. Both Assertion and Reason are true, and Reason is the correct explanation of Assertion.\nB. Both Assertion and Reason are true, but Reason is not the correct explanation of Assertion.\nC. Assertion is true, but Reason is false.\nD. Assertion is false, but Reason is true.';
    if(row.figureOptionGrid)text=text.replace(/^[A-D][.)]\s*$/gm,'');
    var placements=(row.figurePlacements||[{after:row.figureAfter,figures:row.figures||[]}]).map(function(p){var marker=String(p.after||''),start=marker?text.indexOf(marker):-1;return{start:start,end:start<0?-1:start+marker.length,html:p.figures&&p.figures.length?figures(row,p.figures):''}}).filter(function(p){return p.start>=0&&p.html});
    if(row.questionTable){var tableStart=text.indexOf(row.questionTable.after);if(tableStart>=0)placements.push({start:tableStart,end:tableStart+row.questionTable.after.length,html:table(row.questionTable)})}
    placements.sort(function(a,b){return a.start-b.start});var cursor=0,html='';
    if(!placements.length)return content(text)+figures(row);
    placements.forEach(function(p){if(p.end<cursor)return;html+=content(text.slice(cursor,p.end))+p.html;cursor=p.end});
    return html+content(text.slice(cursor));
  }
  function render(){
    state.index=Math.max(0,Math.min(rows.length-1,Number(state.index)||0));var row=rows[state.index],done=!!state.done[row.id];
    position.textContent='Question '+(state.index+1)+' of '+rows.length;prev.disabled=state.index===0;next.disabled=state.index===rows.length-1;progress.style.width=((state.index+1)/rows.length*100)+'%';doneCount.textContent=Object.keys(state.done).filter(function(id){return state.done[id]}).length+' completed';
    jump.querySelectorAll('button').forEach(function(b,i){b.classList.toggle('on',i===state.index);b.classList.toggle('done',!!state.done[rows[i].id]);b.setAttribute('aria-current',i===state.index?'true':'false')});
    stage.innerHTML='<article class="current-sample-question"><header><span class="current-sample-number">Q'+esc(row.number)+'</span><div><b>'+esc(row.subject||'Physics')+' · Section '+esc(row.section||'—')+'</b><small>'+esc(row.type||'Official sample question')+' · '+esc(row.chapter||'Current syllabus')+'</small></div><em>'+esc(row.marks)+' MARK'+(Number(row.marks)===1?'':'S')+'</em></header><div class="current-sample-body"><div class="current-sample-copy">'+question(row)+'</div><div class="current-sample-actions"><button type="button" data-current-solution aria-expanded="false">Show official answer</button><button type="button" class="'+(done?'on':'')+'" data-current-done>'+(done?'✓ Completed':'Mark complete')+'</button></div><section class="current-sample-solution" data-current-solution-panel aria-hidden="true"><h4>Official CBSE marking-scheme answer</h4>'+content(row.solution)+'</section></div></article>';
    var show=stage.querySelector('[data-current-solution]'),panel=stage.querySelector('[data-current-solution-panel]'),mark=stage.querySelector('[data-current-done]');show.onclick=function(){var on=panel.classList.toggle('on');panel.setAttribute('aria-hidden',on?'false':'true');show.setAttribute('aria-expanded',on?'true':'false');show.textContent=on?'Hide official answer':'Show official answer'};mark.onclick=function(){state.done[row.id]=!state.done[row.id];save();render()};save()
  }
  jump.innerHTML=rows.map(function(row,i){return '<button type="button" aria-label="Open Question '+row.number+'">'+row.number+'</button>'}).join('');jump.querySelectorAll('button').forEach(function(button,i){button.onclick=function(){state.index=i;render();stage.scrollIntoView({behavior:'smooth',block:'start'})}});prev.onclick=function(){if(state.index>0){state.index--;render();stage.scrollIntoView({behavior:'smooth',block:'start'})}};next.onclick=function(){if(state.index<rows.length-1){state.index++;render();stage.scrollIntoView({behavior:'smooth',block:'start'})}};render()
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
