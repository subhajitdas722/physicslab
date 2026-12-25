/* ===== plab-sim-skin ===== */
(function () {
    function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
    ready(function () {
        var b = document.createElement('div'); b.id = 'plabSimBar'; document.body.appendChild(b);
        var tt = String(document.title || 'PhysicsLab Simulation');
        if (tt.length > 48) tt = tt.slice(0, 46) + '…';
        var t = document.createElement('div'); t.id = 'plabSimToast'; t.textContent = '⚡ ' + tt + ' · PhysicsLab Simulations'; document.body.appendChild(t);
        requestAnimationFrame(function () { t.classList.add('on'); });
        setTimeout(function () { t.classList.remove('on'); }, 3800);
        var f = document.createElement('button'); f.id = 'plabSimFs'; f.type = 'button'; f.title = 'Fullscreen'; f.innerHTML = '\u26F6';
        f.addEventListener('click', function () {
            var el = document.documentElement;
            if (document.fullscreenElement) { document.exitFullscreen(); return; }
            if (el.requestFullscreen) el.requestFullscreen(); else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
        });
        document.body.appendChild(f);
    });
})();

/* ===== plab-sim-kit ===== */
(function () {
    var TITLE = 'PhysicsLab · Projectile Motion Lab', HELP = ['Choose an angle and speed, then press Launch.','Watch the trajectory, range and maximum height. Change one variable and launch again to compare.','Open Investigation mode only when you need drag, vectors, graphs or deeper measurements.'];
    function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
    ready(function () {
        var home = document.createElement('a');
        home.id = 'plabSimHome'; home.href = '../index.html#simulations';
        home.innerHTML = '\u2190 PhysicsLab';
        document.body.appendChild(home);
        var hb = document.createElement('button');
        hb.id = 'plabSimHelp'; hb.type = 'button'; hb.title = 'How to use this lab'; hb.textContent = '?';
        document.body.appendChild(hb);
        var ov = document.createElement('div'); ov.id = 'plabHelpOv';
        var lis = '';
        for (var i = 0; i < HELP.length; i++) lis += '\u003Cli\u003E' + HELP[i] + '\u003C/li\u003E';
        ov.innerHTML = '\u003Cdiv class="plabHelpCard"\u003E\u003Cdiv class="ph-tag"\u003EPhysicsLab Simulation\u003C/div\u003E\u003Ch3\u003E' + TITLE + '\u003C/h3\u003E\u003Cul\u003E' + lis + '\u003C/ul\u003E\u003Cbutton id="plabHelpOk" type="button"\u003EGot it \u2014 let me experiment\u003C/button\u003E\u003C/div\u003E';
        document.body.appendChild(ov);
        var key = 'plab-help-seen';
        var seen = true;
        try { seen = localStorage.getItem(key) === '1'; } catch (e) { seen = true; }
        function show() { ov.classList.add('on'); setTimeout(function () { ov.classList.remove('on'); }, 15000); }
        function hide() { ov.classList.remove('on'); try { localStorage.setItem(key, '1'); } catch (e2) {} }
        if (!seen) setTimeout(show, 900);
        ov.addEventListener('click', function (e) { if (e.target === ov) hide(); });
        hb.addEventListener('click', show);
        document.getElementById('plabHelpOk').addEventListener('click', hide);
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });
    });
})();

/* ===== plab-sim-kit2 ===== */
(function () {
    function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
    ready(function () {
        var els = [document.getElementById('plabSimHome'), document.getElementById('plabSimHelp'), document.getElementById('plabSimFs')].filter(Boolean);
        if (!els.length) return;
        var t = null;
        function dim() { els.forEach(function (e) { e.classList.add('plab-dim'); }); }
        function wake() {
            els.forEach(function (e) { e.classList.remove('plab-dim'); });
            if (t) clearTimeout(t);
            t = setTimeout(dim, 6000);
        }
        wake();
        ['mousemove', 'touchstart', 'keydown', 'scroll'].forEach(function (ev) { window.addEventListener(ev, wake, { passive: true }); });
    });
})();

