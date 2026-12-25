/* PhysicsLab — Masterclass Engine (Complete 3D Ultra-Premium Edition) */
(function(){
'use strict';
// =====================================================================
// 1. UI INJECTION STRINGS & DOM SETUP
// =====================================================================
function injectMasterclasses() {
    const section = document.getElementById('guided-masterclasses');
    if (section) {
        section.innerHTML = `
            <div class="section-header">
                <div class="badge fade-in-up" style="background: rgba(245, 158, 11, 0.1); color: #F59E0B; border: 1px solid rgba(245, 158, 11, 0.3);">🎙️ Human Audio Guided</div>
                <h2>Guided <span class="text-gradient">Masterclasses</span></h2>
                <p>Choose a visual lesson, enter the theater, and learn through animation and narration.</p>
            </div>
            <div class="grid-container masterclass-grid" id="masterclass-grid">
                <div class="card interactive-card sound-hover masterclass-card" data-masterclass-id="1">
                    <div class="card-icon" style="background: rgba(56, 189, 248, 0.15); color: #38BDF8; border: 1px solid #38BDF8;">⚡</div>
                    <span class="badge" style="margin-bottom: 8px;">Classroom • Electrostatics</span>
                    <h3>Electric Field Detective</h3>
                    <p style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 20px;">Move charges and discover how field lines dynamically respond in 3D space.</p>
                    <div class="deck-meta" style="color: #38BDF8;">▶ Launch Masterclass</div>
                </div>
                <div class="card interactive-card sound-hover masterclass-card" data-masterclass-id="2">
                    <div class="card-icon" style="background: rgba(129, 140, 248, 0.15); color: #818CF8; border: 1px solid #818CF8;">⛰️</div>
                    <span class="badge" style="margin-bottom: 8px;">Classroom • Electrostatics</span>
                    <h3>Potential Landscape</h3>
                    <p style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 20px;">Walk through electric potential like a topographical map.</p>
                    <div class="deck-meta" style="color: #818CF8;">▶ Launch Masterclass</div>
                </div>
                <div class="card interactive-card sound-hover masterclass-card" data-masterclass-id="3">
                    <div class="card-icon" style="background: rgba(16, 185, 129, 0.15); color: #10B981; border: 1px solid #10B981;">🔋</div>
                    <span class="badge" style="margin-bottom: 8px;">Classroom • Electrostatics</span>
                    <h3>Capacitor Lab</h3>
                    <p style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 20px;">Manipulate plates and dielectrics to visualize energy storage.</p>
                    <div class="deck-meta" style="color: #10B981;">▶ Launch Masterclass</div>
                </div>
            </div>
        `;
    }

    if (!document.getElementById('new-masterclass-theater')) {
        const modal = document.createElement('div');
        modal.id = 'new-masterclass-theater';
        modal.className = 'masterclass-modal';
        modal.style.display = 'none';
        modal.innerHTML = `
          <div class="new-masterclass-shell">
            <header class="new-masterclass-topbar">
              <div class="new-masterclass-heading">
                <button id="new-masterclass-close" class="btn btn-outline" type="button">← Exit Class</button>
                <div><div id="new-masterclass-category" class="masterclass-kicker">Guided Masterclass</div><h2 id="new-masterclass-title">Masterclass</h2></div>
              </div>
              <div class="new-masterclass-tools">
                <select id="new-masterclass-voice" class="dojo-select"><option value="female">👩🏽 Prof. Aditi</option><option value="male">👨🏽 Prof. Shuvojit</option></select>
                <button id="new-masterclass-start" class="btn btn-primary" type="button">🧑‍🏫 Start Class</button>
              </div>
            </header>
            <main class="new-masterclass-body">
              <section class="new-masterclass-stage" id="masterclass-stage-container">
                  
                  <!-- 🌟 2D / 3D VIEW TOGGLE 🌟 -->
                  <div class="view-toggle" id="view-mode-toggle">
                      <button id="btn-view-2d">2D</button>
                      <button id="btn-view-3d" class="active">3D</button>
                  </div>

                  <canvas id="new-masterclass-canvas" width="900" height="500"></canvas>
                  <div class="new-masterclass-stage-meta"><span id="new-masterclass-progress">Ready</span><span>SUBA 3D Physics Engine</span></div>
                  
                  <!-- 🌟 SMART CONTEXT-AWARE SANDBOX UI 🌟 -->
                  <div id="sandbox-controls" class="sandbox-controls" style="display:none;">
                      <div class="sandbox-header">🎚️ Interactive Sandbox</div>
                      <div id="sandbox-dynamic-sliders"></div>
                      <div class="sandbox-hint" id="sandbox-drag-hint">👆 Drag canvas to orbit 3D view</div>
                  </div>

                  <!-- YOUTUBE STYLE CONTROLS -->
                  <div id="cinematic-controls" class="cinematic-controls">
                      <div class="control-buttons">
                          <div class="left-controls">
                              <button id="mc-play-pause-btn" class="ctrl-btn" title="Play/Pause (Space)">⏸</button>
                              <span id="mc-time-display" class="time-display">0:00 / 0:00</span>
                          </div>
                          <div class="right-controls">
                              <button id="mc-fullscreen-btn" class="ctrl-btn" title="Fullscreen (F)">⛶</button>
                          </div>
                      </div>
                      <input type="range" id="timeline-slider" class="timeline-slider" min="0" max="1" step="0.001" value="0">
                  </div>
              </section>
              <section class="new-masterclass-panel">
                <div class="new-masterclass-teacher">
                    <div class="new-masterclass-teacher-id"><span id="new-masterclass-dot"></span><strong id="new-masterclass-teacher">Prof. Aditi</strong></div>
                    <span>Interactive Lesson</span>
                </div>
                <div class="new-masterclass-actions"><button id="new-masterclass-repeat" class="btn-tool" type="button">↻ Repeat Step</button></div>
                <div id="new-masterclass-description" class="new-masterclass-description">Press Start Class to begin.</div>
                <div id="new-masterclass-steps" class="masterclass-steps"></div>
              </section>
            </main>
          </div>
        `;
        document.body.appendChild(modal);
    }

    if (!document.getElementById('masterclass-dynamic-styles')) {
        const style = document.createElement('style');
        style.id = 'masterclass-dynamic-styles';
        style.innerHTML = `
        .masterclass-modal { position:fixed; inset:0; z-index:2000; background:rgba(2,6,23,0.94); backdrop-filter:blur(18px); align-items:stretch; justify-content:stretch; }
        .new-masterclass-shell { width:100vw; height:100vh; background:var(--bg-main); color:var(--text-dark); display:flex; flex-direction:column; overflow:hidden; }
        .new-masterclass-topbar { padding:14px 22px; display:flex; align-items:center; justify-content:space-between; background:var(--white); border-bottom:2px solid var(--border); }
        .new-masterclass-heading { display:flex; align-items:center; gap:15px; }
        .new-masterclass-heading h2 { margin:0; font-size:1.2rem; }
        .masterclass-kicker { font-size:0.7rem; font-weight:800; color:var(--primary); text-transform:uppercase; letter-spacing:1px; margin-bottom:2px; }
        .new-masterclass-tools { display:flex; gap:10px; }
        .new-masterclass-tools select { width:160px; margin:0; }
        .new-masterclass-body { flex:1; display:grid; grid-template-columns:1.8fr 1fr; gap:20px; padding:20px; background:#0B1120; overflow:hidden; }
        .new-masterclass-stage { background:#070D19; border:1px solid rgba(56,189,248,0.3); border-radius:16px; position:relative; display:flex; flex-direction:column; align-items:center; justify-content:center; }
        .new-masterclass-stage canvas { width:100%; height:100%; object-fit:contain; }
        .new-masterclass-stage-meta { position:absolute; top:15px; left:20px; right:20px; display:flex; justify-content:space-between; color:rgba(255,255,255,0.6); font-family:'Space Mono', monospace; font-size:0.8rem; pointer-events:none; z-index: 10;}
        .new-masterclass-panel { background:var(--white); border-radius:16px; padding:20px; overflow-y:auto; display:flex; flex-direction:column; gap:15px; }
        .new-masterclass-teacher { display:flex; justify-content:space-between; border-bottom:1px solid var(--border); padding-bottom:10px; font-size:0.85rem; color:var(--text-muted); align-items:center; }
        .new-masterclass-teacher-id span { display:inline-block; width:10px; height:10px; border-radius:50%; background:var(--text-muted); margin-right:8px; }
        .new-masterclass-teacher-id span.speaking { background:#10B981; box-shadow:0 0 10px #10B981; animation: pulseMic 1.2s infinite; }
        .new-masterclass-actions { display:flex; justify-content:flex-end; }
        .new-masterclass-description { background:var(--bg-main); padding:15px; border-radius:10px; font-size:0.95rem; border:1px solid var(--border); line-height:1.6; }
        .masterclass-steps { display:flex; flex-direction:column; gap:10px; }
        .masterclass-step-btn { display:flex; align-items:center; gap:12px; padding:12px; background:var(--white); border:2px solid var(--border); border-radius:10px; cursor:pointer; text-align:left; transition:0.2s; }
        .masterclass-step-btn:hover { border-color:var(--primary); }
        .masterclass-step-btn.active { border-color:#38BDF8; background:rgba(56,189,248,0.1); }
        .masterclass-step-btn span { background:var(--primary); color:white; width:26px; height:26px; display:flex; align-items:center; justify-content:center; border-radius:50%; font-weight:bold; font-size:0.8rem; flex-shrink:0; }
        .masterclass-step-btn strong { display:block; font-size:0.85rem; color:var(--text-dark); margin-bottom:3px; }
        .masterclass-step-btn small { color:var(--text-muted); font-size:0.75rem; display:block; }
        @keyframes pulseMic { 0%, 100% { opacity:0.6; } 50% { opacity:1; transform:scale(1.2); } }
        
        .view-toggle { position: absolute; top: 15px; left: 50%; transform: translateX(-50%); display: flex; background: rgba(7, 13, 25, 0.85); border: 1px solid rgba(56, 189, 248, 0.4); border-radius: 20px; overflow: hidden; z-index: 100; box-shadow: 0 4px 10px rgba(0,0,0,0.3); }
        .view-toggle button { background: transparent; border: none; color: #94A3B8; padding: 4px 16px; font-weight: 800; cursor: pointer; transition: 0.2s; font-size: 0.85rem; letter-spacing: 0.5px; }
        .view-toggle button:hover { color: #FFF; }
        .view-toggle button.active { background: #38BDF8; color: #070D19; box-shadow: inset 0 0 10px rgba(255,255,255,0.4); }

        .sandbox-controls { position: absolute; top: 20px; right: 20px; background: rgba(7, 13, 25, 0.90); border: 2px solid #38BDF8; border-radius: 12px; padding: 15px; width: 240px; z-index: 100; opacity: 0; transition: 0.3s ease; backdrop-filter: blur(10px); box-shadow: 0 10px 30px rgba(0,0,0,0.5); }
        .sandbox-controls.active { opacity: 1; pointer-events: auto; }
        .sandbox-header { color: #38BDF8; font-size: 0.9rem; font-weight: bold; margin-bottom: 15px; display: flex; align-items: center; gap: 8px; text-transform: uppercase; }
        .sandbox-slider-group { margin-bottom: 12px; }
        .sandbox-slider-group label { display: flex; justify-content: space-between; font-size: 0.8rem; color: #94A3B8; margin-bottom: 5px; font-weight: bold; }
        .sandbox-slider-group input { width: 100%; cursor: pointer; accent-color: #38BDF8; }
        .sandbox-hint { font-size: 0.75rem; color: #10B981; margin-top: 15px; text-align: center; border-top: 1px solid rgba(255,255,255,0.1); padding-top: 10px; }

        .cinematic-controls { position: absolute; bottom: 0; left: 0; width: 100%; background: linear-gradient(to top, rgba(2, 6, 23, 0.95) 0%, rgba(2, 6, 23, 0) 100%); padding: 30px 20px 10px 20px; display: flex; flex-direction: column; gap: 8px; opacity: 0; transition: opacity 0.3s ease; z-index: 100; border-radius: 0 0 16px 16px; }
        .new-masterclass-stage:hover .cinematic-controls { opacity: 1; }
        .timeline-slider { -webkit-appearance: none; width: 100%; height: 5px; background: rgba(255, 255, 255, 0.2); border-radius: 3px; outline: none; cursor: pointer; transition: height 0.2s ease; margin: 0; }
        .timeline-slider:hover { height: 7px; }
        .timeline-slider::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 15px; height: 15px; border-radius: 50%; background: #38BDF8; cursor: pointer; box-shadow: 0 0 10px rgba(56, 189, 248, 0.8); transition: transform 0.1s ease; }
        .timeline-slider::-webkit-slider-thumb:hover { transform: scale(1.3); }
        .control-buttons { display: flex; justify-content: space-between; align-items: center; padding: 0 5px; margin-bottom: 5px; }
        .left-controls, .right-controls { display: flex; align-items: center; gap: 15px; }
        .time-display { color: #F8FAFC; font-size: 0.85rem; font-family: 'Space Mono', monospace; font-weight: 600; user-select: none; }
        .ctrl-btn { background: none; border: none; color: #F8FAFC; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: color 0.2s ease; font-size: 1.2rem; padding: 5px; outline: none; }
        .ctrl-btn:hover { color: #38BDF8; }
        
        #masterclass-stage-container:-webkit-full-screen { width: 100vw; height: 100vh; border-radius: 0; border: none; }
        #masterclass-stage-container:fullscreen { width: 100vw; height: 100vh; border-radius: 0; border: none; background: #000; }
        #masterclass-stage-container:fullscreen .cinematic-controls { border-radius: 0; padding-bottom: 25px; }
        #masterclass-stage-container:fullscreen canvas { max-height: 100vh; object-fit: contain; }

        @media (max-width:900px){ .new-masterclass-body { grid-template-columns:1fr; overflow-y:auto; } .new-masterclass-stage { min-height: 40vh; } }
        `;
        document.head.appendChild(style);
    }

    document.getElementById('new-masterclass-close')?.addEventListener('click', window.closeNewMasterclassTheater);
    document.getElementById('new-masterclass-start')?.addEventListener('click', () => {
        if(!currentMC) return;
        document.getElementById('new-masterclass-start').innerHTML = '⏳ In Session...';
        playStep(0);
    });
    document.getElementById('new-masterclass-repeat')?.addEventListener('click', () => {
        if(currentMC) playStep(currentMC.step);
    });

    const stageContainer = document.getElementById('masterclass-stage-container');
    const fullScreenBtn = document.getElementById('mc-fullscreen-btn');
    const playPauseBtn = document.getElementById('mc-play-pause-btn');
    const slider = document.getElementById('timeline-slider');

    fullScreenBtn?.addEventListener('click', () => {
        if (!document.fullscreenElement) {
            if (stageContainer.requestFullscreen) stageContainer.requestFullscreen();
            else if (stageContainer.webkitRequestFullscreen) stageContainer.webkitRequestFullscreen();
            fullScreenBtn.innerHTML = '⤡';
        } else {
            if (document.exitFullscreen) document.exitFullscreen();
            else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
            fullScreenBtn.innerHTML = '⛶';
        }
    });

    // 🌟 GLOBAL ENGINE PARAMETERS 🌟
    window.sandboxParams = { q: 1.0, q1: 1.0, q2: 1.0, r: 1.0, e: 1.0, pan: -0.4, tilt: 0.3, is3D: true };
    window.isDraggingOrbit = false;
    let lastX = 0, lastY = 0;
    const canvas = document.getElementById('new-masterclass-canvas');
    const sandboxUI = document.getElementById('sandbox-controls');
    window.isDraggingTimeline = false;

    // 🌟 2D / 3D VIEW TOGGLE LOGIC 🌟
    document.getElementById('btn-view-2d')?.addEventListener('click', (e) => {
        window.sandboxParams.is3D = false;
        e.target.classList.add('active');
        document.getElementById('btn-view-3d').classList.remove('active');
        if(currentMC && window.activeMasterclassAudio?.paused) drawConcept(canvas.getContext('2d'), currentMC.mc, currentMC.step, currentMC.progress, window.simTime);
    });
    document.getElementById('btn-view-3d')?.addEventListener('click', (e) => {
        window.sandboxParams.is3D = true;
        e.target.classList.add('active');
        document.getElementById('btn-view-2d').classList.remove('active');
        if(currentMC && window.activeMasterclassAudio?.paused) drawConcept(canvas.getContext('2d'), currentMC.mc, currentMC.step, currentMC.progress, window.simTime);
    });

    // 3D Orbit Drag Controls
    const startDrag = (e) => { 
        if(sandboxUI && sandboxUI.classList.contains('active') && window.sandboxParams.is3D) { 
            window.isDraggingOrbit = true; lastX = e.clientX || e.touches[0].clientX; lastY = e.clientY || e.touches[0].clientY; canvas.style.cursor = 'grabbing'; 
        } 
    };
    const moveDrag = (e) => {
        if (!window.isDraggingOrbit || !window.sandboxParams.is3D) return;
        let cx = e.clientX || e.touches[0].clientX; let cy = e.clientY || e.touches[0].clientY;
        window.sandboxParams.pan += (cx - lastX) * 0.01;
        window.sandboxParams.tilt -= (cy - lastY) * 0.01;
        window.sandboxParams.tilt = Math.max(-Math.PI/2, Math.min(Math.PI/2, window.sandboxParams.tilt)); 
        lastX = cx; lastY = cy;
        if(currentMC && window.activeMasterclassAudio?.paused) drawConcept(canvas.getContext('2d'), currentMC.mc, currentMC.step, currentMC.progress, window.simTime);
    };
    const endDrag = () => { 
        window.isDraggingOrbit = false; 
        canvas.style.cursor = (sandboxUI && sandboxUI.classList.contains('active') && window.sandboxParams.is3D) ? 'grab' : 'default'; 
    };

    canvas.addEventListener('mousedown', startDrag); window.addEventListener('mousemove', moveDrag); window.addEventListener('mouseup', endDrag);
    canvas.addEventListener('touchstart', startDrag); window.addEventListener('touchmove', moveDrag); window.addEventListener('touchend', endDrag);

    // 🌟 SMART CONTEXT-AWARE SANDBOX POPULATOR 🌟
    window.populateSandbox = function(step) {
        const container = document.getElementById('sandbox-dynamic-sliders');
        const hint = document.getElementById('sandbox-drag-hint');
        if(!container) return false;
        
        let html = '';
        let hasSliders = false;

        let formatQ = (val) => parseFloat(val).toFixed(1) + "x";
        let formatPolQ = (val) => (parseFloat(val) > 0 ? '+' : '') + parseFloat(val).toFixed(1);

        if (step === 9 || step === 7) {
            html += `
                <div class="sandbox-slider-group">
                    <label>Charge (Q) <span id="val-q">${formatPolQ(window.sandboxParams.q)}</span></label>
                    <input type="range" id="slider-q" min="-2" max="2" step="0.1" value="${window.sandboxParams.q}">
                </div>
                <div class="sandbox-slider-group">
                    <label>Scale Radius (r) <span id="val-r">${window.sandboxParams.r.toFixed(1)}x</span></label>
                    <input type="range" id="slider-r" min="0.5" max="1.8" step="0.1" value="${window.sandboxParams.r}">
                </div>
            `;
            hasSliders = true;
        } else if (step === 0 || step === 1) {
             html += `
                <div class="sandbox-slider-group">
                    <label>Charge (Q) <span id="val-q">${formatPolQ(window.sandboxParams.q)}</span></label>
                    <input type="range" id="slider-q" min="-2" max="2" step="0.1" value="${window.sandboxParams.q}">
                </div>
            `;
            hasSliders = true;
        } else if (step === 2 || step === 3) {
             if (window.sandboxParams.q1 < 0) window.sandboxParams.q1 = 1.0;
             if (window.sandboxParams.q2 < 0) window.sandboxParams.q2 = 1.0;
             html += `
                <div class="sandbox-slider-group">
                    <label>Left Charge (|Q₁|) <span id="val-q1">${formatQ(window.sandboxParams.q1)}</span></label>
                    <input type="range" id="slider-q1" min="0.1" max="2" step="0.1" value="${window.sandboxParams.q1}">
                </div>
                <div class="sandbox-slider-group">
                    <label>Right Charge (|Q₂|) <span id="val-q2">${formatQ(window.sandboxParams.q2)}</span></label>
                    <input type="range" id="slider-q2" min="0.1" max="2" step="0.1" value="${window.sandboxParams.q2}">
                </div>
            `;
            hasSliders = true;
        } else if (step === 4) {
             if (window.sandboxParams.q < 0) window.sandboxParams.q = 1.0;
             html += `
                <div class="sandbox-slider-group">
                    <label>Global Magnitude (|Q|) <span id="val-q">${formatQ(window.sandboxParams.q)}</span></label>
                    <input type="range" id="slider-q" min="0.1" max="2" step="0.1" value="${window.sandboxParams.q}">
                </div>
            `;
            hasSliders = true;
        } else if (step === 5 || step === 8) {
             html += `
                <div class="sandbox-slider-group">
                    <label>Ext Field (E) <span id="val-e">${window.sandboxParams.e.toFixed(1)}x</span></label>
                    <input type="range" id="slider-e" min="0" max="2" step="0.1" value="${window.sandboxParams.e}">
                </div>
             `;
            hasSliders = true;
        }

        container.innerHTML = html;
        if(hint) hint.style.display = window.sandboxParams.is3D ? 'block' : 'none';

        document.getElementById('slider-q')?.addEventListener('input', (e) => { 
            window.sandboxParams.q = parseFloat(e.target.value); 
            document.getElementById('val-q').innerText = (step === 4 ? formatQ(e.target.value) : formatPolQ(e.target.value)); 
            if(currentMC && window.activeMasterclassAudio?.paused) drawConcept(canvas.getContext('2d'), currentMC.mc, currentMC.step, currentMC.progress, window.simTime);
        });
        document.getElementById('slider-q1')?.addEventListener('input', (e) => { 
            window.sandboxParams.q1 = parseFloat(e.target.value); 
            document.getElementById('val-q1').innerText = formatQ(window.sandboxParams.q1); 
            if(currentMC && window.activeMasterclassAudio?.paused) drawConcept(canvas.getContext('2d'), currentMC.mc, currentMC.step, currentMC.progress, window.simTime);
        });
        document.getElementById('slider-q2')?.addEventListener('input', (e) => { 
            window.sandboxParams.q2 = parseFloat(e.target.value); 
            document.getElementById('val-q2').innerText = formatQ(window.sandboxParams.q2); 
            if(currentMC && window.activeMasterclassAudio?.paused) drawConcept(canvas.getContext('2d'), currentMC.mc, currentMC.step, currentMC.progress, window.simTime);
        });
        document.getElementById('slider-r')?.addEventListener('input', (e) => { 
            window.sandboxParams.r = parseFloat(e.target.value); 
            document.getElementById('val-r').innerText = window.sandboxParams.r.toFixed(1) + 'x'; 
            if(currentMC && window.activeMasterclassAudio?.paused) drawConcept(canvas.getContext('2d'), currentMC.mc, currentMC.step, currentMC.progress, window.simTime);
        });
        document.getElementById('slider-e')?.addEventListener('input', (e) => { 
            window.sandboxParams.e = parseFloat(e.target.value); 
            document.getElementById('val-e').innerText = window.sandboxParams.e.toFixed(1) + 'x'; 
            if(currentMC && window.activeMasterclassAudio?.paused) drawConcept(canvas.getContext('2d'), currentMC.mc, currentMC.step, currentMC.progress, window.simTime);
        });

        return hasSliders;
    };

    playPauseBtn?.addEventListener('click', () => {
        if (window.activeMasterclassAudio) {
            if (window.activeMasterclassAudio.paused) {
                window.activeMasterclassAudio.play();
                playPauseBtn.innerHTML = '⏸';
                if(sandboxUI) { sandboxUI.classList.remove('active'); sandboxUI.style.display = 'none'; }
                canvas.style.cursor = 'default';
                
                window.sandboxParams.q = 1.0; window.sandboxParams.q1 = 1.0; window.sandboxParams.q2 = 1.0; 
                window.sandboxParams.r = 1.0; window.sandboxParams.e = 1.0;
            } else {
                window.activeMasterclassAudio.pause();
                playPauseBtn.innerHTML = '▶';
                
                if (currentMC && window.populateSandbox(currentMC.step)) {
                    if(sandboxUI) { sandboxUI.style.display = 'block'; setTimeout(() => sandboxUI.classList.add('active'), 10); }
                    canvas.style.cursor = window.sandboxParams.is3D ? 'grab' : 'default'; 
                }
            }
        }
    });

    document.addEventListener('keydown', (e) => {
        const modal = document.getElementById('new-masterclass-theater');
        if (modal && modal.style.display !== 'none' && document.activeElement.tagName !== 'INPUT') {
            if (e.code === 'Space') {
                e.preventDefault(); 
                playPauseBtn?.click();
            }
        }
    });

    slider?.addEventListener('mousedown', () => window.isDraggingTimeline = true);
    slider?.addEventListener('touchstart', () => window.isDraggingTimeline = true);
    slider?.addEventListener('mouseup', () => window.isDraggingTimeline = false);
    slider?.addEventListener('touchend', () => window.isDraggingTimeline = false);

    slider?.addEventListener('input', (e) => {
        if(currentMC) {
            currentMC.progress = parseFloat(e.target.value);
            if (window.activeMasterclassAudio && !isNaN(window.activeMasterclassAudio.duration)) {
                window.activeMasterclassAudio.currentTime = currentMC.progress * window.activeMasterclassAudio.duration;
            }
            let percentage = (currentMC.progress * 100) + '%';
            slider.style.background = `linear-gradient(to right, #38BDF8 ${percentage}, rgba(255, 255, 255, 0.2) ${percentage})`;
            if(window.activeMasterclassAudio?.paused) {
                const canvas = document.getElementById('new-masterclass-canvas');
                if(canvas) drawConcept(canvas.getContext('2d'), currentMC.mc, currentMC.step, currentMC.progress, window.simTime);
            }
        }
    });
} 

const MASTERCLASSES = [
    {
        id: 1, cat: 'Electrostatics', title: 'Electric Field Detective', color: '#38BDF8',
        steps: [
            ['Single Positive Charge', "Let's become Electric Field Detectives! A single positive charge creates a radial force, pushing positive test charges directly away.", 'Radially outward'],
            ['The Negative Flip', 'When flipped to a negative charge, field lines move inward. Positive OUT, Negative IN.', 'Field inversion'],
            ['Two Like Charges (+ +)', 'Like charges repel! The lines push away from each other, creating an empty Null Point in the middle where the field is zero.', 'Repulsion null-point'],
            ['Electric Dipole (+ -)', 'Opposite charges attract! The field lines act as invisible bridges pointing from the positive charge to the negative charge.', 'Dipole bridges'],
            ['Dipole Moment (p)', 'When brought close together, they form a Dipole. The dipole moment vector always points from Negative to Positive.', 'Vector p'],
            ['Torque & Alignment', 'When placed in a uniform external field, opposite forces create a twisting motion (Torque) that perfectly aligns the dipole.', 'External field'],
            ['Electric Flux (Φ)', 'Discover how field lines pass through surfaces, why the Area Vector points perpendicular, and how angle θ controls flux.', 'Area Vector & Net'],
            ['Gauss’s Law (∮E·dA)', 'The total flux through any closed surface depends purely on the enclosed charge (Q_enc / ε₀), completely independent of the surface shape.', 'Enclosed Charge'],
            ['Faraday Shielding & Curvature', 'Explore surface charge density (σ ∝ 1/R), boundary conditions (Et = 0, En = σ/ε₀), and why metal cavities create zero-field safe zones.', 'Advanced Conductors'],
            ['Gauss’s Law Applications', 'Derive the electric fields for Spherical (1/r²), Cylindrical (1/r), and Planar (constant) symmetries using powerful 3D Gaussian surfaces.', 'Symmetry Engine']
        ]
    },
    {
        id: 2, cat: 'Electrostatics', title: 'Potential Landscape', color: '#818CF8',
        steps: [
            ['Equipotential Rings', 'Rings around a charge represent areas of equal energy. No work is done moving along a ring.', 'Concentric circles'],
            ['Voltage Gradient', 'Moving across rings requires work. The closer the rings, the steeper the electric field.', 'E = -dV/dr'],
            ['Two Charges Mapping', 'When two charges interact, their equipotential landscapes merge into peaks and valleys.', 'Topographical view']
        ]
    },
    {
        id: 3, cat: 'Electrostatics', title: 'Capacitor Lab', color: '#10B981',
        steps: [
            ['Parallel Plates', 'Two metal plates store opposite charges, creating a uniform electric field in the center.', 'Uniform field'],
            ['Plate Area (A)', 'Increasing the surface area allows more charge to be stored at the same voltage.', 'C ∝ A'],
            ['Dielectric Insertion', 'Inserting an insulator reduces the internal field, massively boosting charge capacity.', 'C = εA/d']
        ]
    }
];

let currentMC = null;
let animFrame = null;
let renderQueue = []; 

const clearCanvas = (ctx, w, h) => { ctx.fillStyle = '#070D19'; ctx.fillRect(0, 0, w, h); };
const drawGrid = (ctx, w, h) => {
    ctx.strokeStyle = 'rgba(255,255,255,0.03)'; ctx.lineWidth = 1;
    for(let x=0; x<w; x+=40) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,h); ctx.stroke(); }
    for(let y=0; y<h; y+=40) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(w,y); ctx.stroke(); }
};
const text = (ctx, str, x, y, size, color, align='center') => {
    ctx.fillStyle = color; ctx.font = `bold ${size}px "Plus Jakarta Sans", sans-serif`; 
    ctx.textAlign = align; ctx.fillText(str, x, y);
};

