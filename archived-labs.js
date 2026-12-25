/* PhysicsLab archived-lab cleanup v1 — only Gravitation Lab remains locally. */
(function(){'use strict';
var names=['projectile.html','Newtons_laws.html','rotational_dynamics.html','centre_of_mass_axis.html','angular_momentum.html','simple_harmonic_motion.html','waves_interference.html','theory_visuals.html','basic_optics.html','optical_bench.html','waveoptics.html','magnetic_effect.html','AC.html','photoelectric.html','semiconductor.html'];
function archived(href){return names.some(function(n){return href.indexOf('/'+n)>=0||href.indexOf('simulations/'+n)>=0})}
function clean(){document.querySelectorAll('a[href]').forEach(function(a){if(!archived(a.getAttribute('href')||''))return;var host=a.closest('.student-link,.plab-step,.lab-card,.ex-card,.interactive-card,.card');if(host)host.remove();else a.hidden=true})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',clean);else clean();
})();