/* ===== inline-4 ===== */
// Polyfill for roundRect
        if (window.CanvasRenderingContext2D && !CanvasRenderingContext2D.prototype.roundRect) {
            CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
                if (w < 2 * r) r = w / 2; if (h < 2 * r) r = h / 2;
                this.beginPath(); this.moveTo(x + r, y);
                this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r);
                this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r);
                this.closePath(); return this;
            }
        }

        const simArea = document.getElementById("simArea");
        const canvas = document.getElementById("simCanvas");
        const ctx = canvas.getContext("2d");

        // --- UI LOGIC: TABS & TOGGLES ---
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
                e.target.classList.add('active');
                document.getElementById('tab-' + e.target.dataset.tab).classList.add('active');
            });
        });

        document.getElementById('advPhysicsToggle').addEventListener('change', (e) => {
            document.getElementById('advancedMathPanels').style.display = e.target.checked ? 'flex' : 'none';
        });

        document.querySelectorAll('.btn-collapse').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const body = e.target.closest('.panel-card').querySelector('.panel-body');
                const isHidden = body.style.display === 'none';
                body.style.display = isHidden ? 'flex' : 'none';
                e.target.textContent = isHidden ? '−' : '＋';
            });
        });

        // --- PROCEDURAL BACKGROUNDS ---

        class Particle {
            constructor(x, y, type, color) {
                this.x = x; this.y = y; this.type = type; this.color = color || "#818CF8";
                this.life = 1.0; this.vx = (Math.random() - 0.5) * 6; this.vy = (Math.random() - 1.0) * 6;
                this.size = Math.random() * 4 + 2;
            }
            update(dt) { this.x += this.vx; this.y += this.vy; if(this.type === 'confetti') this.vy += 0.2; this.life -= dt * 1.5; }
            draw(ctx) {
                ctx.save(); ctx.globalAlpha = Math.max(0, this.life); ctx.fillStyle = this.color;
                if (this.type === 'confetti') { ctx.translate(this.x, this.y); ctx.rotate(this.life * 10); ctx.fillRect(-this.size/2, -this.size/2, this.size, this.size); } 
                else { ctx.beginPath(); ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2); ctx.fill(); }
                ctx.restore();
            }
        }

        // --- PHYSICS CONFIG ---
        let isAnimating = false;
        const trailColors = ["#4F46E5", "#10B981", "#F59E0B", "#EF4444", "#3B82F6", "#8B5CF6", "#EC4899"];
        
        // NEW FEATURE: Feather Added for Terminal Velocity Demo
        const objectData = { 
            cannonball: { m: 17.6, d: 0.15, cd: 0.47, e: 0.25, color: "#4F46E5" }, 
            pumpkin: { m: 5, d: 0.37, cd: 0.60, e: 0.40, color: "#F59E0B" }, 
            piano: { m: 400, d: 1.50, cd: 1.00, e: 0.08, color: "#8B5CF6" },
            feather: { m: 0.02, d: 0.10, cd: 1.50, e: 0.05, color: "#FFFFFF" } 
        };
        // ⭐ FIX (physics): rho = atmospheric density (kg/m³) per planet. The Moon has essentially
        // no atmosphere (drag ≈ 0); Jupiter's upper atmosphere is far thinner than Earth's.
        const planetData = { earth: { g: 9.81, rho: 1.2, skyTop: "#0F172A", skyBot: "#1E293B", groundTop: "#4F46E5", groundBot: "#3730A3", dirt: "#1E1B4B" }, moon: { g: 1.62, rho: 0.0, skyTop: "#020617", skyBot: "#0F172A", groundTop: "#64748B", groundBot: "#475569", dirt: "#1E293B" }, jupiter: { g: 24.79, rho: 0.16, skyTop: "#281111", skyBot: "#451A03", groundTop: "#D97706", groundBot: "#92400E", dirt: "#451A03" } };

        const velSlider = document.getElementById("velocity"), velDisplay = document.getElementById("velDisplay");
        const hSlider = document.getElementById("height"), angSlider = document.getElementById("angle");
        const angDisplay = document.getElementById("angDisplay"), hDisplay = document.getElementById("hDisplay");
        const targetSlider = document.getElementById("targetDist"), windSlider = document.getElementById("windSlider");
        const rhoSlider = document.getElementById("rhoSlider"), rhoDisplay = document.getElementById("rhoDisplay"); /* v9.39 */
        (function () { var plSel = document.getElementById("planetSelect"); if (plSel && rhoSlider) plSel.addEventListener("change", function () { var pd = planetData[plSel.value] || {}; rhoSlider.value = (typeof pd.rho === "number") ? pd.rho : 1.2; if (rhoDisplay) rhoDisplay.textContent = parseFloat(rhoSlider.value).toFixed(1) + " kg/m³"; }); })();
        const wallSliderX = document.getElementById("wallDist"), wallSliderH = document.getElementById("wallHeight");
        
        const objSelect = document.getElementById("objectSelect"), planetSelect = document.getElementById("planetSelect");
        const massDisp = document.getElementById("massDisplay"), diamDisp = document.getElementById("diamDisplay"), dragDisp = document.getElementById("dragDisplay"), windDisp = document.getElementById("windDisplay");
        const hitBanner = document.getElementById("hitBanner");
        
        const toggles = { maxR: document.getElementById("maxRangeToggle"), gal: document.getElementById("galileoToggle"), air: document.getElementById("airResToggle"), pred: document.getElementById("predToggle"), wall: document.getElementById("wallToggle"), tape: document.getElementById("tapeToggle"), vTot: document.getElementById("velTotal"), vComp: document.getElementById("velComp"), aTot: document.getElementById("accTotal"), aComp: document.getElementById("accComp") };

        const btnFire = document.getElementById("launchBtn"), btnClear = document.getElementById("clearBtn");
        const btnPlay = document.getElementById("playPauseBtn"), speedRadios = document.getElementsByName("speed");
        const airflowToggle = document.getElementById('airflowToggle'), dragVectorToggle = document.getElementById('dragVectorToggle'), impactData = document.getElementById('impactData');
        const energyCanvas = document.getElementById("energyCanvas"); const energyCtx = energyCanvas ? energyCanvas.getContext("2d") : null;
        const motionGraph = document.getElementById('motionGraph'), motionCtx = motionGraph.getContext('2d');
        const comparisonCanvas = document.getElementById('comparisonCanvas'), comparisonCtx = comparisonCanvas.getContext('2d');
        const sensitivityCanvas = document.getElementById('sensitivityCanvas'), sensitivityCtx = sensitivityCanvas.getContext('2d');
        const regressionCanvas = document.getElementById('regressionCanvas'), regressionCtx = regressionCanvas.getContext('2d'), measurementNoise = document.getElementById('measurementNoise');
        let latestFit = null;
        const uncertaintyToggle = document.getElementById('uncertaintyToggle'), uncertaintySpeed = document.getElementById('uncertaintySpeed'), uncertaintyAngle = document.getElementById('uncertaintyAngle'), uncertaintyWind = document.getElementById('uncertaintyWind');
        let uncertaintySamples = [], uncertaintyDirty = true;
        let energyHistory = [];

        let scale = 25;
        let cameraZoom = 1, cameraAutoFit = true;
        let floorY = 0, cannonBaseX = 0, isPaused = false;
        let pastPaths = [], particles = [];
        let proj = {}, dragState = "none", envTime = 0, activeSnapDot = null, activeGraphDot = null, impactEvent = null;
        let motionGraphMode = 'position';
        let tapeHandleA = { x: 5, y: 0 }, tapeHandleB = { x: 15, y: 5 };
        const equationLensToggle=document.getElementById('equationLensToggle'),apexMicroscopeToggle=document.getElementById('apexMicroscopeToggle'),modelCompareToggle=document.getElementById('modelCompareToggle'),replayTimeline=document.getElementById('replayTimeline'),replayTimelineOut=document.getElementById('replayTimelineOut'),replayPlayBtn=document.getElementById('replayPlayBtn'),apexMicroscope=document.getElementById('apexMicroscope');
        let replayDot=null,replayPlaying=false,replayProgress=1,apexNoticeShown=false,modelCompareCache=null;


        function fitScientificCamera() {
            const pData = planetData[planetSelect.value] || planetData.earth;
            const v0 = parseFloat(velSlider.value) || 0, a = (parseFloat(angSlider.value) || 0) * Math.PI / 180;
            const h0 = parseFloat(hSlider.value) || 0, vx0 = v0 * Math.cos(a), vy0 = v0 * Math.sin(a);
            const flight = (vy0 + Math.sqrt(Math.max(0, vy0 * vy0 + 2 * pData.g * h0))) / pData.g;
            const range = Math.max(18, vx0 * flight, parseFloat(targetSlider.value || 0) + 5);
            const peak = Math.max(8, h0 + vy0 * vy0 / (2 * pData.g));
            const sx = Math.max(4, (canvas.width - cannonBaseX - 55) / (range * 1.08));
            const sy = Math.max(4, (floorY - 105) / (peak * 1.12));
            scale = Math.max(3.2, Math.min(30, sx, sy)) * cameraZoom;
            const readout = document.getElementById('cameraScale');
            if (readout) readout.textContent = (cameraAutoFit ? 'Auto · ' : '') + scale.toFixed(1) + ' px/m';
        }
        function resizeCanvas() {
            if (!simArea) return;
            const cssW = simArea.clientWidth || (window.innerWidth - 640), cssH = simArea.clientHeight || window.innerHeight;
            canvas.width = Math.max(320, Math.round(cssW)); canvas.height = Math.max(320, Math.round(cssH));
            canvas.style.width = cssW + 'px'; canvas.style.height = cssH + 'px';
            floorY = Math.max(100, cssH - 180); cannonBaseX = Math.max(72, cssW * 0.11);
            fitScientificCamera();
            if (!isAnimating) drawScene();
        }
        window.addEventListener("resize", resizeCanvas);

        function updateDisplays() {
            uncertaintyDirty = true;
            velDisplay.innerText = velSlider.value; windDisp.innerText = windSlider.value + " m/s"; if (rhoDisplay && rhoSlider) rhoDisplay.textContent = parseFloat(rhoSlider.value).toFixed(1) + " kg/m³";
            if(angDisplay) angDisplay.innerText = angSlider.value + "°"; if(hDisplay) hDisplay.innerText = parseFloat(hSlider.value).toFixed(1) + " m";
            const obj = objectData[objSelect.value];
            massDisp.innerText = obj.m + " kg"; diamDisp.innerText = obj.d + " m"; dragDisp.innerText = obj.cd.toFixed(2);
            if (cameraAutoFit) fitScientificCamera();
            updateJeeFormulas(); if (!isAnimating) drawScene();
        }

        function updateJeeFormulas() {
            const v0 = parseFloat(velSlider.value), angRad = parseFloat(angSlider.value) * (Math.PI / 180);
            const h0 = parseFloat(hSlider.value), p = planetData[planetSelect.value];
            if (!p) return; const g = p.g;
            const vx0 = v0 * Math.cos(angRad), vy0 = v0 * Math.sin(angRad);
            const T_vac = (vy0 + Math.sqrt(vy0 * vy0 + 2 * g * h0)) / g;
            const H_max = h0 + (vy0 * vy0) / (2 * g), R_vac = vx0 * T_vac;

            document.getElementById("jeeT").innerText = `${isNaN(T_vac) ? 0 : T_vac.toFixed(2)} s`;
            document.getElementById("jeeH").innerText = `${isNaN(H_max) ? 0 : H_max.toFixed(2)} m`;
            document.getElementById("jeeR").innerText = `${isNaN(R_vac) ? 0 : R_vac.toFixed(2)} m`;

            if (toggles.air.checked && pastPaths.length > 0) {
                const latestPath = pastPaths[pastPaths.length - 1];
                if (latestPath && latestPath.path && latestPath.path.length > 0) {
                    const R_sim = latestPath.path.slice(-1)[0].x;
                    const lossPct = Math.max(0, ((R_vac - R_sim) / R_vac) * 100);
                    document.getElementById("rowDragLoss").style.display = "flex";
                    document.getElementById("jeeLoss").innerText = `-${isNaN(lossPct) ? 0 : lossPct.toFixed(1)}% (${R_sim.toFixed(1)}m)`;
                }
            } else { document.getElementById("rowDragLoss").style.display = "none"; }
        }

        velSlider.addEventListener("input", updateDisplays); windSlider.addEventListener("input", updateDisplays); rhoSlider.addEventListener("input", updateDisplays); /* v9.39 */
        hSlider.addEventListener("input", updateDisplays); angSlider.addEventListener("input", updateDisplays);
        targetSlider.addEventListener("input", updateDisplays); objSelect.addEventListener("change", updateDisplays);
        planetSelect.addEventListener("change", () => { updateDisplays(); if (!isAnimating) drawScene(); });
        document.getElementById("velDown").addEventListener("click", () => { velSlider.value = Math.max(0, parseInt(velSlider.value)-1); updateDisplays(); });
        document.getElementById("velUp").addEventListener("click", () => { velSlider.value = Math.min(30, parseInt(velSlider.value)+1); updateDisplays(); });
        Object.values(toggles).forEach(t => { if(t) t.addEventListener("change", () => { updateDisplays(); if (!isAnimating || isPaused) drawScene(); }); });
        function syncSimpleConditions(){document.body.classList.toggle('projectile-air-enabled',!!toggles.air.checked)}
        toggles.air.addEventListener('change',syncSimpleConditions);syncSimpleConditions();
        [airflowToggle, dragVectorToggle].forEach(t => t.addEventListener('change', drawScene));
        // SUBA bridge: accept only bounded, explicit simulation values from an AI/question link.
        (function applySubaState(){var p=new URLSearchParams(location.search);if(p.get('suba')!=='1')return;function set(el,key,min,max){var n=Number(p.get(key));if(Number.isFinite(n))el.value=Math.max(min,Math.min(max,n))}set(velSlider,'velocity',0,30);set(angSlider,'angle',0,90);set(hSlider,'height',0,15);var planet=p.get('planet');if(planetData[planet])planetSelect.value=planet;updateDisplays();var note=document.getElementById('conceptPrompt');if(note)note.textContent='SUBA loaded this state from a question. Predict the range and maximum height before pressing Launch.'})();
        function updateUncertaintyControls(){document.getElementById('uncertaintySpeedOut').textContent=parseFloat(uncertaintySpeed.value).toFixed(1)+'%';document.getElementById('uncertaintyAngleOut').textContent=parseFloat(uncertaintyAngle.value).toFixed(2)+'°';document.getElementById('uncertaintyWindOut').textContent=parseFloat(uncertaintyWind.value).toFixed(2)+' m/s';uncertaintyDirty=true;if(uncertaintyToggle.checked){rebuildUncertainty();drawScene()}else drawSensitivity()}
        [uncertaintyToggle,uncertaintySpeed,uncertaintyAngle,uncertaintyWind].forEach(t=>t.addEventListener('input',updateUncertaintyControls));
        updateUncertaintyControls();

        function setLearningMode(investigation){document.body.classList.toggle('basic-learning-mode',!investigation);document.body.classList.toggle('investigation-learning-mode',investigation);document.getElementById('basicModeBtn').classList.toggle('on',!investigation);document.getElementById('investigationModeBtn').classList.toggle('on',investigation);if(investigation)document.getElementById('advancedMathPanels').style.display='flex';var sideTitle=document.querySelector('.analysis-side-head b'),sideKicker=document.querySelector('.analysis-side-head div span');if(sideTitle)sideTitle.textContent=investigation?'Investigation evidence':'Flight summary';if(sideKicker)sideKicker.textContent=investigation?'Measurements & evidence':'Essential results only'}
        document.getElementById('basicModeBtn').addEventListener('click',()=>setLearningMode(false));document.getElementById('investigationModeBtn').addEventListener('click',()=>setLearningMode(true));setLearningMode(false);
        const presetPrompts={components:'Compare the constant horizontal component with the gravity-controlled vertical component.',apex:'Watch the projectile freeze at the apex: vᵧ becomes zero, but vₓ and downward acceleration remain.',drag:'The cyan ideal path and pink real path reveal the range and height lost to drag.',wind:'Change the wind direction after this launch and compare how relative airflow changes the landing point.',moon:'Launch once on the Moon, then select Earth without changing speed or angle. Compare time, height and range.'};
        document.getElementById('conceptPreset').addEventListener('change',function(){const p=this.value;if(p==='custom')return;setLearningMode(true);toggles.wall.checked=false;toggles.pred.checked=true;toggles.gal.checked=false;modelCompareToggle.checked=false;apexMicroscopeToggle.checked=false;planetSelect.value='earth';windSlider.value=0;rhoSlider.value=1.2;if(p==='components'){velSlider.value=20;angSlider.value=35;hSlider.value=0;toggles.air.checked=false;toggles.gal.checked=true;toggles.vComp.checked=true}else if(p==='apex'){velSlider.value=18;angSlider.value=60;hSlider.value=0;toggles.air.checked=false;equationLensToggle.checked=true;apexMicroscopeToggle.checked=true}else if(p==='drag'){velSlider.value=24;angSlider.value=42;hSlider.value=0;toggles.air.checked=true;modelCompareToggle.checked=true}else if(p==='wind'){velSlider.value=22;angSlider.value=40;hSlider.value=0;toggles.air.checked=true;windSlider.value=10;modelCompareToggle.checked=true}else if(p==='moon'){velSlider.value=18;angSlider.value=45;hSlider.value=0;planetSelect.value='moon';rhoSlider.value=0;toggles.air.checked=false}document.getElementById('conceptPrompt').textContent=presetPrompts[p];uncertaintyDirty=true;modelCompareCache=null;syncSimpleConditions();updateDisplays();drawScene()});
        function setReplayProgress(value){replayProgress=Math.max(0,Math.min(1,value));replayTimeline.value=(replayProgress*100).toFixed(1);replayTimelineOut.textContent=Math.round(replayProgress*100)+'%';const path=pastPaths.at(-1);if(!path||!path.dots.length){replayDot=null;return}const target=(path.dots.at(-1).t||0)*replayProgress;replayDot=path.dots.reduce((a,b)=>Math.abs(b.t-target)<Math.abs(a.t-target)?b:a,path.dots[0])}
        replayTimeline.addEventListener('input',()=>{replayPlaying=false;replayPlayBtn.classList.remove('on');setReplayProgress(parseFloat(replayTimeline.value)/100);drawScene()});replayPlayBtn.addEventListener('click',()=>{if(!pastPaths.length)return;if(replayProgress>=.999)setReplayProgress(0);replayPlaying=!replayPlaying;replayPlayBtn.classList.toggle('on',replayPlaying);replayPlayBtn.textContent=replayPlaying?'❚❚ Replay':'▶ Replay'});
        [equationLensToggle,modelCompareToggle].forEach(t=>t.addEventListener('change',()=>{modelCompareCache=null;if(!modelCompareToggle.checked)document.getElementById('modelCompareReadout').textContent='Enable Ideal vs real to compare the active model with vacuum motion.';drawScene()}));apexMicroscopeToggle.addEventListener('change',()=>{if(!apexMicroscopeToggle.checked)apexMicroscope.classList.remove('show')});

        // Scientific camera: automatic framing plus precise manual zoom.
        document.getElementById('cameraFit').addEventListener('click', () => { cameraAutoFit = true; cameraZoom = 1; fitScientificCamera(); drawScene(); });
        document.getElementById('cameraIn').addEventListener('click', () => { cameraAutoFit = false; cameraZoom = Math.min(2.4, cameraZoom * 1.16); fitScientificCamera(); drawScene(); });
        document.getElementById('cameraOut').addEventListener('click', () => { cameraAutoFit = false; cameraZoom = Math.max(.38, cameraZoom / 1.16); fitScientificCamera(); drawScene(); });
        canvas.addEventListener('wheel', e => { e.preventDefault(); cameraAutoFit = false; cameraZoom = Math.max(.38, Math.min(2.4, cameraZoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08))); fitScientificCamera(); drawScene(); }, { passive: false });

        function getPointerPos(e) { const rect = canvas.getBoundingClientRect(); let cX = e.clientX, cY = e.clientY; if (e.touches && e.touches.length > 0) { cX = e.touches[0].clientX; cY = e.touches[0].clientY; } return { mx: cX - rect.left, my: cY - rect.top }; }

        function handlePointerDown(e) {
            if (isAnimating || e.target !== canvas) return;
            const pos = getPointerPos(e), hPx = hSlider.value * scale, pivotY = floorY - 20 - hPx;
            const targetX = cannonBaseX + (targetSlider.value * scale), wallX = cannonBaseX + (wallSliderX.value * scale), wallTop = floorY - 20 - (wallSliderH.value * scale);
            const tapeAPx = { x: cannonBaseX + (tapeHandleA.x * scale), y: floorY - 20 - (tapeHandleA.y * scale) }, tapeBPx = { x: cannonBaseX + (tapeHandleB.x * scale), y: floorY - 20 - (tapeHandleB.y * scale) };

            if (toggles.tape.checked && Math.hypot(pos.mx - tapeAPx.x, pos.my - tapeAPx.y) < 25) dragState = "tapeA";
            else if (toggles.tape.checked && Math.hypot(pos.mx - tapeBPx.x, pos.my - tapeBPx.y) < 25) dragState = "tapeB";
            else if (Math.hypot(pos.mx - cannonBaseX, pos.my - pivotY) < 70) dragState = "cannon";
            else if (pos.mx > cannonBaseX - 100 && pos.mx < cannonBaseX + 60 && Math.abs(pos.my - pivotY) < 50) dragState = "pedestal";
            else if (Math.hypot(pos.mx - targetX, pos.my - (floorY - 20)) < 60) dragState = "target";
            else if (toggles.wall.checked && Math.abs(pos.mx - wallX) < 40 && pos.my > wallTop - 30 && pos.my < floorY) dragState = "wall";
        }

        function handlePointerMove(e) {
            const pos = getPointerPos(e);
            if (dragState !== "none" && !isAnimating) {
                e.preventDefault();
                if (dragState === "cannon") { let angle = Math.atan2((floorY - 20 - hSlider.value * scale) - pos.my, pos.mx - cannonBaseX) * (180 / Math.PI); angSlider.value = Math.round(Math.max(0, Math.min(90, angle))); updateDisplays(); } 
                else if (dragState === "pedestal") { hSlider.value = Math.max(0, Math.min(15, (floorY - 20 - pos.my) / scale)); updateDisplays(); } 
                else if (dragState === "target") { targetSlider.value = Math.max(5, Math.min(40, (pos.mx - cannonBaseX) / scale)); updateDisplays();  } 
                else if (dragState === "wall") { wallSliderX.value = Math.max(5, Math.min(25, (pos.mx - cannonBaseX) / scale)); wallSliderH.value = Math.max(1, Math.min(12, (floorY - 20 - pos.my) / scale)); } 
                else if (dragState === "tapeA") { tapeHandleA.x = Math.max(0, (pos.mx - cannonBaseX) / scale); tapeHandleA.y = Math.max(0, (floorY - 20 - pos.my) / scale); } 
                else if (dragState === "tapeB") { tapeHandleB.x = Math.max(0, (pos.mx - cannonBaseX) / scale); tapeHandleB.y = Math.max(0, (floorY - 20 - pos.my) / scale); }
                drawScene();
            } else { updateProbeData(pos.mx, pos.my); }
        }

        canvas.addEventListener("mousedown", handlePointerDown); canvas.addEventListener("mousemove", handlePointerMove); window.addEventListener("mouseup", () => dragState = "none");
        canvas.addEventListener("touchstart", handlePointerDown, { passive: false }); canvas.addEventListener("touchmove", handlePointerMove, { passive: false }); window.addEventListener("touchend", () => dragState = "none");

        function initProjectile() {
            impactEvent = null; impactData.classList.remove('live'); impactData.textContent = 'No collision recorded.';apexNoticeShown=false;apexMicroscope.classList.remove('show');replayPlaying=false;replayPlayBtn.classList.remove('on');replayPlayBtn.textContent='▶ Replay';replayDot=null;
            const v0 = parseFloat(velSlider.value), angleRad = parseFloat(angSlider.value) * (Math.PI / 180), h0 = parseFloat(hSlider.value);
            const obj = objectData[objSelect.value], pData = planetData[planetSelect.value];
            const initialTE = (0.5 * obj.m * v0 * v0) + (obj.m * pData.g * h0);
            
            proj = {
                t: 0, x: 0, y: h0, lastX: 0, lastY: h0, lastT: 0, lastStrobeTime: 0,
                vx: v0 * Math.cos(angleRad), vy: v0 * Math.sin(angleRad), ax: 0, ay: -pData.g, 
                path: [{x:0, y:h0}], dots: [{x:0, y:h0, t:0, vx:v0*Math.cos(angleRad), vy:v0*Math.sin(angleRad), isStrobe: true}], 
                props: obj, objType: objSelect.value, color: trailColors[pastPaths.length % trailColors.length],
                lastDotTime: 0, apexFound: false, apexDot: null, initialTE: initialTE
            };

            hitBanner.classList.remove("show"); 

            energyHistory = []; updateEnergyChart(proj.vx, proj.vy, proj.y);
        }

        function updatePhysics() {
            if (isPaused) return;
            let speedMult = 1; Array.from(speedRadios).forEach(r => { if(r.checked) speedMult = parseFloat(r.value); });
            
            const dt = ((1 / 60) * speedMult) / 10, pData = planetData[planetSelect.value], g = pData.g;
            const hasAir = toggles.air.checked, wind = hasAir ? parseFloat(windSlider.value) : 0;
            const airRho = (rhoSlider && !isNaN(parseFloat(rhoSlider.value))) ? parseFloat(rhoSlider.value) : (((typeof pData.rho) === "number") ? pData.rho : 1.2); /* v9.39: user-controlled atmosphere */
            const dragConst = 0.5 * airRho * proj.props.cd * (Math.PI * Math.pow(proj.props.d / 2, 2));
            const wallActive = toggles.wall.checked, wallX = parseFloat(wallSliderX.value), wallH = parseFloat(wallSliderH.value);

            for (let s = 0; s < 10; s++) {
                proj.lastX = proj.x; proj.lastY = proj.y; proj.lastT = proj.t;
                const lastVy = proj.vy;

                let v_rel_x = proj.vx - wind, speed = Math.sqrt(v_rel_x * v_rel_x + proj.vy * proj.vy);
                let dragForce = hasAir ? dragConst * speed * speed : 0;
                
                proj.ax = (hasAir && speed > 0) ? -(dragForce / proj.props.m) * (v_rel_x / speed) : 0;
                proj.ay = -g - ((hasAir && speed > 0) ? (dragForce / proj.props.m) * (proj.vy / speed) : 0);

                let nextVx = proj.vx + proj.ax * dt, nextVy = proj.vy + proj.ay * dt;
                proj.x += 0.5 * (proj.vx + nextVx) * dt; proj.y += 0.5 * (proj.vy + nextVy) * dt;
                proj.vx = nextVx; proj.vy = nextVy; proj.t += dt;

                if (!proj.apexFound && lastVy > 0 && proj.vy <= 0 && proj.y > 0.2) { proj.apexFound = true; proj.apexDot = { x: proj.x, y: proj.y, t: proj.t };if(apexMicroscopeToggle.checked&&!apexNoticeShown){apexNoticeShown=true;apexMicroscope.classList.add('show');setTimeout(()=>apexMicroscope.classList.remove('show'),2800)} }

                if (wallActive && ((proj.lastX < wallX && proj.x >= wallX) || (proj.lastX > wallX && proj.x <= wallX))) {
                    if (proj.y <= wallH) {
                        const preVx = proj.vx, preVy = proj.vy, beforeE = .5 * proj.props.m * (preVx * preVx + preVy * preVy);
                        proj.x = wallX; proj.vx *= -0.5 * proj.props.e;
                        const afterE = .5 * proj.props.m * (proj.vx * proj.vx + proj.vy * proj.vy), loss = Math.max(0, beforeE - afterE);
                        impactEvent = { type:'wall', x:proj.x, y:Math.max(0,proj.y), born:envTime, preVx, preVy, postVx:proj.vx, postVy:proj.vy, loss };
                        impactData.classList.add('live'); impactData.textContent = `Wall impact · before ${Math.hypot(preVx,preVy).toFixed(2)} m/s · after ${Math.hypot(proj.vx,proj.vy).toFixed(2)} m/s · ΔE ${loss.toFixed(1)} J`;
                        for (let i = 0; i < 22; i++) particles.push(new Particle(cannonBaseX + (wallX * scale), floorY - 20 - (proj.y * scale), 'dust', i%2 ? '#EF4444':'#F59E0B'));
                    }
                }

                if (proj.y <= 0) {
                    let dy = proj.lastY - proj.y; let ratio = (dy > 0) ? (proj.lastY / dy) : 1; ratio = Math.max(0, Math.min(1, ratio || 0)); 
                    proj.x = proj.lastX + ((proj.x - proj.lastX) * ratio); proj.y = 0; proj.t = proj.lastT + (dt * ratio);
                    if (isNaN(proj.x) || !isFinite(proj.x)) proj.x = proj.lastX || 0;
                    const landingSpeed = Math.hypot(proj.vx, proj.vy), landingEnergy = .5 * proj.props.m * landingSpeed * landingSpeed;
                    impactEvent = { type:'ground', x:proj.x, y:0, born:envTime, preVx:proj.vx, preVy:proj.vy, postVx:0, postVy:0, loss:landingEnergy };
                    impactData.classList.add('live'); impactData.textContent = `Landing · speed ${landingSpeed.toFixed(2)} m/s · angle ${Math.abs(Math.atan2(proj.vy,proj.vx)*180/Math.PI).toFixed(1)}° · kinetic energy ${landingEnergy.toFixed(1)} J`;

                    proj.path.push({ x: proj.x, y: 0 }); proj.dots.push({ x: proj.x, y: 0, t: proj.t, vx: proj.vx, vy: 0, isStrobe: true });
                    isAnimating = false;

                    const targetDist = parseFloat(targetSlider.value); const isHit = Math.abs(proj.x - targetDist) <= 1.0; 
                    if (isHit) {
                        hitBanner.classList.add("show");
                        const burstX = cannonBaseX + targetDist * scale, burstY = floorY - 45;
                        for(let i=0; i<30; i++) particles.push(new Particle(burstX, burstY, 'confetti', ['#10B981', '#F59E0B', '#3B82F6', '#EC4899'][Math.floor(Math.random()*4)]));
                    } else {
                        for(let i=0; i<15; i++) particles.push(new Particle(cannonBaseX + (proj.x * scale), floorY - 20, 'dust', '#94A3B8'));
                    }

                    pastPaths.push({ path: [...proj.path], dots: [...proj.dots], color: proj.color, apexDot: proj.apexDot, isHit: isHit, objType: proj.objType, props: proj.props, config:{v0:+velSlider.value,angle:+angSlider.value,height:+hSlider.value,g:pData.g,air:toggles.air.checked} });replayProgress=1;replayTimeline.value=100;replayTimelineOut.textContent='100%';replayDot=proj.dots.at(-1);

                    const tr = document.createElement("tr");
                    tr.innerHTML = `<td><span class="legend-dot" style="background: ${proj.color};"></span>#${pastPaths.length}</td><td>${velSlider.value}</td><td>${angSlider.value}°</td><td><b>${isNaN(proj.x) ? 0 : proj.x.toFixed(2)}${isHit ? "🎯" : ""}</b></td>`;
                    const logBody = document.querySelector("#launchTable tbody");
                    if (logBody) { logBody.appendChild(tr); const emptyMsg = document.getElementById("logEmpty"); if (emptyMsg) emptyMsg.style.display = "none"; }

                    updateJeeFormulas(); btnPlay.innerHTML = `▶`; isPaused = false; break;
                }
            }
            proj.path.push({ x: proj.x, y: proj.y });
            if (proj.t - proj.lastDotTime >= 0.1) { 
                // STROBE FEATURE: Save full object render flag every 0.5s
                let isStrobe = (proj.t - proj.lastStrobeTime >= 0.5);
                proj.dots.push({ x: proj.x, y: proj.y, t: proj.t, vx: proj.vx, vy: proj.vy, isStrobe: isStrobe }); 
                proj.lastDotTime += 0.1; 
                if (isStrobe) proj.lastStrobeTime = proj.t;
            }
            updateEnergyChart(proj.vx, proj.vy, proj.y);
        }

        function updateEnergyChart(vx, vy, y) {
            const pData = planetData[planetSelect.value];
            const ke = 0.5 * proj.props.m * ((vx * vx) + (vy * vy)), pe = Math.max(0, proj.props.m * pData.g * y);
            const th = Math.max(0, proj.initialTE - (ke + pe));
            document.getElementById("txtKE").innerText = Math.round(ke) + " J"; document.getElementById("txtPE").innerText = Math.round(pe) + " J";
            document.getElementById("txtTH").innerText = Math.round(th) + " J"; document.getElementById("txtTE").innerText = Math.round(proj.initialTE) + " J";
            if (proj.t !== undefined) { energyHistory.push({ t: proj.t, ke, pe, th, te: proj.initialTE }); drawEnergyGraph(); }
        }

        function drawEnergyGraph() {
            if (!energyCtx || energyHistory.length === 0) return;
            const w = energyCanvas.width, h = energyCanvas.height, pad = 15, plotW = w - pad * 2, plotH = h - pad * 2;
            energyCtx.clearRect(0, 0, w, h);
            
            // Adjust graph lines based on Light/Dark Mode
            const isDark = document.body.classList.contains('dark-mode');
            const gridColor = isDark ? "rgba(255, 255, 255, 0.1)" : "rgba(0, 0, 0, 0.1)";
            const teColor = isDark ? "#FFFFFF" : "#0F172A";

            energyCtx.strokeStyle = gridColor; energyCtx.lineWidth = 1; energyCtx.beginPath();
            energyCtx.moveTo(pad, pad); energyCtx.lineTo(pad, h - pad); energyCtx.lineTo(w - pad, h - pad); energyCtx.stroke();
            const maxT = Math.max(0.5, energyHistory[energyHistory.length - 1].t), maxE = Math.max(10, proj.initialTE);
            function plotLine(key, color, isDashed = false) {
                energyCtx.save(); energyCtx.strokeStyle = color; energyCtx.lineWidth = 2.5; if (isDashed) energyCtx.setLineDash([4, 4]);
                energyCtx.beginPath();
                energyHistory.forEach((pt, idx) => {
                    const x = pad + (pt.t / maxT) * plotW, y = (h - pad) - (pt[key] / maxE) * plotH;
                    if (idx === 0) energyCtx.moveTo(x, y); else energyCtx.lineTo(x, y);
                });
                energyCtx.stroke(); energyCtx.restore();
            }
            plotLine("te", teColor, true); plotLine("ke", "#10B981"); plotLine("pe", "#3B82F6"); plotLine("th", "#F59E0B");       
        }

        function graphSource() {
            if (isAnimating && proj && proj.dots) return proj.dots;
            const latest = pastPaths[pastPaths.length - 1];
            return latest && latest.dots ? latest.dots : [];
        }
        function graphFrame(g, w, h, xLabel) {
            g.clearRect(0, 0, w, h); g.fillStyle = '#071326'; g.fillRect(0, 0, w, h);
            g.strokeStyle = 'rgba(148,180,216,.14)'; g.lineWidth = 1; g.beginPath(); g.moveTo(30, 10); g.lineTo(30, h - 24); g.lineTo(w - 8, h - 24); g.stroke();
            g.fillStyle = 'rgba(185,203,224,.66)'; g.font = "600 8px 'Space Mono', monospace"; g.textAlign = 'right'; g.fillText(xLabel, w - 8, h - 8);
        }
        function graphLine(g, data, xKey, yKey, maxX, minY, maxY, color) {
            const w = g.canvas.width, h = g.canvas.height, pw = w - 40, ph = h - 38, span = Math.max(.001, maxY - minY);
            g.save(); g.strokeStyle = color; g.lineWidth = 2; g.shadowColor = color; g.shadowBlur = 4; g.beginPath();
            data.forEach((d, i) => { const x = 30 + (d[xKey] / Math.max(.001, maxX)) * pw, y = 10 + ((maxY - d[yKey]) / span) * ph; i ? g.lineTo(x, y) : g.moveTo(x, y); });
            g.stroke(); g.restore();
        }
        function drawMotionGraph() {
            const data = graphSource(), w = motionGraph.width, h = motionGraph.height; graphFrame(motionCtx, w, h, 'time →'); if (data.length < 2) return;
            const maxT = Math.max(.1, data[data.length - 1].t);
            if (motionGraphMode === 'position') {
                const maxY = Math.max(1, ...data.map(d => Math.max(d.x, d.y)));
                graphLine(motionCtx, data, 't', 'x', maxT, 0, maxY, '#38bdf8'); graphLine(motionCtx, data, 't', 'y', maxT, 0, maxY, '#a78bfa');
                motionCtx.fillStyle = '#38bdf8'; motionCtx.fillText('x(t)', 60, 18); motionCtx.fillStyle = '#a78bfa'; motionCtx.fillText('y(t)', 100, 18);
            } else {
                const vals = data.flatMap(d => [d.vx, d.vy]), minV = Math.min(-1, ...vals), maxV = Math.max(1, ...vals);
                graphLine(motionCtx, data, 't', 'vx', maxT, minV, maxV, '#34d399'); graphLine(motionCtx, data, 't', 'vy', maxT, minV, maxV, '#fbbf24');
                motionCtx.fillStyle = '#34d399'; motionCtx.fillText('vₓ(t)', 60, 18); motionCtx.fillStyle = '#fbbf24'; motionCtx.fillText('vᵧ(t)', 108, 18);
            }
            if (activeGraphDot) { const gx = 30 + activeGraphDot.t / maxT * (w - 40); motionCtx.strokeStyle = '#f8fafc'; motionCtx.setLineDash([3,3]); motionCtx.beginPath(); motionCtx.moveTo(gx,10); motionCtx.lineTo(gx,h-24); motionCtx.stroke(); motionCtx.setLineDash([]); }
        }
        function drawComparisonGraph() {
            const pair = pastPaths.slice(-2), w = comparisonCanvas.width, h = comparisonCanvas.height; graphFrame(comparisonCtx, w, h, 'range →');
            if (pair.length < 2) { document.getElementById('comparisonReadout').textContent = 'Complete two launches to compare range, height and time.'; return; }
            const all = pair.flatMap(p => p.dots || []), maxX = Math.max(1, ...all.map(d => d.x)), maxY = Math.max(1, ...all.map(d => d.y));
            pair.forEach((p, i) => { const pts = p.dots || []; if (!pts.length) return; comparisonCtx.save(); comparisonCtx.strokeStyle = i ? '#a78bfa' : '#38bdf8'; comparisonCtx.lineWidth = 2.2; comparisonCtx.beginPath(); pts.forEach((d,j)=>{const x=30+d.x/maxX*(w-40),y=10+(maxY-d.y)/maxY*(h-38);j?comparisonCtx.lineTo(x,y):comparisonCtx.moveTo(x,y)}); comparisonCtx.stroke(); comparisonCtx.restore(); });
            const a = pair[0], b = pair[1], ar = a.path[a.path.length-1].x, br = b.path[b.path.length-1].x, at = a.dots[a.dots.length-1].t, bt = b.dots[b.dots.length-1].t;
            const ah = Math.max(...a.dots.map(d=>d.y)), bh = Math.max(...b.dots.map(d=>d.y));
            document.getElementById('comparisonReadout').textContent = `Blue: R ${ar.toFixed(1)} m · H ${ah.toFixed(1)} m · T ${at.toFixed(2)} s  |  Violet: R ${br.toFixed(1)} m · H ${bh.toFixed(1)} m · T ${bt.toFixed(2)} s`;
        }
        function solve3(A,b){const m=A.map((r,i)=>[...r,b[i]]);for(let i=0;i<3;i++){let p=i;for(let j=i+1;j<3;j++)if(Math.abs(m[j][i])>Math.abs(m[p][i]))p=j;[m[i],m[p]]=[m[p],m[i]];const d=m[i][i]||1e-12;for(let k=i;k<4;k++)m[i][k]/=d;for(let j=0;j<3;j++)if(j!==i){const f=m[j][i];for(let k=i;k<4;k++)m[j][k]-=f*m[i][k]}}return[m[0][3],m[1][3],m[2][3]]}
        function drawExperimentalFit(){const source=graphSource(),g=regressionCtx,w=regressionCanvas.width,h=regressionCanvas.height;g.clearRect(0,0,w,h);g.fillStyle='#071326';g.fillRect(0,0,w,h);if(source.length<5){latestFit=null;return}const noise=parseFloat(measurementNoise.value)||0,last=source[source.length-1],fitKey=[source.length,last.t,last.x,noise,toggles.air.checked].join('|');if(latestFit&&latestFit.key===fitKey)return;const data=source.filter((_,i)=>i%Math.max(1,Math.floor(source.length/70))===0).map((d,i)=>({t:d.t,x:d.x+Math.sin(i*17.13+.7)*noise,y:d.y+Math.sin(i*12.97+1.3)*noise})),n=data.length,S=[0,0,0,0,0],Y=[0,0,0];data.forEach(d=>{const t=d.t,t2=t*t;S[0]+=t;S[1]+=t2;S[2]+=t2*t;S[3]+=t2*t2;Y[0]+=d.y;Y[1]+=t*d.y;Y[2]+=t2*d.y});const coef=solve3([[n,S[0],S[1]],[S[0],S[1],S[2]],[S[1],S[2],S[3]]],Y),sumT=data.reduce((s,d)=>s+d.t,0),sumX=data.reduce((s,d)=>s+d.x,0),sumTT=data.reduce((s,d)=>s+d.t*d.t,0),sumTX=data.reduce((s,d)=>s+d.t*d.x,0),ux=(n*sumTX-sumT*sumX)/(n*sumTT-sumT*sumT||1),gEst=-2*coef[2],rmse=Math.sqrt(data.reduce((s,d)=>s+Math.pow(d.y-(coef[0]+coef[1]*d.t+coef[2]*d.t*d.t),2),0)/n),maxT=data.at(-1).t,maxY=Math.max(1,...data.map(d=>d.y));latestFit={key:fitKey,g:gEst,ux,rmse,n,coef,noise,time:maxT,range:data.at(-1).x,air:toggles.air.checked};document.getElementById('estimatedG').textContent=gEst.toFixed(3)+' m/s²';document.getElementById('estimatedUx').textContent=ux.toFixed(3)+' m/s';document.getElementById('fitRmse').textContent=rmse.toFixed(3)+' m';document.getElementById('fitSamples').textContent=n;g.strokeStyle='rgba(148,180,216,.15)';g.beginPath();g.moveTo(28,9);g.lineTo(28,h-23);g.lineTo(w-8,h-23);g.stroke();g.fillStyle='#38bdf8';data.forEach(d=>{const x=28+d.t/maxT*(w-38),y=9+(maxY-d.y)/maxY*(h-34);g.beginPath();g.arc(x,y,1.5,0,Math.PI*2);g.fill()});g.strokeStyle='#fbbf24';g.lineWidth=2;g.beginPath();for(let i=0;i<=80;i++){const t=maxT*i/80,yv=coef[0]+coef[1]*t+coef[2]*t*t,x=28+t/maxT*(w-38),y=9+(maxY-yv)/maxY*(h-34);i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();g.fillStyle='#9fb4cb';g.font="700 8px 'Space Mono', monospace";g.fillText('measured y(t)',35,14);g.fillStyle='#fbbf24';g.fillText('quadratic fit',122,14)}
        measurementNoise.addEventListener('input',()=>{document.getElementById('measurementNoiseOut').textContent=parseFloat(measurementNoise.value).toFixed(2)+' m';drawExperimentalFit()});document.getElementById('downloadLabReport').addEventListener('click',()=>{drawExperimentalFit();if(!latestFit)return;const report={title:'PhysicsLab Projectile Experiment',created:new Date().toISOString(),model:latestFit.air?'quadratic-drag trajectory fitted with a constant-acceleration reference':'ideal constant-acceleration fit',measurementNoise_m:latestFit.noise,samples:latestFit.n,estimatedGravity_mps2:latestFit.g,estimatedHorizontalVelocity_mps:latestFit.ux,verticalFit_coefficients:{intercept:latestFit.coef[0],linear:latestFit.coef[1],quadratic:latestFit.coef[2]},rmse_m:latestFit.rmse,flightTime_s:latestFit.time,measuredRange_m:latestFit.range};const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));a.download='projectile-experiment-report.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)});

        document.querySelectorAll('[data-motion-graph]').forEach(button => button.addEventListener('click', () => { motionGraphMode = button.dataset.motionGraph; document.querySelectorAll('[data-motion-graph]').forEach(b => b.classList.toggle('on', b === button)); drawMotionGraph(); }));
        motionGraph.addEventListener('mousemove', event => { const data = graphSource(); if (!data.length) return; const rect = motionGraph.getBoundingClientRect(), fraction = Math.max(0, Math.min(1, (event.clientX - rect.left - 30 * rect.width / motionGraph.width) / Math.max(1, rect.width - 40 * rect.width / motionGraph.width))), target = fraction * data[data.length - 1].t; activeGraphDot = data.reduce((best,d)=>Math.abs(d.t-target)<Math.abs(best.t-target)?d:best,data[0]); document.getElementById('graphCursorReadout').textContent = `t ${activeGraphDot.t.toFixed(2)} s · x ${activeGraphDot.x.toFixed(2)} m · y ${activeGraphDot.y.toFixed(2)} m · vₓ ${activeGraphDot.vx.toFixed(2)} · vᵧ ${activeGraphDot.vy.toFixed(2)} m/s`; drawMotionGraph(); drawScene(); });
        motionGraph.addEventListener('mouseleave', () => { activeGraphDot = null; document.getElementById('graphCursorReadout').textContent = 'Move across the graph to inspect the trajectory.'; drawMotionGraph(); drawScene(); });

        function updateProbeData(mx, my) {
            let found = false, closestDist = 0.8, closestDot = null;
            const mX = (mx - cannonBaseX) / scale, mY = ((floorY - 20) - my) / scale;
            const allPaths = [...pastPaths]; if (isAnimating) allPaths.push({ dots: proj.dots });
            allPaths.forEach(p => p.dots.forEach(d => {
                const dist = Math.hypot(d.x - mX, d.y - mY);
                if (dist < closestDist) { closestDist = dist; closestDot = d; found = true; }
            }));
            activeSnapDot = (found && closestDot) ? closestDot : null;

            if (activeSnapDot) {
                document.getElementById("probeStatus").innerText = "LOCKED: Trajectory Data Acquired";
                document.getElementById("probeTime").innerText = activeSnapDot.t.toFixed(2) + " s";
                document.getElementById("probeRange").innerText = activeSnapDot.x.toFixed(2) + " m";
                document.getElementById("probeHeight").innerText = activeSnapDot.y.toFixed(2) + " m";
                document.getElementById("probeSpeed").innerText = Math.hypot(activeSnapDot.vx, activeSnapDot.vy).toFixed(2) + " m/s";
                document.getElementById("probeComp").innerText = `${activeSnapDot.vx.toFixed(1)} | ${activeSnapDot.vy.toFixed(1)}`;
                document.getElementById("hudProbe").classList.add("locked");
            } else {
                document.getElementById("probeStatus").innerText = "SCANNING: Hover near trajectory line";
                document.getElementById("probeTime").innerText = "--"; document.getElementById("probeRange").innerText = "--";
                document.getElementById("probeHeight").innerText = "--"; document.getElementById("probeSpeed").innerText = "--";
                document.getElementById("probeComp").innerText = "--";
                document.getElementById("hudProbe").classList.remove("locked");
            }
        }

        // --- DRAWING FUNCTIONS ---

        function drawPhysicsObject(ctx, px, py, type, props, alpha = 1.0) {
            ctx.save();
            ctx.globalAlpha = alpha;
            if (type === 'piano') {
                ctx.fillStyle = props.color; ctx.beginPath(); ctx.roundRect(px - 14, py - 14, 28, 28, 4); ctx.fill();
                ctx.fillStyle = "#fff"; ctx.fillRect(px - 10, py, 20, 8); ctx.fillStyle = "#000"; ctx.fillRect(px - 6, py, 2, 5); ctx.fillRect(px - 2, py, 2, 5); ctx.fillRect(px + 4, py, 2, 5);
            } else if (type === 'pumpkin') {
                ctx.fillStyle = props.color; ctx.beginPath(); ctx.ellipse(px, py, 13, 11, 0, 0, Math.PI*2); ctx.fill();
                ctx.strokeStyle = "#92400e"; ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = "#15803d"; ctx.fillRect(px - 2, py - 16, 4, 7); 
            } else if (type === 'feather') {
                ctx.fillStyle = props.color; ctx.beginPath(); ctx.ellipse(px, py, 12, 5, Math.PI/4, 0, Math.PI*2); ctx.fill();
                ctx.strokeStyle = "#94A3B8"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(px-9, py-9); ctx.lineTo(px+9, py+9); ctx.stroke();
            } else { // Cannonball
                ctx.beginPath(); ctx.arc(px, py, 11, 0, Math.PI * 2); ctx.fillStyle = props.color; ctx.fill(); ctx.fillStyle = "rgba(255,255,255,0.4)"; ctx.beginPath(); ctx.arc(px - 3, py - 3, 4, 0, Math.PI*2); ctx.fill();
            }
            ctx.restore();
        }

        function drawRealisticScenery(planet) {
            ctx.save(); ctx.globalAlpha = 0.15; 
            if (planet === 'earth') {
                const mntGrad = ctx.createLinearGradient(0, floorY - 300, 0, floorY); mntGrad.addColorStop(0, "rgba(255,255,255,0.1)"); mntGrad.addColorStop(1, "rgba(79,70,229,0.3)");
                ctx.fillStyle = mntGrad; ctx.beginPath(); ctx.moveTo(0, floorY); ctx.lineTo(canvas.width * 0.15, floorY - 200); ctx.lineTo(canvas.width * 0.3, floorY - 80); ctx.lineTo(canvas.width * 0.5, floorY - 350); ctx.lineTo(canvas.width * 0.7, floorY - 150); ctx.lineTo(canvas.width * 0.85, floorY - 250); ctx.lineTo(canvas.width, floorY - 50); ctx.lineTo(canvas.width, floorY); ctx.fill();
            } else if (planet === 'moon') {
                ctx.fillStyle = "#3B82F6"; ctx.beginPath(); ctx.arc(canvas.width * 0.8, floorY - 250, 100, 0, Math.PI * 2); ctx.fill();
                ctx.strokeStyle = "rgba(255,255,255,0.3)"; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(canvas.width * 0.3, floorY, 150, 40, 0, Math.PI, 0); ctx.stroke(); ctx.beginPath(); ctx.ellipse(canvas.width * 0.7, floorY, 200, 60, 0, Math.PI, 0); ctx.stroke();
            } else if (planet === 'jupiter') {
                ctx.fillStyle = "#EF4444"; ctx.beginPath(); ctx.ellipse(canvas.width * 0.65, floorY - 200, 150, 70, -0.2, 0, Math.PI * 2); ctx.fill();
                ctx.strokeStyle = "rgba(245, 158, 11, 0.4)"; ctx.lineWidth = 50; ctx.beginPath(); ctx.moveTo(0, floorY - 100); ctx.quadraticCurveTo(canvas.width / 2, floorY - 50, canvas.width, floorY - 150); ctx.stroke();
                ctx.strokeStyle = "rgba(217, 119, 6, 0.3)"; ctx.lineWidth = 80; ctx.beginPath(); ctx.moveTo(0, floorY - 300); ctx.quadraticCurveTo(canvas.width / 2, floorY - 350, canvas.width, floorY - 250); ctx.stroke();
            }
            ctx.restore();
        }

        function drawWatermark() {
            ctx.save(); ctx.translate(canvas.width / 2, floorY / 2 - 40); ctx.rotate(-10 * (Math.PI / 180));
            ctx.font = "800 48px 'Plus Jakarta Sans', sans-serif"; ctx.fillStyle = "rgba(255, 255, 255, 0.10)"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("PHYSICSLAB • SIMULATION ENGINE", 0, 0);
            ctx.font = "600 18px 'Plus Jakarta Sans', sans-serif"; ctx.fillStyle = "rgba(255, 255, 255, 0.08)"; ctx.fillText("ADVANCED PROJECTILE MOTION", 0, 40);
            ctx.restore();
        }

        let plabStars = null;
        function drawStarfield() {
            if (!plabStars) {
                plabStars = [];
                let s = 42;
                for (let i = 0; i < 90; i++) { s = (s * 16807) % 2147483647; plabStars.push({ x: (s % 1000) / 1000, y: (s % 997) / 997, r: 0.4 + (s % 13) / 10 }); }
            }
            ctx.fillStyle = '#FFFFFF';
            plabStars.forEach(st => { ctx.globalAlpha = 0.22 + 0.5 * ((st.r - 0.4) / 1.3); ctx.beginPath(); ctx.arc(st.x * canvas.width, st.y * canvas.height * 0.72, st.r, 0, Math.PI * 2); ctx.fill(); });
            ctx.globalAlpha = 1;
        }

        function plabEnergyBars(E0, pD) { /* v9.27: PhET-style KE / PE / HEAT bars */
            if (!isAnimating || !proj || !proj.path || !proj.path.length || !(E0 > 0)) return;
            const KE = 0.5 * proj.props.m * (proj.vx * proj.vx + proj.vy * proj.vy);
            const PE = Math.max(0, proj.props.m * pD.g * proj.y);
            let heat = E0 - KE - PE;
            if (heat < 0.015 * E0) heat = 0; /* numeric dust — vacuum must show a ZERO heat bar */
            const bars = [['KE', KE, '#F59E0B'], ['PE', PE, '#10B981'], ['HEAT', heat, '#EF4444']];
            const bw = 26, bh = 84, gap = 13;
            const bx = canvas.width - (3 * bw + 2 * gap) - 34, by = 26;
            ctx.save();
            ctx.fillStyle = 'rgba(8, 12, 28, 0.72)';
            ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 1;
            ctx.beginPath();
            if (ctx.roundRect) ctx.roundRect(bx - 13, by - 11, 3 * bw + 2 * gap + 26, bh + 46, 10); else ctx.rect(bx - 13, by - 11, 3 * bw + 2 * gap + 26, bh + 46);
            ctx.fill(); ctx.stroke();
            bars.forEach(function (b, i) {
                const x = bx + i * (bw + gap);
                const frac = Math.max(0, Math.min(1, b[1] / E0));
                ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fillRect(x, by, bw, bh);
                ctx.fillStyle = b[2]; ctx.fillRect(x, by + bh * (1 - frac), bw, bh * frac);
                ctx.fillStyle = '#CBD5E1'; ctx.font = "700 9px 'Space Mono', monospace"; ctx.textAlign = 'center';
                ctx.fillText(b[0], x + bw / 2, by + bh + 14);
                ctx.fillStyle = 'rgba(203,213,225,0.78)'; ctx.font = "600 8.5px 'Space Mono', monospace";
                ctx.fillText(Math.round(100 * frac) + '%', x + bw / 2, by + bh + 26);
            });
            ctx.restore();
        }

        function drawScientificGrid() {
            const metreStep = scale >= 18 ? 5 : scale >= 8 ? 10 : 20;
            const pxStep = metreStep * scale;
            ctx.save();
            ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(125, 180, 225, 0.085)';
            for (let x = cannonBaseX; x < canvas.width; x += pxStep) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, floorY - 20); ctx.stroke(); }
            for (let x = cannonBaseX - pxStep; x > 0; x -= pxStep) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, floorY - 20); ctx.stroke(); }
            for (let y = floorY - 20; y > 0; y -= pxStep) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke(); }
            ctx.strokeStyle = 'rgba(125, 211, 252, 0.28)'; ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.moveTo(cannonBaseX, 0); ctx.lineTo(cannonBaseX, floorY - 20); ctx.lineTo(canvas.width, floorY - 20); ctx.stroke();
            ctx.fillStyle = 'rgba(190, 215, 239, 0.66)'; ctx.font = "600 9px 'Space Mono', monospace"; ctx.textAlign = 'center';
            let m = 0; for (let x = cannonBaseX; x < canvas.width; x += pxStep, m += metreStep) ctx.fillText(m + ' m', x, floorY - 26);
            ctx.textAlign = 'right'; m = metreStep; for (let y = floorY - 20 - pxStep; y > 25; y -= pxStep, m += metreStep) ctx.fillText(m + ' m', cannonBaseX - 7, y + 3);
            ctx.restore();
        }

        function drawAtmosphereGraphics() {
            if (!toggles.air.checked || !airflowToggle.checked) return;
            const rho = parseFloat(rhoSlider.value) || 0, wind = parseFloat(windSlider.value) || 0;
            ctx.save();
            const spacing = Math.max(58, 112 - rho * 18), ambientLen = Math.min(42, 10 + Math.abs(wind) * 1.8), dir = wind < 0 ? -1 : 1;
            ctx.strokeStyle = `rgba(56,189,248,${Math.min(.32,.08+rho*.065)})`; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = 1;
            if (Math.abs(wind) > .2) for (let y = 105; y < floorY - 45; y += spacing) for (let x = 42; x < canvas.width - 25; x += spacing * 1.25) {
                const x2 = x + ambientLen * dir; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x2,y); ctx.stroke();
                ctx.beginPath(); ctx.moveTo(x2,y); ctx.lineTo(x2-5*dir,y-3); ctx.lineTo(x2-5*dir,y+3); ctx.fill();
            }
            if (isAnimating && proj && Number.isFinite(proj.x)) {
                const px = cannonBaseX + proj.x * scale, py = floorY - 20 - proj.y * scale, flowX = wind - proj.vx, flowScreenY = proj.vy;
                const mag = Math.max(.01, Math.hypot(flowX,flowScreenY)), ux = flowX/mag, uy = flowScreenY/mag, nx=-uy, ny=ux, streamLen=Math.min(105,35+mag*2.2);
                for (let k=-3;k<=3;k++) { const off=k*10, sx=px-ux*streamLen*.55+nx*off, sy=py-uy*streamLen*.55+ny*off; ctx.strokeStyle='rgba(103,232,249,.34)'; ctx.beginPath(); ctx.moveTo(sx,sy); ctx.quadraticCurveTo(px+nx*off*1.45,py+ny*off*1.45,sx+ux*streamLen,sy+uy*streamLen); ctx.stroke(); }
                ctx.fillStyle='#67e8f9'; ctx.font="700 9px 'Space Mono', monospace"; ctx.fillText('relative airflow',px+14,py+28);
            }
            ctx.restore();
        }
        function drawDragForceVector(px, py) {
            if (!toggles.air.checked || !dragVectorToggle.checked || !isAnimating || !proj || !proj.props) return;
            const rho=parseFloat(rhoSlider.value)||0,wind=parseFloat(windSlider.value)||0,rvx=proj.vx-wind,rvy=proj.vy,v=Math.hypot(rvx,rvy),A=Math.PI*Math.pow(proj.props.d/2,2),Fd=.5*rho*proj.props.cd*A*v*v;
            if (v<.01) return; const length=Math.min(80,18+Fd/Math.max(.01,proj.props.m)*8),dx=-rvx/v*length,dy=rvy/v*length;
            drawArrow(px,py,px+dx,py+dy,'#fb7185'); ctx.save();ctx.fillStyle='#fda4af';ctx.font="700 9px 'Space Mono', monospace";ctx.fillText('Fdrag '+Fd.toFixed(2)+' N',px+dx+5,py+dy-4);ctx.restore();
        }
        function updateImpactStatus() {
            if (!impactEvent) return;
            if (envTime - impactEvent.born > 4) { impactEvent = null; impactData.classList.remove('live'); }
        }

        function simulateUncertainCase(u0, angleDeg, wind0) {
            const pData=planetData[planetSelect.value]||planetData.earth,obj=objectData[objSelect.value],hasAir=toggles.air.checked,rho=parseFloat(rhoSlider.value)||0,h0=parseFloat(hSlider.value)||0,dt=.025,A=Math.PI*Math.pow(obj.d/2,2),k=.5*rho*obj.cd*A;
            let x=0,y=h0,vx=u0*Math.cos(angleDeg*Math.PI/180),vy=u0*Math.sin(angleDeg*Math.PI/180),t=0,path=[{x,y}],step=0;
            while(t<60&&y>=0&&x<5000){const rvx=vx-wind0,v=Math.hypot(rvx,vy),drag=hasAir?k*v*v:0,ax=hasAir&&v?-(drag/obj.m)*(rvx/v):0,ay=-pData.g-(hasAir&&v?(drag/obj.m)*(vy/v):0);const ox=x,oy=y;vx+=ax*dt;vy+=ay*dt;x+=vx*dt;y+=vy*dt;t+=dt;if((step++%5)===0)path.push({x,y:Math.max(0,y)});if(y<0){const f=oy/(oy-y||1);x=ox+(x-ox)*Math.max(0,Math.min(1,f));y=0;path.push({x,y:0});break}}
            return{range:x,time:t,path};
        }
        function rebuildUncertainty() {
            uncertaintyDirty=false; uncertaintySamples=[];let seed=24681357;const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296),u=parseFloat(velSlider.value)||0,a=parseFloat(angSlider.value)||0,w=parseFloat(windSlider.value)||0,up=(parseFloat(uncertaintySpeed.value)||0)/100,aa=parseFloat(uncertaintyAngle.value)||0,ww=parseFloat(uncertaintyWind.value)||0;
            for(let i=0;i<28;i++){const su=u*(1+(rand()*2-1)*up),sa=a+(rand()*2-1)*aa,sw=w+(rand()*2-1)*ww;uncertaintySamples.push(simulateUncertainCase(su,sa,sw))}
            const ranges=uncertaintySamples.map(s=>s.range).sort((x,y)=>x-y),lo=ranges[Math.floor(ranges.length*.1)]||0,hi=ranges[Math.floor(ranges.length*.9)]||0,mean=ranges.reduce((x,y)=>x+y,0)/Math.max(1,ranges.length);
            document.getElementById('uncertaintyReadout').textContent=`80% landing region: ${lo.toFixed(2)}–${hi.toFixed(2)} m · mean ${mean.toFixed(2)} m · width ${(hi-lo).toFixed(2)} m`;
            drawSensitivity();
        }
        function drawSensitivity() {
            const g=sensitivityCtx,w=sensitivityCanvas.width,h=sensitivityCanvas.height;g.clearRect(0,0,w,h);g.fillStyle='#071326';g.fillRect(0,0,w,h);const u=parseFloat(velSlider.value)||0,a=parseFloat(angSlider.value)||0,wind=parseFloat(windSlider.value)||0,base=simulateUncertainCase(u,a,wind).range;
            const du=Math.max(.01,(parseFloat(uncertaintySpeed.value)||1)/100),da=Math.max(.1,parseFloat(uncertaintyAngle.value)||1),dw=Math.max(.1,parseFloat(uncertaintyWind.value)||.5),vals=[Math.abs(simulateUncertainCase(u*(1+du),a,wind).range-base),Math.abs(simulateUncertainCase(u,a+da,wind).range-base),Math.abs(simulateUncertainCase(u,a,wind+dw).range-base)],labels=['speed','angle','wind'],colors=['#38bdf8','#a78bfa','#34d399'],max=Math.max(.01,...vals);
            g.fillStyle='rgba(185,203,224,.65)';g.font="700 8px 'Space Mono', monospace";g.fillText('RANGE SENSITIVITY',10,13);vals.forEach((v,i)=>{const y=27+i*27,len=v/max*(w-95);g.fillStyle='rgba(148,180,216,.1)';g.fillRect(58,y, w-72,12);g.fillStyle=colors[i];g.fillRect(58,y,len,12);g.fillStyle='#a9bbd1';g.fillText(labels[i],10,y+9);g.textAlign='right';g.fillText('ΔR '+v.toFixed(2)+' m',w-9,y+9);g.textAlign='left'});
        }
        function drawUncertaintyEnvelope() {
            if(!uncertaintyToggle.checked)return;if(uncertaintyDirty)rebuildUncertainty();if(!uncertaintySamples.length)return;ctx.save();ctx.strokeStyle='rgba(125,211,252,.085)';ctx.lineWidth=1;uncertaintySamples.forEach(sample=>{ctx.beginPath();sample.path.forEach((p,i)=>{const x=cannonBaseX+p.x*scale,y=floorY-20-p.y*scale;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.stroke()});const ranges=uncertaintySamples.map(s=>s.range).sort((a,b)=>a-b),lo=ranges[Math.floor(ranges.length*.1)],hi=ranges[Math.floor(ranges.length*.9)],x1=cannonBaseX+lo*scale,x2=cannonBaseX+hi*scale;ctx.fillStyle='rgba(56,189,248,.14)';ctx.fillRect(x1,floorY-31,Math.max(2,x2-x1),11);ctx.strokeStyle='rgba(103,232,249,.65)';ctx.strokeRect(x1,floorY-31,Math.max(2,x2-x1),11);ctx.fillStyle='#7dd3fc';ctx.font="700 9px 'Space Mono', monospace";ctx.fillText('80% probable landing',x1,floorY-38);ctx.restore();
        }

        function updateEquationLens(){
            const box=document.getElementById('equationLens');box.style.display=equationLensToggle.checked?'grid':'none';if(!equationLensToggle.checked)return;
            const dot=replayDot||activeGraphDot||activeSnapDot||(isAnimating?proj:null)||(pastPaths.length?pastPaths.at(-1).dots.at(-1):null);if(!dot||!Number.isFinite(dot.t)){document.getElementById('lensExplanation').textContent='Launch or inspect a trajectory to connect its position with the equations.';return}
            const saved=!isAnimating&&pastPaths.length?pastPaths.at(-1).config:null,t=dot.t,v0=saved?.v0??(+velSlider.value||0),a=(saved?.angle??(+angSlider.value||0))*Math.PI/180,h=saved?.height??(+hSlider.value||0),g=saved?.g??planetData[planetSelect.value].g,real=saved?.air??toggles.air.checked,ux=v0*Math.cos(a),uy=v0*Math.sin(a),xTerm=ux*t,upTerm=uy*t,gravityTerm=-.5*g*t*t,yIdeal=h+upTerm+gravityTerm;
            document.getElementById('lensX').textContent=xTerm.toFixed(2)+' m'+(real?' · actual '+dot.x.toFixed(2):'');document.getElementById('lensY').textContent=yIdeal.toFixed(2)+' m'+(real?' · actual '+dot.y.toFixed(2):'');document.getElementById('lensH').textContent='h '+h.toFixed(2);document.getElementById('lensUy').textContent='uᵧt +'+upTerm.toFixed(2);document.getElementById('lensG').textContent='−½gt² '+gravityTerm.toFixed(2);document.getElementById('lensExplanation').textContent=real?'The equation is the ideal reference; the difference from actual position is produced by drag and wind.':'Each visible term adds to the projectile’s current ideal position.';
        }
        function modelComparison(){if(!modelCompareToggle.checked)return null;const key=[velSlider.value,angSlider.value,hSlider.value,planetSelect.value,rhoSlider.value,windSlider.value,objSelect.value,toggles.air.checked].join('|');if(modelCompareCache&&modelCompareCache.key===key)return modelCompareCache;const u=+velSlider.value,a=+angSlider.value,h=+hSlider.value,g=planetData[planetSelect.value].g,wind=+windSlider.value,real=simulateUncertainCase(u,a,wind),idealPath=[],vx=u*Math.cos(a*Math.PI/180),vy=u*Math.sin(a*Math.PI/180);let idealRange=0,idealTime=0;for(let t=0;t<60;t+=.04){const y=h+vy*t-.5*g*t*t,x=vx*t;if(y<0){idealRange=x;idealTime=t;idealPath.push({x,y:0});break}idealPath.push({x,y})}modelCompareCache={key,real,idealPath,idealRange,idealTime};document.getElementById('modelCompareReadout').textContent=`Ideal: R ${idealRange.toFixed(2)} m · T ${idealTime.toFixed(2)} s | Current model: R ${real.range.toFixed(2)} m · T ${real.time.toFixed(2)} s`;return modelCompareCache}
        function drawModelComparison(){const m=modelComparison();if(!m)return;ctx.save();const draw=(path,color,dash)=>{ctx.beginPath();path.forEach((p,i)=>{const x=cannonBaseX+p.x*scale,y=floorY-20-p.y*scale;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.strokeStyle=color;ctx.lineWidth=2;ctx.setLineDash(dash);ctx.stroke()};draw(m.idealPath,'rgba(34,211,238,.85)',[8,6]);draw(m.real.path,'rgba(244,114,182,.9)',[3,5]);ctx.setLineDash([]);ctx.font="700 9px 'Space Mono',monospace";ctx.fillStyle='#67e8f9';ctx.fillText('IDEAL',cannonBaseX+8,72);ctx.fillStyle='#f9a8d4';ctx.fillText('CURRENT MODEL',cannonBaseX+58,72);ctx.restore()}

        function drawScene() {
            const pData = planetData[planetSelect.value];

            // Procedural world background: authoritative and fully offline.
            const skyGrad = ctx.createLinearGradient(0, 0, 0, floorY);
            skyGrad.addColorStop(0, pData.skyTop); skyGrad.addColorStop(1, pData.skyBot);
            ctx.fillStyle = skyGrad; ctx.fillRect(0, 0, canvas.width, canvas.height);
            drawStarfield(); drawRealisticScenery(planetSelect.value);

            // Scientific world grid follows the active camera scale.
            drawScientificGrid();
            drawModelComparison();
            drawAtmosphereGraphics();
            drawUncertaintyEnvelope();

            // Draw Ground
            const groundGrad = ctx.createLinearGradient(0, floorY, 0, floorY + 20); groundGrad.addColorStop(0, pData.groundTop); groundGrad.addColorStop(1, pData.groundBot);
            ctx.save(); ctx.globalAlpha = 0.55; /* v9.25: surface texture of the photo shows through */
            ctx.fillStyle = groundGrad; ctx.fillRect(0, floorY, canvas.width, 20); 
            ctx.fillStyle = pData.dirt; ctx.fillRect(0, floorY + 20, canvas.width, canvas.height - floorY - 20); 
            ctx.restore();

            ctx.strokeStyle = "rgba(255,255,255,0.1)"; ctx.lineWidth = 1.5; ctx.beginPath();
            for (let x = 0; x < canvas.width; x += 15) { ctx.moveTo(x, floorY); ctx.lineTo(x + 2, floorY - 3); } ctx.stroke();

            ctx.fillStyle = "rgba(15, 23, 42, 0.8)"; ctx.fillRect(0, floorY - 20, canvas.width, 20);
            ctx.strokeStyle = "rgba(79, 70, 229, 0.6)"; ctx.lineWidth = 2; ctx.setLineDash([15, 20]);
            ctx.beginPath(); ctx.moveTo(0, floorY - 10); ctx.lineTo(canvas.width, floorY - 10); ctx.stroke(); ctx.setLineDash([]); 

            // Scientifically correct optimum range for the active launch height.
            if (toggles.maxR && toggles.maxR.checked) {
                const g0 = pData.g, v0m = parseFloat(velSlider.value), h0m = parseFloat(hSlider.value);
                const R45 = (v0m / g0) * Math.sqrt(v0m * v0m + 2 * g0 * h0m), thetaOpt=Math.atan(v0m/Math.sqrt(v0m*v0m+2*g0*h0m))*180/Math.PI;
                const gxp = cannonBaseX + R45 * scale;
                if (gxp < canvas.width - 10) {
                    ctx.save();
                    ctx.strokeStyle = 'rgba(251, 191, 36, 0.75)'; ctx.lineWidth = 2; ctx.setLineDash([4, 5]);
                    ctx.beginPath(); ctx.moveTo(gxp, floorY - 20); ctx.lineTo(gxp, floorY - 62); ctx.stroke();
                    ctx.setLineDash([]);
                    ctx.fillStyle = 'rgba(251, 191, 36, 0.95)';
                    ctx.beginPath(); ctx.moveTo(gxp, floorY - 62); ctx.lineTo(gxp + 7, floorY - 55); ctx.lineTo(gxp, floorY - 48); ctx.closePath(); ctx.fill();
                    ctx.font = "700 11px 'Space Mono', monospace"; ctx.textAlign = 'right';
                    ctx.fillText('\u03b8opt ' + thetaOpt.toFixed(1) + '\u00B0 \u00b7 Rmax ' + R45.toFixed(1) + ' m', gxp - 8, floorY - 52);
                    ctx.restore();
                }
            }

            plabEnergyBars(proj && proj.initialTE ? proj.initialTE : 0, pData); /* v9.27 */
            drawWatermark();

            // 4. Targets & Environment
            const targetX = cannonBaseX + (targetSlider.value * scale);
            ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.beginPath(); ctx.ellipse(targetX + 2, floorY - 18, 30, 8, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#10B981"; ctx.beginPath(); ctx.ellipse(targetX, floorY - 20, 30, 8, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#0F172A"; ctx.beginPath(); ctx.ellipse(targetX, floorY - 20, 20, 5, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#10B981"; ctx.beginPath(); ctx.ellipse(targetX, floorY - 20, 10, 2, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "rgba(15, 23, 42, 0.9)"; ctx.beginPath(); ctx.roundRect(targetX - 35, floorY - 8, 70, 24, 6); ctx.fill(); ctx.strokeStyle = "#10B981"; ctx.stroke();
            ctx.fillStyle = "#10B981"; ctx.font = "bold 12px 'Space Mono', monospace"; ctx.fillText(parseFloat(targetSlider.value).toFixed(1) + " m", targetX - 30, floorY + 8); ctx.fillStyle = "#818CF8"; ctx.fillText("↔", targetX + 18, floorY + 8);

            if (toggles.wall.checked) {
                const wx = cannonBaseX + (wallSliderX.value * scale), wh = wallSliderH.value * scale;
                ctx.fillStyle = "rgba(239, 68, 68, 0.15)"; ctx.fillRect(wx - 12, floorY - 20 - wh, 24, wh); ctx.strokeStyle = "#EF4444"; ctx.lineWidth = 1.5;
                for (let y = floorY - 20 - wh; y < floorY - 20; y += 12) { ctx.beginPath(); ctx.moveTo(wx - 12, y); ctx.lineTo(wx + 12, y); ctx.stroke(); }
                ctx.strokeRect(wx - 12, floorY - 20 - wh, 24, wh);
                ctx.fillStyle = "rgba(15, 23, 42, 0.9)"; ctx.beginPath(); ctx.roundRect(wx - 45, floorY - 52 - wh, 90, 24, 6); ctx.fill();
                ctx.strokeStyle = "#EF4444"; ctx.stroke(); ctx.fillStyle = "#EF4444"; ctx.font = "bold 11px 'Space Mono', monospace";
                ctx.fillText(`Wall: ${wallSliderH.value}m`, wx - 38, floorY - 36 - wh); ctx.fillText("↔↕", wx + 25, floorY - 36 - wh);
            }

            if (toggles.pred.checked && !isAnimating) {
                ctx.save(); ctx.strokeStyle = "rgba(79, 70, 229, 0.5)"; ctx.lineWidth = 2; ctx.setLineDash([4, 6]); ctx.beginPath();
                let simX = 0, simY = parseFloat(hSlider.value); let vx = parseFloat(velSlider.value) * Math.cos(parseFloat(angSlider.value) * Math.PI / 180); let vy = parseFloat(velSlider.value) * Math.sin(parseFloat(angSlider.value) * Math.PI / 180);
                ctx.moveTo(cannonBaseX, floorY - 20 - (simY * scale));
                for (let t = 0; t < 10; t += 0.05) {
                    simX += vx * 0.05; simY += vy * 0.05 - 0.5 * pData.g * 0.0025; vy -= pData.g * 0.05;
                    if (simY < 0) { ctx.lineTo(cannonBaseX + (simX * scale), floorY - 20); break; }
                    ctx.lineTo(cannonBaseX + (simX * scale), floorY - 20 - (simY * scale));
                }
                ctx.stroke(); ctx.restore();
            }

            // --- v9.25 VACUUM GHOST: dashed no-air curve while Air Resistance is ON ---
            if (toggles.air.checked) {
                const g0g = pData.g, v0g = parseFloat(velSlider.value), a0g = parseFloat(angSlider.value) * Math.PI / 180, h0g = parseFloat(hSlider.value);
                const vxg = v0g * Math.cos(a0g), vyg = v0g * Math.sin(a0g);
                ctx.save();
                ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)'; ctx.lineWidth = 1.5; ctx.setLineDash([7, 7]);
                ctx.beginPath();
                let firstG = true, ghostX = 0;
                for (let tg = 0; tg <= 40; tg += 0.02) {
                    const xg = vxg * tg, yg = h0g + vyg * tg - 0.5 * g0g * tg * tg;
                    if (yg < 0) { ghostX = xg; break; }
                    const pxg = cannonBaseX + xg * scale, pyg = floorY - 20 - yg * scale;
                    if (firstG) { ctx.moveTo(pxg, pyg); firstG = false; } else ctx.lineTo(pxg, pyg);
                }
                ctx.stroke(); ctx.setLineDash([]);
                ctx.font = "600 11px 'Space Mono', monospace"; ctx.textAlign = 'left';
                ctx.fillStyle = 'rgba(226, 232, 240, 0.8)';
                let lyg = floorY - 34;
                if (ghostX > 0) ctx.fillText('no-air range: ' + ghostX.toFixed(1) + ' m', cannonBaseX + ghostX * scale - 150, lyg);
                const lastP = pastPaths[pastPaths.length - 1];
                if (lastP && lastP.path.length > 0) {
                    const airX = lastP.path[lastP.path.length - 1].x;
                    ctx.fillStyle = lastP.color;
                    ctx.fillText('with air: ' + airX.toFixed(1) + ' m', cannonBaseX + ghostX * scale - 150, lyg + 15);
                }
                ctx.restore();
            }

            // --- RENDER PAST PATHS & STROBE GHOSTS ---
            pastPaths.forEach(p => {
                if (p.path.length > 0) { 
                    ctx.beginPath(); 
                    let sX = cannonBaseX + (p.path[0].x * scale), sY = floorY - 20 - (p.path[0].y * scale);
                    if(!isNaN(sX) && !isNaN(sY)) ctx.moveTo(sX, sY); 
                    for (let i = 1; i < p.path.length; i++) {
                        let lX = cannonBaseX + (p.path[i].x * scale), lY = floorY - 20 - (p.path[i].y * scale);
                        if(!isNaN(lX) && !isNaN(lY)) ctx.lineTo(lX, lY); 
                    }
                    const endPoint = p.path[p.path.length - 1], apex = p.apexDot || endPoint;
                    const pathGrad = ctx.createLinearGradient(cannonBaseX, 0, cannonBaseX + Math.max(1, endPoint.x * scale), 0);
                    const apexStop = Math.max(0.08, Math.min(0.92, apex.x / Math.max(0.001, endPoint.x)));
                    pathGrad.addColorStop(0, '#38bdf8'); pathGrad.addColorStop(apexStop, '#22d3ee'); pathGrad.addColorStop(1, '#a78bfa');
                    ctx.save(); ctx.strokeStyle = pathGrad; ctx.lineWidth = 3; ctx.shadowColor = p.color; ctx.shadowBlur = 7; ctx.stroke(); ctx.restore();
                }
                
                ctx.fillStyle = p.color; 
                p.dots.forEach(d => { 
                    let dX = cannonBaseX + (d.x * scale), dY = floorY - 20 - (d.y * scale);
                    if(!isNaN(dX) && !isNaN(dY)) { 
                        if (d.isStrobe) {
                            // Draw Ghost Object (Strobe)
                            drawPhysicsObject(ctx, dX, dY, p.objType, p.props, 0.25);
                        } else {
                            // Draw normal dot
                            ctx.beginPath(); ctx.arc(dX, dY, 3, 0, Math.PI * 2); ctx.fill(); 
                        }
                    }
                });
                
                if (p.apexDot && !isNaN(p.apexDot.x) && !isNaN(p.apexDot.y)) {
                    const px = cannonBaseX + (p.apexDot.x * scale), py = floorY - 20 - (p.apexDot.y * scale);
                    ctx.strokeStyle = p.color; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(px, floorY - 20); ctx.lineTo(px, py); ctx.stroke(); ctx.setLineDash([]);
                    ctx.fillStyle = "#F59E0B"; ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI*2); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.stroke();
                    ctx.font = "bold 11px 'Space Mono', monospace"; const tw = ctx.measureText(`H=${p.apexDot.y.toFixed(1)}m | t=${p.apexDot.t.toFixed(1)}s`).width;
                    ctx.fillStyle = "rgba(30, 41, 59, 0.9)"; ctx.beginPath(); ctx.roundRect(px - (tw+16)/2, py - 36, tw+16, 24, 6); ctx.fill(); ctx.strokeStyle = p.color; ctx.stroke();
                    ctx.fillStyle = "#F8FAFC"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(`H=${p.apexDot.y.toFixed(1)}m | t=${p.apexDot.t.toFixed(1)}s`, px, py - 24); ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
                }
            });

            // Draw Cannon Base
            const hPx = hSlider.value * scale;
            const grad = ctx.createLinearGradient(cannonBaseX - 48, 0, cannonBaseX + 48, 0); grad.addColorStop(0, "#1e293b"); grad.addColorStop(0.5, "#475569"); grad.addColorStop(1, "#0f172a");
            ctx.fillStyle = grad; ctx.fillRect(cannonBaseX - 48, floorY - 20 - hPx, 96, hPx);
            ctx.fillStyle = "#334155"; ctx.beginPath(); ctx.ellipse(cannonBaseX, floorY - 20 - hPx, 48, 11, 0, 0, Math.PI*2); ctx.fill();
            ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.ellipse(cannonBaseX, floorY - 20, 48, 11, 0, 0, Math.PI*2); ctx.fill(); ctx.strokeStyle = "#4F46E5"; ctx.lineWidth = 2; ctx.stroke();
            ctx.save(); ctx.fillStyle = "rgba(255, 255, 255, 0.3)"; ctx.font = "800 10px 'Plus Jakarta Sans', sans-serif"; ctx.textAlign = "center"; ctx.fillText("PHYSICSLAB", cannonBaseX, floorY - 2 - hPx); ctx.restore();

            ctx.strokeStyle = "#4F46E5"; ctx.lineWidth = 1; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(cannonBaseX - 63, floorY - 20); ctx.lineTo(cannonBaseX - 63, floorY - 20 - hPx); ctx.stroke(); ctx.setLineDash([]);
            ctx.beginPath(); ctx.moveTo(cannonBaseX - 68, floorY - 20 - hPx); ctx.lineTo(cannonBaseX - 53, floorY - 20 - hPx); ctx.stroke(); ctx.beginPath(); ctx.moveTo(cannonBaseX - 68, floorY - 20); ctx.lineTo(cannonBaseX - 53, floorY - 20); ctx.stroke();
            ctx.fillStyle = "rgba(15, 23, 42, 0.9)"; ctx.beginPath(); ctx.roundRect(cannonBaseX - 133, floorY - 34 - hPx, 66, 26, 6); ctx.fill(); ctx.strokeStyle = "#4F46E5"; ctx.stroke();
            ctx.fillStyle = "#818CF8"; ctx.font = "bold 12px 'Space Mono', monospace"; ctx.fillText(parseFloat(hSlider.value).toFixed(1) + " m", cannonBaseX - 127, floorY - 16 - hPx); ctx.fillText("↕", cannonBaseX - 83, floorY - 15 - hPx);
            
            ctx.fillStyle = "#F59E0B"; ctx.beginPath(); ctx.moveTo(cannonBaseX - 22, floorY - 28 - hPx); ctx.lineTo(cannonBaseX + 22, floorY - 28 - hPx); ctx.lineTo(cannonBaseX + 18, floorY - 42 - hPx); ctx.lineTo(cannonBaseX - 18, floorY - 42 - hPx); ctx.fill(); ctx.stroke();

            // Draw Barrel
            ctx.save(); ctx.translate(cannonBaseX, floorY - 20 - hPx);
            ctx.strokeStyle = "#4F46E5"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(48, 0); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -48); ctx.stroke();
            ctx.beginPath(); ctx.arc(0, 0, 30, 0, -(angSlider.value * Math.PI / 180), true); ctx.stroke();
            ctx.fillStyle = "rgba(15, 23, 42, 0.9)"; ctx.beginPath(); ctx.roundRect(36, -24, 46, 22, 6); ctx.fill(); ctx.strokeStyle = "#4F46E5"; ctx.stroke();
            ctx.fillStyle = "#818CF8"; ctx.font = "bold 12px 'Space Mono', monospace"; ctx.fillText(angSlider.value + "°", 42, -9); ctx.fillText("↻", 65, -9);
            ctx.rotate(-(angSlider.value * Math.PI / 180));
            const barrelGrad = ctx.createLinearGradient(0, -11, 0, 11); barrelGrad.addColorStop(0, "#4F46E5"); barrelGrad.addColorStop(0.5, "#6366F1"); barrelGrad.addColorStop(1, "#3730A3");
            ctx.fillStyle = barrelGrad; ctx.beginPath(); ctx.moveTo(-14, -12); ctx.lineTo(54, -9); ctx.lineTo(54, 9); ctx.lineTo(-14, 12); ctx.arc(-14, 0, 12, Math.PI/2, Math.PI*1.5); ctx.fill(); ctx.strokeStyle = "#818CF8"; ctx.lineWidth = 1.5; ctx.stroke();
            ctx.fillStyle = "#F59E0B"; ctx.beginPath(); ctx.moveTo(18, -10); ctx.lineTo(50, -9); ctx.lineTo(26, -5); ctx.moveTo(26, -3); ctx.lineTo(54, 0); ctx.lineTo(26, 3); ctx.moveTo(26, 5); ctx.lineTo(50, 9); ctx.lineTo(18, 10); ctx.fill();
            ctx.fillStyle = "#D97706"; ctx.fillRect(54, -10, 10, 20); ctx.strokeRect(54, -10, 10, 20); ctx.fillStyle = "#10B981"; ctx.fillRect(-6, -1, 12, 2); ctx.fillRect(-1, -6, 2, 12);
            ctx.restore();

            if (isAnimating) {
                // TRAJECTORY RENDERER (LIVE)
                if (proj.path.length > 0) { 
                    ctx.beginPath(); 
                    let sX = cannonBaseX + (proj.path[0].x * scale), sY = floorY - 20 - (proj.path[0].y * scale);
                    if(!isNaN(sX) && !isNaN(sY)) ctx.moveTo(sX, sY); 
                    for (let i = 1; i < proj.path.length; i++) {
                        let lX = cannonBaseX + (proj.path[i].x * scale), lY = floorY - 20 - (proj.path[i].y * scale);
                        if(!isNaN(lX) && !isNaN(lY)) ctx.lineTo(lX, lY); 
                    }
                    const liveGrad = ctx.createLinearGradient(cannonBaseX, 0, cannonBaseX + Math.max(1, proj.x * scale), 0);
                    const liveStop = proj.apexDot ? Math.max(.08, Math.min(.92, proj.apexDot.x / Math.max(.001, proj.x))) : .72;
                    liveGrad.addColorStop(0, '#38bdf8'); liveGrad.addColorStop(liveStop, '#22d3ee'); liveGrad.addColorStop(1, '#a78bfa');
                    ctx.save(); ctx.strokeStyle = liveGrad; ctx.lineWidth = 3.2; ctx.shadowColor = proj.color; ctx.shadowBlur = 9; ctx.stroke(); ctx.restore();
                }
                
                ctx.fillStyle = proj.color; 
                proj.dots.forEach(d => { 
                    let dX = cannonBaseX + (d.x * scale), dY = floorY - 20 - (d.y * scale);
                    if(!isNaN(dX) && !isNaN(dY)) { 
                        if (d.isStrobe) drawPhysicsObject(ctx, dX, dY, proj.objType, proj.props, 0.25);
                        else { ctx.beginPath(); ctx.arc(dX, dY, 3, 0, Math.PI * 2); ctx.fill(); }
                    }
                });

                // DRAW THE LIVE OBJECT
                const px = cannonBaseX + (proj.x * scale), py = floorY - 20 - (proj.y * scale);
                if (!isNaN(px) && !isNaN(py)) {
                    drawPhysicsObject(ctx, px, py, proj.objType, proj.props);
                    drawDragForceVector(px, py);

                    /* v9.29: GALILEO'S PROOF — uniform x, accelerated y, meeting at the parabola */
                    if (toggles.gal && toggles.gal.checked) {
                        ctx.save();
                        ctx.setLineDash([4, 5]);
                        ctx.strokeStyle = 'rgba(255, 153, 51, 0.75)';
                        ctx.beginPath(); ctx.moveTo(px, floorY - 4); ctx.lineTo(px, py); ctx.stroke();
                        ctx.strokeStyle = 'rgba(34, 211, 238, 0.75)';
                        ctx.beginPath(); ctx.moveTo(14, py); ctx.lineTo(px, py); ctx.stroke();
                        ctx.setLineDash([]);
                        ctx.fillStyle = '#06B6D4'; ctx.beginPath(); ctx.arc(px, floorY - 4, 6, 0, Math.PI * 2); ctx.fill();
                        ctx.fillStyle = '#22D3EE'; ctx.beginPath(); ctx.arc(14, py, 6, 0, Math.PI * 2); ctx.fill();
                        ctx.font = "600 10px 'Space Mono', monospace"; ctx.textAlign = 'left';
                        ctx.fillStyle = '#06B6D4'; ctx.fillText('x: uniform', Math.max(20, px - 44), floorY + 12);
                        ctx.fillStyle = '#22D3EE'; ctx.fillText('y: free-fall', 20, Math.max(30, py - 8));
                        ctx.fillStyle = '#F8FAFC'; ctx.fillText('x = u\u00B7t', px + 12, floorY - 10);
                        ctx.fillText('y = h + u\u2099t \u2212 \u00BDgt\u00B2', 20, py - 24);
                        ctx.restore();
                    }

                    if (toggles.vComp.checked) { drawArrow(px, py, px + (proj.vx * 3), py, "#10B981"); drawArrow(px, py, px, py - (proj.vy * 3), "#10B981"); }
                    if (toggles.vTot.checked) drawArrow(px, py, px + (proj.vx * 3), py - (proj.vy * 3), "#4F46E5"); 
                    if (toggles.aComp.checked) { drawArrow(px, py, px + (proj.ax * 5), py, "#F59E0B"); drawArrow(px, py, px, py - (proj.ay * 5), "#F59E0B"); }
                    if (toggles.aTot.checked) drawArrow(px, py, px + (proj.ax * 5), py - (proj.ay * 5), "#EF4444");
                    if (toggles.vComp.checked || toggles.vTot.checked || toggles.aComp.checked || toggles.aTot.checked) {
                        ctx.save(); ctx.font = "700 10px 'Space Mono', monospace"; ctx.textAlign = 'left';
                        ctx.fillStyle = '#6ee7b7'; ctx.fillText('v = ' + Math.hypot(proj.vx, proj.vy).toFixed(1) + ' m/s', px + 13, py - 16);
                        ctx.fillStyle = '#fbbf24'; ctx.fillText('a = ' + Math.hypot(proj.ax, proj.ay).toFixed(1) + ' m/s²', px + 13, py - 3); ctx.restore();
                    }
                }
            }

            // Tools & Sensors
            if (toggles.tape.checked) {
                const pxA = { x: cannonBaseX + (tapeHandleA.x * scale), y: floorY - 20 - (tapeHandleA.y * scale) }, pxB = { x: cannonBaseX + (tapeHandleB.x * scale), y: floorY - 20 - (tapeHandleB.y * scale) };
                ctx.save(); ctx.strokeStyle = "#4F46E5"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(pxA.x, pxA.y); ctx.lineTo(pxB.x, pxB.y); ctx.stroke();
                ctx.fillStyle = "#10B981"; ctx.beginPath(); ctx.arc(pxA.x, pxA.y, 8, 0, Math.PI*2); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = "#fff"; ctx.font = "bold 10px 'Plus Jakarta Sans', sans-serif"; ctx.fillText("A", pxA.x - 4, pxA.y + 4);
                ctx.fillStyle = "#EF4444"; ctx.beginPath(); ctx.arc(pxB.x, pxB.y, 8, 0, Math.PI*2); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = "#fff"; ctx.font = "bold 10px 'Plus Jakarta Sans', sans-serif"; ctx.fillText("B", pxB.x - 4, pxB.y + 4);
                const midX = (pxA.x + pxB.x) / 2, midY = (pxA.y + pxB.y) / 2;
                ctx.fillStyle = "rgba(15, 23, 42, 0.9)"; ctx.beginPath(); ctx.roundRect(midX - 65, midY - 25, 130, 38, 8); ctx.fill(); ctx.strokeStyle = "#4F46E5"; ctx.lineWidth = 1; ctx.stroke();
                ctx.fillStyle = "#F8FAFC"; ctx.font = "bold 11px 'Space Mono', monospace"; ctx.textAlign = "center"; ctx.fillText(`L = ${Math.hypot(tapeHandleB.x - tapeHandleA.x, tapeHandleB.y - tapeHandleA.y).toFixed(2)} m`, midX, midY - 8);
                ctx.fillStyle = "#818CF8"; ctx.fillText(`Δx=${Math.abs(tapeHandleB.x - tapeHandleA.x).toFixed(1)}m Δy=${Math.abs(tapeHandleB.y - tapeHandleA.y).toFixed(1)}m`, midX, midY + 6); ctx.restore();
            }

            if (activeSnapDot && !isNaN(activeSnapDot.x)) {
                const snapPx = cannonBaseX + (activeSnapDot.x * scale), snapPy = floorY - 20 - (activeSnapDot.y * scale);
                ctx.save(); ctx.strokeStyle = "#10B981"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(snapPx, snapPy, 11 + Math.sin(envTime * 8) * 3, 0, Math.PI * 2); ctx.stroke();
                ctx.fillStyle = "#10B981"; ctx.beginPath(); ctx.arc(snapPx, snapPy, 4, 0, Math.PI * 2); ctx.fill(); ctx.restore();
            }

            if(replayDot&&Number.isFinite(replayDot.x)){const rp=pastPaths.at(-1),rx=cannonBaseX+replayDot.x*scale,ry=floorY-20-replayDot.y*scale;ctx.save();ctx.strokeStyle='#fbbf24';ctx.lineWidth=2;ctx.setLineDash([4,4]);ctx.beginPath();ctx.moveTo(rx,floorY-20);ctx.lineTo(rx,ry);ctx.stroke();ctx.setLineDash([]);drawPhysicsObject(ctx,rx,ry,rp?.objType||objSelect.value,rp?.props||objectData[objSelect.value]);ctx.restore()}

            if (activeGraphDot && !isNaN(activeGraphDot.x)) {
                const gx = cannonBaseX + activeGraphDot.x * scale, gy = floorY - 20 - activeGraphDot.y * scale;
                ctx.save(); ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 2; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.moveTo(gx, floorY - 20); ctx.lineTo(gx, gy); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#34d399'; ctx.beginPath(); ctx.arc(gx, gy, 6, 0, Math.PI*2); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.restore();
            }
            updateImpactStatus();updateEquationLens();
            drawMotionGraph(); drawComparisonGraph(); drawExperimentalFit();
            particles.forEach(p => p.draw(ctx));
        }

        function drawArrow(fromx, fromy, tox, toy, color) {
            if (fromx === tox && fromy === toy) return; 
            const headlen = 8; const angle = Math.atan2(toy - fromy, tox - fromx);
            ctx.beginPath(); ctx.moveTo(fromx, fromy); ctx.lineTo(tox, toy);
            ctx.lineTo(tox - headlen * Math.cos(angle - Math.PI / 6), toy - headlen * Math.sin(angle - Math.PI / 6));
            ctx.moveTo(tox, toy); ctx.lineTo(tox - headlen * Math.cos(angle + Math.PI / 6), toy - headlen * Math.sin(angle + Math.PI / 6));
            ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke();
        }

        function animate() {
            try {
                envTime += 1/60; 
                for (let i = particles.length - 1; i >= 0; i--) { 
                    particles[i].update(1/60); 
                    if (particles[i].life <= 0) particles.splice(i, 1); 
                }
                
                if (isAnimating && !isPaused) updatePhysics();
                if(replayPlaying&&pastPaths.length){const T=pastPaths.at(-1).dots.at(-1)?.t||1;setReplayProgress(replayProgress+(1/60)/T);if(replayProgress>=.999){replayPlaying=false;replayPlayBtn.classList.remove('on');replayPlayBtn.textContent='▶ Replay'}}
                drawScene();

            } catch(e) { console.warn("PhysicsLab Render Loop Protected from Crash:", e); }
            
            requestAnimationFrame(animate);
        }

        btnFire.addEventListener("click", () => { initProjectile(); isAnimating = true; isPaused = false; btnPlay.innerHTML = `❚❚`; });
        btnClear.addEventListener("click", () => { pastPaths = []; particles = []; energyHistory = [];replayDot=null;replayPlaying=false;setReplayProgress(1);apexMicroscope.classList.remove('show'); document.getElementById("hitBanner").classList.remove("show"); isAnimating = false; btnPlay.innerHTML = `▶`; const logBody = document.querySelector("#launchTable tbody"); if (logBody) logBody.innerHTML = ""; const emptyMsg = document.getElementById("logEmpty"); if (emptyMsg) emptyMsg.style.display = "block"; drawScene(); });
        btnPlay.addEventListener("click", () => { if (isAnimating) { isPaused = !isPaused;apexMicroscope.classList.remove('show'); btnPlay.innerHTML = isPaused ? `▶` : `❚❚`; } else if (pastPaths.length > 0 || proj.t === 0) { initProjectile(); isAnimating = true; isPaused = false; btnPlay.innerHTML = `❚❚`; } });
        document.getElementById("stepBtn").addEventListener("click", () => { if (isAnimating && isPaused) { isPaused = false; updatePhysics(); isPaused = true; } });
        function plabBoot() {
            try { resizeCanvas(); } catch (e1) {}
            try { updateDisplays(); } catch (e3) {}
            try { animate(); } catch (e4) {}
        }
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', plabBoot);
        else plabBoot();

/* ===== plab-labcard ===== */
(function () {
    var DATA = ["XI \u00b7 Kinematics \u2014 Projectile Motion", "Horizontal and vertical motions are independent \u2014 only gravity acts, and only vertically.", [["Why do 30\u00b0 and 60\u00b0 give the same range?", "Range = u\u00b2sin2\u03b8/g; sin60\u00b0 = sin120\u00b0, so both land equally far."], ["What stays constant during a no-air flight?", "Horizontal velocity \u2014 no horizontal force acts, so horizontal acceleration is zero."], ["Where is the speed minimum, and why?", "At the apex: the vertical component is zero there; only u\u00b7cos\u03b8 remains."]], "Hit the target using exactly 60\u00b0 \u2014 then repeat with 30\u00b0. Which flight lasted longer, and why?"];
    function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
    ready(function () {
        var ov = document.getElementById('plabHelpOv');
        var card = ov ? ov.querySelector('.plabHelpCard') : null;
        if (!card) return;
        var st = document.createElement('style');
        st.textContent = '.plabLc{border-top:1px solid rgba(6,182,212,0.3);margin-top:14px;padding-top:12px;text-align:left}' +
            '.plabLcTag{font-size:0.58rem;font-weight:800;letter-spacing:1.4px;color:#06B6D4;text-transform:uppercase;margin-bottom:6px}' +
            '.plabLcCon{font-size:0.8rem;line-height:1.5;color:#F1F5F9;margin-bottom:10px}' +
            '.plabLcViva{font-size:0.55rem;font-weight:800;letter-spacing:1.2px;color:#22D3EE;text-transform:uppercase;margin-bottom:5px}' +
            '.plabLcQ{font-size:0.78rem;color:#CBD5E1;padding:6px 8px;border-radius:8px;cursor:pointer;list-style:none}' +
            '.plabLcQ:hover{background:rgba(34,211,238,0.08)}' +
            '.plabLcA{display:none;font-size:0.74rem;color:#7DD3FC;padding:2px 8px 8px 20px;line-height:1.5}' +
            '.plabLcA.open{display:block}' +
            '.plabLcQuest{font-size:0.74rem;line-height:1.5;color:#67E8F9;background:rgba(6,182,212,0.08);border:1px dashed rgba(6,182,212,0.4);border-radius:10px;padding:8px 10px;margin-top:10px}';
        card.appendChild(st);
        function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }
        var box = el('div', 'plabLc');
        box.appendChild(el('div', 'plabLcTag', '🎓 Lab Card — ' + DATA[0]));
        box.appendChild(el('div', 'plabLcCon', DATA[1]));
        box.appendChild(el('div', 'plabLcViva', 'Tap a question → the answer'));
        DATA[2].forEach(function (qa) {
            var q = el('div', 'plabLcQ', 'Q. ' + qa[0]);
            var a = el('div', 'plabLcA', qa[1]);
            q.addEventListener('click', function () { a.classList.toggle('open'); });
            box.appendChild(q); box.appendChild(a);
        });
        var quest = el('div', 'plabLcQuest');
        quest.appendChild(document.createTextNode('🎯 Try this: '));
        quest.appendChild(document.createTextNode(DATA[3]));
        box.appendChild(quest);
        card.appendChild(box);
    });
})();

/* ===== inline-6 ===== */
(function () {
    function ready(f) { if (document.readyState !== 'loading') f(); else document.addEventListener('DOMContentLoaded', f); }
    ready(function () {
        var bar = document.querySelector('.plabTopBar');
        if (!bar || document.getElementById('plabSnapBtn')) return;
        var b = document.createElement('button');
        b.className = 'plabHome';
        b.id = 'plabSnapBtn';
        b.style.background = 'rgba(15,23,42,0.92)';
        b.style.color = '#7DD3FC';
        b.style.border = '1px solid rgba(56,189,248,0.5)';
        b.style.boxShadow = 'none';
        b.textContent = '📷 PNG';
        b.addEventListener('click', function () {
            try {
                var cs = document.querySelectorAll('canvas'), best = null;
                for (var i = 0; i < cs.length; i++) { if (getComputedStyle(cs[i]).display === 'none') continue; if (!best || cs[i].width * cs[i].height > best.width * best.height) best = cs[i]; }
                if (!best) return;
                var a = document.createElement('a');
                a.download = 'physicslab-' + location.pathname.split('/').pop().replace(/\.html$/, '') + '.png';
                a.href = best.toDataURL('image/png');
                a.click();
            } catch (e) {}
        });
        bar.appendChild(b);
    });
})();

/* ===== projectile-sidebar-layout ===== */
(function () {
    function buildSidebars() {
        var app = document.querySelector('.app-layout');
        var analysis = document.getElementById('tab-analysis');
        if (!app || !analysis || document.querySelector('.analysis-sidebar')) return;
        var side = document.createElement('aside');
        side.className = 'analysis-sidebar';
        side.setAttribute('aria-label', 'Live analysis and experiment results');
        side.innerHTML = '<header class="analysis-side-head"><span class="analysis-side-icon">Σ</span><div><span>Measurements & evidence</span><b>Live analysis</b></div></header>';
        analysis.classList.add('active');
        side.appendChild(analysis);
        app.appendChild(side);
        var setup = document.getElementById('tab-setup');
        if (setup) {
            setup.classList.add('active');
            var mode = document.getElementById('hudLearningMode');
            if (mode) setup.insertBefore(mode, setup.firstChild);
        }
        var theory = document.getElementById('hudTheoryLens'), probe = document.getElementById('hudProbe');
        if (theory) theory.classList.add('investigation-only');
        if (probe) probe.classList.add('investigation-only');
        var formulas = document.getElementById('hudJeeFormulas'), log = document.getElementById('hudLaunchLog');
        if (formulas) {
            formulas.classList.add('basic-summary');
            var formulaTitle = formulas.querySelector('.panel-header span');
            if (formulaTitle) formulaTitle.textContent = 'Live flight prediction';
            analysis.insertBefore(formulas, log || analysis.firstChild);
        }
        var tabs = document.querySelector('.sidebar-tabs');
        if (tabs) tabs.setAttribute('aria-hidden', 'true');
        window.dispatchEvent(new Event('resize'));
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', buildSidebars);
    else buildSidebars();
})();

/* ===== projectile-canvas-controls ===== */
(function () {
    function setupCanvasControls() {
        var area = document.getElementById('simArea');
        if (!area || document.getElementById('toggleLeftSidebar')) return;
        var left = document.createElement('button');
        left.type = 'button'; left.id = 'toggleLeftSidebar'; left.className = 'canvas-side-toggle left';
        left.setAttribute('aria-label', 'Show or hide experiment controls'); left.setAttribute('aria-pressed', 'false'); left.textContent = '‹';
        var right = document.createElement('button');
        right.type = 'button'; right.id = 'toggleRightSidebar'; right.className = 'canvas-side-toggle right';
        right.setAttribute('aria-label', 'Show or hide live analysis'); right.setAttribute('aria-pressed', 'false'); right.textContent = '›';
        area.appendChild(left); area.appendChild(right);
        function resize() { window.dispatchEvent(new Event('resize')); }
        left.addEventListener('click', function () {
            var hidden = document.body.classList.toggle('projectile-hide-left');
            left.textContent = hidden ? '›' : '‹'; left.setAttribute('aria-pressed', String(hidden));
            left.setAttribute('aria-label', hidden ? 'Show experiment controls' : 'Hide experiment controls'); resize();
        });
        right.addEventListener('click', function () {
            var hidden = document.body.classList.toggle('projectile-hide-right');
            right.textContent = hidden ? '‹' : '›'; right.setAttribute('aria-pressed', String(hidden));
            right.setAttribute('aria-label', hidden ? 'Show live analysis' : 'Hide live analysis'); resize();
        });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setupCanvasControls);
    else setupCanvasControls();
})();