function startEngine() {
    if(animFrame) cancelAnimationFrame(animFrame);
    
    window.simTime = window.simTime || 0;
    let lastTime = Date.now();
    
    const loop = () => {
        if(!currentMC || !currentMC.playing) {
            lastTime = Date.now(); 
            animFrame = requestAnimationFrame(loop);
            return;
        }
        
        let now = Date.now();
        let dt = Math.min(now - lastTime, 50); 
        lastTime = now;
        window.simTime += dt; 
        
        let isPaused = false;
        if (window.activeMasterclassAudio) isPaused = window.activeMasterclassAudio.paused;
        else if (window.speechSynthesis) isPaused = window.speechSynthesis.paused && !window.speechSynthesis.speaking;

        if (!isPaused) {
            if (window.activeMasterclassAudio && !isNaN(window.activeMasterclassAudio.duration)) {
                let audioProg = window.activeMasterclassAudio.currentTime / window.activeMasterclassAudio.duration;
                if (Math.abs(currentMC.progress - audioProg) > 0.01) {
                    currentMC.progress = audioProg;
                } else {
                    currentMC.progress += (dt / (window.activeMasterclassAudio.duration * 1000));
                }
            } else {
                currentMC.progress = Math.min(1, currentMC.progress + 0.002);
            }
        }

        if (!isPaused && !window.isDraggingOrbit && window.sandboxParams.is3D) {
            window.sandboxParams.pan += dt * 0.0003;
        }

        const slider = document.getElementById('timeline-slider');
        if (slider && !window.isDraggingTimeline) {
            slider.value = currentMC.progress;
            let percentage = (currentMC.progress * 100) + '%';
            slider.style.background = `linear-gradient(to right, #38BDF8 ${percentage}, rgba(255, 255, 255, 0.2) ${percentage})`;
            
            const timeDisplay = document.getElementById('mc-time-display');
            if (timeDisplay && window.activeMasterclassAudio && !isNaN(window.activeMasterclassAudio.duration)) {
                let cur = window.activeMasterclassAudio.currentTime;
                let tot = window.activeMasterclassAudio.duration;
                let cM = Math.floor(cur / 60), cS = Math.floor(cur % 60).toString().padStart(2, '0');
                let tM = Math.floor(tot / 60), tS = Math.floor(tot % 60).toString().padStart(2, '0');
                timeDisplay.textContent = `${cM}:${cS} / ${tM}:${tS}`;
            }
        }

        const canvas = document.getElementById('new-masterclass-canvas');
        if(canvas) {
            drawConcept(canvas.getContext('2d'), currentMC.mc, currentMC.step, currentMC.progress, window.simTime);
        }
        
        animFrame = requestAnimationFrame(loop);
    };
    animFrame = requestAnimationFrame(loop);
}

function updateStepUI(index) {
    currentMC.step = Math.max(0, Math.min(index, currentMC.mc.steps.length - 1));
    currentMC.progress = 0;
    document.getElementById('new-masterclass-progress').textContent = `Step ${currentMC.step + 1} of ${currentMC.mc.steps.length}`;
    document.getElementById('new-masterclass-description').textContent = currentMC.mc.steps[currentMC.step][1];
    
    document.querySelectorAll('.masterclass-step-btn').forEach((btn, idx) => {
        btn.classList.toggle('active', idx === currentMC.step);
    });
}

function playStep(index) {
    if(!currentMC) return;
    updateStepUI(index);
    currentMC.playing = true;
    window.simTime = 0; 
    
    const sandboxUI = document.getElementById('sandbox-controls');
    if (sandboxUI) { sandboxUI.classList.remove('active'); sandboxUI.style.display = 'none'; }
    
    window.sandboxParams = { q: 1.0, r: 1.0, e: 1.0, pan: -0.3, tilt: 0.2, is3D: window.sandboxParams?.is3D !== false };
    
    const canvas = document.getElementById('new-masterclass-canvas');
    if (canvas) canvas.style.cursor = 'default';
    
    const playBtn = document.getElementById('mc-play-pause-btn');
    if (playBtn) playBtn.innerHTML = '⏸';
    
    if(window.activeMasterclassAudio) {
        window.activeMasterclassAudio.pause();
        window.activeMasterclassAudio.currentTime = 0;
    }
    if(window.speechSynthesis) window.speechSynthesis.cancel();

    startEngine();

    const gender = document.getElementById('new-masterclass-voice')?.value || 'female';
    const audioSrc = getAudioPath(currentMC.mc.id, gender, currentMC.step);
    
    window.activeMasterclassAudio = new Audio(audioSrc);
    
    let finished = false;
    const advance = () => {
        if (finished) return;
        finished = true;
        document.getElementById('new-masterclass-dot').classList.remove('speaking');
        if (currentMC.step < currentMC.mc.steps.length - 1) {
            setTimeout(() => playStep(currentMC.step + 1), 1200);
        } else {
            currentMC.playing = false;
            document.getElementById('new-masterclass-start').innerHTML = '↻ Replay Class';
            if (window.awardXP) window.awardXP(15, 'Masterclass completed!'); // ⭐ v2.4
        }
    };

    window.activeMasterclassAudio.onplay = () => document.getElementById('new-masterclass-dot').classList.add('speaking');
    window.activeMasterclassAudio.onended = advance;
    window.activeMasterclassAudio.onerror = () => {
        if('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(currentMC.mc.steps[currentMC.step][1]);
            utterance.rate = 0.95;
            const voices = window.speechSynthesis.getVoices();
            const preferred = voices.find(v => v.lang.includes('IN') || v.name.includes('India'));
            if(preferred) utterance.voice = preferred;

            utterance.onstart = () => document.getElementById('new-masterclass-dot').classList.add('speaking');
            utterance.onend = advance;
            utterance.onerror = advance;
            window.speechSynthesis.speak(utterance);
        } else {
            setTimeout(advance, 4000);
        }
    };

    window.activeMasterclassAudio.play().catch(() => window.activeMasterclassAudio.onerror());
}

window.openNewMasterclassTheater = function(id) {
    const mc = MASTERCLASSES.find(m => m.id === Number(id));
    if(!mc) return;
    
    currentMC = { mc, step: 0, progress: 0, playing: false };
    const modal = document.getElementById('new-masterclass-theater');
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';

    document.getElementById('new-masterclass-title').textContent = mc.title;
    document.getElementById('new-masterclass-category').textContent = mc.cat;
    document.getElementById('new-masterclass-start').innerHTML = '🧑‍🏫 Start Class';
    
    const stepsDiv = document.getElementById('new-masterclass-steps');
    stepsDiv.innerHTML = mc.steps.map((s, i) => 
        `<button class="masterclass-step-btn" data-step="${i}"><span>${i+1}</span><div><strong>${s[0]}</strong><small>${s[2]}</small></div></button>`
    ).join('');
    
    stepsDiv.querySelectorAll('.masterclass-step-btn').forEach(btn => btn.addEventListener('click', () => playStep(Number(btn.dataset.step))));

    updateStepUI(0);
    const ctx = document.getElementById('new-masterclass-canvas').getContext('2d');
    drawConcept(ctx, mc, 0, 0, 0); 
};

window.closeNewMasterclassTheater = function() {
    if(animFrame) cancelAnimationFrame(animFrame);
    if('speechSynthesis' in window) window.speechSynthesis.cancel();
    if(window.activeMasterclassAudio) {
        window.activeMasterclassAudio.pause();
        window.activeMasterclassAudio.currentTime = 0;
    }
    currentMC = null;
    
    const sandboxUI = document.getElementById('sandbox-controls');
    if (sandboxUI) { sandboxUI.classList.remove('active'); sandboxUI.style.display = 'none'; }
    
    document.getElementById('new-masterclass-theater').style.display = 'none';
    document.body.style.overflow = 'auto';
};

