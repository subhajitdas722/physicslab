/* PhysicsLab universal Continue Learning store. Local-first; account sync can be added without changing its API. */
(function(){'use strict';
var KEY='plab-learning-progress-v1',MAX=24;
function read(){try{var x=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(x)?x:[]}catch(e){return[]}}
function write(rows){try{localStorage.setItem(KEY,JSON.stringify(rows.slice(0,MAX)))}catch(e){}}
function safeHref(value){try{var u=new URL(value,location.href);if(u.origin!==location.origin)return'';return u.pathname+u.search+u.hash}catch(e){return''}}
function stage(){try{var s=JSON.parse(localStorage.getItem('plab-student-stage')||'null');return s&&s.level?{level:String(s.level),goal:String(s.goal||'school')}:null}catch(e){return null}}
function stageKey(s){if(!s)return'all';return String(s.level||'all')+'|'+String(s.goal||'all')}
function clean(value,max){return String(value||'').replace(/\s+/g,' ').trim().slice(0,max||120)}
function record(item){item=item||{};var href=safeHref(item.href||location.href);if(!href||/\b(?:login|register|admission)\.html\b/i.test(href))return null;var s=item.stage||stage(),row={id:clean(item.id||href,180),title:clean(item.title||document.title.replace(/\s*\|.*$/,''),90),detail:clean(item.detail||'',100),type:clean(item.type||'Learning',30),href:href,stage:stageKey(s),time:Date.now(),state:item.state&&typeof item.state==='object'?item.state:null},rows=read().filter(function(x){return x.id!==row.id});rows.unshift(row);write(rows);window.dispatchEvent(new CustomEvent('plab:progress-recorded',{detail:row}));return row}
function latest(s){var rows=read(),wanted=stageKey(s||stage());return rows.find(function(x){return x.stage===wanted})||rows[0]||null}
function all(s){var rows=read();if(!s)return rows;var wanted=stageKey(s);return rows.filter(function(x){return x.stage===wanted})}
function inferType(href){if(/simulations\/(?:cbse|neet|jee|mcqs)/i.test(href))return'Practice';if(/simulations\//i.test(href))return'Experiment';return'Learning'}
function titleFrom(a){var host=a.closest('article,.lab-card,.student-link,.student-featured-grid>a,.pyq-library-card')||a;var n=host.querySelector&&host.querySelector('h3,h2,b');return clean(n?n.textContent:a.textContent,90)}
function captureLink(e){var a=e.target&&e.target.closest&&e.target.closest('a[href]');if(!a)return;var href=a.getAttribute('href')||'';if(!href||href[0]==='#'||/\b(?:login|register|profile|admission)\.html\b/i.test(href))return;record({id:safeHref(href),title:titleFrom(a),detail:'Opened from '+clean(document.title.replace(/\s*\|.*$/,''),60),type:inferType(href),href:href})}
document.addEventListener('click',captureLink,true);
window.PLAB_PROGRESS={record:record,latest:latest,all:all,stage:stage};
})();
