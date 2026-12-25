/* Premium-grade, content-first workspace controls shared by both CBSE readers. */
(function(){'use strict';
function init(){
  var body=document.body,bar=document.querySelector('.paper-smartbar'),syllabus=document.querySelector('.syllabus');
  if(!bar)return;
  var focus=bar.querySelector('[data-workspace-focus]'),density=bar.querySelector('[data-workspace-density]'),theme=bar.querySelector('[data-workspace-theme]'),title=bar.querySelector('[data-workspace-title]'),meta=bar.querySelector('[data-workspace-meta]');
  var key='plab-cbse-workspace-'+(body.classList.contains('cbse-reader-xii')?'xii':'x');
  var state={focus:false,compact:false,syllabus:false,section:null};
  try{state=Object.assign(state,JSON.parse(localStorage.getItem(key)||'{}'))}catch(e){}
  function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch(e){}}
  function activeSection(){var on=document.querySelector('[data-paper-section].on');return on?on.getAttribute('data-paper-section'):'board'}
  function syncSection(){var sample=activeSection()==='sample';title.textContent=sample?'Sample-paper workspace':'Board-paper workspace';meta.textContent=sample?'Science/Physics · official papers and marking schemes':'Year, chapter and topic views · progress saved locally'}
  function syncTheme(){if(!theme)return;var dark=document.documentElement.classList.contains('plab-theme-dark');theme.classList.toggle('on',dark);theme.setAttribute('aria-pressed',dark?'true':'false');theme.querySelector('i').textContent=dark?'☾':'☀';theme.querySelector('span').textContent=dark?'Dark':'Light'}
  function apply(){
    body.classList.toggle('paper-focus-mode',!!state.focus);body.classList.toggle('paper-compact-mode',!!state.compact);
    focus.classList.toggle('on',!!state.focus);focus.setAttribute('aria-pressed',state.focus?'true':'false');focus.querySelector('span').textContent=state.focus?'Exit focus':'Focus content';
    density.classList.toggle('on',!!state.compact);density.setAttribute('aria-pressed',state.compact?'true':'false');density.querySelector('span').textContent=state.compact?'Comfortable':'Compact';
    if(syllabus&&syllabus.open!==!!state.syllabus)syllabus.open=!!state.syllabus;
    syncSection();syncTheme();
  }
  focus.onclick=function(){state.focus=!state.focus;save();apply();if(state.focus)bar.scrollIntoView({behavior:'smooth',block:'start'})};
  density.onclick=function(){state.compact=!state.compact;save();apply()};
  if(theme)theme.onclick=function(){if(window.PLABTheme&&window.PLABTheme.toggle)window.PLABTheme.toggle();syncTheme()};
  window.addEventListener('plabthemechange',syncTheme);
  var params=new URLSearchParams(location.search),explicit=params.has('section')||params.has('view');if(explicit)state.section=activeSection();else if(state.section&&state.section!==activeSection()){var remembered=document.querySelector('[data-paper-section="'+state.section+'"]');if(remembered)remembered.click()}
  document.querySelectorAll('[data-paper-section]').forEach(function(button){button.addEventListener('click',function(){state.section=button.getAttribute('data-paper-section');save();setTimeout(syncSection,0)})});
  if(syllabus)syllabus.addEventListener('toggle',function(){state.syllabus=syllabus.open;save()});
  document.addEventListener('keydown',function(event){
    if(event.key==='Escape'&&state.focus){state.focus=false;save();apply();return}
    if(!event.altKey||event.ctrlKey||event.metaKey)return;
    var section=event.key.toLowerCase()==='s'?'sample':event.key.toLowerCase()==='b'?'board':'';
    if(section){var button=document.querySelector('[data-paper-section="'+section+'"]');if(button){event.preventDefault();button.click()}}
  });
  apply();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