// =====================================================================
// 5. MASTER DRAWING LOGIC (With Volumetric 3D Fields & Z-Sorting)
// =====================================================================
function drawConcept(ctx, mc, step, prog, simTime) {
    clearCanvas(ctx, 900, 500);
    drawGrid(ctx, 900, 500);
    const cx = 450, cy = 250;

    let sbQ = (window.sandboxParams && window.sandboxParams.q !== undefined) ? window.sandboxParams.q : 1.0;
    let sbQ1 = (window.sandboxParams && window.sandboxParams.q1 !== undefined) ? window.sandboxParams.q1 : 1.0;
    let sbQ2 = (window.sandboxParams && window.sandboxParams.q2 !== undefined) ? window.sandboxParams.q2 : 1.0;
    let sbR = (window.sandboxParams && window.sandboxParams.r !== undefined) ? window.sandboxParams.r : 1.0;
    let sbE = (window.sandboxParams && window.sandboxParams.e !== undefined) ? window.sandboxParams.e : 1.0;
    let is3DView = (window.sandboxParams && window.sandboxParams.is3D !== undefined) ? window.sandboxParams.is3D : true;
    
    let activePan = is3DView ? window.sandboxParams.pan : 0;
    let activeTilt = is3DView ? window.sandboxParams.tilt : 0;
    
    let chargeColor = sbQ >= 0 ? '#F43F5E' : '#0EA5E9';
    let fieldColor = sbQ >= 0 ? '#38BDF8' : '#FBBF24';
    let fieldDir = sbQ >= 0 ? 1 : -1;
    
    let renderQueue = [];

    function get3D(lx, ly, lz, offsetX = cx, offsetY = cy) {
        let px = lx * Math.cos(activePan) - lz * Math.sin(activePan);
        let pz = lx * Math.sin(activePan) + lz * Math.cos(activePan);
        let py = ly * Math.cos(activeTilt) - pz * Math.sin(activeTilt);
        let finalZ = ly * Math.sin(activeTilt) + pz * Math.cos(activeTilt);
        return { x: offsetX + px, y: offsetY + py, z: finalZ };
    }

    function render3DScene(globalAlpha) {
        renderQueue.sort((a, b) => b.z - a.z).forEach(item => item.draw(globalAlpha));
        renderQueue = [];
    }

    const drawCharge = (ctx, x, y, sign, color) => {
        ctx.save(); ctx.shadowColor = color; ctx.shadowBlur = 25; ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = '#FFF'; ctx.font = 'bold 24px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(sign, x, y + 2); ctx.restore();
    };

    const drawCharge3D = (ctx, x, y, z, sign, color, forceScale=1, alphaMult=1) => {
        let p = get3D(x - cx, y - cy, z);
        let visualScale = Math.max(0.4, forceScale);
        let scale = Math.max(0.2, (1 + (p.z / 600))) * sbR * visualScale; 
        
        renderQueue.push({
            z: p.z,
            draw: (globalAlpha) => {
                ctx.save(); ctx.globalAlpha = globalAlpha * alphaMult;
                ctx.shadowColor = color; ctx.shadowBlur = 25 * scale; ctx.fillStyle = color;
                ctx.beginPath(); ctx.arc(p.x, p.y, 20 * scale, 0, Math.PI*2); ctx.fill();
                
                let fontSize = Math.max(12, 24 * scale);
                ctx.fillStyle = '#FFF'; ctx.font = `bold ${fontSize}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                ctx.fillText(sign, p.x, p.y + 2*scale); ctx.restore();
            }
        });
    };

    function queuePolygon(pts, fillStyle, strokeStyle, lineWidth) {
        let avgZ = pts.reduce((sum, p) => sum + p.z, 0) / pts.length;
        renderQueue.push({
            z: avgZ,
            draw: (globalAlpha) => {
                let alpha = Math.max(0.1, Math.min(1, 1 - (avgZ / 300))); 
                ctx.save(); ctx.globalAlpha = globalAlpha * alpha;
                ctx.beginPath();
                pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
                ctx.closePath();
                if (fillStyle) { ctx.fillStyle = fillStyle; ctx.fill(); }
                if (strokeStyle) { ctx.strokeStyle = strokeStyle; ctx.lineWidth = lineWidth; ctx.stroke(); }
                ctx.restore();
            }
        });
    }

    function queueLine(p1, p2, color, width, isDashed = false) {
        let avgZ = (p1.z + p2.z) / 2;
        renderQueue.push({
            z: avgZ,
            draw: (globalAlpha) => {
                let alpha = Math.max(0.1, Math.min(1, 1 - (avgZ / 200)));
                ctx.save(); ctx.globalAlpha = globalAlpha * alpha;
                ctx.strokeStyle = color; ctx.lineWidth = width;
                if (isDashed) ctx.setLineDash([4, 4]);
                ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
                ctx.restore();
            }
        });
    }

    function queueVector(p1, p2, color, dirMult = 1, label = "") {
        let avgZ = (p1.z + p2.z) / 2;
        renderQueue.push({
            z: avgZ - 10, 
            draw: (globalAlpha) => {
                let alpha = Math.max(0.25, Math.min(1, 1 - (avgZ / 150)));
                ctx.save(); ctx.globalAlpha = globalAlpha * alpha;
                let x1 = p1.x, y1 = p1.y, x2 = p2.x, y2 = p2.y;
                if (dirMult < 0) { x1 = p2.x; y1 = p2.y; x2 = p1.x; y2 = p1.y; } 
                let angle = Math.atan2(y2 - y1, x2 - x1);
                ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 2.5;
                ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
                ctx.beginPath(); ctx.moveTo(x2, y2);
                ctx.lineTo(x2 - 10 * Math.cos(angle - Math.PI/6), y2 - 10 * Math.sin(angle - Math.PI/6));
                ctx.lineTo(x2 - 5 * Math.cos(angle), y2 - 5 * Math.sin(angle));
                ctx.lineTo(x2 - 10 * Math.cos(angle + Math.PI/6), y2 - 10 * Math.sin(angle + Math.PI/6));
                ctx.closePath(); ctx.fill();
                if (label && alpha > 0.6) {
                    ctx.fillStyle = color; ctx.font = 'bold 16px monospace'; ctx.fillText(label, x2 + 10 * Math.cos(angle), y2 + 10 * Math.sin(angle));
                }
                ctx.restore();
            }
        });
    }

    function drawMathText(ctx, text, x, y, align = 'left') {
        let parts = text.split(/(_{.*?})/g);
        let baseFont = ctx.font;
        let fontSize = parseInt(baseFont.match(/(\d+)(px|pt)/)?.[1] || 24);
        let subFont = baseFont.replace(/\d+(px|pt)/, Math.round(fontSize * 0.65) + '$1');
        let totalWidth = 0;
        if (align === 'center') {
            parts.forEach(p => { ctx.font = p.startsWith('_{') ? subFont : baseFont; totalWidth += ctx.measureText(p.replace(/[{}_]/g, '')).width; });
        }
        let currentX = align === 'center' ? x - totalWidth / 2 : x;
        parts.forEach(part => {
            if (part.startsWith('_{')) {
                let subText = part.substring(2, part.length - 1);
                ctx.font = subFont; ctx.fillText(subText, currentX, y + fontSize * 0.25); currentX += ctx.measureText(subText).width;
            } else {
                ctx.font = baseFont; ctx.fillText(part, currentX, y); currentX += ctx.measureText(part).width;
            }
        });
        ctx.font = baseFont; 
    }

    function drawCascadingMath(ctx, lines, startX, startY, progress, activeIndex) {
        ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; 
        lines.forEach((item, i) => {
            let lineProg = Math.max(0, Math.min(1, (progress - (i/lines.length)) * lines.length * 2)); 
            if (lineProg > 0) {
                ctx.save(); ctx.globalAlpha = lineProg;
                let slideX = startX + (1 - Math.pow(lineProg, 3)) * -30;
                let isActive = (i === activeIndex) || (item.highlight && lineProg > 0.8);
                if (isActive) {
                    ctx.fillStyle = item.highlight ? 'rgba(251, 191, 36, 0.15)' : 'rgba(56, 189, 248, 0.15)';
                    ctx.beginPath(); ctx.roundRect(slideX - 20, startY + i * 65 - 45, 520, 65, 12); ctx.fill();
                    ctx.fillStyle = item.highlight ? '#FBBF24' : '#38BDF8';
                    ctx.beginPath(); ctx.roundRect(slideX - 20, startY + i * 65 - 45, 6, 65, 6); ctx.fill();
                }
                let tCol = item.highlight ? "#FBBF24" : (isActive ? "#FFFFFF" : "#64748B");
                if(item.isTitle) tCol = item.color;
                ctx.font = `bold ${item.isTitle ? 36 : 28}px ${item.isTitle ? 'sans-serif' : 'monospace'}`;
                ctx.fillStyle = tCol;
                drawMathText(ctx, item.text, slideX, startY + i * 65, 'left');
                ctx.restore();
            }
        });
    }

    // 🌟 ENHANCED 3D FIELD TRACER (Prevents Tornado Tangling) 🌟
    function computeFieldLines3D(charges, is3D, maxLinesLimit = null) {
        const lines = [];
        const stepSize = 4; 
        const maxSteps = 250; 

        charges.forEach(ch => {
            const isPos = ch.q > 0;
            let baseLines = Math.max(12, Math.min(48, Math.floor(24 * Math.abs(ch.q)))); 
            if (maxLinesLimit) baseLines = Math.min(baseLines, maxLinesLimit);
            if (baseLines === 0) return;
            
            if (!is3D) baseLines = Math.min(baseLines, 20); 

            let goldenRatio = (1 + Math.sqrt(5)) / 2;

            for (let i = 0; i < baseLines; i++) {
                let px, py, pz = 0;
                
                if (is3D) {
                    let t = (i + 0.5) / baseLines;
                    let phi = Math.acos(1 - 2 * t);
                    let theta = 2 * Math.PI * i / goldenRatio;
                    px = ch.x + 15 * Math.sin(phi) * Math.cos(theta);
                    py = ch.y + 15 * Math.sin(phi) * Math.sin(theta);
                    pz = (ch.z || 0) + 15 * Math.cos(phi);
                } else {
                    let angle = ((i + 0.5) / baseLines) * Math.PI * 2;
                    px = ch.x + 15 * Math.cos(angle);
                    py = ch.y + 15 * Math.sin(angle);
                    pz = 0;
                }

                let pts = [{x: px, y: py, z: pz}];
                let hitOpposite = false;

                for (let step = 0; step < maxSteps; step++) {
                    let Ex = 0, Ey = 0, Ez = 0;
                    for (let c of charges) {
                        let dx = px - c.x, dy = py - c.y, dz = pz - (c.z || 0);
                        let r2 = dx*dx + dy*dy + dz*dz;
                        if (r2 < 1) r2 = 1;
                        let E = c.q / r2; 
                        let r = Math.sqrt(r2);
                        Ex += E * (dx / r); Ey += E * (dy / r); Ez += E * (dz / r);
                    }

                    let Emag = Math.sqrt(Ex*Ex + Ey*Ey + Ez*Ez);
                    if (Emag < 1e-7) break; 

                    let dir = isPos ? 1 : -1;
                    px += dir * (Ex / Emag) * stepSize;
                    py += dir * (Ey / Emag) * stepSize;
                    pz += dir * (Ez / Emag) * stepSize;
                    pts.push({x: px, y: py, z: pz});

                    if (Math.abs(px - ch.x) > 800 || Math.abs(py - ch.y) > 600 || Math.abs(pz) > 800) break;

                    let hitRadius = 25;
                    for (let c of charges) {
                        if ((isPos && c.q < 0) || (!isPos && c.q > 0)) {
                            if (Math.hypot(px - c.x, py - c.y, pz - (c.z || 0)) < hitRadius) {
                                hitOpposite = true;
                                pts.push({x: c.x, y: c.y, z: c.z || 0}); 
                                break;
                            }
                        }
                    }
                    if (hitOpposite) break;
                }

                if (!isPos && hitOpposite) continue; 
                if (!isPos) pts.reverse(); 
                lines.push({pts, color: isPos ? '#F43F5E' : '#0EA5E9'});
            }
        });
        return lines;
    }

    function renderPhysicsTraces3D(ctx, lines, lineProg) {
        lines.forEach((line, index) => {
            const delay = (index % 15) * 0.03;
            const q = Math.max(0, Math.min(1, (lineProg - delay) / (1 - delay)));
            if (q <= 0) return;

            const pts = line.pts;
            const endIdx = Math.floor((pts.length - 1) * q);
            if(endIdx < 1) return;

            let linePts3D = [];
            for(let i=0; i<=endIdx; i++) {
                linePts3D.push(get3D(pts[i].x - cx, pts[i].y - cy, pts[i].z));
            }

            let avgZ = linePts3D[Math.floor(linePts3D.length/2)].z;
            
            renderQueue.push({
                z: avgZ,
                draw: (globalAlpha) => {
                    ctx.save();
                    let alpha = Math.max(0.05, Math.min(1, 1 - (avgZ / 250)));
                    ctx.globalAlpha = globalAlpha * alpha;
                    ctx.strokeStyle = line.color; ctx.lineWidth = is3DView ? 2.0 : 2.5; ctx.lineCap = 'round';
                    ctx.shadowColor = line.color; ctx.shadowBlur = 5;
                    
                    ctx.beginPath();
                    ctx.moveTo(linePts3D[0].x, linePts3D[0].y);
                    for(let i=1; i<=endIdx; i+= (is3DView ? 2 : 1)) { 
                        ctx.lineTo(linePts3D[i].x, linePts3D[i].y);
                    }
                    ctx.stroke();

                    let timeBase = simTime / 2000;
                    for (let d = 0; d < 3; d++) {
                        let offset = (timeBase + (d * 0.333)) % 1;
                        if (line.color === '#0EA5E9') offset = 1 - offset;
                        
                        let targetIdx = Math.floor(offset * (linePts3D.length - 1));
                        
                        if (targetIdx < linePts3D.length) {
                            let pt = linePts3D[targetIdx];
                            let edgeAlpha = offset < 0.15 ? offset / 0.15 : (offset > 0.85 ? (1 - offset) / 0.15 : 1);
                            ctx.save();
                            ctx.globalAlpha = globalAlpha * alpha * edgeAlpha * q;
                            ctx.fillStyle = '#FFFFFF'; ctx.shadowColor = '#FFFFFF'; ctx.shadowBlur = 8;
                            ctx.beginPath(); ctx.arc(pt.x, pt.y, 2.5 * sbR, 0, Math.PI * 2); ctx.fill();
                            ctx.restore();
                        }
                    }

                    const drawArrowAt = (idx) => {
                        if(idx < 1 || idx >= linePts3D.length) return;
                        const pt1 = linePts3D[idx-1], pt2 = linePts3D[idx];
                        if(Math.hypot(pt2.x - linePts3D[0].x, pt2.y - linePts3D[0].y) < 30) return;
                        if(Math.hypot(pt2.x - linePts3D[linePts3D.length-1].x, pt2.y - linePts3D[linePts3D.length-1].y) < 30) return;

                        const angle = Math.atan2(pt2.y - pt1.y, pt2.x - pt1.x);
                        ctx.save(); ctx.translate(pt2.x, pt2.y); ctx.rotate(angle);
                        ctx.fillStyle = '#FFF'; ctx.strokeStyle = line.color; ctx.lineWidth = 1.5;
                        ctx.beginPath(); ctx.moveTo(7, 0); ctx.lineTo(-5, -5); ctx.lineTo(-2, 0); ctx.lineTo(-5, 5); ctx.closePath();
                        ctx.fill(); ctx.stroke(); ctx.restore();
                    };

                    const numArrows = Math.floor(pts.length / 40);
                    for(let i=1; i<=numArrows; i++) {
                        let targetIdx = i * 40;
                        if(endIdx >= targetIdx) drawArrowAt(targetIdx);
                    }
                    if (q > 0.05 && q < 0.98 && endIdx > 2) drawArrowAt(endIdx-1);
                    ctx.restore();
                }
            });
        });
    }

    if (mc.id === 1) { 
        let charges = [];
        const posColor = '#F43F5E', negColor = '#0EA5E9';

        if (step === 0) { 
            charges = [];
            
            if (prog > 0.10) {
                charges = [{x: cx, y: cy, z:0, q: sbQ}];
                if (sbQ !== 0) {
                    let fadeAlpha = Math.min(1, (prog - 0.10) / 0.05);
                    drawCharge3D(ctx, cx, cy, 0, sbQ >= 0 ? '+' : '−', chargeColor, Math.abs(sbQ), fadeAlpha);
                }
            }

            let customLineProg = Math.max(0, Math.min(1, (prog - 0.25) / 0.30)); 
            if (customLineProg > 0 && sbQ !== 0) {
                let dynamicLines = computeFieldLines3D(charges, is3DView);
                renderPhysicsTraces3D(ctx, dynamicLines, customLineProg);
            }

            if (prog > 0.15 && prog < 0.45) {
                let testX = cx + 55; 
                let testY = cy - 35;
                
                if (prog > 0.25) {
                    let flyProg = (prog - 0.25) / 0.15; 
                    let dist = Math.pow(flyProg, 2) * 600; 
                    let pushDir = sbQ >= 0 ? 1 : -1;
                    testX += pushDir * dist * Math.cos(-Math.PI/6);
                    testY += pushDir * dist * Math.sin(-Math.PI/6);
                }

                let alpha = prog < 0.18 ? (prog - 0.15)/0.03 : (prog > 0.40 ? 1 - (prog - 0.40)/0.05 : 1);
                let pt = get3D(testX - cx, testY - cy, 0);
                renderQueue.push({
                    z: pt.z,
                    draw: (gAlpha) => {
                        ctx.save(); ctx.globalAlpha = gAlpha * alpha;
                        ctx.shadowColor = '#FFF'; ctx.shadowBlur = 10;
                        ctx.fillStyle = '#FFF';
                        ctx.beginPath(); ctx.arc(pt.x, pt.y, 8 * sbR, 0, Math.PI*2); ctx.fill();
                        ctx.fillStyle = '#F43F5E'; ctx.font = `bold ${14 * sbR}px sans-serif`; 
                        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                        ctx.fillText('+', pt.x, pt.y + 1);
                        ctx.restore();
                    }
                });
            }

            render3DScene(1.0);

            let currentSubtitle = "";
            if (prog >= 0.0 && prog < 0.18) currentSubtitle = "Let's become Electric Field Detectives!";
            else if (prog >= 0.18 && prog < 0.35) currentSubtitle = "A single positive charge creates a radial force.";
            else if (prog >= 0.35 && prog < 0.55) currentSubtitle = "Watch the positive test charge get pushed away!";
            else if (prog >= 0.55 && prog < 0.80) currentSubtitle = "Field lines spread outward, pointing away from positive.";
            else if (prog >= 0.80) currentSubtitle = "The direction of E equals the direction of force!";
            
            drawCinematicSubtitle(ctx, currentSubtitle, [], prog);
            return; 
        }

        if (step === 1) {
            let isPositivePhase = prog < 0.16;
            let isSplitPhase = prog >= 0.65;
            let isTeaserPhase = prog >= 0.85;

            if (prog > 0.65) {
                let dimProg = Math.min(1, (prog - 0.65) / 0.05);
                ctx.save(); ctx.globalAlpha = dimProg * 0.85; ctx.fillStyle = '#070D19'; ctx.fillRect(0, 0, 900, 500); ctx.restore();
            }

            if (!isSplitPhase) {
                charges = [];
                let actualQ = isPositivePhase ? Math.abs(sbQ) : -Math.abs(sbQ);
                if (sbQ === 0) actualQ = 0; 
                
                charges = [{x: cx, y: cy, z: 0, q: actualQ}];
                
                if (actualQ !== 0 && prog > 0.02) {
                    let fadeAlpha = Math.min(1, (prog - 0.02) / 0.05);
                    drawCharge3D(ctx, cx, cy, 0, actualQ >= 0 ? '+' : '−', actualQ >= 0 ? '#F43F5E' : '#0EA5E9', Math.abs(actualQ), fadeAlpha);
                }

                let lineProg = 0;
                if (isPositivePhase) {
                    if (prog > 0.02) lineProg = Math.min(1, (prog - 0.02) / 0.05);
                    if (prog > 0.10) lineProg = 1 - ((prog - 0.10) / 0.06);
                } else {
                    lineProg = Math.min(1, (prog - 0.16) / 0.10);
                }

                if (lineProg > 0 && actualQ !== 0) {
                    let lines = computeFieldLines3D(charges, is3DView);
                    renderPhysicsTraces3D(ctx, lines, lineProg);
                }

                if (prog > 0.40 && prog < 0.65) {
                    let startX = cx + 280, startY = cy - 160;
                    if (prog > 0.52) {
                        let pullProg = Math.min(1, (prog - 0.52) / 0.10); 
                        let pullDir = actualQ < 0 ? 1 : -1; 
                        startX = (cx + 280) + pullDir * (cx - (cx + 280)) * Math.pow(pullProg, 2);
                        startY = (cy - 160) + pullDir * (cy - (cy - 160)) * Math.pow(pullProg, 2);
                    }

                    let alpha = prog < 0.43 ? (prog - 0.40)/0.03 : (prog > 0.62 ? 1 - (prog - 0.62)/0.03 : 1);
                    let pt = get3D(startX - cx, startY - cy, 0);
                    renderQueue.push({ z: pt.z, draw: (gAlpha) => {
                        ctx.save(); ctx.globalAlpha = gAlpha * alpha;
                        ctx.shadowColor = '#FFF'; ctx.shadowBlur = 10; ctx.fillStyle = '#FFF';
                        ctx.beginPath(); ctx.arc(pt.x, pt.y, 8 * sbR, 0, Math.PI*2); ctx.fill();
                        ctx.fillStyle = '#F43F5E'; ctx.font = `bold ${14 * sbR}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('+', pt.x, pt.y + 1);
                        ctx.restore();
                    }});
                }
                render3DScene(1.0); 
            }

            if (isSplitPhase) {
                let teaserProg = isTeaserPhase ? Math.min(1, (prog - 0.85) / 0.15) : 0;
                let splitProg = Math.min(1, (prog - 0.65) / 0.08); 
                let topScale = 1 - (0.35 * teaserProg); 
                let topYOffset = -60 * teaserProg;      
                let leftX = cx - (220 * splitProg);
                let rightX = cx + (220 * splitProg);
                let splitY = cy + topYOffset; 

                let oldPan = activePan, oldTilt = activeTilt;
                activePan = 0; activeTilt = 0;

                ctx.save(); ctx.globalAlpha = splitProg;

                ctx.save(); ctx.beginPath(); ctx.rect(0, 0, cx, 500); ctx.clip(); 
                ctx.translate(leftX, splitY); ctx.scale(topScale, topScale); ctx.translate(-leftX, -splitY);
                let splitPosLines = computeFieldLines3D([{x: leftX, y: splitY, z: 0, q: 1}], false);
                renderPhysicsTraces3D(ctx, splitPosLines, splitProg); 
                drawCharge3D(ctx, leftX, splitY, 0, '+', '#F43F5E', 1, 1);
                render3DScene(1.0); 
                text(ctx, 'POSITIVE', leftX, splitY - 110, 18, '#F43F5E'); text(ctx, 'FIELD OUT', leftX, splitY - 85, 24, '#F43F5E');
                ctx.restore();

                ctx.save(); ctx.beginPath(); ctx.rect(cx, 0, cx, 500); ctx.clip(); 
                ctx.translate(rightX, splitY); ctx.scale(topScale, topScale); ctx.translate(-rightX, -splitY);
                let splitNegLines = computeFieldLines3D([{x: rightX, y: splitY, z:0, q: -1}], false);
                renderPhysicsTraces3D(ctx, splitNegLines, splitProg);
                drawCharge3D(ctx, rightX, splitY, 0, '−', '#0EA5E9', 1, 1);
                render3DScene(1.0); 
                text(ctx, 'NEGATIVE', rightX, splitY - 110, 18, '#0EA5E9'); text(ctx, 'FIELD IN', rightX, splitY - 85, 24, '#0EA5E9');
                ctx.restore();
                
                if (isTeaserPhase) {
                    ctx.save(); ctx.globalAlpha = teaserProg;
                    let boxW = 550, boxH = 220, boxX = cx - boxW/2, boxY = 265; 
                    
                    ctx.shadowColor = 'rgba(251, 191, 36, 0.6)'; ctx.shadowBlur = 20;
                    ctx.strokeStyle = 'rgba(251, 191, 36, 0.9)'; ctx.lineWidth = 2.5; ctx.fillStyle = '#060B14'; 
                    ctx.beginPath(); ctx.roundRect(boxX, boxY, boxW, boxH, 12); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0; 
                    ctx.fillStyle = 'rgba(251, 191, 36, 0.15)';
                    ctx.beginPath(); ctx.roundRect(boxX, boxY, boxW, 35, {tl: 12, tr: 12, bl: 0, br: 0}); ctx.fill();
                    text(ctx, '🎬 UPCOMING EPISODE: LIKE CHARGES', cx, boxY + 22, 14, '#FBBF24');
                    ctx.beginPath(); ctx.rect(boxX, boxY + 35, boxW, boxH - 35); ctx.clip();

                    let tY = boxY + 130; let tDist = 120 - (20 * teaserProg); 
                    let teaserCharges = [{x: cx - tDist, y: tY, z: 0, q: 1}, {x: cx + tDist, y: tY, z:0, q: 1}];
                    let teaserLines = computeFieldLines3D(teaserCharges, false);
                    renderPhysicsTraces3D(ctx, teaserLines, teaserProg * 0.85);
                    drawCharge3D(ctx, cx - tDist, tY, 0, '+', '#F43F5E', 1, 1);
                    drawCharge3D(ctx, cx + tDist, tY, 0, '+', '#F43F5E', 1, 1);
                    render3DScene(1.0); 
                    ctx.restore();
                }
                ctx.restore();
                activePan = oldPan; activeTilt = oldTilt;
            }

            let currentSubtitle = "";
            if (prog >= 0.0 && prog < 0.16) currentSubtitle = "There’s our positive charge from before. Let's switch it...";
            else if (prog >= 0.16 && prog < 0.22) currentSubtitle = "...to a negative charge. Whoa!";
            else if (prog >= 0.22 && prog < 0.40) currentSubtitle = "Instead of spreading outward… they are now moving inward!";
            else if (prog >= 0.40 && prog < 0.52) currentSubtitle = "Let's bring back our tiny test charge. What do you think will happen?";
            else if (prog >= 0.52 && prog < 0.65) currentSubtitle = "Yes! Exactly! It gets pulled towards the centre!";
            else if (prog >= 0.65 && prog < 0.85) currentSubtitle = "Rule: Positive charge — field lines come OUT. Negative — go IN.";
            else if (prog >= 0.85) currentSubtitle = "Next, we will see what happens when two like charges interact.";
            drawCinematicSubtitle(ctx, currentSubtitle, [], prog);
            return; 
        }

        if (step === 2) {
            let dist = 220; 
            if (prog > 0.15) {
                let moveProg = Math.min(1, (prog - 0.15) / 0.20);
                let ease = 1 - Math.pow(1 - moveProg, 3);
                dist = 220 - (90 * ease); 
            }
            
            charges = [
                {x: cx - dist, y: cy, z: 0, q: Math.abs(sbQ1)}, 
                {x: cx + dist, y: cy, z: 0, q: Math.abs(sbQ2)}
            ];

            let lineProg = 0;
            if (prog > 0.15) lineProg = Math.min(1, (prog - 0.15) / 0.20);
            
            if (lineProg > 0 && (sbQ1 > 0 || sbQ2 > 0)) {
                let dynamicLines = computeFieldLines3D(charges, is3DView);
                renderPhysicsTraces3D(ctx, dynamicLines, lineProg);
            }

            let alpha = Math.min(1, prog / 0.10);
            if (sbQ1 > 0) drawCharge3D(ctx, charges[0].x, charges[0].y, 0, '+', '#F43F5E', Math.abs(sbQ1), alpha);
            if (sbQ2 > 0) drawCharge3D(ctx, charges[1].x, charges[1].y, 0, '+', '#F43F5E', Math.abs(sbQ2), alpha);

            if (prog > 0.70) {
                let nullProg = Math.min(1, (prog - 0.70) / 0.05);
                let q1 = Math.max(0.01, Math.abs(sbQ1)); 
                let q2 = Math.max(0.01, Math.abs(sbQ2));
                let d = dist * 2;
                let r1 = d / (1 + Math.sqrt(q2 / q1)); 
                let nullXOffset = -dist + r1; 

                renderQueue.push({ z: 0, draw: (alpha) => {
                    ctx.save(); ctx.globalAlpha = nullProg * alpha;
                    ctx.shadowColor = '#10B981'; ctx.shadowBlur = 15; ctx.strokeStyle = '#10B981'; ctx.lineWidth = 2;
                    ctx.setLineDash([4, 4]); ctx.beginPath();
                    let pulse = (simTime % 1500) / 1500;
                    let cPt = get3D(nullXOffset, 0, 0); 
                    ctx.arc(cPt.x, cPt.y, 12 + (8 * pulse), 0, Math.PI * 2); ctx.stroke();
                    ctx.shadowBlur = 0; text(ctx, 'NULL POINT (E = 0)', cPt.x, cPt.y - 35, 14, '#10B981');
                    ctx.restore();
                }});
            }

            render3DScene(1.0);

            let currentSubtitle = "";
            if (prog >= 0.0 && prog < 0.15) currentSubtitle = "Alright… here comes the next challenge! ⚡ Look at the board.";
            else if (prog >= 0.15 && prog < 0.25) currentSubtitle = "We now have two positive charges. Watch carefully…";
            else if (prog >= 0.25 && prog < 0.35) currentSubtitle = "As I bring them closer together… Whoa! Look at those field lines! 👀";
            else if (prog >= 0.35 && prog < 0.50) currentSubtitle = "They’re pushing away from each other. Why? Because like charges repel!";
            else if (prog >= 0.50 && prog < 0.70) currentSubtitle = "The field lines never meet or cross... In the middle, the fields oppose each other.";
            else if (prog >= 0.70 && prog < 0.85) currentSubtitle = "And right at the middle… there’s a special point where the electric field becomes zero! 😄";
            else if (prog >= 0.85 && prog < 0.94) currentSubtitle = "Remember: Like charges repel, and their midpoint electric field is zero.";
            else if (prog >= 0.94) currentSubtitle = "Shall we see what happens when we put a positive & negative charge together? ⚡";
            drawCinematicSubtitle(ctx, currentSubtitle, [], prog);
            return;
        }

        if (step === 3) {
            let dist = 160; 
            if (prog > 0.40) {
                let driftProg = Math.min(1, (prog - 0.40) / 0.15);
                let ease = 1 - Math.pow(1 - driftProg, 3);
                dist = 160 - (30 * ease); 
            }
            
            charges = [
                {x: cx - dist, y: cy, z: 0, q: Math.abs(sbQ1)}, 
                {x: cx + dist, y: cy, z: 0, q: -Math.abs(sbQ2)}
            ];

            let lineProg = prog > 0.25 ? Math.min(1, (prog - 0.25) / 0.15) : 0;
            
            if (lineProg > 0 && (sbQ1 > 0 || sbQ2 > 0)) {
                let dynamicLines = computeFieldLines3D(charges, is3DView);
                renderPhysicsTraces3D(ctx, dynamicLines, lineProg);
            }

            let alpha = Math.min(1, (prog - 0.05) / 0.15);
            if (sbQ1 > 0) drawCharge3D(ctx, charges[0].x, charges[0].y, 0, '+', '#F43F5E', Math.abs(sbQ1), alpha);
            if (sbQ2 > 0) drawCharge3D(ctx, charges[1].x, charges[1].y, 0, '−', '#0EA5E9', Math.abs(sbQ2), alpha);

            if (prog > 0.55 && sbQ1 > 0 && sbQ2 > 0) {
                let bridgeProg = Math.min(1, (prog - 0.55) / 0.10);
                renderQueue.push({ z: 0, draw: (alpha) => {
                    ctx.save(); ctx.globalAlpha = bridgeProg * alpha;
                    let pulse = (Math.sin(simTime / 150) + 1) / 2; 
                    let p1 = get3D(charges[0].x - cx, charges[0].y - cy, 0); let p2 = get3D(charges[1].x - cx, charges[1].y - cy, 0);
                    
                    ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y);
                    ctx.strokeStyle = `rgba(251, 191, 36, ${0.4 + (0.6 * pulse)})`; ctx.lineWidth = 6 * sbR; ctx.shadowColor = '#FBBF24'; ctx.shadowBlur = 20 * sbR; ctx.stroke();
                    
                    let timeBase = simTime / 1000;
                    for(let e=0; e<4; e++) {
                        let eOff = (timeBase + e*0.25) % 1;
                        let ex = p1.x + (p2.x - p1.x) * eOff; let ey = p1.y + (p2.y - p1.y) * eOff;
                        ctx.beginPath(); ctx.arc(ex, ey, 3 * sbR, 0, Math.PI*2);
                        ctx.fillStyle = '#FFF'; ctx.shadowColor = '#FFF'; ctx.shadowBlur = 10 * sbR; ctx.fill();
                    }

                    let cX = (p1.x + p2.x)/2; let cY = (p1.y + p2.y)/2; let aAng = Math.atan2(p2.y - p1.y, p2.x - p1.x);
                    ctx.translate(cX, cY); ctx.rotate(aAng);
                    ctx.fillStyle = '#FBBF24'; ctx.beginPath();
                    ctx.moveTo(12 * sbR, 0); ctx.lineTo(-8 * sbR, -8 * sbR); ctx.lineTo(-2 * sbR, 0); ctx.lineTo(-8 * sbR, 8 * sbR); ctx.closePath(); ctx.fill(); 
                    ctx.rotate(-aAng); ctx.translate(-cX, -cY); 

                    let txtP = get3D(0, -35, 0); text(ctx, 'INVISIBLE BRIDGES', txtP.x, txtP.y, 16 * sbR, '#FBBF24');
                    ctx.restore();
                }});
            }

            if (prog > 0.70) {
                let ruleProg = Math.min(1, (prog - 0.70) / 0.05);
                renderQueue.push({ z: 0, draw: (alpha) => {
                    ctx.save(); ctx.globalAlpha = ruleProg * alpha; ctx.shadowColor = '#10B981'; ctx.shadowBlur = 12 * sbR;
                    let tPt = get3D(0, 85, 0); text(ctx, 'RULE: POSITIVE ➔ NEGATIVE', tPt.x, tPt.y, 18 * sbR, '#10B981');
                    ctx.restore();
                }});
            }

            if (prog > 0.85) {
                let teaseProg = Math.min(1, (prog - 0.85) / 0.10);
                let tCharges = [
                    {x: cx - 240, y: cy - 180, z: -100, q: Math.abs(sbQ1)}, {x: cx + 260, y: cy + 150, z: 120, q: -Math.abs(sbQ2)},
                    {x: cx - 200, y: cy + 200, z: 80, q: -Math.abs(sbQ2)}, {x: cx + 180, y: cy - 190, z: -150, q: Math.abs(sbQ1)}
                ];
                tCharges.forEach(tc => {
                    drawCharge3D(ctx, tc.x, tc.y, tc.z, tc.q > 0 ? '+' : '−', tc.q > 0 ? chargeColor : (sbQ >= 0 ? '#0EA5E9' : '#F43F5E'), Math.abs(tc.q), teaseProg * 0.4);
                });
                renderQueue.push({ z: 0, draw: (alpha) => {
                    ctx.save(); ctx.globalAlpha = teaseProg * alpha;
                    let bPt = get3D(0, 210, 0); text(ctx, 'UPCOMING: MULTIPLE CHARGES', bPt.x, bPt.y, 16 * sbR, '#F8FAFC'); ctx.restore();
                }});
            }

            render3DScene(1.0);

            let currentSubtitle = "";
            if (prog >= 0.0 && prog < 0.10) currentSubtitle = "Alright, detectives… ready for the next experiment? ⚡ Look at the board!";
            else if (prog >= 0.10 && prog < 0.25) currentSubtitle = "We’ve got a positive charge on one side… and a negative charge on the other.";
            else if (prog >= 0.25 && prog < 0.40) currentSubtitle = "Now… watch what happens when I release the field! Whoa! Look at those lines! 😮";
            else if (prog >= 0.40 && prog < 0.55) currentSubtitle = "They’re coming out of the positive charge… toward the negative! Exactly! Opposite charges attract!";
            else if (prog >= 0.55 && prog < 0.70) currentSubtitle = "Now, watch the arrows… They point positive to negative. They’re like invisible bridges connecting the two!";
            else if (prog >= 0.70 && prog < 0.85) currentSubtitle = "Pretty cool, huh? 😄 Rule to remember: Field lines start at positive… and end at negative.";
            else if (prog >= 0.85 && prog < 0.94) currentSubtitle = "Alright… but now I’ve got a question for you… What if we add more and more charges?";
            else if (prog >= 0.94) currentSubtitle = "Hmm… things are about to get interesting! ⚡";

            drawCinematicSubtitle(ctx, currentSubtitle, [], prog);
            return;
        }

        if (step === 4) {
            let isZoomPhase = prog > 0.61; 
            let zoomProg = isZoomPhase ? Math.min(1, (prog - 0.61) / 0.13) : 0;
            
            let dist = 160; 
            if (prog > 0.11 && prog <= 0.20) {
                let driftProg = (prog - 0.11) / 0.09;
                let ease = 1 - Math.pow(1 - driftProg, 3);
                dist = 160 - (125 * ease); 
            } else if (prog > 0.20) {
                dist = 35; 
            }

            if (isZoomPhase) sbR = 1 - (0.55 * zoomProg);

            charges = [
                {x: cx - dist, y: cy, z: 0, q: Math.abs(sbQ)}, 
                {x: cx + dist, y: cy, z: 0, q: -Math.abs(sbQ)}
            ];
            
            if (prog > 0.74) charges.push({x: cx - 200, y: cy - 150, z: 0, q: Math.abs(sbQ), spawn: 0.74});
            if (prog > 0.76) charges.push({x: cx + 200, y: cy + 150, z: 0, q: -Math.abs(sbQ), spawn: 0.76});
            if (prog > 0.78) charges.push({x: cx - 150, y: cy + 180, z: 0, q: -Math.abs(sbQ), spawn: 0.78});
            if (prog > 0.80) charges.push({x: cx + 150, y: cy - 180, z: 0, q: Math.abs(sbQ), spawn: 0.80});

            if (prog >= 0.20 && prog < 0.65) {
                let glowProg = prog < 0.27 ? (prog - 0.20) / 0.07 : 1 - ((prog - 0.55) / 0.10);
                if (glowProg > 0) {
                    renderQueue.push({
                        z: 0, draw: (alpha) => {
                            ctx.save(); ctx.globalAlpha = glowProg * 0.5 * alpha;
                            let cPt = get3D(0, 0, 0);
                            let grad = ctx.createRadialGradient(cPt.x, cPt.y, 0, cPt.x, cPt.y, 140 * sbR);
                            grad.addColorStop(0, '#FBBF24'); grad.addColorStop(1, 'rgba(251, 191, 36, 0)');
                            ctx.fillStyle = grad; ctx.fillRect(cPt.x - 150*sbR, cPt.y - 150*sbR, 300*sbR, 300*sbR); ctx.restore();
                        }
                    });
                }
            }

            if (sbQ !== 0) {
                let dynamicLines = computeFieldLines3D(charges, is3DView, isZoomPhase ? 14 : null);
                renderPhysicsTraces3D(ctx, dynamicLines, 1);
            }

            charges.forEach((ch, idx) => {
                let cp = get3D(ch.x - cx, ch.y - cy, ch.z || 0);
                if (idx > 1) { 
                    let flashAge = (prog - ch.spawn) / 0.04;
                    if (flashAge > 0 && flashAge < 1) {
                        renderQueue.push({ z: cp.z, draw: (a) => {
                            ctx.save(); ctx.globalAlpha = (1 - Math.pow(flashAge, 2)) * a; 
                            ctx.beginPath(); ctx.arc(cp.x, cp.y, (20 + (40 * flashAge)) * sbR, 0, Math.PI * 2);
                            ctx.strokeStyle = ch.q > 0 ? chargeColor : (sbQ >= 0 ? '#0EA5E9' : '#F43F5E');
                            ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
                        }});
                    }
                    if (flashAge > 0) {
                        drawCharge3D(ctx, ch.x, ch.y, ch.z, ch.q > 0 ? '+' : '−', ch.q > 0 ? chargeColor : (sbQ >= 0 ? '#0EA5E9' : '#F43F5E'), Math.abs(sbQ), 1);
                    }
                } else { 
                    drawCharge3D(ctx, ch.x, ch.y, ch.z, ch.q > 0 ? '+' : '−', ch.q > 0 ? chargeColor : (sbQ >= 0 ? '#0EA5E9' : '#F43F5E'), Math.abs(sbQ), 1);
                    
                    if (!isZoomPhase) {
                        if (idx === 0 && prog >= 0.37 && prog < 0.40) {
                            renderQueue.push({ z: cp.z, draw: (a) => {
                                ctx.save(); ctx.beginPath(); ctx.arc(cp.x, cp.y, 45 * sbR, 0, Math.PI*2);
                                ctx.strokeStyle = chargeColor; ctx.lineWidth = 3; ctx.shadowColor = chargeColor; ctx.shadowBlur = 15; ctx.stroke(); ctx.restore();
                            }});
                        } else if (idx === 1 && prog >= 0.40 && prog < 0.43) {
                            renderQueue.push({ z: cp.z, draw: (a) => {
                                ctx.save(); ctx.beginPath(); ctx.arc(cp.x, cp.y, 45 * sbR, 0, Math.PI*2);
                                let col = sbQ >= 0 ? '#0EA5E9' : '#F43F5E';
                                ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.shadowColor = col; ctx.shadowBlur = 15; ctx.stroke(); ctx.restore();
                            }});
                        }
                    }
                }
            });

            if (prog >= 0.27 && prog < 0.43) {
                let dipProg = prog < 0.30 ? (prog - 0.27) / 0.03 : (prog > 0.40 ? 1 - (prog - 0.40)/0.03 : 1);
                renderQueue.push({ z: 0, draw: (a) => {
                    ctx.save(); ctx.globalAlpha = dipProg * a; ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)'; ctx.setLineDash([5, 5]); ctx.lineWidth = 2;
                    let p1 = get3D(-dist - 45, -45, 0); let p2 = get3D(dist + 45, -45, 0);
                    let p3 = get3D(dist + 45, 45, 0); let p4 = get3D(-dist - 45, 45, 0);
                    ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(p3.x, p3.y); ctx.lineTo(p4.x, p4.y); ctx.closePath(); ctx.stroke();
                    let tPt = get3D(0, -65, 0); text(ctx, 'ELECTRIC DIPOLE', tPt.x, tPt.y, 16 * sbR, '#F8FAFC'); ctx.restore();
                }});
            }

            if (prog > 0.43 && !isZoomPhase) {
                let pProg = Math.min(1, (prog - 0.43) / 0.06); 
                let arrowLength = (dist * 2 - 50) * pProg; 
                
                renderQueue.push({ z: 10, draw: (a) => {
                    ctx.save(); ctx.globalAlpha = a;
                    let startP = get3D(dist - 25, 0, 0); 
                    let endP = get3D(dist - 25 - arrowLength, 0, 0);
                    
                    ctx.strokeStyle = '#FBBF24'; ctx.lineWidth = 6 * sbR; ctx.shadowColor = '#FBBF24'; ctx.shadowBlur = 15;
                    ctx.beginPath(); ctx.moveTo(startP.x, startP.y); ctx.lineTo(endP.x, endP.y); ctx.stroke();
                    
                    if (pProg > 0.9) {
                        let pulse = (Math.sin(simTime / 150) + 1) / 2;
                        ctx.shadowBlur = 15 + (10 * pulse); ctx.fillStyle = '#FBBF24';
                        let arrowAng = Math.atan2(endP.y - startP.y, endP.x - startP.x);
                        ctx.beginPath(); ctx.moveTo(endP.x, endP.y); 
                        ctx.lineTo(endP.x - 14*sbR*Math.cos(arrowAng - Math.PI/6), endP.y - 14*sbR*Math.sin(arrowAng - Math.PI/6)); 
                        ctx.lineTo(endP.x - 14*sbR*Math.cos(arrowAng + Math.PI/6), endP.y - 14*sbR*Math.sin(arrowAng + Math.PI/6)); 
                        ctx.fill();

                        let txtP = get3D(0, 65, 0); let txtP2 = get3D(0, 85, 0);
                        if (prog >= 0.52 && prog < 0.61) {
                            text(ctx, 'DIPOLE MOMENT (p)', txtP.x, txtP.y, 18 * sbR, '#FBBF24');
                            ctx.font = `bold ${14*sbR}px "Plus Jakarta Sans", sans-serif`; 
                            ctx.fillStyle = sbQ >= 0 ? '#0EA5E9' : '#F43F5E'; ctx.textAlign = 'left'; ctx.fillText('Negative', txtP2.x + 20*sbR, txtP2.y);
                            ctx.fillStyle = '#FFF'; ctx.textAlign = 'center'; ctx.fillText('🠔', txtP2.x, txtP2.y); 
                            ctx.fillStyle = chargeColor; ctx.textAlign = 'right'; ctx.fillText('Positive', txtP2.x - 20*sbR, txtP2.y);
                        } else {
                            text(ctx, 'DIPOLE MOMENT (p)', txtP.x, txtP.y, 18 * sbR, '#FBBF24');
                            text(ctx, 'Positive 🠔 Negative', txtP2.x, txtP2.y, 14 * sbR, '#FFF');
                        }
                    }
                    ctx.restore();
                }});
            }
            
            render3DScene(1.0);

            let currentSubtitle = "";
            if (prog >= 0.0 && prog < 0.11) currentSubtitle = "Alright… let’s take this experiment one step further! ⚡ We have our positive and negative charges.";
            else if (prog >= 0.11 && prog < 0.20) currentSubtitle = "Now watch carefully… I’m slowly bringing them closer and closer together.";
            else if (prog >= 0.20 && prog < 0.27) currentSubtitle = "Look at those field lines! They’re becoming more concentrated between the two charges.";
            else if (prog >= 0.27 && prog < 0.37) currentSubtitle = "And when we have equal & opposite charges separated by a small distance… we call this an electric dipole!";
            else if (prog >= 0.37 && prog < 0.43) currentSubtitle = "Positive here… negative here… and together, they form a dipole.";
            else if (prog >= 0.43 && prog < 0.52) currentSubtitle = "Now look at the arrow appearing between them. That shows the dipole moment.";
            else if (prog >= 0.52 && prog < 0.61) currentSubtitle = "It points from the negative charge towards the positive charge. Remember that direction!";
            else if (prog >= 0.61 && prog < 0.74) currentSubtitle = "Pretty neat, right? 😄 Now… let’s zoom out. What happens if we bring more charges into our experiment?";
            else if (prog >= 0.74 && prog < 0.82) currentSubtitle = "Whoa! Look at that field pattern! 👀 With multiple charges, the field lines start interacting...";
            else if (prog >= 0.82) currentSubtitle = "...and forming interesting shapes! That’s the real power of visualising electric fields!";

            drawCinematicSubtitle(ctx, currentSubtitle, [], prog);
            return;
        }

        if (step === 5) {
            let fieldProg = Math.max(0, Math.min(1, (prog - 0.08) / 0.05));  
            let dipoleProg = Math.max(0, Math.min(1, (prog - 0.18) / 0.05)); 
            let forceProg = Math.max(0, Math.min(1, (prog - 0.28) / 0.05));  
            let rotT = Math.max(0, Math.min(1, (prog - 0.40) / 0.05)); 
            let snapProg = Math.max(0, Math.min(1, (prog - 0.45) / 0.03)); 
            let mwFade = Math.max(0, Math.min(1, (prog - 0.60) / 0.06)); 
            let mwZoom = Math.max(0, Math.min(1, (prog - 0.65) / 0.06)); 
            let isInside = prog >= 0.71; 
            let boilProg = Math.max(0, Math.min(1, (prog - 0.84) / 0.05)); 

            if (!isInside) {
                let scale = 1 + (mwZoom * 5); 
                sbR = scale; 
                let extE = sbE * fieldProg * (1 - mwZoom); 

                let timeBase = simTime / 2000;
                for (let y = -150; y <= 150; y += 75) {
                    for (let z = -150; z <= 150; z += 75) {
                        let p1 = get3D(-450, y, z); let p2 = get3D(450, y, z);
                        renderQueue.push({ z: (p1.z + p2.z)/2, draw: (a) => {
                            ctx.save(); ctx.globalAlpha = a * extE * 0.4;
                            ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y);
                            ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 1.5 * scale; ctx.stroke();
                            
                            for (let d = 0; d < 2; d++) {
                                let offset = (timeBase + (d * 0.5) + (y * 0.01) + (z * 0.01)) % 1; 
                                let edgeAlpha = offset < 0.1 ? offset / 0.1 : (offset > 0.9 ? (1 - offset) / 0.1 : 1);
                                ctx.globalAlpha = extE * edgeAlpha * a;
                                let dotP = get3D(-450 + (offset * 900), y, z);
                                ctx.beginPath(); ctx.arc(dotP.x, dotP.y, 2.5 * scale, 0, Math.PI*2);
                                ctx.fillStyle = '#FFFFFF'; ctx.shadowColor = '#38BDF8'; ctx.shadowBlur = 8 * scale; ctx.fill(); ctx.shadowBlur = 0;
                            }
                            ctx.restore();
                        }});
                    }
                }

                renderQueue.push({ z: 0, draw: (a) => {
                    ctx.save(); ctx.globalAlpha = extE * a;
                    let txtP = get3D(0, -220, 0); text(ctx, 'UNIFORM ELECTRIC FIELD (E)', txtP.x, txtP.y, 18 * scale, '#38BDF8');
                    ctx.restore();
                }});

                let startAngle = -Math.PI / 3; 
                let currentAngle = (rotT > 0 && rotT < 1) ? startAngle * Math.cos(rotT * Math.PI * 6) * (1 - rotT) : (rotT >= 1 ? 0 : startAngle); 
                let dist = 120;
                let pX = Math.cos(currentAngle) * dist; let pY = Math.sin(currentAngle) * dist;
                let nX = -Math.cos(currentAngle) * dist; let nY = -Math.sin(currentAngle) * dist;

                if (prog >= 0.18) {
                    let pP = get3D(pX, pY, 0); let nP = get3D(nX, nY, 0);
                    renderQueue.push({ z: 0, draw: (a) => {
                        ctx.save(); ctx.globalAlpha = dipoleProg * (1 - mwZoom) * a;
                        ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)'; ctx.setLineDash([6, 6]); ctx.lineWidth = 3 * scale;
                        ctx.beginPath(); ctx.moveTo(nP.x, nP.y); ctx.lineTo(pP.x, pP.y); ctx.stroke(); ctx.setLineDash([]);
                        ctx.restore();
                    }});

                    drawCharge3D(ctx, cx + nX, cy + nY, 0, '−', '#0EA5E9', 1, dipoleProg * (1 - mwZoom));
                    drawCharge3D(ctx, cx + pX, cy + pY, 0, '+', '#F43F5E', 1, dipoleProg * (1 - mwZoom));

                    if (prog >= 0.28 && rotT < 0.8) {
                        let fMag = 80 * sbE; 
                        queueVector(get3D(pX, pY, 0), get3D(pX + fMag, pY, 0), '#F43F5E', 1, 'F = +qE');
                        queueVector(get3D(nX, nY, 0), get3D(nX - fMag, nY, 0), '#0EA5E9', 1, 'F = -qE');

                        renderQueue.push({ z: 0, draw: (a) => {
                            ctx.save(); ctx.globalAlpha = forceProg * (1 - rotT) * (1 - mwZoom) * a;
                            let tPt = get3D(0, 160, 0); text(ctx, 'TORQUE: τ = pE sin(θ)', tPt.x, tPt.y, 18 * scale, '#FBBF24');
                            ctx.restore();
                        }});
                    }

                    if (prog >= 0.45 && snapProg < 1) {
                        renderQueue.push({ z: 0, draw: (a) => {
                            ctx.save(); ctx.globalAlpha = (1 - snapProg) * (1 - mwZoom) * a;
                            let cP = get3D(0,0,0);
                            ctx.beginPath(); ctx.arc(cP.x, cP.y, (180 + (80 * snapProg)) * scale, 0, Math.PI * 2);
                            ctx.strokeStyle = '#10B981'; ctx.lineWidth = 6 * scale; ctx.stroke(); ctx.shadowColor = '#10B981'; ctx.shadowBlur = 20 * scale;
                            let alPt = get3D(0, -60, 0); text(ctx, 'ALIGNED! (Torque = 0)', alPt.x, alPt.y, 20 * scale, '#10B981');
                            ctx.restore();
                        }});
                    }
                }

                if (prog >= 0.60) {
                    renderQueue.push({ z: -100, draw: (a) => {
                        ctx.save(); ctx.translate(cx, cy); ctx.scale(scale, scale); ctx.translate(-(cx - 80), -cy); ctx.globalAlpha = mwFade * a;
                        ctx.fillStyle = '#64748B'; ctx.beginPath(); ctx.roundRect(cx - 300, cy - 180, 600, 360, 15); ctx.fill(); 
                        ctx.fillStyle = '#0F172A'; ctx.beginPath(); ctx.roundRect(cx - 270, cy - 140, 380, 280, 8); ctx.fill();
                        ctx.fillStyle = '#1E293B'; ctx.beginPath(); ctx.roundRect(cx + 130, cy - 140, 140, 280, 8); ctx.fill();
                        ctx.fillStyle = '#020617'; ctx.fillRect(cx + 150, cy - 120, 100, 50);
                        ctx.fillStyle = '#10B981'; ctx.font = `bold ${24*scale}px "Space Mono"`; ctx.textAlign = 'center'; ctx.fillText('12:00', cx + 200, cy - 85);
                        ctx.restore();
                    }});
                }
                render3DScene(1.0);
            }

            if (isInside) {
                let acFreq = 12 + (boilProg * 35); 
                let acPhase = Math.sin((prog - 0.71) * Math.PI * acFreq); 
                let fieldDir = Math.sign(acPhase);

                let heatAlpha = (0.2 + (boilProg * 0.6)) * (0.5 + 0.5 * Math.abs(acPhase));
                let heatGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 500);
                heatGrad.addColorStop(0, `rgba(239, 68, 68, ${heatAlpha})`); heatGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
                ctx.fillStyle = heatGrad; ctx.fillRect(0, 0, 900, 500);

                for (let x = -400; x <= 400; x += 150) {
                    let ePulse = Math.abs(acPhase) * 150 * sbE; 
                    if (ePulse > 15) {
                        let ep1 = get3D(x, -ePulse, 0); let ep2 = get3D(x, ePulse, 0);
                        queueVector(ep1, ep2, '#FBBF24', fieldDir); 
                    }
                    let bPulse = Math.abs(acPhase) * 120 * sbE;
                    if (bPulse > 15) {
                        let bp1 = get3D(x, 0, -bPulse); let bp2 = get3D(x, 0, bPulse);
                        queueVector(bp1, bp2, '#06B6D4', fieldDir); 
                    }
                }

                renderQueue.push({ z: 1000, draw: (a) => {
                    ctx.save(); ctx.globalAlpha = a;
                    text(ctx, 'RAPIDLY ALTERNATING ELECTRIC FIELD (E)', cx, 30, 16, '#FBBF24'); text(ctx, 'PROPAGATING MAGNETIC FIELD (B)', cx, 55, 14, '#06B6D4');
                    if (boilProg > 0) text(ctx, 'KINETIC ENERGY TRANSFER (LUNCH GETS WARM!)', cx, 470, 20, '#EF4444');
                    ctx.restore();
                }});

                let molecules = [];
                for(let mx = -300; mx <= 300; mx += 150) {
                    for(let my = -200; my <= 200; my += 150) {
                        for(let mz = -150; mz <= 150; mz += 150) {
                            let pseudo = ((mx * 11 + my * 17 + mz * 23) % 100) / 100;
                            molecules.push({x: mx, y: my, z: mz, scale: 0.7 + (pseudo*0.4), main: (mx===0 && my===0 && mz===0), offset: pseudo*Math.PI});
                        }
                    }
                }

                let macroZoom = boilProg > 0 ? 1 - (boilProg * 0.4) : 1; 
                
                molecules.forEach(mol => {
                    let alpha = mol.main ? 1 : boilProg;
                    if(alpha <= 0) return;
                    
                    let jX = boilProg > 0 ? (Math.random() - 0.5) * boilProg * 25 * sbE : 0;
                    let jY = boilProg > 0 ? (Math.random() - 0.5) * boilProg * 25 * sbE : 0;
                    let jZ = boilProg > 0 ? (Math.random() - 0.5) * boilProg * 25 * sbE : 0;

                    let rotAngle = (acPhase * (Math.PI / 1.8) * sbE) + mol.offset; 
                    let cosA = Math.cos(rotAngle), sinA = Math.sin(rotAngle);

                    let oL = {x:0, y:0, z:0}; let h1L = {x:-22, y:24, z:0}; let h2L = {x:-22, y:-24, z:0};
                    let rotPt = (pt) => ({ x: pt.x * cosA - pt.y * sinA, y: pt.x * sinA + pt.y * cosA, z: pt.z });
                    let oR = rotPt(oL), h1R = rotPt(h1L), h2R = rotPt(h2L);

                    let trueScale = mol.scale * macroZoom;
                    let oW = { x: (mol.x + oR.x*trueScale + jX), y: (mol.y + oR.y*trueScale + jY), z: (mol.z + oR.z*trueScale + jZ) };
                    let h1W = { x: (mol.x + h1R.x*trueScale + jX), y: (mol.y + h1R.y*trueScale + jY), z: (mol.z + h1R.z*trueScale + jZ) };
                    let h2W = { x: (mol.x + h2R.x*trueScale + jX), y: (mol.y + h2R.y*trueScale + jY), z: (mol.z + h2R.z*trueScale + jZ) };

                    let oP = get3D(oW.x, oW.y, oW.z);
                    renderQueue.push({ z: oP.z, draw: (a) => {
                        ctx.save(); ctx.globalAlpha = a * alpha;
                        let s = Math.max(0.1, (1 + (oP.z / 600))) * sbR * trueScale;
                        ctx.shadowColor = '#EF4444'; ctx.shadowBlur = mol.main ? 20*s : 0; ctx.fillStyle = '#EF4444'; ctx.beginPath(); ctx.arc(oP.x, oP.y, 26 * s, 0, Math.PI*2); ctx.fill();
                        ctx.fillStyle = '#FFF'; ctx.font = `bold ${16*s}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline='middle'; ctx.fillText('O', oP.x, oP.y+1*s); ctx.restore();
                    }});

                    let h1P = get3D(h1W.x, h1W.y, h1W.z);
                    renderQueue.push({ z: h1P.z, draw: (a) => {
                        ctx.save(); ctx.globalAlpha = a * alpha;
                        let s = Math.max(0.1, (1 + (h1P.z / 600))) * sbR * trueScale;
                        ctx.fillStyle = '#38BDF8'; ctx.beginPath(); ctx.arc(h1P.x, h1P.y, 14 * s, 0, Math.PI*2); ctx.fill();
                        ctx.fillStyle = '#FFF'; ctx.font = `bold ${10*s}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline='middle'; ctx.fillText('H', h1P.x, h1P.y+1*s); ctx.restore();
                    }});

                    let h2P = get3D(h2W.x, h2W.y, h2W.z);
                    renderQueue.push({ z: h2P.z, draw: (a) => {
                        ctx.save(); ctx.globalAlpha = a * alpha;
                        let s = Math.max(0.1, (1 + (h2P.z / 600))) * sbR * trueScale;
                        ctx.fillStyle = '#38BDF8'; ctx.beginPath(); ctx.arc(h2P.x, h2P.y, 14 * s, 0, Math.PI*2); ctx.fill();
                        ctx.fillStyle = '#FFF'; ctx.font = `bold ${10*s}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline='middle'; ctx.fillText('H', h2P.x, h2P.y+1*s); ctx.restore();
                    }});

                    if (mol.main) {
                        renderQueue.push({ z: oP.z - 5, draw: (a) => {
                            ctx.save(); ctx.globalAlpha = a * alpha;
                            let s = Math.max(0.2, (1 + (oP.z / 600))) * sbR * trueScale; let pMomentX = oP.x + (oR.x > 0 ? 35 : -35) * s; 
                            ctx.strokeStyle = '#FBBF24'; ctx.lineWidth = 4 * s; ctx.beginPath(); ctx.moveTo(oP.x, oP.y); ctx.lineTo(pMomentX, oP.y); ctx.stroke();
                            let aAng = Math.atan2(0, pMomentX - oP.x); ctx.fillStyle = '#FBBF24'; ctx.beginPath(); ctx.moveTo(pMomentX, oP.y);
                            ctx.lineTo(pMomentX - 10*s*Math.cos(aAng - Math.PI/6), oP.y - 10*s*Math.sin(aAng - Math.PI/6)); ctx.lineTo(pMomentX - 10*s*Math.cos(aAng + Math.PI/6), oP.y - 10*s*Math.sin(aAng + Math.PI/6)); ctx.fill(); ctx.restore();
                        }});
                    }
                });
                render3DScene(1.0);
            }

            let subs = [
                {t:0, s:"Alright, we know what an electric dipole looks like on its own…\nbut what happens when we drop it into an electric-field storm?"},
                {t:0.18, s:"Hmm… let's find out! Look! We’ve just switched on a uniform electric field.\nSee those beautiful, parallel field lines moving from left to right?"},
                {t:0.28, s:"Now, let’s place our dipole right in the middle… and tilt it at an angle.\nWhat do you think will happen? Aha! Look closely!"},
                {t:0.40, s:"The positive charge feels a force to the right, and the negative to the left.\nBecause they act in opposite directions, they create a turning effect… Torque!"},
                {t:0.46, s:"Watch it! It’s rotating! And rotating… and rotating…\nAnd… snap! It settles into alignment with the external electric field."},
                {t:0.60, s:"Once the dipole is aligned with the field, the turning effect becomes zero.\nPhysics has basically told the dipole, “Alright… face this way!” 😄"},
                {t:0.71, s:"And here’s a really cool connection…\nThe same idea helps us understand what happens inside a microwave oven."},
                {t:0.84, s:"The rapidly changing electric field makes polar molecules,\nsuch as water molecules, keep rotating back and forth."},
                {t:0.94, s:"That motion helps transfer energy to the food… and that's how your lunch gets warm!\nWe started with two tiny charges and ended up explaining a kitchen appliance!"}
            ];
            let currentSubtitle = "";
            for(let i=0; i<subs.length; i++) { if (prog >= subs[i].t) currentSubtitle = subs[i].s; }
            drawCinematicSubtitle(ctx, currentSubtitle, [], prog);
            return;
        }

        if (step === 6) {
            let mathIntroProg = Math.max(0, Math.min(1, (prog - 0.54) / 0.09));   
            let gaussProg     = Math.max(0, Math.min(1, (prog - 0.91) / 0.09));   

            let theta = 0; 
            if (prog < 0.26) theta = 0; 
            else if (prog >= 0.26 && prog < 0.36) theta = (1 - Math.pow(1 - Math.max(0, Math.min(1, (prog - 0.26) / 0.10)), 2.5)) * (50 * Math.PI / 180); 
            else if (prog >= 0.36 && prog < 0.46) theta = (50 * Math.PI / 180) + (1 - Math.pow(1 - Math.max(0, Math.min(1, (prog - 0.36) / 0.10)), 2.5)) * (40 * Math.PI / 180); 
            else if (prog >= 0.46 && prog < 0.54) { if (prog < 0.485) theta = 0; else if (prog < 0.515) theta = 45 * Math.PI / 180; else theta = Math.PI / 2; } 
            else if (prog >= 0.54 && prog < 0.63) theta = 35 * Math.PI / 180; 
            else if (prog >= 0.63 && prog < 0.70) theta = 35 * Math.PI / 180; 
            else if (prog >= 0.70 && prog < 0.77) theta = 0;                 
            else if (prog >= 0.77 && prog < 0.84) theta = Math.PI / 2;        
            else theta = 30 * Math.PI / 180;

            let cosTheta = Math.max(0, Math.cos(theta));

            if (prog >= 0.07 && gaussProg < 1) {
                let sceneAlpha = Math.min(1, (prog - 0.07) / 0.04) * (1 - gaussProg);

                function to3DPlane(u, v, w) {
                    let wx = -u * Math.sin(theta) + w * Math.cos(theta);
                    let wy = -u * Math.cos(theta) - w * Math.sin(theta);
                    let px = (cx - 10) + wx + v * 0.52;
                    let py = (cy - 20) + wy - v * 0.28;
                    return { x: px, y: py, z: v };
                }

                let timeBase = simTime / 1800;
                for (let y = 80; y <= 380; y += 38) {
                    renderQueue.push({ z: 0, draw: (a) => {
                        ctx.save(); ctx.globalAlpha = a * sceneAlpha * 0.4;
                        ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 1.5;
                        ctx.beginPath(); ctx.moveTo(30, y); ctx.lineTo(870, y); ctx.stroke();
                        for (let d = 0; d < 3; d++) {
                            let offset = (timeBase + (d * 0.33) + (y * 0.015)) % 1;
                            let px = 30 + offset * 840;
                            let isPuncturing = Math.abs(y - (cy-20)) <= 85 * Math.cos(theta) && px > (cx-10) && cosTheta > 0.05;
                            let pColor = isPuncturing ? '#10B981' : '#38BDF8';
                            ctx.beginPath(); ctx.arc(px, y, isPuncturing ? 3.5 : 2.5, 0, Math.PI * 2);
                            ctx.fillStyle = pColor; ctx.fill();
                        }
                        ctx.restore();
                    }});
                }

                if (prog >= 0.13) {
                    let slabInProg = Math.min(1, (prog - 0.13) / 0.05);
                    let uLen = 85, vLen = 75, tHalf = 6;  

                    let pFrontTL = to3DPlane( uLen, -vLen,  tHalf); let pFrontTR = to3DPlane( uLen,  vLen,  tHalf);
                    let pFrontBR = to3DPlane(-uLen,  vLen,  tHalf); let pFrontBL = to3DPlane(-uLen, -vLen,  tHalf);

                    renderQueue.push({ z: 10, draw: (a) => {
                        ctx.save(); ctx.globalAlpha = a * sceneAlpha * slabInProg;
                        
                        let faceGrad = ctx.createLinearGradient(pFrontTL.x, pFrontTL.y, pFrontBR.x, pFrontBR.y);
                        faceGrad.addColorStop(0, `rgba(16, 185, 129, ${0.15 + 0.45 * cosTheta})`);
                        faceGrad.addColorStop(1, `rgba(56, 189, 248, ${0.08 + 0.25 * cosTheta})`);
                        
                        ctx.fillStyle = faceGrad; ctx.strokeStyle = cosTheta > 0.1 ? '#10B981' : '#64748B'; ctx.lineWidth = 3.5;
                        ctx.beginPath(); ctx.moveTo(pFrontTL.x, pFrontTL.y); ctx.lineTo(pFrontTR.x, pFrontTR.y); ctx.lineTo(pFrontBR.x, pFrontBR.y); ctx.lineTo(pFrontBL.x, pFrontBL.y); ctx.closePath();
                        ctx.fill(); ctx.stroke();

                        if (mathIntroProg > 0) {
                            let vecOrigin = to3DPlane(0, 0, tHalf);
                            let vecEndX = vecOrigin.x + 135 * Math.cos(theta);
                            let vecEndY = vecOrigin.y - 135 * Math.sin(theta);

                            ctx.strokeStyle = '#FBBF24'; ctx.lineWidth = 4;
                            ctx.beginPath(); ctx.moveTo(vecOrigin.x, vecOrigin.y); ctx.lineTo(vecEndX, vecEndY); ctx.stroke();
                            
                            let arrowAng = Math.atan2(vecEndY - vecOrigin.y, vecEndX - vecOrigin.x);
                            ctx.fillStyle = '#FBBF24'; ctx.beginPath(); ctx.moveTo(vecEndX, vecEndY);
                            ctx.lineTo(vecEndX - 16 * Math.cos(arrowAng - Math.PI / 7), vecEndY - 16 * Math.sin(arrowAng - Math.PI / 7));
                            ctx.lineTo(vecEndX - 16 * Math.cos(arrowAng + Math.PI / 7), vecEndY - 16 * Math.sin(arrowAng + Math.PI / 7));
                            ctx.closePath(); ctx.fill();
                            text(ctx, 'AREA VECTOR (A)', vecEndX + 18, vecEndY - 10, 13, '#FBBF24', 'left');
                        }
                        ctx.restore();
                    }});
                }

                if (prog >= 0.19) {
                    renderQueue.push({ z: -50, draw: (a) => {
                        ctx.save(); ctx.globalAlpha = a * sceneAlpha;
                        let fluxPct = Math.round(cosTheta * 100);
                        let mColor  = fluxPct > 80 ? '#10B981' : (fluxPct === 0 ? '#EF4444' : '#FBBF24');
                        ctx.fillStyle = 'rgba(7, 13, 25, 0.88)'; ctx.strokeStyle = mColor; ctx.lineWidth = 1.5;
                        ctx.beginPath(); ctx.roundRect(35, 25, 210, 80, 8); ctx.fill(); ctx.stroke();
                        text(ctx, `${fluxPct}%`, 140, 71, 22, mColor);
                        ctx.restore();
                    }});
                }
            }

            if (gaussProg > 0) {
                renderQueue.push({ z: -100, draw: (a) => {
                    ctx.save(); ctx.globalAlpha = a * gaussProg;
                    ctx.fillStyle = '#070D19'; ctx.fillRect(0, 0, 900, 500);
                    let morphPhase = (prog - 0.91) / 0.09; 
                    drawCharge3D(ctx, cx, cy, 0, '+', posColor, 1);
                    
                    ctx.strokeStyle = '#10B981'; ctx.lineWidth = 3.5; ctx.shadowColor = '#10B981'; ctx.shadowBlur = 15; ctx.fillStyle = 'rgba(16, 185, 129, 0.15)';
                    ctx.beginPath();
                    for (let angle = 0; angle <= Math.PI * 2; angle += 0.05) {
                        let rSphere = 118;
                        let rCube = 102 / Math.max(0.001, Math.max(Math.abs(Math.cos(angle)), Math.abs(Math.sin(angle)))); rCube = Math.min(145, rCube); 
                        let rBlob = 118 + 26 * Math.sin(angle * 3 + simTime/500) + 18 * Math.cos(angle * 2);
                        
                        let r = rBlob;
                        if (morphPhase < 0.35) r = rSphere * (1 - (morphPhase/0.35)) + rCube * (morphPhase/0.35);
                        else if (morphPhase < 0.75) r = rCube * (1 - ((morphPhase-0.35)/0.40)) + rBlob * ((morphPhase-0.35)/0.40);
                        
                        let px = cx + Math.cos(angle) * r; let py = cy + Math.sin(angle) * r;
                        angle === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
                    }
                    ctx.closePath(); ctx.fill(); ctx.stroke();
                    ctx.restore();
                }});
            }

            render3DScene(1.0);

            let subs = [
                {t:0, s:"What happens when an electric field passes through a surface?\nAnd more importantly... how much of that field actually passes through it?"},
                {t:0.13, s:"Aha! That idea has a name: Electric Flux!\nAnd we represent it by the symbol, Phi E (Φ_E)."},
                {t:0.19, s:"When the surface faces the electric field directly... Look at that!\nThe field passes straight through the surface: Maximum electric flux!"},
                {t:0.26, s:"Now, let’s tilt the surface. What do you notice? Fewer field lines pass through!\nTilt it a little more... and the flux becomes even smaller!"},
                {t:0.36, s:"And now... we turn it completely parallel to the field. Stop!\nThe field lines travel along the surface. Nothing passes through: Flux is zero!"},
                {t:0.46, s:"Remember our three magic positions:\nStraight on: Maximum flux. Tilted: Less flux. Parallel: Zero flux."},
                {t:0.54, s:"In mathematics: Φ_E = E A cos(θ).\nE is field strength, A is area, and θ is the angle with the NORMAL to the surface."},
                {t:0.63, s:"Be careful: θ is measured from the NORMAL, not from the surface itself!\nThat tiny angle has a big talent for causing exam mistakes!"},
                {t:0.70, s:"Let’s test the formula! If θ = 0°, cos(0°) = 1, so Φ_E = E A (Maximum).\nMaximum flux!"},
                {t:0.77, s:"And when θ = 90°, cos(90°) = 0, so Φ_E = 0!\nSee? The equation matches our animation perfectly!"},
                {t:0.84, s:"Electric flux depends on three things:\nField strength (E), surface area (A), and surface orientation (θ)."},
                {t:0.91, s:"What if we completely surround the charge? A sphere? A cube? A crazy shape?\nOr does the enclosed charge control everything? Next up: Gauss’s Law!"}
            ];
            let currentSubtitle = "";
            for(let i=0; i<subs.length; i++) { if (prog >= subs[i].t) currentSubtitle = subs[i].s; }
            drawCinematicSubtitle(ctx, currentSubtitle, [], prog);
            return;
        }

        if (step === 7) {
            let morphProg    = Math.max(0, Math.min(1, (prog - 0.22) / 0.14));   
            let intruderProg = Math.max(0, Math.min(1, (prog - 0.48) / 0.16));   
            let finaleProg   = Math.max(0, Math.min(1, (prog - 0.86) / 0.14));   

            let surfCX = 500, surfCY = 230;
            let chargeX = surfCX;
            if (intruderProg > 0) chargeX = surfCX - ((intruderProg < 0.5 ? 2 * intruderProg * intruderProg : 1 - Math.pow(-2 * intruderProg + 2, 2) / 2) * 335); 

            function getSurfaceRadius(angle, morphT) {
                let rSphere = 118;
                let cosA = Math.abs(Math.cos(angle)), sinA = Math.abs(Math.sin(angle));
                let rCube = Math.min(145, 102 / Math.max(0.001, Math.max(cosA, sinA))); 
                let rBlob = 118 + 26 * Math.sin(angle * 3 + 1.2) + 18 * Math.cos(angle * 2);

                if (morphT < 0.35) return rSphere * (1 - (morphT/0.35)) + rCube * (morphT/0.35);
                else if (morphT < 0.75) return rCube * (1 - ((morphT-0.35)/0.40)) + rBlob * ((morphT-0.35)/0.40);
                else return rBlob;
            }

            let activeMorph = (prog >= 0.22 && prog < 0.48) ? morphProg : (prog >= 0.48 ? 0.85 : 0);

            if (finaleProg < 1) {
                let linesInCount = 0, linesOutCount = 0;

                for (let i = 0; i < 16; i++) {
                    let angle = (i / 16) * Math.PI * 2;
                    let rayLen = (prog >= 0.48) ? 610 : 255;
                    
                    renderQueue.push({ z: 0, draw: (a) => {
                        ctx.save(); ctx.globalAlpha = a * (1 - finaleProg);
                        ctx.strokeStyle = 'rgba(244, 63, 94, 0.40)'; ctx.lineWidth = 2;
                        ctx.beginPath(); ctx.moveTo(chargeX, surfCY); ctx.lineTo(chargeX + Math.cos(angle) * rayLen, surfCY + Math.sin(angle) * rayLen); ctx.stroke();
                        ctx.restore();
                    }});

                    if (prog >= 0.48) {
                        let dx = surfCX - chargeX;
                        let distToCenter = Math.hypot(dx, 0);
                        let angleDiff = Math.abs(angle - Math.atan2(0, dx));
                        while (angleDiff > Math.PI) angleDiff = Math.abs(angleDiff - Math.PI * 2);
                        if (angleDiff < Math.asin(118 / distToCenter)) { linesInCount++; linesOutCount++; }
                    } else {
                        linesOutCount++;
                    }
                }

                renderQueue.push({ z: 5, draw: (a) => {
                    ctx.save(); ctx.globalAlpha = a * (1 - finaleProg);
                    ctx.beginPath();
                    for (let a = 0; a <= Math.PI * 2; a += 0.05) {
                        let r = getSurfaceRadius(a, activeMorph);
                        a === 0 ? ctx.moveTo(surfCX + Math.cos(a) * r, surfCY + Math.sin(a) * r) : ctx.lineTo(surfCX + Math.cos(a) * r, surfCY + Math.sin(a) * r);
                    }
                    ctx.closePath();
                    let surfGrad = ctx.createRadialGradient(surfCX - 25, surfCY - 25, 10, surfCX, surfCY, 140);
                    surfGrad.addColorStop(0, (prog >= 0.48) ? 'rgba(148, 163, 184, 0.14)' : 'rgba(16, 185, 129, 0.35)');
                    surfGrad.addColorStop(1, (prog >= 0.48) ? 'rgba(239, 68, 68, 0.06)' : 'rgba(16, 185, 129, 0.06)');
                    ctx.fillStyle = surfGrad; ctx.fill();
                    ctx.strokeStyle = (prog >= 0.48) ? '#FBBF24' : '#10B981'; ctx.lineWidth = 3.5; ctx.stroke();
                    ctx.restore();
                }});

                drawCharge3D(ctx, chargeX, surfCY, 0, '+', '#F43F5E', 1);

                renderQueue.push({ z: -50, draw: (a) => {
                    ctx.save(); ctx.globalAlpha = a * (1 - finaleProg);
                    ctx.fillStyle = 'rgba(7, 13, 25, 0.90)'; ctx.strokeStyle = (linesOutCount - linesInCount > 0) ? '#10B981' : '#EF4444'; ctx.lineWidth = 1.5;
                    ctx.beginPath(); ctx.roundRect(35, 25, 230, 96, 8); ctx.fill(); ctx.stroke();
                    
                    if (prog < 0.48) {
                        text(ctx, `Φ_net = +${linesOutCount} LINES (OUT)`, 150, 73, 16, '#10B981');
                    } else {
                        text(ctx, `IN: −${linesInCount}  |  OUT: +${linesOutCount}`, 150, 71, 13, '#FBBF24');
                        text(ctx, 'NET FLUX = 0 (Cancels!)', 150, 99, 16, '#EF4444');
                    }
                    ctx.restore();
                }});
            }

            if (finaleProg > 0) {
                renderQueue.push({ z: -100, draw: (a) => {
                    ctx.save(); ctx.globalAlpha = a * finaleProg;
                    ctx.fillStyle = '#070D19'; ctx.fillRect(0, 0, 900, 500);

                    let condCX = cx, condCY = cy - 10, outerR = 120, innerR = 65;
                    ctx.beginPath(); ctx.arc(condCX, condCY, outerR, 0, Math.PI * 2); ctx.arc(condCX, condCY, innerR, 0, Math.PI * 2, true); ctx.closePath();
                    let metalGrad = ctx.createRadialGradient(condCX - 30, condCY - 30, 20, condCX, condCY, outerR);
                    metalGrad.addColorStop(0, '#1E293B'); metalGrad.addColorStop(1, '#475569');
                    ctx.fillStyle = metalGrad; ctx.fill();
                    ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 3.5; ctx.stroke();
                    
                    text(ctx, 'UPCOMING: FARADAY CAGES & ELECTROSTATIC SHIELDING', cx, 49, 14.5, '#38BDF8');
                    ctx.restore();
                }});
            }

            render3DScene(1.0);

            let subs = [
                {t:0, s:"At the end of our last experiment, we left you with a puzzle:\nwhat happens to electric flux if we completely enclose a charge in a 3D surface?"},
                {t:0.10, s:"Let’s start with a positive charge wrapped inside a simple sphere.\nCount the field lines piercing through: all sixteen lines escape! Outward flux."},
                {t:0.22, s:"Now, let’s morph the sphere into a cube… and now an arbitrary blob!\nCount the lines: still sixteen! Total flux does not care about the wrapper shape!"},
                {t:0.36, s:"This is Gauss’s Law: Total flux through ANY closed surface equals\nthe enclosed charge divided by epsilon-nought: Φ_E = Q_enclosed / ε₀."},
                {t:0.48, s:"What if we move the charge OUTSIDE? Look closely!\nEvery line entering through the left must exit through the right!"},
                {t:0.64, s:"Inward flux cancels outward flux: Net flux from an outside charge is ZERO!\nOnly the charge trapped inside produces net flux."},
                {t:0.76, s:"Positive inside: flux goes out (+). Negative inside: flux comes in (−).\nOutside charge: zero net effect! You’ve just mastered Gauss’s Law!"},
                {t:0.86, s:"Ready to explore how charges distribute on a conductor?\nLet’s discover electrostatic shielding and Faraday cages!"}
            ];
            let currentSubtitle = "";
            for(let i=0; i<subs.length; i++) { if (prog >= subs[i].t) currentSubtitle = subs[i].s; }
            drawCinematicSubtitle(ctx, currentSubtitle, [], prog);
            return;
        }

        // ==============================================================
        // 🌟 STEP 8: FARADAY SHIELDING & CURVATURE (ULTRA-PREMIUM 3D) 🌟
        // ==============================================================
        if (step === 8) {
            // Audio-synced timeline triggers
            let tIntro      = Math.max(0, Math.min(1, prog / 0.10));                         
            let tElectrons  = Math.max(0, Math.min(1, (prog - 0.10) / 0.12));   
            let tBoundary   = Math.max(0, Math.min(1, (prog - 0.22) / 0.13));   
            let tCurvature  = Math.max(0, Math.min(1, (prog - 0.35) / 0.13));   
            let tCavity     = Math.max(0, Math.min(1, (prog - 0.48) / 0.14));   
            let tTantrum    = Math.max(0, Math.min(1, (prog - 0.62) / 0.12));   
            let tGeometries = Math.max(0, Math.min(1, (prog - 0.86) / 0.14));   

            let introAlpha = Math.max(0, 1 - (prog / 0.12));
            let tdAlpha = prog >= 0.10 ? Math.min(1, (prog - 0.10) / 0.05) : 0;
            if (prog > 0.83) tdAlpha = Math.max(0, 1 - (prog - 0.83) / 0.04);

            // 🌟 1. CINEMATIC PROCEDURAL INTRO (High-Speed & Stormy) 🌟
            if (introAlpha > 0) {
                renderQueue.push({ z: -1000, draw: (a) => {
                    ctx.save(); ctx.globalAlpha = a * introAlpha;

                    // --- LEFT: HIGH-SPEED PREMIUM ELEVATOR ---
                    let liftDrop = Math.sin(simTime / 350) * 110; 
                    let elX = cx - 260, elY = cy - 20 + liftDrop;
                    
                    // Dark Metallic Elevator Shaft
                    let shaftGrad = ctx.createLinearGradient(elX - 70, 0, elX + 70, 0);
                    shaftGrad.addColorStop(0, '#020617'); shaftGrad.addColorStop(0.5, '#1E293B'); shaftGrad.addColorStop(1, '#020617');
                    ctx.fillStyle = shaftGrad; ctx.fillRect(elX - 70, cy - 220, 140, 440);
                    
                    // High-Speed Motion Lines (Background)
                    let floorY = (simTime * 0.8) % 150;
                    ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 15;
                    ctx.beginPath();
                    for(let f = -3; f <= 3; f++) {
                        let fy = cy + f * 150 + floorY;
                        if (fy > cy - 220 && fy < cy + 220) { ctx.moveTo(elX - 70, fy); ctx.lineTo(elX + 70, fy); }
                    }
                    ctx.stroke();

                    // Rails
                    ctx.strokeStyle = '#334155'; ctx.lineWidth = 6;
                    ctx.beginPath(); ctx.moveTo(elX - 60, cy - 220); ctx.lineTo(elX - 60, cy + 220); ctx.stroke();
                    ctx.beginPath(); ctx.moveTo(elX + 60, cy - 220); ctx.lineTo(elX + 60, cy + 220); ctx.stroke();

                    // Thick Frosted Glass Cabin
                    let cabinGrad = ctx.createLinearGradient(elX - 60, elY - 90, elX + 60, elY + 90);
                    cabinGrad.addColorStop(0, 'rgba(56, 189, 248, 0.45)');
                    cabinGrad.addColorStop(0.5, 'rgba(15, 23, 42, 0.85)');
                    cabinGrad.addColorStop(1, 'rgba(56, 189, 248, 0.15)');
                    ctx.fillStyle = cabinGrad;
                    ctx.beginPath(); ctx.roundRect(elX - 65, elY - 95, 130, 190, 8); ctx.fill();
                    
                    // Metallic Elevator Frame & Reflections
                    ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 3; ctx.stroke();
                    ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 1; ctx.strokeRect(elX - 60, elY - 90, 120, 180);
                    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)'; ctx.lineWidth = 15;
                    ctx.beginPath(); ctx.moveTo(elX - 40, elY - 90); ctx.lineTo(elX + 60, elY + 10); ctx.stroke();

                    // Realistic Silhouette inside
                    ctx.fillStyle = '#475569';
                    ctx.beginPath(); ctx.arc(elX - 15, elY - 25, 18, 0, Math.PI * 2); ctx.fill(); 
                    ctx.beginPath(); ctx.roundRect(elX - 35, elY + 5, 55, 85, 20); ctx.fill(); 

                    // Holographic Phone Interface
                    let phoneX = elX + 22, phoneY = elY - 5;
                    ctx.fillStyle = 'rgba(56, 189, 248, 0.15)'; ctx.beginPath(); ctx.arc(elX, elY - 15, 30, 0, Math.PI*2); ctx.fill(); 
                    
                    ctx.fillStyle = '#020617'; ctx.beginPath(); ctx.roundRect(phoneX - 8, phoneY - 15, 16, 30, 4); ctx.fill();
                    ctx.fillStyle = '#38BDF8'; ctx.fillRect(phoneX - 6, phoneY - 12, 12, 24); 
                    
                    // Pulsing Disconnect Icon
                    let sigPulse = (simTime / 15) % 40;
                    ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 3; ctx.lineCap = 'round';
                    ctx.beginPath(); ctx.arc(phoneX, phoneY - 25, sigPulse / 2, -Math.PI * 0.8, -Math.PI * 0.2); ctx.stroke();
                    ctx.globalAlpha = a * introAlpha * (1 - sigPulse/40);
                    ctx.beginPath(); ctx.arc(phoneX, phoneY - 25, (sigPulse / 2) + 12, -Math.PI * 0.8, -Math.PI * 0.2); ctx.stroke();
                    
                    ctx.globalAlpha = a * introAlpha;
                    ctx.fillStyle = '#EF4444'; ctx.shadowColor = '#EF4444'; ctx.shadowBlur = 10;
                    ctx.font = 'bold 15px "Plus Jakarta Sans", sans-serif'; ctx.textAlign = 'center';
                    ctx.fillText('NO SIGNAL', elX, elY + 120); ctx.shadowBlur = 0;

                    // --- RIGHT: PREMIUM DRIVING CAR IN VIOLENT STORM ---
                    let carDrive = (simTime * 0.35) % 600 - 300; 
                    let carX = cx + 240 + carDrive, carY = cy + 90;

                    // Speeding Road
                    let roadOffset = (simTime * 0.5) % 60;
                    ctx.strokeStyle = '#334155'; ctx.lineWidth = 6; ctx.setLineDash([35, 25]);
                    ctx.lineDashOffset = -roadOffset;
                    ctx.beginPath(); ctx.moveTo(cx + 40, carY + 25); ctx.lineTo(cx + 440, carY + 25); ctx.stroke(); ctx.setLineDash([]);

                    // Cinematic Rain Effect
                    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)'; ctx.lineWidth = 1;
                    ctx.beginPath();
                    for(let r=0; r<30; r++) {
                        let rx = cx + 40 + ((r * 50 + simTime * 0.8) % 400);
                        let ry = carY - 180 + ((r * 30 + simTime * 1.8) % 250);
                        ctx.moveTo(rx, ry); ctx.lineTo(rx - 30, ry + 50); 
                    }
                    ctx.stroke();

                    // Bezier Sports Car Silhouette
                    let carGrad = ctx.createLinearGradient(carX - 100, carY - 60, carX + 120, carY + 20);
                    carGrad.addColorStop(0, '#7F1D1D'); carGrad.addColorStop(0.5, '#EF4444'); carGrad.addColorStop(1, '#450A0A'); 
                    
                    ctx.fillStyle = carGrad; ctx.shadowColor = '#EF4444'; ctx.shadowBlur = 10;
                    ctx.beginPath(); 
                    ctx.moveTo(carX - 100, carY + 15); ctx.lineTo(carX - 105, carY - 10); 
                    ctx.quadraticCurveTo(carX - 90, carY - 25, carX - 50, carY - 25); 
                    ctx.quadraticCurveTo(carX - 20, carY - 55, carX + 10, carY - 60); 
                    ctx.quadraticCurveTo(carX + 40, carY - 55, carX + 70, carY - 20); 
                    ctx.quadraticCurveTo(carX + 110, carY - 15, carX + 120, carY); 
                    ctx.quadraticCurveTo(carX + 120, carY + 15, carX + 110, carY + 18); 
                    ctx.lineTo(carX - 100, carY + 18);
                    ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
                    ctx.strokeStyle = '#FCA5A5'; ctx.lineWidth = 1.5; ctx.stroke();
                    
                    // Aerodynamic Windows
                    ctx.fillStyle = 'rgba(2, 6, 23, 0.9)';
                    ctx.beginPath(); ctx.moveTo(carX - 45, carY - 22); 
                    ctx.quadraticCurveTo(carX - 20, carY - 50, carX + 10, carY - 53);
                    ctx.quadraticCurveTo(carX + 35, carY - 50, carX + 60, carY - 22);
                    ctx.lineTo(carX - 45, carY - 22); ctx.closePath(); ctx.fill();
                    ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 1; ctx.stroke();

                    // High-End Alloy Wheels
                    let spin = simTime * 0.025;
                    [carX - 65, carX + 70].forEach(wX => {
                        ctx.save(); ctx.translate(wX, carY + 15); ctx.rotate(spin);
                        ctx.fillStyle = '#020617'; ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill();
                        ctx.strokeStyle = '#475569'; ctx.lineWidth = 5; ctx.stroke(); // Tire
                        ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 2.5; // Spokes
                        for(let s=0; s<6; s++) { ctx.rotate((Math.PI*2)/6); ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(18,0); ctx.stroke(); }
                        ctx.restore();
                    });

                    // Dynamic Violent Thunderstorm Striking Exact Roof
                    if (Math.random() > 0.5) { 
                        let bX = cx + 240 + (Math.random() * 200 - 100);
                        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; ctx.shadowColor = '#FBBF24'; ctx.shadowBlur = 35;
                        
                        ctx.beginPath(); 
                        ctx.moveTo(bX, carY - 280); 
                        ctx.lineTo(carX - 45, carY - 180); 
                        ctx.lineTo(carX + 35, carY - 120); 
                        ctx.lineTo(carX, carY - 60); // Hits apex of roof
                        ctx.stroke();
                        
                        // Lightning Branches
                        ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(carX - 45, carY - 180); ctx.lineTo(carX - 90, carY - 110); ctx.stroke();
                        
                        // Strike Bloom
                        ctx.fillStyle = 'rgba(251, 191, 36, 0.45)';
                        ctx.beginPath(); ctx.arc(carX, carY - 60, 80, 0, Math.PI * 2); ctx.fill();
                    }
                    ctx.shadowBlur = 0;
                    
                    // Faraday Energy Shield
                    ctx.strokeStyle = '#10B981'; ctx.lineWidth = 3.5; ctx.setLineDash([12, 12]);
                    ctx.lineDashOffset = simTime * 0.08;
                    ctx.beginPath(); ctx.ellipse(carX + 10, carY - 15, 145, 90, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
                    
                    ctx.fillStyle = '#10B981'; ctx.shadowColor = '#10B981'; ctx.shadowBlur = 12;
                    ctx.font = 'bold 16px "Plus Jakarta Sans", sans-serif'; ctx.textAlign = 'center';
                    ctx.fillText('FARADAY CAGE: SAFE', carX + 10, carY - 120); ctx.shadowBlur = 0;

                    ctx.restore();
                }});
            }

            // 🌟 LOCAL 3D POLYGON ENGINE (Solid Metal Teardrop) 🌟
            function draw3DPoly(pts3D, r, g, b, alpha=1) {
                let U = { x: pts3D[1].x - pts3D[0].x, y: pts3D[1].y - pts3D[0].y, z: pts3D[1].z - pts3D[0].z };
                let V = { x: pts3D[2].x - pts3D[0].x, y: pts3D[2].y - pts3D[0].y, z: pts3D[2].z - pts3D[0].z };
                let nx = U.y*V.z - U.z*V.y; let ny = U.z*V.x - U.x*V.z; let nz = U.x*V.y - U.y*V.x;
                let len = Math.hypot(nx, ny, nz);
                if (len > 0) { nx /= len; ny /= len; nz /= len; }
                
                // Pure 3D Camera Math
                let rotNz = nx * Math.sin(activePan) + nz * Math.cos(activePan);
                let finalNz = ny * Math.sin(activeTilt) + rotNz * Math.cos(activeTilt);
                
                if (finalNz > 0.05) return; // Strict backface cull

                // Smooth horizon fade effect for 3D realism
                let edgeFade = Math.max(0.1, Math.min(1, -finalNz * 2.5));

                let lx = 0.5, ly = -0.7, lz = -0.5; 
                let dot = nx*lx + ny*ly + nz*lz;
                let intensity = 0.35 + 0.65 * Math.max(0, -dot); 
                
                let projected = pts3D.map(p => get3D(p.x, p.y, p.z));
                let avgZ = projected.reduce((sum, p) => sum + p.z, 0) / projected.length;
                
                renderQueue.push({
                    z: avgZ,
                    draw: (gAlpha) => {
                        ctx.save(); ctx.globalAlpha = gAlpha * alpha * edgeFade;
                        ctx.beginPath();
                        projected.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
                        ctx.closePath();
                        ctx.fillStyle = `rgb(${Math.floor(r*intensity)}, ${Math.floor(g*intensity)}, ${Math.floor(b*intensity)})`;
                        ctx.fill();
                        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${0.5 * alpha})`; ctx.lineWidth = 0.8; ctx.stroke();
                        ctx.restore();
                    }
                });
            }

            // 🌟 3D HORIZON-FADING VECTOR ENGINE (Prevents Popping) 🌟
            function drawDepthVector(p1_3d, p2_3d, baseAlpha, color, horizonNormalZ) {
                let p1 = get3D(p1_3d.x, p1_3d.y, p1_3d.z);
                let p2 = get3D(p2_3d.x, p2_3d.y, p2_3d.z);
                let avgZ = (p1.z + p2.z) / 2;
                
                renderQueue.push({ z: avgZ, draw: (a) => {
                    // Horizon fade logic: Smoothly vanishes as it rounds the 3D edge
                    let horizonFade = Math.max(0, Math.min(1, -horizonNormalZ * 5 + 0.5)); 
                    if (horizonFade <= 0) return; 

                    let depthFade = Math.max(0.1, Math.min(1, 1 - (avgZ / 250))); 
                    let lineW = Math.max(0.5, 3.5 - (avgZ / 100));

                    ctx.save();
                    ctx.globalAlpha = a * baseAlpha * depthFade * horizonFade;
                    
                    let angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
                    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = lineW;
                    
                    ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
                    ctx.beginPath(); ctx.moveTo(p2.x, p2.y);
                    ctx.lineTo(p2.x - 12 * Math.cos(angle - Math.PI/6), p2.y - 12 * Math.sin(angle - Math.PI/6));
                    ctx.lineTo(p2.x - 5 * Math.cos(angle), p2.y - 5 * Math.sin(angle));
                    ctx.lineTo(p2.x - 12 * Math.cos(angle + Math.PI/6), p2.y - 12 * Math.sin(angle + Math.PI/6));
                    ctx.closePath(); ctx.fill();
                    ctx.restore();
                }});
            }

            // 🌟 2. SOLID METALLIC TEARDROP MESH 🌟
            if (tdAlpha > 0) {
                function getTeardropRaw(lat, lon) {
                    let cosL = Math.cos(lat);
                    let xProf = 120 * cosL + (cosL > 0 ? 150 * Math.pow(cosL, 3.5) : 0);
                    let yProf = 110 * Math.sin(lat);
                    return { x: xProf * sbR, y: yProf * Math.cos(lon) * sbR, z: yProf * Math.sin(lon) * sbR };
                }
                
                let resLat = 20, resLon = 24;
                for(let i=0; i<resLat; i++) {
                    let lat1 = (i/resLat)*Math.PI; let lat2 = ((i+1)/resLat)*Math.PI; 
                    for(let j=0; j<resLon; j++) {
                        let lon1 = (j/resLon)*Math.PI*2; let lon2 = ((j+1)/resLon)*Math.PI*2;
                        let r1 = getTeardropRaw(lat1, lon1); let r2 = getTeardropRaw(lat1, lon2);
                        let r3 = getTeardropRaw(lat2, lon2); let r4 = getTeardropRaw(lat2, lon1);
                        draw3DPoly([r1, r2, r3, r4], 71, 85, 105, tdAlpha); 
                    }
                }

                // 🌟 3. DYNAMIC MULTI-LAYER CAVITY (Fixed Clipping Bug) 🌟
                if (tCavity > 0) {
                    let cavAlpha = Math.min(1, tCavity * 3) * tdAlpha;
                    let cavRad = 52 * sbR * Math.pow(Math.min(1, tCavity * 1.5), 0.5); 
                    
                    // FIX: Positioned firmly on the FRONT face (Negative Z)
                    let cRaw = { x: -40 * sbR, y: 0, z: -105 * sbR }; 
                    let cPt = get3D(cRaw.x, cRaw.y, cRaw.z);
                    
                    // FIX: Mathematically detect if cavity is facing the camera
                    let cNx = -0.3, cNz = -0.95; 
                    let cRotNz = cNx * Math.sin(activePan) + cNz * Math.cos(activePan);
                    let cFinalNz = cRotNz * Math.cos(activeTilt);

                    // Only render the cavity if it is facing forward!
                    if (cFinalNz < 0.2) {
                        renderQueue.push({ z: cPt.z - 30, draw: (a) => {
                            ctx.save(); ctx.globalAlpha = cavAlpha * a;
                            
                            let scaleX = Math.cos(activePan), scaleY = Math.cos(activeTilt);
                            let ellX = Math.max(5, cavRad * Math.abs(scaleX));
                            let ellY = Math.max(5, cavRad * Math.abs(scaleY));

                            // Base deep black void
                            ctx.beginPath(); ctx.ellipse(cPt.x, cPt.y, ellX, ellY, 0, 0, Math.PI * 2);
                            ctx.fillStyle = '#020617'; ctx.fill(); 
                            
                            // 3D Inner Tunnel Layers
                            for(let d=1; d<=4; d++) {
                                let dScale = 1 - (d * 0.15); 
                                let layerAlpha = 1 - (d * 0.2);
                                ctx.beginPath(); ctx.ellipse(cPt.x - (d*3*scaleX), cPt.y + (d*3*scaleY), ellX * dScale, ellY * dScale, 0, 0, Math.PI * 2);
                                ctx.strokeStyle = `rgba(148, 163, 184, ${layerAlpha})`; ctx.lineWidth = 1; ctx.stroke();
                            }

                            // Sci-Fi Safety Boundary Ring
                            ctx.strokeStyle = '#10B981'; ctx.lineWidth = 2.5 * sbR; ctx.setLineDash([4, 6]); 
                            ctx.lineDashOffset = -simTime * 0.05;
                            ctx.beginPath(); ctx.ellipse(cPt.x, cPt.y, ellX * 0.9, ellY * 0.9, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
                            
                            if (tCavity > 0.5) {
                                let textAlpha = Math.min(1, (tCavity - 0.5) * 4);
                                ctx.globalAlpha = cavAlpha * a * textAlpha;
                                ctx.fillStyle = '#10B981'; ctx.shadowColor = '#10B981'; ctx.shadowBlur = 10;
                                ctx.font = 'bold 18px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; 
                                ctx.fillText('E = 0', cPt.x, cPt.y); ctx.shadowBlur = 0;
                            }
                            ctx.restore();
                        }});
                    }
                }

                // 🌟 4. EXTERNAL TANTRUM LIGHTNING (Striking the 3D Metal) 🌟
                if (tTantrum > 0 && tGeometries === 0) {
                    if (Math.random() > 0.6) { 
                        renderQueue.push({ z: -200, draw: (a) => {
                            ctx.save(); ctx.globalAlpha = a * tTantrum * ((Math.sin(simTime/50)+1)/2);
                            let isLeft = Math.random() > 0.5;
                            let sx = cx + (isLeft ? -300 : 300);
                            let sy = cy - 250;
                            
                            // Tracks the physical 3D edges of the teardrop accurately
                            let hitX = cx + (isLeft ? -100 : 150) * sbR * Math.cos(activePan);
                            let hitY = cy - 80 * sbR * Math.cos(activeTilt);
                            
                            ctx.strokeStyle = '#FBBF24'; ctx.lineWidth = 4; ctx.shadowColor = '#FBBF24'; ctx.shadowBlur = 20;
                            ctx.beginPath(); ctx.moveTo(sx, sy); 
                            ctx.lineTo(sx + (hitX-sx)*0.3 + (Math.random()*50-25), sy + (hitY-sy)*0.3);
                            ctx.lineTo(sx + (hitX-sx)*0.7 + (Math.random()*50-25), sy + (hitY-sy)*0.7);
                            ctx.lineTo(hitX, hitY); ctx.stroke();
                            
                            ctx.fillStyle = 'rgba(251, 191, 36, 0.4)';
                            ctx.beginPath(); ctx.arc(hitX, hitY, 50, 0, Math.PI * 2); ctx.fill();
                            ctx.restore();
                        }});
                    }
                }

                // 🌟 5. HYPER-REALISTIC CURVATURE PHYSICS & HORIZON FADE 🌟
                if (tElectrons > 0) {
                    let ease = tElectrons < 0.5 ? 2 * tElectrons * tElectrons : 1 - Math.pow(-2 * tElectrons + 2, 2) / 2;
                    let numCharges = 140; 
                    
                    for (let i = 0; i < numCharges; i++) {
                        let t = (i + 0.5) / numCharges;
                        
                        // EXTREME CURVATURE MATH: Aggressively shoves charges mathematically into the sharp tip
                        let mappedT = t * (1 - tCurvature) + Math.pow(t, 6) * tCurvature;
                        let lat = Math.acos(1 - 2 * mappedT);
                        let lon = i * Math.PI * (1 + Math.sqrt(5)); 
                        
                        let rawTarget = getTeardropRaw(lat, lon);
                        let target3D = get3D(rawTarget.x, rawTarget.y, rawTarget.z);
                        let start3D = get3D(Math.sin(i*13)*40, Math.cos(i*13)*40, 0);
                        
                        let curX = start3D.x + (target3D.x - start3D.x) * ease;
                        let curY = start3D.y + (target3D.y - start3D.y) * ease;
                        let curZ = start3D.z + (target3D.z - start3D.z) * ease;
                        
                        let nx = Math.cos(lat), ny = Math.sin(lat) * Math.cos(lon), nz = Math.sin(lat) * Math.sin(lon);
                        let rotNz = nx * Math.sin(activePan) + nz * Math.cos(activePan);
                        let finalNz = ny * Math.sin(activeTilt) + rotNz * Math.cos(activeTilt);
                        
                        // Horizon Fade logic for electrons (smoothly disappear when rotating back)
                        let horizonFade = Math.max(0, Math.min(1, -finalNz * 4 + 0.6)); 
                        
                        if (horizonFade > 0 || tElectrons < 1) {
                            renderQueue.push({ z: curZ - 5, draw: (a) => {
                                ctx.save(); ctx.globalAlpha = a * tdAlpha * (tElectrons < 1 ? 1 : horizonFade);
                                let s = Math.max(0.1, 1 + (curZ / 600));
                                ctx.beginPath(); ctx.arc(curX, curY, 3 * sbR * s, 0, Math.PI * 2);
                                ctx.fillStyle = '#38BDF8'; ctx.shadowColor = '#38BDF8'; ctx.shadowBlur = 8 * s; ctx.fill();
                                ctx.restore();
                            }});
                            
                            // Exploding depth-fading vectors radiating out with extreme density at the tip
                            if (tBoundary > 0 && tElectrons >= 1) { 
                                let isTip = nx > 0.5;
                                let isBack = nx < -0.3;
                                // Drastically higher vector density at the sharp tip!
                                let skipRate = isTip ? 1 : (isBack ? 6 : 3); 
                                
                                if (i % skipRate === 0) {
                                    let lineEase = Math.min(1, tBoundary * 2);
                                    let eMag = 1.0 + (nx > 0 ? 8.0 * Math.pow(nx, 4) * tCurvature : 0); 
                                    let lineLen = 35 * eMag * lineEase * sbR; 
                                    
                                    let tipRaw = { x: rawTarget.x + nx * lineLen, y: rawTarget.y + ny * lineLen, z: rawTarget.z + nz * lineLen };
                                    
                                    drawDepthVector(rawTarget, tipRaw, 0.85 * tdAlpha, '#38BDF8', finalNz);
                                }
                            }
                        }
                    }
                }
            }

            // 6. GLITCH-FREE UPCOMING SECTION
            if (tGeometries > 0) {
                renderQueue.push({ z: -100, draw: (a) => {
                    ctx.save(); ctx.globalAlpha = a * Math.min(1, tGeometries * 5);
                    ctx.fillStyle = '#070D19'; ctx.fillRect(0, 0, 900, 500);
                    ctx.fillStyle = 'rgba(7, 13, 25, 0.94)'; ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 1.5;
                    ctx.beginPath(); ctx.roundRect(cx - 300, 20, 600, 52, 10); ctx.fill(); ctx.stroke();
                    text(ctx, 'UPCOMING: GAUSS’S LAW APPLICATIONS & SYMMETRY', cx, 44, 15.5, '#38BDF8');
                    text(ctx, 'Three Geometries, One Powerful Law, and Seriously Beautiful Physics!', cx, 62, 11, '#94A3B8');
                    ctx.restore();
                }});
            }

            render3DScene(1.0);

            let subs = [
                {t:0, s:"Ever wondered why your phone signal gives up in an elevator, or how cars survive lightning?\nRubber shoes are NOT a magical anti-lightning shield against massive discharges! 😄"},
                {t:0.10, s:"Free electrons don't like being crowded! They repel each other and rush outward\nuntil settling on the outer surface: “Excuse me! Too close! I’m moving outside!” 😄"},
                {t:0.22, s:"At electrostatic equilibrium, the surface field has no tangential component: E_tangent = 0!\nThe electric field points strictly perpendicular: E_normal = σ / ε₀."},
                {t:0.35, s:"Charge concentrates near sharp points: smaller radius of curvature means larger density (σ ∝ 1/R)!\nSharper point ➔ more crowding ➔ stronger field! Like a pencil tip, not a beach ball! 😄"},
                {t:0.48, s:"Carve a hollow shell: a Gaussian surface inside the metal bulk encloses zero net charge (Q_enc = 0)!\nFlux is zero, which proves the electric field inside the cavity is strictly ZERO!"},
                {t:0.62, s:"The outside world can have an electrical tantrum, while the inside stays wonderfully calm! 😄\nThis is the Faraday cage: protecting aircraft, sensitive electronics, and shielded rooms."},
                {t:0.74, s:"Lock in the big picture: charges move to surface; E_tangent = 0; E_normal = σ / ε₀;\nsharper surface ➔ stronger field; and hollow metal provides electrostatic shielding!"},
                {t:0.86, s:"Next: we take symmetry, flux, and Gauss’s Law to calculate electric fields for a sphere,\nan infinite cylinder, and an infinite plane sheet! Three geometries, one powerful law!"}
            ];
            let currentSubtitle = "";
            for(let i=0; i<subs.length; i++) { if (prog >= subs[i].t) currentSubtitle = subs[i].s; }
            drawCinematicSubtitle(ctx, currentSubtitle, [], prog);
            return;
        }

        // ==============================================================
        // 🌟 STEP 9: GAUSS'S LAW SYMMETRIES (TRUE 3D RENDER ENGINE) 🌟
        // ==============================================================
        if (step === 9) {
            let tIntro    = Math.max(0, Math.min(1, prog / 0.08));                        
            let tSphere   = Math.max(0, Math.min(1, (prog - 0.08) / 0.16));               
            let tShell    = Math.max(0, Math.min(1, (prog - 0.24) / 0.16));               
            let tCylinder = Math.max(0, Math.min(1, (prog - 0.40) / 0.20));               
            let tPlane    = Math.max(0, Math.min(1, (prog - 0.60) / 0.20));               
            let tPattern  = Math.max(0, Math.min(1, (prog - 0.80) / 0.12));               
            let tOutro    = Math.max(0, Math.min(1, (prog - 0.92) / 0.08));               

            let mathX = 40;           
            let rightCX = 680;        
            let rightCY = 260;

            function get3DLocal(lx, ly, lz) {
                let px = lx * Math.cos(activePan) - lz * Math.sin(activePan);
                let pz = lx * Math.sin(activePan) + lz * Math.cos(activePan);
                let py = ly * Math.cos(activeTilt) - pz * Math.sin(activeTilt);
                let finalZ = ly * Math.sin(activeTilt) + pz * Math.cos(activeTilt);
                return { x: rightCX + px, y: rightCY + py, z: finalZ };
            }

            const drawCharge3DLocal = (lx, ly, lz, sign, color, forceScale=1, alphaMult=1) => {
                let p = get3DLocal(lx, ly, lz);
                let visualScale = Math.max(0.4, forceScale);
                let scale = Math.max(0.2, (1 + (p.z / 600))) * sbR * visualScale; 
                renderQueue.push({
                    z: p.z,
                    draw: (globalAlpha) => {
                        ctx.save(); ctx.globalAlpha = globalAlpha * alphaMult;
                        ctx.shadowColor = color; ctx.shadowBlur = 25 * scale; ctx.fillStyle = color;
                        ctx.beginPath(); ctx.arc(p.x, p.y, 20 * scale, 0, Math.PI*2); ctx.fill();
                        
                        let fontSize = Math.max(12, 24 * scale);
                        ctx.fillStyle = '#FFF'; ctx.font = `bold ${fontSize}px sans-serif`; 
                        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                        ctx.fillText(sign, p.x, p.y + 2*scale); ctx.restore();
                    }
                });
            };

            function queuePolygonLocal(pts, fillStyle, strokeStyle, lineWidth) {
                let avgZ = pts.reduce((sum, p) => sum + p.z, 0) / pts.length;
                renderQueue.push({
                    z: avgZ,
                    draw: (globalAlpha) => {
                        let alpha = Math.max(0.1, Math.min(1, 1 - (avgZ / 300))); 
                        ctx.save(); ctx.globalAlpha = globalAlpha * alpha;
                        ctx.beginPath();
                        pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
                        ctx.closePath();
                        if (fillStyle) { ctx.fillStyle = fillStyle; ctx.fill(); }
                        if (strokeStyle) { ctx.strokeStyle = strokeStyle; ctx.lineWidth = lineWidth; ctx.stroke(); }
                        ctx.restore();
                    }
                });
            }

            function queueLineLocal(p1, p2, color, width, isDashed = false) {
                let avgZ = (p1.z + p2.z) / 2;
                renderQueue.push({
                    z: avgZ,
                    draw: (globalAlpha) => {
                        let alpha = Math.max(0.1, Math.min(1, 1 - (avgZ / 200)));
                        ctx.save(); ctx.globalAlpha = globalAlpha * alpha;
                        ctx.strokeStyle = color; ctx.lineWidth = width;
                        if (isDashed) ctx.setLineDash([5, 5]);
                        ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
                        ctx.restore();
                    }
                });
            }

            function queueVectorLocal(p1, p2, color, dirMult = 1, label = "") {
                let avgZ = (p1.z + p2.z) / 2;
                renderQueue.push({
                    z: avgZ - 10, 
                    draw: (globalAlpha) => {
                        let alpha = Math.max(0.25, Math.min(1, 1 - (avgZ / 150)));
                        ctx.save(); ctx.globalAlpha = globalAlpha * alpha;
                        
                        let x1 = p1.x, y1 = p1.y, x2 = p2.x, y2 = p2.y;
                        if (dirMult < 0) { x1 = p2.x; y1 = p2.y; x2 = p1.x; y2 = p1.y; } 
                        
                        let angle = Math.atan2(y2 - y1, x2 - x1);
                        ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 2.5;
                        
                        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
                        ctx.beginPath(); ctx.moveTo(x2, y2);
                        ctx.lineTo(x2 - 10 * Math.cos(angle - Math.PI/6), y2 - 10 * Math.sin(angle - Math.PI/6));
                        ctx.lineTo(x2 - 5 * Math.cos(angle), y2 - 5 * Math.sin(angle));
                        ctx.lineTo(x2 - 10 * Math.cos(angle + Math.PI/6), y2 - 10 * Math.sin(angle + Math.PI/6));
                        ctx.closePath(); ctx.fill();

                        let pOff = (simTime / 600) % 1; 
                        ctx.beginPath(); ctx.arc(x1 + (x2-x1)*pOff, y1 + (y2-y1)*pOff, 2, 0, Math.PI*2);
                        ctx.fillStyle = '#FFF'; ctx.fill();

                        if (label && alpha > 0.6) {
                            ctx.font = 'bold 16px monospace'; ctx.fillText(label, x2 + 15 * Math.cos(angle), y2 + 15 * Math.sin(angle));
                        }
                        ctx.restore();
                    }
                });
            }

            if (tIntro > 0 && tPattern === 0) {
                renderQueue.push({ z: 1000, draw: (a) => {
                    ctx.save(); ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)'; ctx.lineWidth = 1;
                    ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(540, 50); ctx.lineTo(540, 450); ctx.stroke(); ctx.restore();
                }});
            }

            if (tIntro > 0 && tSphere === 0) {
                renderQueue.push({ z: 1000, draw: (a) => {
                    ctx.save(); ctx.globalAlpha = a * Math.min(1, tIntro * 4);
                    text(ctx, 'GAUSS’S LAW: THE SYMMETRY ENGINE', cx, cy - 20, 42, '#38BDF8');
                    text(ctx, '“Why calculate harder when symmetry does the homework?”', cx, cy + 35, 22, '#F8FAFC');
                    ctx.restore();
                }});
            }

            if (tSphere > 0 && tShell === 0) {
                let globalSceneAlpha = Math.min(1, tSphere * 5) * Math.min(1, (1 - tShell) * 8);
                let activeStep = Math.min(4, Math.floor(tSphere * 5));

                let mathData = [
                    { text: "Spherical Symmetry", isTitle: true, color: "#38BDF8" },
                    { text: "∮ E · dA = Q_{enc} / ε₀" },
                    { text: "E ∮ dA = Q / ε₀" },
                    { text: "E (4πr²) = Q / ε₀" },
                    { text: "E = 1/(4πε₀) · Q/r²", highlight: true }
                ];
                
                renderQueue.push({ z: 1000, draw: (a) => drawCascadingMath(ctx, mathData, mathX, 110, tSphere, activeStep) });

                let gRad = 130 * sbR;
                let vCountLon = Math.max(16, Math.floor(20 * Math.max(0.5, Math.abs(sbQ))));
                let vCountLat = Math.max(12, Math.floor(12 * Math.max(0.5, Math.abs(sbQ))));

                let dLon = Math.PI*2/vCountLon;
                let dLat = Math.PI/vCountLat;

                for(let i=0; i<vCountLat; i++) {
                    let lat = -Math.PI/2 + i*dLat;
                    for(let j=0; j<vCountLon; j++) {
                        let lon = j*dLon;
                        let p1 = get3DLocal(gRad*Math.cos(lat)*Math.cos(lon), gRad*Math.sin(lat), gRad*Math.cos(lat)*Math.sin(lon));
                        let p2 = get3DLocal(gRad*Math.cos(lat)*Math.cos(lon+dLon), gRad*Math.sin(lat), gRad*Math.cos(lat)*Math.sin(lon+dLon));
                        let p3 = get3DLocal(gRad*Math.cos(lat+dLat)*Math.cos(lon+dLon), gRad*Math.sin(lat+dLat), gRad*Math.cos(lat+dLat)*Math.sin(lon+dLon));
                        let p4 = get3DLocal(gRad*Math.cos(lat+dLat)*Math.cos(lon), gRad*Math.sin(lat+dLat), gRad*Math.cos(lat+dLat)*Math.sin(lon));
                        
                        let pz = Math.cos(lat+dLat/2)*Math.cos(lon+dLon/2) * Math.sin(activePan) + Math.cos(lat+dLat/2)*Math.sin(lon+dLon/2) * Math.cos(activePan);
                        
                        if (pz < 0) { 
                            let areaHighlight = (activeStep === 3) ? 0.3 * (1 + Math.sin(simTime/150)) : 0.15;
                            queuePolygonLocal([p1, p2, p3, p4], `rgba(16, 185, 129, ${areaHighlight})`, `rgba(16, 185, 129, 0.6)`, 1.5);
                        } else {
                            queuePolygonLocal([p1, p2, p3, p4], `rgba(16, 185, 129, 0.02)`, `rgba(16, 185, 129, 0.08)`, 0.5);
                        }
                    }
                }

                if (sbQ !== 0) drawCharge3DLocal(0, 0, 0, sbQ >= 0 ? '+' : '−', chargeColor, Math.abs(sbQ));

                if (sbQ !== 0) {
                    let vCountLonVec = Math.max(4, Math.floor(6 * Math.abs(sbQ)));
                    let vCountLatVec = Math.max(2, Math.floor(3 * Math.abs(sbQ)));
                    for(let i=1; i<vCountLatVec; i++) {
                        let lat = -Math.PI/2 + (i/vCountLatVec)*Math.PI;
                        for(let j=0; j<vCountLonVec; j++) {
                            let lon = (j/vCountLonVec)*Math.PI*2;
                            let p1 = get3DLocal(12*Math.cos(lat)*Math.cos(lon), 12*Math.sin(lat), 12*Math.cos(lat)*Math.sin(lon));
                            let p2 = get3DLocal((gRad+60)*Math.cos(lat)*Math.cos(lon), (gRad+60)*Math.sin(lat), (gRad+60)*Math.cos(lat)*Math.sin(lon));
                            queueVectorLocal(p1, p2, fieldColor, fieldDir);
                        }
                    }

                    if (activeStep >= 2) {
                        let pStart = get3DLocal(gRad, 0, 0);
                        let eEnd = get3DLocal(gRad + 70, 0, 0);
                        let aStart = get3DLocal(gRad, -20, 0);
                        let aEnd = get3DLocal(gRad + 70, -20, 0);
                        
                        queueVectorLocal(pStart, eEnd, '#38BDF8', fieldDir, 'E');
                        queueVectorLocal(aStart, aEnd, '#FBBF24', 1, 'dA');

                        renderQueue.push({ z: pStart.z - 20, draw: (alpha) => {
                            ctx.save(); ctx.globalAlpha = alpha;
                            let txtP = get3DLocal(gRad + 30, -40, 0);
                            ctx.fillStyle = '#10B981'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
                            ctx.fillText('E || dA (θ=0°)', txtP.x, txtP.y);
                            ctx.restore();
                        }});
                    }
                    
                    if (activeStep === 1 || activeStep === 2) {
                        renderQueue.push({ z: -200, draw: (a) => {
                            ctx.save(); 
                            let pulse = 0.6 + 0.4 * Math.sin(simTime/150);
                            ctx.globalAlpha = a * pulse;
                            let lblP = get3DLocal(0, -gRad - 40, 0);
                            ctx.fillStyle = '#10B981'; ctx.font = 'bold 18px "Plus Jakarta Sans", sans-serif'; 
                            ctx.textAlign = 'center'; ctx.shadowColor = '#10B981'; ctx.shadowBlur = 10;
                            ctx.fillText('Gaussian Surface', lblP.x, lblP.y);
                            ctx.restore();
                        }});
                    }
                }

                render3DScene(globalSceneAlpha);
            }

            if (tShell > 0 && tCylinder === 0) {
                let globalSceneAlpha = Math.min(1, tShell * 5) * Math.min(1, (1 - tCylinder) * 8);
                let activeStep = Math.min(4, Math.floor(tShell * 5));

                let mathData = [
                    { text: "Inside Hollow Shell", isTitle: true, color: "#F43F5E" },
                    { text: "Gaussian loop encloses nothing." },
                    { text: "Q_{enc} = 0" },
                    { text: "∮ E · dA = 0" },
                    { text: "E = 0 (Inside)", highlight: true }
                ];
                renderQueue.push({ z: 1000, draw: (a) => drawCascadingMath(ctx, mathData, mathX, 110, tShell, activeStep) });

                let sR = 150 * sbR; 
                let gRad = 110 * sbR; 
                
                let vCountLon = Math.max(16, Math.floor(20 * Math.max(0.5, Math.abs(sbQ))));
                let vCountLat = Math.max(12, Math.floor(12 * Math.max(0.5, Math.abs(sbQ))));

                let dLon = Math.PI*2/vCountLon;
                let dLat = Math.PI/vCountLat;

                for(let i=0; i<vCountLat; i++) {
                    let lat = -Math.PI/2 + i*dLat;
                    for(let j=0; j<vCountLon; j++) {
                        let lon = j*dLon;
                        let p1 = get3DLocal(sR*Math.cos(lat)*Math.cos(lon), sR*Math.sin(lat), sR*Math.cos(lat)*Math.sin(lon));
                        let p2 = get3DLocal(sR*Math.cos(lat)*Math.cos(lon+dLon), sR*Math.sin(lat), sR*Math.cos(lat)*Math.sin(lon+dLon));
                        let p3 = get3DLocal(sR*Math.cos(lat+dLat)*Math.cos(lon+dLon), sR*Math.sin(lat+dLat), sR*Math.cos(lat+dLat)*Math.sin(lon+dLon));
                        let p4 = get3DLocal(sR*Math.cos(lat+dLat)*Math.cos(lon), sR*Math.sin(lat+dLat), sR*Math.cos(lat+dLat)*Math.sin(lon));
                        
                        let pz = Math.cos(lat+dLat/2)*Math.cos(lon+dLon/2) * Math.sin(activePan) + Math.cos(lat+dLat/2)*Math.sin(lon+dLon/2) * Math.cos(activePan);
                        
                        if (pz < 0) queuePolygonLocal([p1, p2, p3, p4], `rgba(244, 63, 94, 0.05)`, `rgba(244, 63, 94, 0.6)`, 1.5);
                        else queuePolygonLocal([p1, p2, p3, p4], `rgba(244, 63, 94, 0.01)`, `rgba(244, 63, 94, 0.05)`, 0.5);
                    }
                }

                if (sbQ !== 0) {
                    let numTinyCharges = Math.max(30, Math.floor(120 * Math.abs(sbQ)));
                    let goldenRatio = (1 + Math.sqrt(5)) / 2;
                    
                    for (let i = 0; i < numTinyCharges; i++) {
                        let t = (i + 0.5) / numTinyCharges;
                        let phi = Math.acos(1 - 2 * t);
                        let theta = 2 * Math.PI * i / goldenRatio;
                        
                        let lx = sR * Math.sin(phi) * Math.cos(theta);
                        let ly = sR * Math.sin(phi) * Math.sin(theta);
                        let lz = sR * Math.cos(phi);
                        
                        let p = get3DLocal(lx, ly, lz);
                        
                        renderQueue.push({
                            z: p.z,
                            draw: (a) => {
                                ctx.save(); 
                                let depthFade = Math.max(0.05, Math.min(1, 1 - (p.z / 150)));
                                ctx.globalAlpha = a * depthFade; 
                                
                                let s = Math.max(0.4, (1 + (p.z / 600))) * sbR;
                                ctx.shadowColor = chargeColor; ctx.shadowBlur = 8 * s; ctx.fillStyle = chargeColor;
                                ctx.beginPath(); ctx.arc(p.x, p.y, 4 * s, 0, Math.PI*2); ctx.fill(); ctx.shadowBlur = 0;
                                ctx.fillStyle = '#FFF'; ctx.font = `bold ${8 * s}px sans-serif`; 
                                ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                                ctx.fillText(sbQ >= 0 ? '+' : '−', p.x, p.y + 0.5*s); ctx.restore();
                            }
                        });
                    }
                    
                    let vCountLonVec = Math.max(4, Math.floor(6 * Math.abs(sbQ)));
                    let vCountLatVec = Math.max(2, Math.floor(3 * Math.abs(sbQ)));
                    for(let i=1; i<vCountLatVec; i++) {
                        let lat = -Math.PI/2 + (i/vCountLatVec)*Math.PI;
                        for(let j=0; j<vCountLonVec; j++) {
                            let lon = (j/vCountLonVec)*Math.PI*2;
                            let p1 = get3DLocal(sR*Math.cos(lat)*Math.cos(lon), sR*Math.sin(lat), sR*Math.cos(lat)*Math.sin(lon));
                            let p2 = get3DLocal((sR+60)*Math.cos(lat)*Math.cos(lon), (sR+60)*Math.sin(lat), (sR+60)*Math.cos(lat)*Math.sin(lon));
                            queueVectorLocal(p1, p2, fieldColor, fieldDir);
                        }
                    }
                }

                let vGLon = 20, vGLat = 12;
                for(let j=0; j<vGLon; j++) {
                    let lon = (j/vGLon)*Math.PI*2;
                    for(let i=0; i<vGLat; i++) {
                        let lat = -Math.PI/2 + (i/vGLat)*Math.PI;
                        let p1 = get3DLocal(gRad*Math.cos(lat)*Math.cos(lon), gRad*Math.sin(lat), gRad*Math.cos(lat)*Math.sin(lon));
                        let p2 = get3DLocal(gRad*Math.cos(lat+Math.PI/vGLat)*Math.cos(lon), gRad*Math.sin(lat+Math.PI/vGLat), gRad*Math.cos(lat+Math.PI/vGLat)*Math.sin(lon));
                        let pz = Math.cos(lat)*Math.cos(lon) * Math.sin(activePan) + Math.cos(lat)*Math.sin(lon) * Math.cos(activePan);
                        queueLineLocal(p1, p2, pz < 0 ? `rgba(16, 185, 129, 0.6)` : `rgba(16, 185, 129, 0.1)`, 1.5, true);
                    }
                }
                for(let i=1; i<vGLat; i++) {
                    let lat = -Math.PI/2 + (i/vGLat)*Math.PI;
                    for(let j=0; j<vGLon; j++) {
                        let lon = (j/vGLon)*Math.PI*2;
                        let p1 = get3DLocal(gRad*Math.cos(lat)*Math.cos(lon), gRad*Math.sin(lat), gRad*Math.cos(lat)*Math.sin(lon));
                        let p2 = get3DLocal(gRad*Math.cos(lat)*Math.cos(lon+Math.PI*2/vGLon), gRad*Math.sin(lat), gRad*Math.cos(lat)*Math.sin(lon+Math.PI*2/vGLon));
                        let pz = Math.cos(lat)*Math.cos(lon) * Math.sin(activePan) + Math.cos(lat)*Math.sin(lon) * Math.cos(activePan);
                        queueLineLocal(p1, p2, pz < 0 ? `rgba(16, 185, 129, 0.6)` : `rgba(16, 185, 129, 0.1)`, 1.5, true);
                    }
                }

                renderQueue.push({
                    z: 0,
                    draw: (alpha) => {
                        ctx.save(); ctx.globalAlpha = alpha;
                        if (activeStep >= 3) { ctx.fillStyle = '#10B981'; ctx.font = 'bold 36px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('E = 0', rightCX, rightCY - 15); }
                        if (activeStep >= 2) { drawMathText(ctx, 'Q_{enc} = 0', rightCX, rightCY + 25, 'center'); }
                        
                        if (activeStep === 1 || activeStep === 2) {
                            let pulse = 0.6 + 0.4 * Math.sin(simTime/150);
                            ctx.globalAlpha = alpha * pulse;
                            let lblP = get3DLocal(0, -gRad - 40, 0);
                            ctx.fillStyle = '#10B981'; ctx.font = 'bold 18px "Plus Jakarta Sans", sans-serif'; 
                            ctx.textAlign = 'center'; ctx.shadowColor = '#10B981'; ctx.shadowBlur = 10;
                            ctx.fillText('Gaussian Surface (Inside)', lblP.x, lblP.y);
                        }
                        ctx.restore();
                    }
                });

                render3DScene(globalSceneAlpha);
            }

            if (tCylinder > 0 && tPlane === 0) {
                let globalSceneAlpha = Math.min(1, tCylinder * 5) * Math.min(1, (1 - tPlane) * 8);
                let activeStep = Math.min(4, Math.floor(tCylinder * 5));

                let mathData = [
                    { text: "Cylindrical Symmetry", isTitle: true, color: "#10B981" },
                    { text: "∮ E · dA = Q_{enc} / ε₀" },
                    { text: "Curved Area = 2πrL" },
                    { text: "E (2πrL) = λL / ε₀" },
                    { text: "E = λ / (2πε₀r)", highlight: true }
                ];
                renderQueue.push({ z: 1000, draw: (a) => drawCascadingMath(ctx, mathData, mathX, 110, tCylinder, activeStep) });

                let cW = 100 * sbR, cH = 280; 
                let vCountA = Math.max(8, Math.floor(16 * Math.max(0.5, Math.abs(sbQ))));
                let vCountY = Math.max(4, Math.floor(8 * Math.max(0.5, Math.abs(sbQ))));

                for(let j=0; j<vCountA; j++) {
                    let a = (j/vCountA)*Math.PI*2;
                    for(let i=0; i<vCountY; i++) {
                        let y = -cH/2 + (i/vCountY)*cH;
                        let p1 = get3DLocal(cW*Math.cos(a), y, cW*Math.sin(a));
                        let p2 = get3DLocal(cW*Math.cos(a+Math.PI*2/vCountA), y, cW*Math.sin(a+Math.PI*2/vCountA));
                        let p3 = get3DLocal(cW*Math.cos(a+Math.PI*2/vCountA), y+cH/vCountY, cW*Math.sin(a+Math.PI*2/vCountA));
                        let p4 = get3DLocal(cW*Math.cos(a), y+cH/vCountY, cW*Math.sin(a));
                        
                        let nx = Math.cos(a+Math.PI/vCountA), nz = Math.sin(a+Math.PI/vCountA);
                        let pz = nx * Math.sin(activePan) + nz * Math.cos(activePan);
                        
                        if (pz < 0) {
                            let shade = Math.abs(pz);
                            let areaHighlight = (activeStep === 2 || activeStep === 3) ? 0.3 * (1 + Math.sin(simTime/150)) : 0.1;
                            queuePolygonLocal([p1, p2, p3, p4], `rgba(16, 185, 129, ${areaHighlight + shade*0.3})`, `rgba(16, 185, 129, 0.6)`, 1.5);
                        } else {
                            queuePolygonLocal([p1, p2, p3, p4], null, `rgba(16, 185, 129, 0.05)`, 0.5);
                        }
                    }
                }

                let topCap = [], botCap = [];
                for(let j=0; j<vCountA; j++) {
                    let a = (j/vCountA)*Math.PI*2;
                    topCap.push(get3DLocal(cW*Math.cos(a), -cH/2, cW*Math.sin(a)));
                    botCap.push(get3DLocal(cW*Math.cos(a), cH/2, cW*Math.sin(a)));
                }
                queuePolygonLocal(topCap, `rgba(16, 185, 129, 0.4)`, `rgba(16, 185, 129, 0.8)`, 2);
                queuePolygonLocal(botCap, `rgba(16, 185, 129, 0.4)`, `rgba(16, 185, 129, 0.8)`, 2);

                if (sbQ !== 0) {
                    let lineLen = 320;
                    queueLineLocal(get3DLocal(0, -lineLen/2, 0), get3DLocal(0, lineLen/2, 0), chargeColor, 2);
                    
                    for (let ly = -lineLen/2 + 10; ly <= lineLen/2 - 10; ly += 25) { 
                        let p = get3DLocal(0, ly, 0);
                        renderQueue.push({
                            z: p.z, draw: (a) => {
                                ctx.save(); ctx.globalAlpha = a;
                                let s = Math.max(0.4, (1 + (p.z / 600))) * sbR;
                                ctx.shadowColor = chargeColor; ctx.shadowBlur = 8 * s; ctx.fillStyle = chargeColor;
                                ctx.beginPath(); ctx.arc(p.x, p.y, 6 * s, 0, Math.PI*2); ctx.fill(); ctx.shadowBlur = 0;
                                ctx.fillStyle = '#FFF'; ctx.font = `bold ${10 * s}px sans-serif`; 
                                ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                                ctx.fillText(sbQ >= 0 ? '+' : '−', p.x, p.y + 0.5*s); ctx.restore();
                            }
                        });
                    }

                    let vCountYVec = Math.max(3, Math.floor(5 * Math.abs(sbQ)));
                    let vCountAVec = Math.max(4, Math.floor(6 * Math.abs(sbQ)));
                    for(let i=1; i<vCountYVec; i++) {
                        let y = -cH/2 + (i/vCountYVec)*cH;
                        for(let j=0; j<vCountAVec; j++) {
                            let a = (j/vCountAVec)*Math.PI*2;
                            let p1 = get3DLocal(0, y, 0);
                            let p2 = get3DLocal((cW+60)*Math.cos(a), y, (cW+60)*Math.sin(a));
                            queueVectorLocal(p1, p2, fieldColor, fieldDir);
                        }
                    }

                    if (activeStep >= 2) {
                        let pSurface = get3DLocal(cW, 0, 0);
                        let aVec = get3DLocal(cW + 60, 0, 0);
                        queueVectorLocal(pSurface, aVec, '#FBBF24', 1, 'dA');

                        let eStart = get3DLocal(cW, -20, 0);
                        let eEnd = get3DLocal(cW + 60, -20, 0);
                        queueVectorLocal(eStart, eEnd, '#38BDF8', fieldDir, 'E');

                        renderQueue.push({ z: pSurface.z - 20, draw: (alpha) => {
                            ctx.save(); ctx.globalAlpha = alpha;
                            let txtP = get3DLocal(cW + 35, -40, 0);
                            ctx.fillStyle = '#10B981'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
                            ctx.fillText('E || dA (θ=0°)', txtP.x, txtP.y);
                            ctx.restore();
                        }});
                    }
                }

                renderQueue.push({
                    z: 0,
                    draw: (alpha) => {
                        ctx.save(); ctx.globalAlpha = alpha;
                        if (activeStep >= 1) {
                            let capCenter = get3DLocal(0, -cH/2, 0); let capUp = get3DLocal(0, -cH/2 - 40, 0);
                            ctx.strokeStyle = '#FBBF24'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(capCenter.x, capCenter.y); ctx.lineTo(capUp.x, capUp.y); ctx.stroke();
                            ctx.fillStyle = '#FBBF24'; ctx.beginPath(); ctx.arc(capUp.x, capUp.y, 4, 0, Math.PI*2); ctx.fill();
                            ctx.fillStyle = '#EF4444'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('Flux = 0 (⊥)', capCenter.x - 20, capCenter.y - 35);
                        }
                        
                        if (activeStep === 1 || activeStep === 2) {
                            let pulse = 0.6 + 0.4 * Math.sin(simTime/150);
                            ctx.globalAlpha = alpha * pulse;
                            let lblP = get3DLocal(0, -cH/2 - 60, 0);
                            ctx.fillStyle = '#10B981'; ctx.font = 'bold 18px "Plus Jakarta Sans", sans-serif'; 
                            ctx.textAlign = 'center'; ctx.shadowColor = '#10B981'; ctx.shadowBlur = 10;
                            ctx.fillText('Gaussian Surface', lblP.x, lblP.y);
                        }
                        ctx.restore();
                    }
                });

                render3DScene(globalSceneAlpha);
            }

            if (tPlane > 0 && tPattern === 0) {
                let globalSceneAlpha = Math.min(1, tPlane * 5) * Math.min(1, (1 - tPattern) * 8);
                let activeStep = Math.min(5, Math.floor(tPlane * 6));

                let mathData = [
                    { text: "Planar Symmetry", isTitle: true, color: "#FBBF24" },
                    { text: "Gaussian Pillbox" },
                    { text: "Flux = EA_{top} + EA_{bot} = 2EA" },
                    { text: "2EA = (σA) / ε₀" },
                    { text: "E = σ / 2ε₀", highlight: true },
                    { text: "E is CONSTANT (No r!)", color: "#38BDF8" }
                ];
                renderQueue.push({ z: 1000, draw: (a) => drawCascadingMath(ctx, mathData, mathX, 110, tPlane, activeStep) });

                let boxR = 45 * sbR, boxL = 135 * sbR; 
                let hw = 160, hh = 160; 
                let planePts = [get3DLocal(-hw, -hh, 0), get3DLocal(hw, -hh, 0), get3DLocal(hw, hh, 0), get3DLocal(-hw, hh, 0)];

                for(let a=0; a<Math.PI*2; a+=Math.PI/8) {
                    let z1 = get3DLocal(boxR*Math.cos(a), boxR*Math.sin(a), -boxL);
                    let z2 = get3DLocal(boxR*Math.cos(a+Math.PI/8), boxR*Math.sin(a+Math.PI/8), -boxL);
                    queueLineLocal(z1, z2, '#FBBF24', 2.5, true);
                    if (a % (Math.PI/2) < 0.1) queueLineLocal(z1, get3DLocal(boxR*Math.cos(a), boxR*Math.sin(a), 0), '#FBBF24', 2, true);
                }

                queuePolygonLocal(planePts, sbQ >= 0 ? 'rgba(244, 63, 94, 0.45)' : 'rgba(14, 165, 233, 0.45)', chargeColor, 3.5);

                let areaHighlight = (activeStep === 2 || activeStep === 3) ? 0.3 * (1 + Math.sin(simTime/150)) : 0.15;
                for(let a=0; a<Math.PI*2; a+=Math.PI/8) {
                    let z1 = get3DLocal(boxR*Math.cos(a), boxR*Math.sin(a), boxL);
                    let z2 = get3DLocal(boxR*Math.cos(a+Math.PI/8), boxR*Math.sin(a+Math.PI/8), boxL);
                    queueLineLocal(z1, z2, '#FBBF24', 2.5, true);
                    if (a % (Math.PI/2) < 0.1) queueLineLocal(z1, get3DLocal(boxR*Math.cos(a), boxR*Math.sin(a), 0), '#FBBF24', 2, true);
                }

                if (sbQ !== 0) {
                    let vCountA = Math.max(3, Math.floor(6 * Math.abs(sbQ)));
                    for(let j=0; j<vCountA; j++) {
                        let a = (j/vCountA)*Math.PI*2;
                        let rRadius = 20 * sbR;
                        
                        let f1 = get3DLocal(rRadius*Math.cos(a), rRadius*Math.sin(a), 0); 
                        let f2 = get3DLocal(rRadius*Math.cos(a), rRadius*Math.sin(a), boxL + 40);
                        queueVectorLocal(f1, f2, fieldColor, fieldDir);
                        
                        let b1 = get3DLocal(rRadius*Math.cos(a), rRadius*Math.sin(a), 0); 
                        let b2 = get3DLocal(rRadius*Math.cos(a), rRadius*Math.sin(a), -boxL - 40);
                        queueVectorLocal(b1, b2, fieldColor, fieldDir); 
                    }

                    if (activeStep >= 2) {
                        let capCenterR = get3DLocal(0, 0, boxL);
                        let aVecR = get3DLocal(0, 0, boxL + 60);
                        queueVectorLocal(capCenterR, aVecR, '#FBBF24', 1, 'A');
                        
                        let eStart = get3DLocal(0, -20, 0); 
                        let eEnd = get3DLocal(0, -20, boxL + 60);
                        queueVectorLocal(eStart, eEnd, '#38BDF8', fieldDir, 'E');

                        renderQueue.push({ z: capCenterR.z - 20, draw: (alpha) => {
                            ctx.save(); ctx.globalAlpha = alpha;
                            let txtP = get3DLocal(0, -45, boxL + 30);
                            ctx.fillStyle = '#10B981'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
                            ctx.fillText('θ = 0° (E || A)', txtP.x, txtP.y);
                            ctx.restore();
                        }});
                    }
                }

                renderQueue.push({
                    z: 0,
                    draw: (alpha) => {
                        ctx.save(); ctx.globalAlpha = alpha;
                        ctx.strokeStyle = '#10B981'; ctx.lineWidth = 4; ctx.setLineDash([5, 5]);
                        ctx.beginPath(); 
                        for(let a=0; a<=Math.PI*2; a+=0.2) {
                            let p = get3DLocal(boxR*Math.cos(a), boxR*Math.sin(a), 0);
                            a===0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
                        } ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
                        
                        if (sbQ !== 0) {
                            ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 42px serif'; 
                            ctx.fillText(sbQ >= 0 ? '+σ' : '-σ', planePts[1].x + 15, planePts[1].y + 45);
                        }
                        
                        if (activeStep === 1 || activeStep === 2) {
                            let pulse = 0.6 + 0.4 * Math.sin(simTime/150);
                            ctx.globalAlpha = alpha * pulse;
                            let lblP = get3DLocal(0, -hh - 40, 0);
                            ctx.fillStyle = '#FBBF24'; ctx.font = 'bold 18px "Plus Jakarta Sans", sans-serif'; 
                            ctx.textAlign = 'center'; ctx.shadowColor = '#FBBF24'; ctx.shadowBlur = 10;
                            ctx.fillText('Gaussian Pillbox', lblP.x, lblP.y);
                        }
                        ctx.restore();
                    }
                });

                render3DScene(globalSceneAlpha);
            }

            if (tPattern > 0 && tOutro === 0) {
                renderQueue.push({ z: 1000, draw: (a) => {
                    ctx.save(); ctx.globalAlpha = a * Math.min(1, tPattern * 5) * Math.min(1, (1 - tOutro) * 8);
                    ctx.fillStyle = '#38BDF8'; ctx.font = 'bold 36px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('THE BIG PATTERN: RECOGNIZE SYMMETRY', cx, 50);

                    let panelW = 240, panelH = 340, spacing = 30;
                    let startX = cx - (panelW*1.5 + spacing);

                    function drawGraphBox(x, y, title, subtitle, color, type) {
                        ctx.fillStyle = 'rgba(7, 13, 25, 0.85)'; ctx.strokeStyle = color; ctx.lineWidth = 2.5;
                        ctx.beginPath(); ctx.roundRect(x, y, panelW, panelH, 12); ctx.fill(); ctx.stroke();
                        ctx.fillStyle = color; ctx.font = 'bold 22px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(title, x + panelW/2, y + 40);
                        ctx.fillStyle = '#F8FAFC'; ctx.font = 'bold 18px monospace'; ctx.fillText(subtitle, x + panelW/2, y + 75);

                        let gX = x + 35, gY = y + 110, gW = 170, gH = 190;
                        ctx.strokeStyle = '#475569'; ctx.lineWidth = 2.5;
                        ctx.beginPath(); ctx.moveTo(gX, gY); ctx.lineTo(gX, gY + gH); ctx.lineTo(gX + gW, gY + gH); ctx.stroke();
                        ctx.fillStyle = '#94A3B8'; ctx.font = '14px sans-serif'; ctx.fillText('E', gX - 18, gY + 10); ctx.fillText('r', gX + gW + 15, gY + gH + 5);

                        let plotProg = Math.max(0, Math.min(1, (tPattern - 0.2) / 0.6));
                        let points = Math.floor(gW * plotProg);
                        ctx.strokeStyle = color; ctx.lineWidth = 4.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.shadowColor = color; ctx.shadowBlur = 12;
                        ctx.beginPath();
                        
                        for (let px = 1; px <= points; px++) {
                            let rx = px / gW; let ey = 0;
                            if (type === 'sphere') ey = 0.05 / (rx * rx + 0.05); if (type === 'cylinder') ey = 0.15 / (rx + 0.15); if (type === 'plane') ey = 0.6;                     
                            let plotX = gX + px; let plotY = Math.max(gY, Math.min(gY + gH, gY + gH - (ey * gH)));
                            if (px === 1) ctx.moveTo(plotX, plotY); else ctx.lineTo(plotX, plotY);
                        }
                        ctx.stroke(); ctx.shadowBlur = 0;
                    }
                    drawGraphBox(startX, 100, 'SPHERE', 'E ∝ 1 / r²', '#10B981', 'sphere'); drawGraphBox(startX + panelW + spacing, 100, 'CYLINDER', 'E ∝ 1 / r', '#38BDF8', 'cylinder'); drawGraphBox(startX + 2*(panelW + spacing), 100, 'PLANE', 'E = Constant', '#FBBF24', 'plane');
                    ctx.restore();
                }});
            }

            if (tOutro > 0) {
                renderQueue.push({ z: 1000, draw: (a) => {
                    ctx.save(); ctx.globalAlpha = a * Math.min(1, tOutro * 5); ctx.fillStyle = '#070D19'; ctx.fillRect(0, 0, 900, 500);
                    let blockX = cx - 150, blockY = cy - 80, blockW = 300, blockH = 160;
                    let metalGrad = ctx.createLinearGradient(blockX, blockY, blockX+blockW, blockY+blockH);
                    metalGrad.addColorStop(0, '#1E293B'); metalGrad.addColorStop(0.5, '#64748B'); metalGrad.addColorStop(1, '#0F172A');
                    ctx.fillStyle = metalGrad; ctx.beginPath(); ctx.roundRect(blockX, blockY, blockW, blockH, 15); ctx.fill();
                    ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 4; ctx.stroke();

                    ctx.fillStyle = '#0EA5E9'; ctx.shadowColor = '#0EA5E9'; ctx.shadowBlur = 10;
                    let snapPhase = Math.max(0, 1 - (1 - tOutro) * 3);
                    for (let a = 0; a < Math.PI*2; a+=0.15) {
                        let drawX = cx + Math.cos(a) * (blockW/2 + 2) * snapPhase; let drawY = cy + Math.sin(a) * (blockH/2 + 2) * snapPhase;
                        ctx.beginPath(); ctx.arc(drawX, drawY, 4, 0, Math.PI*2); ctx.fill();
                    }
                    ctx.shadowBlur = 0; ctx.fillStyle = '#10B981'; ctx.font = 'bold 36px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('E = 0', cx, cy + 12);
                    ctx.fillStyle = 'rgba(7, 13, 25, 0.94)'; ctx.strokeStyle = '#F43F5E'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(cx - 320, 40, 640, 60, 10); ctx.fill(); ctx.stroke();
                    ctx.fillStyle = '#F43F5E'; ctx.font = 'bold 20px sans-serif'; ctx.fillText('UPCOMING: ELECTROSTATIC EQUILIBRIUM', cx, 66);
                    ctx.fillStyle = '#94A3B8'; ctx.font = '16px sans-serif'; ctx.fillText('Why does the electric field inside a material disappear completely?', cx, 86);
                    ctx.restore();
                }});
            }

            render3DScene(1.0);

            let subs = [
                {t:0, s:"Can Gauss’s Law actually help us calculate the electric field?\nGauss’s Law works like a superhero when the charge distribution has a nice, clean symmetry!"},
                {t:0.08, s:"Because of spherical symmetry, the electric field has the same magnitude everywhere on the sphere.\nIt is exactly the electric field of a point charge! Gauss’s Law gives us Coulomb’s law elegantly."},
                {t:0.24, s:"But what if we move INSIDE a thin spherical shell?\nOur Gaussian surface encloses no charge. So the electric field disappears! E equals zero inside."},
                {t:0.40, s:"For an infinite line charge, our Gaussian surface is a cylinder. No flux passes through the flat ends.\nLook carefully: the electric field now varies as one over r, not r squared!"},
                {t:0.60, s:"For an infinite plane sheet of charge, we choose a tiny 'pillbox' cylinder.\nThere is no r in the formula: E equals sigma divided by two epsilon naught. The field is constant!"},
                {t:0.80, s:"Look at the pattern! Sphere: one over r squared. Cylinder: one over r. Plane: constant.\nThe secret is not memorising formulas. The secret is knowing how to recognise symmetry."},
                {t:0.92, s:"Next time, what happens when the charge is inside a conductor?\nWe are about to enter the world of electrostatic equilibrium!"}
            ];
            let currentSubtitle = "";
            for(let i=0; i<subs.length; i++) { if (prog >= subs[i].t) currentSubtitle = subs[i].s; }
            drawCinematicSubtitle(ctx, currentSubtitle, [], prog);
            return;
        }

    }

    if (mc.id === 2 || mc.id === 3) {
        text(ctx, mc.title.toUpperCase(), cx, 50, 24, mc.color);
        if (mc.id === 2) {
            const radiusBase = step === 0 ? 40 : 25;
            drawCharge(ctx, cx, cy, '+', '#F43F5E');
            ctx.save(); ctx.strokeStyle = mc.color; ctx.lineWidth = 2;
            for(let i = 1; i <= 6; i++) {
                const r = radiusBase * i * 1.5;
                if (prog * 6 >= i) {
                    ctx.globalAlpha = 1 - (i*0.1);
                    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI*2); ctx.stroke();
                    ctx.fillStyle = mc.color; ctx.font = '12px monospace';
                    ctx.fillText(`${100 - i*15}V`, cx + r + 5, cy);
                }
            }
            ctx.restore();
            if(step === 1 && prog > 0.5) text(ctx, "E = -dV/dr (Steeper gradient = Stronger Field)", cx, 450, 18, '#FFF');
        } else if (mc.id === 3) {
            const gap = step === 0 ? 150 : (step === 1 ? 150 : 250);
            const pHeight = step === 1 ? 300 : 200;
            
            if(step === 2 && prog > 0.2) {
                const drop = Math.min(cy, -100 + (prog * 400));
                ctx.fillStyle = 'rgba(56, 189, 248, 0.2)';
                ctx.fillRect(cx - 100, drop - pHeight/2, 200, pHeight);
                text(ctx, "DIELECTRIC INSERTED", cx, drop, 16, '#38BDF8');
            }

            ctx.fillStyle = 'rgba(255,255,255,0.8)';
            ctx.fillRect(cx - gap/2 - 10, cy - pHeight/2, 10, pHeight); 
            ctx.fillRect(cx + gap/2, cy - pHeight/2, 10, pHeight);      

            for(let y = cy - pHeight/2 + 20; y < cy + pHeight/2; y += 30) {
                const endX = (cx - gap/2) + gap * prog;
                ctx.save(); ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 3; ctx.beginPath();
                ctx.moveTo(cx - gap/2, y); ctx.lineTo(endX, y); ctx.stroke();
                if(prog > 0.5) { ctx.fillStyle = '#FFF'; ctx.beginPath(); ctx.moveTo(cx, y); ctx.lineTo(cx-6, y-6); ctx.lineTo(cx-6, y+6); ctx.fill(); }
                ctx.restore();
            }
            
            text(ctx, "+ + + + +", cx - gap/2 - 25, cy, 20, '#F43F5E');
            text(ctx, "- - - - -", cx + gap/2 + 25, cy, 20, '#0EA5E9');
            
            if (step === 1) text(ctx, "C ∝ Area (Larger plates hold more charge)", cx, 450, 18, '#FFF');
            if (step === 2) text(ctx, "C = εA/d (Dielectric increases capacitance)", cx, 450, 18, '#FFF');
        }
    }
}

function drawCinematicSubtitle(ctx, textString, keywords = [], progress) {
    ctx.save();
    if (textString) {
        const lines = textString.split('\n'); 
        const boxWidth = 860;
        const boxHeight = lines.length > 1 ? 56 : 36; 
        const boxX = (900 - boxWidth) / 2;
        const boxY = 495 - boxHeight; 

        ctx.fillStyle = 'rgba(7, 13, 25, 0.85)'; 
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.3)';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.roundRect(boxX, boxY, boxWidth, boxHeight, 8); ctx.fill(); ctx.stroke();

        ctx.font = '600 15px "Plus Jakarta Sans", sans-serif'; 
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#F8FAFC';
        
        ctx.globalAlpha = Math.min(1, progress * 2);
        
        if (lines.length === 1) {
            ctx.fillText(lines[0], 450, boxY + boxHeight / 2 + 1);
        } else {
            ctx.fillText(lines[0], 450, boxY + boxHeight / 2 - 11);
            ctx.fillText(lines[1], 450, boxY + boxHeight / 2 + 13);
        }
    }
    ctx.restore();
}

function getAudioPath(id, gender, step) {
    // ⭐ FIX B3: Class 1 previously hard-coded the female track list, so choosing
    // Prof. Shuvojit (male) still played Prof. Aditi's narration.
    // Track files for class 1 are one per step, numbered from 1: mc-<n>-<gender>.mp3.
    // (If a male track is missing on the server, the existing speechSynthesis
    //  fallback in playStep() takes over automatically.)
    if (id === 1) {
        return `audio/masterclasses/mc-${step + 1}-${gender}.mp3`;
    }
    return `audio/masterclasses/mc-${id}-step${step}-${gender}.mp3`;
}

function init() {
    injectMasterclasses();
    document.addEventListener('click', e => {
        const card = e.target.closest('.masterclass-card');
        if(card && !e.target.closest('button')) window.openNewMasterclassTheater(card.dataset.masterclassId);
    });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();

})();