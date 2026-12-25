// ==========================================
// PhysicsLab - Master JavaScript Engine (SECURE)
// ==========================================

const SUPABASE_URL = "https://seqafrzlsvbzhswoemgi.supabase.co"; 
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNlcWFmcnpsc3Ziemhzd29lbWdpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc1ODQ1MDcsImV4cCI6MjEwMzE2MDUwN30.tUDIYAM0R4dZjjMdTv2vM87uPsRRZ_k9uMk1SsgMVxk";
// ⭐ FIX B5: Guarded Supabase init — previously a failed CDN load killed the ENTIRE engine.
let aiSupabase = null;
try {
    if (window.supabase && typeof window.supabase.createClient === "function") {
        aiSupabase = window.PLAB_SB || window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        window.PLAB_SB = aiSupabase;
    } else {
        console.warn("SUBA AI: Supabase JS library not loaded — AI features unavailable until it loads.");
    }
} catch (e) { console.warn("SUBA AI: Supabase init failed:", e); }

// ⭐ FIX S1: The client no longer sends arbitrary URLs to the Edge Function.
// It now sends only { provider, model, payload }; the server-side allowlist
// (see supabase/functions/ai-proxy/index.ts) decides which endpoint to call.
//
// ⭐ HOTFIX v2.1 — MIGRATION BRIDGE + REAL DIAGNOSTICS
// Problem: if the OLD ai-proxy Edge Function is still deployed, it expects the
// legacy { provider, url, payload } body, so all new-style requests fail with
// "Proxy connection failed. All models timed out."
// Fix 1 (bridge): while LEGACY_PROXY_COMPAT is true, a failed v2 request is
//   retried ONCE in legacy shape, so the site keeps working with the old proxy.
//   ⚠️ Set LEGACY_PROXY_COMPAT = false after deploying the new ai-proxy
//      (the legacy shape is the insecure design we removed — see FIXES.md §S1).
// Fix 2 (diagnostics): the actual proxy/edge error is now surfaced in the UI
//   error box instead of a generic timeout, so config problems (missing API
//   key secrets, rate limit, auth required) are instantly visible.
const LEGACY_PROXY_COMPAT = false;
window.SUBA_NEW_USAGE_TOKEN = function () {
    window.__SUBA_USAGE_TOKEN = (window.crypto && crypto.randomUUID)
        ? crypto.randomUUID()
        : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
    return window.__SUBA_USAGE_TOKEN;
};
window.__proxyDiag = "";

async function secureAIFetch(provider, model, payload) {
    if (!aiSupabase) {
        window.__proxyDiag = "Supabase SDK not loaded — check the supabase-js <script> tag on the page.";
        return { ok: false, status: 503, json: async () => ({ error: { message: window.__proxyDiag } }) };
    }

    const attempt = async (body, label) => {
        try {
            const { data, error } = await aiSupabase.functions.invoke('ai-proxy', { body });
            if (error) {
                let detail = error.message || "Edge Function error";
                // supabase-js wraps non-2xx responses in error.context — read the real message
                try {
                    if (error.context && typeof error.context.json === "function") {
                        const errBody = await error.context.json();
                        const extra = errBody?.error ? (errBody.error.message || errBody.error) : null;
                        if (extra) detail += " — " + String(extra).slice(0, 200);
                    }
                } catch (_) {}
                window.__proxyDiag = `[${label}] ${detail}`;
                return { ok: false, status: 500, json: async () => ({ error: { message: detail } }) };
            }
            if (data && data.status !== 200) {
                if (data.status === 401 && window.PLAB_PAYWALL) window.PLAB_PAYWALL('signin', 'SUBA');
                if (data.status === 402 && window.PLAB_PAYWALL) window.PLAB_PAYWALL('dojo', 'SUBA');
                const upstreamMsg = data.data && data.data.error ? (data.data.error.message || JSON.stringify(data.data.error).slice(0, 200)) : `HTTP ${data.status}`;
                window.__proxyDiag = `[${label}] ${upstreamMsg}`;
            } else {
                window.__proxyDiag = ""; // success — clear any stale diagnostic
            }
            return { ok: data.status === 200, status: data.status, json: async () => data.data };
        } catch (err) {
            window.__proxyDiag = `[${label}] ${err?.message || "Secure Edge Proxy failed to connect."}`;
            return { ok: false, status: 500, json: async () => ({ error: { message: window.__proxyDiag } }) };
        }
    };

    // v2 contract (secure): provider + model only — the server decides the URL.
    if (!window.__SUBA_USAGE_TOKEN) window.SUBA_NEW_USAGE_TOKEN();
    const result = await attempt({ provider, model, payload, usage_token: window.__SUBA_USAGE_TOKEN }, "v2");

    // Migration bridge: retry once in the legacy shape so the old proxy keeps working.
    if (!result.ok && LEGACY_PROXY_COMPAT && (provider === "groq" || provider === "gemini")) {
        const legacyUrl = provider === "groq"
            ? "https://api.groq.com/openai/v1/chat/completions"
            : `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
        console.warn("SUBA AI: v2 ai-proxy contract failed — retrying in LEGACY mode. After deploying the new ai-proxy (see FIXES.md), set LEGACY_PROXY_COMPAT = false.");
        return await attempt({ provider, url: legacyUrl, payload }, "legacy");
    }
    return result;
}
window.SUBA_SECURE_FETCH = secureAIFetch;

// ⭐ FIX S2: Sanitize ALL AI/markdown output before it touches innerHTML.
// (marked does NOT sanitize HTML — add the DOMPurify CDN to the page for full protection;
//  the fallback below strips the worst vectors if DOMPurify is absent.)
function escapeHTML(str) {
    return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function stripDangerousHTML(html) {
    return String(html)
        .replace(/<script[\s\S]*?<\/script>/gi, "")
        .replace(/<\/?(iframe|object|embed|form|input|button|textarea|link|meta|base)[^>]*>/gi, "")
        .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
        .replace(/(href|src)\s*=\s*("|')\s*javascript:[^"']*\2/gi, "");
}
function safeRender(md) {
    let html = md;
    try { if (typeof marked !== "undefined" && marked.parse) html = marked.parse(md); } catch (e) { /* keep raw */ }
    return (window.DOMPurify && DOMPurify.sanitize) ? DOMPurify.sanitize(html) : stripDangerousHTML(html);
}
function safeRenderInline(md) {
    let html = md;
    try { if (typeof marked !== "undefined" && marked.parseInline) html = marked.parseInline(md); } catch (e) { /* keep raw */ }
    return (window.DOMPurify && DOMPurify.sanitize) ? DOMPurify.sanitize(html) : stripDangerousHTML(html);
}

// ⭐ v2.2: CENTRAL AI MODEL ROSTER — powers the "Try Another AI" switcher.
// After a solution is shown, the student can regenerate it with a different model.
const AI_MODELS = {
    groq: [
        { id: "openai/gpt-oss-120b", label: "🧠 GPT-OSS 120B (Groq)" },
        { id: "openai/gpt-oss-20b", label: "⚡ GPT-OSS 20B (Groq)" },
        { id: "llama-3.1-8b-instant", label: "🚀 Llama 3.1 8B (Groq)" }
    ],
    gemini: [
        { id: "gemini-3.5-flash", label: "✨ Gemini 3.5 Flash" },
        { id: "gemini-3.7-flash", label: "🌟 Gemini 3.7 Flash" },
        { id: "gemini-3.5-flash-lite", label: "🪶 Gemini 3.5 Flash Lite" },
        { id: "gemini-1.5-flash", label: "🔧 Gemini 1.5 Flash" }
    ],
    openrouter: [{ id: "openrouter/free", label: "🆓 OpenRouter Free Router" }],
    cloudflare: [{ id: "@cf/meta/llama-3.1-8b-instruct", label: "☁️ Cloudflare Workers AI" }]
};
function orderedModels(preferred) {
    const all = [
        ...AI_MODELS.groq.map(m => ({ provider: 'groq', id: m.id })),
        ...AI_MODELS.gemini.map(m => ({ provider: 'gemini', id: m.id }))
    ];
    let extra = false;
    try { extra = document.getElementById('suba-free-router-toggle')?.checked || localStorage.getItem('suba-free-router') === '1'; } catch (e) {}
    if (extra) {
        all.push(...AI_MODELS.openrouter.map(m => ({ provider: 'openrouter', id: m.id })));
        all.push(...AI_MODELS.cloudflare.map(m => ({ provider: 'cloudflare', id: m.id })));
    }
    if (!preferred) return all;
    const [p, id] = String(preferred).split('::');
    const pick = all.find(m => m.provider === p && m.id === id);
    return pick ? [pick, ...all.filter(m => m !== pick)] : all;
}

// ⭐ v2.3: LEVEL & LANGUAGE ADAPTATION — answers match the student's class and
// preferred language (Simple English / Hinglish / हिंदी / বাংলা).
const ADAPT_LANGUAGES = {
    en: "Respond in clear, simple English.",
    hinglish: "Write the AUDIO section in friendly Hinglish (Hindi words in Roman script mixed with simple English, e.g. 'ab dekho, yahan force lagta hai'). Keep the SCREEN section, headings, formulas and technical terms in English.",
    hi: "Respond in simple Hindi (Devanagari script). Keep ALL formulas and scientific terms in English (Latin script), still wrapped in $...$ or $$...$$.",
    bn: "Respond in simple Bengali (Bangla script). Keep ALL formulas and scientific terms in English (Latin script), still wrapped in $...$ or $$...$$."
};
function getCurrentLanguage() {
    const sel = document.getElementById('ai-language');
    return sel ? sel.value : 'en';
}
function getAdaptationDirective() {
    const cls = window.activeDojoMode === 'visual'
        ? (document.getElementById('visual-class')?.value || "")
        : (document.getElementById('syl-class')?.value || "");
    const levelLine = cls
        ? `• The student is in ${cls} (CBSE). Calibrate depth, vocabulary and examples to this exact level; define every technical term on first use; use Indian-classroom examples (cricket, trains, tiffin, monsoon) where natural.`
        : "• The student is a CBSE school student. Keep the explanation at school level and define technical terms on first use.";
    const langLine = ADAPT_LANGUAGES[getCurrentLanguage()] || ADAPT_LANGUAGES.en;
    return "STUDENT-CONTEXT (HIGHEST PRIORITY):\n" + levelLine + "\n• Language: " + langLine;
}
// ⭐ v2.3: pick a TTS voice matching the selected language (hi/bn/Hinglish→en-IN)
function pickTTSVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || !voices.length) return null;
    const lang = getCurrentLanguage();
    const prefs = lang === 'hi' ? ['hi-IN'] : lang === 'bn' ? ['bn-IN', 'bn-BD'] : ['en-IN', 'en_IN'];
    let v = voices.find(v => prefs.includes(v.lang));
    if (!v && (lang === 'hi' || lang === 'bn')) v = voices.find(v => v.lang && v.lang.startsWith(lang));
    if (!v) v = voices.find(v => v.lang === 'en-IN' || v.lang === 'en_IN' || (v.name && v.name.includes('India')));
    if (!v) v = voices.find(v => v.lang && v.lang.startsWith('en'));
    return v || null;
}

let audioCtx;
function initAudio() { try { if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)(); if(audioCtx.state === 'suspended') audioCtx.resume(); } catch(e){} }
function playSound(type) {
    try {
        if(!audioCtx) initAudio(); if(!audioCtx) return;
        const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
        osc.connect(gain); gain.connect(audioCtx.destination);
        if(type === 'click') { osc.type = 'sine'; osc.frequency.setValueAtTime(500, audioCtx.currentTime); gain.gain.setValueAtTime(0.1, audioCtx.currentTime); gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1); osc.start(); osc.stop(audioCtx.currentTime + 0.1); }
        if(type === 'hit') { osc.type = 'square'; osc.frequency.setValueAtTime(150, audioCtx.currentTime); gain.gain.setValueAtTime(0.2, audioCtx.currentTime); gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2); osc.start(); osc.stop(audioCtx.currentTime + 0.2); }
        if(type === 'win') { osc.type = 'triangle'; osc.frequency.setValueAtTime(440, audioCtx.currentTime); osc.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.1); gain.gain.setValueAtTime(0.1, audioCtx.currentTime); gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.4); osc.start(); osc.stop(audioCtx.currentTime + 0.4); }
    } catch(e){}
}
// ⭐ FIX B5: `document.body` is null if this script ever loads in <head> — wait for the DOM.
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => document.body.addEventListener("click", () => initAudio(), { once: true }), { once: true });
} else {
    document.body.addEventListener("click", () => initAudio(), { once: true });
}

function showToast(msg) { 
    const toast = document.getElementById('toast'); if(!toast) return;
    toast.innerHTML = msg; toast.classList.add('show'); setTimeout(() => toast.classList.remove('show'), 3000); 
}

window.currentBossHp = 100;
window.handleBossAttack = async function(btn, isCorrect, correctIndex) {
    const parent = btn.parentElement;
    if (!parent) return; // ⭐ FIX B5: null-guards so a markup change can't crash the quiz
    Array.from(parent.children).forEach((b, i) => { b.disabled = true; if(i === correctIndex) { b.style.background = 'rgba(16, 185, 129, 0.15)'; b.style.borderColor = '#10B981'; b.style.color = '#059669'; } else { b.style.opacity = '0.5'; } });
    const hpBar = document.getElementById('boss-hp-fill'), hpText = document.getElementById('boss-hp-text'), explDiv = parent.nextElementSibling;
    
    if(isCorrect) {
        playSound('win'); window.currentBossHp = Math.max(0, window.currentBossHp - 34);
        if(hpBar) {
            hpBar.style.width = window.currentBossHp + '%';
            if(window.currentBossHp <= 0) { hpBar.style.background = '#10B981'; hpText.innerHTML = "🎉 BOSS DEFEATED! +100 XP"; if(window.unlockTrophy) window.unlockTrophy('boss_slayer'); if (window.awardXP) window.awardXP(100, 'Boss defeated!'); }
            else { if (window.awardXP) window.awardXP(10, 'Direct hit!'); hpText.innerHTML = `⚔️ CRITICAL HIT! Boss HP: ${window.currentBossHp}%`; }
        }
    } else {
        playSound('hit'); btn.style.background = 'rgba(239, 68, 68, 0.15)'; btn.style.borderColor = '#EF4444'; btn.style.color = '#B91C1C'; btn.style.opacity = '1';
        if(hpText && window.currentBossHp > 0) hpText.innerHTML = "🛡️ Attack Parried! The Boss defended.";
    }
    if (explDiv) { // ⭐ FIX B5: guard missing explanation block
        explDiv.style.display = 'block';
        if(window.MathJax) window.MathJax.typesetPromise([explDiv]);
    }
};

// ⭐ UI INITIALIZATION & EVENT BINDING
document.addEventListener('DOMContentLoaded', () => {

    document.querySelectorAll('.sound-click, .sound-hover').forEach(el => {
        el.addEventListener('click', () => playSound('click')); el.addEventListener('mouseenter', () => playSound('click')); 
    });

    const customUIStyles = document.createElement('style');
    customUIStyles.innerHTML = `
        .smart-grid { display: flex; flex-wrap: wrap; gap: 10px; max-height: 250px; overflow-y: auto; padding: 15px; border: 2px solid var(--border); border-radius: 12px; background: var(--bg-main); }
        .smart-checkbox { display: none; }
        .smart-label { display: flex; align-items: center; gap: 8px; padding: 10px 16px; font-size: 0.85rem; background: var(--bg-main); border: 2px solid var(--border); border-radius: 10px; cursor: pointer; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); user-select: none; color: var(--text-muted); font-weight: 700; margin: 0; }
        
        /* Explicit Icon Display Logic */
        .smart-label .icon-checked { display: none; color: #38BDF8; font-size: 1.1rem; text-shadow: 0 0 10px #38BDF8; }
        .smart-label .icon-unchecked { display: inline-block; font-size: 1.1rem; transition: 0.3s; }
        
        /* 🌟 Combine :has() selector with explicit HTML icons 🌟 */
        .smart-label:has(.smart-checkbox:checked) { 
            background: rgba(56, 189, 248, 0.08); 
            border-color: #38BDF8; 
            color: #38BDF8; 
            box-shadow: 0 0 15px rgba(56, 189, 248, 0.3), inset 0 0 10px rgba(56, 189, 248, 0.1); 
            transform: translateY(-2px); 
            text-shadow: 0 0 8px rgba(56, 189, 248, 0.2);
        }
        .smart-label:has(.smart-checkbox:checked) .icon-unchecked { display: none; }
        .smart-label:has(.smart-checkbox:checked) .icon-checked { display: inline-block; }
        .smart-label:hover:not(:has(.smart-checkbox:checked)) { border-color: #38BDF8; transform: translateY(-1px); box-shadow: 0 4px 10px rgba(56, 189, 248, 0.15); }
        
        .output-tabs { display: flex; gap: 10px; margin-bottom: 20px; border-bottom: 2px solid var(--border); padding-bottom: 15px; }
        .output-tab-btn { padding: 8px 20px; border: 2px solid var(--border); background: var(--bg-main); border-radius: 8px; cursor: pointer; font-weight: 700; color: var(--text-muted); transition: 0.2s; font-size: 0.9rem; }
        .output-tab-btn.active { background: var(--primary); color: white; border-color: var(--primary); box-shadow: 0 4px 10px rgba(79, 70, 229, 0.2); }
        .output-pane { display: none; }
        .output-pane.active { display: block; animation: fadeIn 0.3s ease; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }
    `;
    document.head.appendChild(customUIStyles);

    // ⭐ SAFELY INJECT NEW HTML PANELS TO PREVENT BUGS
    const panelCurr = document.getElementById('panel-curriculum');
    if (panelCurr) {
        panelCurr.innerHTML = `
            <div class="input-group dojo-field-step">
                <label><span>1</span> TARGET TOPIC</label>
                <select id="syl-class" class="dojo-select"><option value="">-- Select Class --</option><option value="Class 8">Class 8</option><option value="Class 9">Class 9</option><option value="Class 10">Class 10</option><option value="Class 11">Class 11</option><option value="Class 12">Class 12</option></select>
                <select id="syl-subject" class="dojo-select" disabled><option value="">-- Select Subject --</option></select>
                <select id="syl-chapter" class="dojo-select" disabled><option value="">-- Select Chapter --</option></select>
                <select id="syl-topic" class="dojo-select" disabled><option value="">-- Select Topic --</option></select>
            </div>
            <div class="input-group dojo-field-step">
                <label><span>2</span> TRAINING MODE</label>
                <div class="mode-selector">
                    <label class="mode-card"><input type="radio" name="ai-mode" value="boss_battle"><div>\u003Ci class="pico" style="color:#EF4444;">💀\u003C/i><strong>Boss Battle</strong><p>Answer 3 questions to earn XP</p></div></label>
                    <label class="mode-card"><input type="radio" name="ai-mode" value="explain_5" checked><div>\u003Ci class="pico" style="color:#38BDF8;">◉\u003C/i><strong>Concept Lesson</strong><p>Meaning → model → equation → example → self-check</p></div></label>
                    <label class="mode-card"><input type="radio" name="ai-mode" value="cheat_sheet"><div>\u003Ci class="pico" style="color:#10B981;">⌁\u003C/i><strong>Rapid Revision</strong><p>Conditions, equations, units, traps and recall prompts</p></div></label>
                </div>
            </div>
            <div class="input-group dojo-field-step">
                <label><span>3</span> ANSWER LANGUAGE</label>
                <select id="ai-language" class="dojo-select">
                    <option value="en">✍️ Simple English</option>
                    <option value="hinglish">🗣️ Hinglish (Roman Hindi + English)</option>
                    <option value="hi">🕉️ हिंदी (Hindi)</option>
                    <option value="bn">🪁 বাংলা (Bengali)</option>
                </select>
                <div style="font-size:0.68rem; color:var(--text-muted); margin-top:4px;">Applies to Concept Analysis & Visual modes. Mock Exam papers stay in English (board pattern).</div>
            </div>`;
    }

    // ⭐ v2.3: remember the chosen answer language across visits
    const langSel = document.getElementById('ai-language');
    if (langSel) {
        try { langSel.value = localStorage.getItem('suba-language') || 'en'; } catch (e) {}
        langSel.addEventListener('change', () => { try { localStorage.setItem('suba-language', langSel.value); } catch (e) {} });
    }

    const panelTest = document.getElementById('panel-test');
    if (panelTest) {
        panelTest.innerHTML = `
            <div class="input-group" style="display: flex; gap: 10px;">
                <div style="flex: 1;"><label>CLASS</label><select id="test-class" class="dojo-select"><option value="">-- Select Class --</option><option value="Class 8">Class 8</option><option value="Class 9">Class 9</option><option value="Class 10">Class 10</option><option value="Class 11">Class 11</option><option value="Class 12">Class 12</option></select></div>
                <div style="flex: 1;"><label>SUBJECT</label><select id="test-subject" class="dojo-select" disabled><option value="">-- Select Subject --</option></select></div>
            </div>
            <div class="input-group">
                <label style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;"><span>SELECT CHAPTERS</span><span id="chap-select-count" style="color: #38BDF8; font-size: 0.75rem; font-weight: 800; background: rgba(56, 189, 248, 0.1); padding: 4px 12px; border-radius: 20px;">0 SELECTED</span></label>
                <div id="test-chapters-container" class="smart-grid"><div style="color:var(--text-muted); font-size:0.8rem; padding:10px;">Select class & subject first...</div></div>
                <button type="button" id="btn-load-test-topics" class="btn btn-outline" style="width:100%; margin-top:12px; display:none; justify-content:center;">\u003Ci class="pico">📚\u003C/i> Load Topics for Selected Chapters</button>
            </div>
            <div class="input-group">
                <label style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;"><span>SELECT TOPICS (OPTIONAL)</span><span id="topic-select-count" style="color: #38BDF8; font-size: 0.75rem; font-weight: 800; background: rgba(56, 189, 248, 0.1); padding: 4px 12px; border-radius: 20px;">0 SELECTED</span></label>
                <div id="test-topics-container" class="smart-grid"><div style="color:var(--text-muted); font-size:0.8rem; padding:10px;">Select chapters and click load...</div></div>
            </div>
            <div class="input-group" style="display: flex; gap: 10px;">
                <div style="flex: 1;"><label>FULL MARKS</label><input type="number" id="test-marks" class="dojo-select" value="40" min="10" max="100"></div>
                <div style="flex: 1;"><label>TIME (MINS)</label><input type="number" id="test-time" class="dojo-select" value="60" min="15" max="180"></div>
            </div>
            <div class="input-group">
                <label>INCLUDE MARKING SCHEME?</label>
                <div style="display: flex; gap: 10px;">
                    <label class="smart-label" style="flex:1; justify-content:center; padding: 12px 5px;"><input type="radio" name="test-inc-scheme" value="yes" checked class="smart-checkbox"> Yes, Generate Both</label>
                    <label class="smart-label" style="flex:1; justify-content:center; padding: 12px 5px;"><input type="radio" name="test-inc-scheme" value="no" class="smart-checkbox"> No, Only Question Paper</label>
                </div>
            </div>`;
    }

    // ⭐ FAIL-SAFE TAB SWITCHING
    window.activeDojoMode = 'curriculum';
    const tabs = [
        { btn: document.getElementById('tab-curriculum'), panel: document.getElementById('panel-curriculum'), mode: 'curriculum' },
        { btn: document.getElementById('tab-test'), panel: document.getElementById('panel-test'), mode: 'test_builder' },
        { btn: document.getElementById('tab-visual'), panel: document.getElementById('panel-visual'), mode: 'visual' },
        { btn: document.getElementById('tab-voice'), panel: document.getElementById('panel-voice'), mode: 'voice' }
    ];

    tabs.forEach(t => {
        if (t.btn && t.panel) {
            t.btn.addEventListener('click', (e) => {
                e.preventDefault();
                if(window.playSound) playSound('click');
                
                tabs.forEach(other => {
                    if(other.btn) { other.btn.classList.remove('active'); other.btn.setAttribute('aria-selected','false'); }
                    if(other.panel) other.panel.style.display = 'none';
                });
                
                t.btn.classList.add('active');
                t.btn.setAttribute('aria-selected','true');
                t.panel.style.display = 'block';
                t.panel.classList.add('animate-in');
                window.activeDojoMode = t.mode;
                const runButton = document.getElementById('btn-generate-ai');
                if (runButton) runButton.style.display = t.mode === 'voice' ? 'none' : 'grid';
            });
        }
    });

    // ⭐ COMPREHENSIVE NCERT SYLLABUS CACHE
    const LOCAL_CBSE_SYLLABUS = {
        "Class 8_Science": ["Exploring the Investigative World of Science", "The Invisible Living World: Beyond Our Naked Eye", "Health: The Ultimate Treasure", "Electricity: Magnetic and Heating Effects", "Exploring Forces", "Pressure, Winds, Storms, and Cyclones", "Particulate Nature of Matter", "Nature of Matter: Elements, Compounds, and Mixtures", "The Amazing World of Solutes, Solvents, and Solutions", "Light: Mirrors and Lenses", "Keeping Time with the Skies", "How Nature Works in Harmony", "Our Home: Earth, a Unique Life-Sustaining Planet"],
        "Class 8_Mathematics": ["A Square and A Cube", "Power Play", "A Story of Numbers", "Quadrilaterals", "Number Play", "We Distribute, Yet Things Multiply", "Proportional Reasoning-1", "Fractions in Disguise", "The Baudhayana–Pythagoras Theorem", "Proportional Reasoning–2", "Exploring Some Geometric Themes", "Tales by Dots and Lines", "Algebra Play", "Area"],
        "Class 8_Social Science": ["Resources", "Land, Soil, Water, Natural Vegetation and Wildlife Resources", "Agriculture", "Industries", "Human Resources", "The Indian Constitution", "Understanding Secularism", "Why do we need a Parliament?", "Understanding Laws", "Judiciary", "Understanding Our Criminal Justice System"],
        "Class 9_Science": ["Exploration: Entering the World of Secondary Science", "Cell: The Building Block of Life", "Tissues in Action", "Describing Motion Around Us", "Exploring Mixtures and their Separation", "How Forces Affect Motion", "Work, Energy, and Simple Machines", "Journey Inside the Atom", "Atomic Foundations of Matter", "Sound Waves: Characteristics and Applications", "Reproduction: How Life Continues", "Patterns in Life: Diversity and Classification", "Earth as a System: Energy, Matter, and Life"],
        "Class 9_Mathematics": ["Orienting Yourself: The Use of Coordinates", "Introduction to Linear Polynomials", "The World of Numbers", "Exploring Algebraic Identities", "I'm Up and Down, and Round and Round", "Measuring Space: Perimeter and Area", "The Mathematics of Maybe: Introduction to Probability", "Predicting What Comes Next?: Exploring Sequences and Progressions"],
        "Class 9_Social Science": ["India - Size and Location", "Physical Features of India", "Drainage", "Climate", "Natural Vegetation and Wildlife", "Population", "What is Democracy? Why Democracy?", "Constitutional Design", "Electoral Politics", "Working of Institutions", "Democratic Rights"],
        "Class 10_Science": ["Chemical Reactions and Equations", "Acids, Bases and Salts", "Metals and Non-metals", "Carbon and its Compounds", "Life Processes", "Control and Coordination", "How do Organisms Reproduce?", "Heredity", "Light - Reflection and Refraction", "The Human Eye and the Colourful World", "Electricity", "Magnetic Effects of Electric Current", "Our Environment"],
        "Class 10_Mathematics": ["Real Numbers", "Polynomials", "Pair of Linear Equations in Two Variables", "Quadratic Equations", "Arithmetic Progressions", "Triangles", "Coordinate Geometry", "Introduction to Trigonometry", "Some Applications of Trigonometry", "Circles", "Areas Related to Circles", "Surface Areas and Volumes", "Statistics", "Probability"],
        "Class 10_Social Science": ["Resources and Development", "Forest and Wildlife Resources", "Water Resources", "Agriculture", "Minerals and Energy Resources", "Manufacturing Industries", "Lifelines of National Economy", "Power Sharing", "Federalism", "Gender, Religion and Caste", "Political Parties", "Outcomes of Democracy"],
        "Class 11_Physics": ["Units and Measurements", "Motion in a Straight Line", "Motion in a Plane", "Laws of Motion", "Work, Energy and Power", "System of Particles and Rotational Motion", "Gravitation", "Mechanical Properties of Solids", "Mechanical Properties of Fluids", "Thermal Properties of Matter", "Thermodynamics", "Kinetic Theory", "Oscillations", "Waves"],
        "Class 11_Chemistry": ["Some Basic Concepts of Chemistry", "Structure of Atom", "Classification of Elements and Periodicity", "Chemical Bonding and Molecular Structure", "Thermodynamics", "Equilibrium", "Redox Reactions", "Organic Chemistry: Basic Principles", "Hydrocarbons"],
        "Class 11_Mathematics": ["Sets", "Relations and Functions", "Trigonometric Functions", "Complex Numbers and Quadratic Equations", "Linear Inequalities", "Permutations and Combinations", "Binomial Theorem", "Sequence and Series", "Straight Lines", "Conic Sections", "Introduction to Three Dimensional Geometry", "Limits and Derivatives", "Statistics", "Probability"],
        "Class 11_Biology": ["The Living World", "Biological Classification", "Plant Kingdom", "Animal Kingdom", "Morphology of Flowering Plants", "Anatomy of Flowering Plants", "Structural Organisation in Animals", "Cell: The Unit of Life", "Biomolecules", "Cell Cycle and Cell Division", "Photosynthesis in Higher Plants", "Respiration in Plants", "Plant Growth and Development", "Breathing and Exchange of Gases", "Body Fluids and Circulation", "Excretory Products and their Elimination", "Locomotion and Movement", "Neural Control and Coordination", "Chemical Coordination and Integration"],
        "Class 12_Physics": ["Electric Charges and Fields", "Electrostatic Potential and Capacitance", "Current Electricity", "Moving Charges and Magnetism", "Magnetism and Matter", "Electromagnetic Induction", "Alternating Current", "Electromagnetic Waves", "Ray Optics and Optical Instruments", "Wave Optics", "Dual Nature of Radiation and Matter", "Atoms", "Nuclei", "Semiconductor Electronics"],
        "Class 12_Chemistry": ["Solutions", "Electrochemistry", "Chemical Kinetics", "d and f Block Elements", "Coordination Compounds", "Haloalkanes and Haloarenes", "Alcohols, Phenols and Ethers", "Aldehydes, Ketones and Carboxylic Acids", "Amines", "Biomolecules"],
        "Class 12_Mathematics": ["Relations and Functions", "Inverse Trigonometric Functions", "Matrices", "Determinants", "Continuity and Differentiability", "Applications of Derivatives", "Integrals", "Applications of Integrals", "Differential Equations", "Vector Algebra", "Three Dimensional Geometry", "Linear Programming", "Probability"],
        "Class 12_Biology": ["Sexual Reproduction in Flowering Plants", "Human Reproduction", "Reproductive Health", "Principles of Inheritance and Variation", "Molecular Basis of Inheritance", "Evolution", "Human Health and Disease", "Microbes in Human Welfare", "Biotechnology: Principles and Processes", "Biotechnology and its Applications", "Organisms and Populations", "Ecosystem", "Biodiversity and Conservation"]
    };

    async function fetchSyllabusFromAI(prompt, fallbackType, className = "", subjectName = "") {
        if (fallbackType === 'chapter') {
            const cacheKey = `${className}_${subjectName}`;
            if (LOCAL_CBSE_SYLLABUS[cacheKey]) return LOCAL_CBSE_SYLLABUS[cacheKey];
        }
        let rawText = "";
        const groqModels = ["llama-3.1-8b-instant", "openai/gpt-oss-20b", "openai/gpt-oss-120b"]; // ⭐ v2.3: cheap models first — chapter lists don't need a 120B brain
        for (const model of groqModels) {
            const response = await secureAIFetch("groq", model, {
                model: model, messages: [{ role: "user", content: prompt + "\n\nYou must output valid JSON only." }], temperature: 0.1
            });
            if (response.ok) {
                const data = await response.json();
                if (data.choices && data.choices.length > 0 && data.choices[0].message) {
                    rawText = data.choices[0].message.content; break;
                }
            } 
        }
        if (!rawText) {
            const geminiModels = ["gemini-3.5-flash-lite", "gemini-1.5-flash", "gemini-3.5-flash"]; // ⭐ v2.3: lite first
            for (let model of geminiModels) {
                const response = await secureAIFetch("gemini", model, {
                    contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { temperature: 0.1, responseMimeType: "application/json" }
                });
                if (response.ok) {
                    const data = await response.json();
                    rawText = data.candidates[0].content.parts[0].text; break;
                }
            }
        }
        try {
            if (!rawText) throw new Error("APIs timed out.");
            const startIndex = rawText.indexOf('{');
            const endIndex = rawText.lastIndexOf('}');
            if (startIndex !== -1 && endIndex !== -1) rawText = rawText.substring(startIndex, endIndex + 1);
            const parsed = JSON.parse(rawText);
            if (parsed.data && Array.isArray(parsed.data)) return parsed.data;
            for (let key in parsed) { if (Array.isArray(parsed[key])) return parsed[key]; }
            throw new Error("No array found in JSON.");
        } catch (err) {
            if (fallbackType === 'chapter') return ["Introduction", "Core Concepts", "Advanced Applications"];
            else return ["Key Definitions", "Important Formulas", "Practice Problems"];
        }
    }

    // ⭐ CURRICULUM PANEL: Setup
    const classSel = document.getElementById('syl-class');
    const subjSel = document.getElementById('syl-subject');
    const chapSel = document.getElementById('syl-chapter');
    const topicSel = document.getElementById('syl-topic');

    if (classSel && subjSel && chapSel && topicSel) {
        classSel.addEventListener('change', () => {
            subjSel.innerHTML = '<option value="">-- Select Subject --</option>';
            chapSel.innerHTML = '<option value="">-- Select Chapter --</option>';
            topicSel.innerHTML = '<option value="">-- Select Topic --</option>';
            subjSel.disabled = chapSel.disabled = topicSel.disabled = true;

            const className = classSel.value;
            if (className) {
                const isSenior = className === 'Class 11' || className === 'Class 12';
                const subjects = isSenior ? ['Physics', 'Chemistry', 'Mathematics', 'Biology'] : ['Science', 'Social Science', 'Mathematics'];
                subjects.forEach(s => subjSel.add(new Option(s, s)));
                subjSel.disabled = false;
            }
        });

        subjSel.addEventListener('change', async function() {
            const className = classSel.value;
            const subjectName = this.value;
            chapSel.innerHTML = '<option value="">Loading NCERT Chapters...</option>';
            topicSel.innerHTML = '<option value="">-- Select Topic --</option>';
            chapSel.disabled = topicSel.disabled = true;

            if (className && subjectName) {
                const prompt = `You are SUBA AI, developed by Subhajit Das. Provide the exact chapter names for ${className} ${subjectName}. You MUST strictly follow the latest rationalized NCERT textbook and the current CBSE curriculum. Respond ONLY with a JSON object containing one key "data" which is an array of strings.`;
                const chapters = await fetchSyllabusFromAI(prompt, 'chapter', className, subjectName);
                chapSel.innerHTML = '<option value="">-- Select Chapter --</option>';
                chapters.forEach(ch => chapSel.add(new Option(ch, ch)));
                chapSel.disabled = false;
            }
        });

        chapSel.addEventListener('change', async function() {
            const subjectName = subjSel.value;
            const className = classSel.value;
            const chapName = this.value;
            topicSel.innerHTML = '<option value="">Loading CBSE Topics...</option>';
            topicSel.disabled = true;

            if (chapName) {
                const prompt = `You are SUBA AI, developed by Subhajit Das. Provide exactly 6 to 8 specific sub-topics for the chapter "${chapName}" in ${className}. You MUST follow the latest rationalized NCERT textbook and current CBSE syllabus. Respond ONLY with a JSON object containing one key "data" which is an array of strings.`;
                // ⭐ v2.3: cache topics per chapter — instant dropdown + zero API cost on repeat
                const cacheKey = 'suba-topics::' + className + '::' + subjectName + '::' + chapName;
                let topics = null;
                try { const c = localStorage.getItem(cacheKey); if (c) topics = JSON.parse(c); } catch (e) {}
                if (!Array.isArray(topics) || topics.length === 0) {
                    topics = await fetchSyllabusFromAI(prompt, 'topic', className, subjectName);
                    try { localStorage.setItem(cacheKey, JSON.stringify(topics)); } catch (e) {}
                }
                topicSel.innerHTML = '<option value="">All Topics (Full Chapter)</option>';
                topics.forEach(t => topicSel.add(new Option(t, t)));
                topicSel.disabled = false;
            }
        });
    }

    // ⭐ TEST BUILDER PANEL: Setup with Event Delegation for Glowing Pills
    const tClassSel = document.getElementById('test-class');
    const tSubjSel = document.getElementById('test-subject');
    const chapContainer = document.getElementById('test-chapters-container');
    const topicContainer = document.getElementById('test-topics-container');
    const btnLoadTopics = document.getElementById('btn-load-test-topics');
    const chapCountEl = document.getElementById('chap-select-count');
    const topicCountEl = document.getElementById('topic-select-count');

    if (tClassSel && tSubjSel && chapContainer && topicContainer && btnLoadTopics) {
        
        tClassSel.addEventListener('change', () => {
            tSubjSel.innerHTML = '<option value="">-- Select Subject --</option>';
            chapContainer.innerHTML = '<div style="color:var(--text-muted); font-size:0.8rem; padding:10px;">Select class & subject first...</div>';
            topicContainer.innerHTML = '<div style="color:var(--text-muted); font-size:0.8rem; padding:10px;">Select chapters and click load...</div>';
            btnLoadTopics.style.display = 'none';
            tSubjSel.disabled = true;
            if(chapCountEl) chapCountEl.innerText = "0 SELECTED";
            if(topicCountEl) topicCountEl.innerText = "0 SELECTED";

            const className = tClassSel.value;
            if (className) {
                const isSenior = className === 'Class 11' || className === 'Class 12';
                const subjects = isSenior ? ['Physics', 'Chemistry', 'Mathematics', 'Biology'] : ['Science', 'Social Science', 'Mathematics'];
                subjects.forEach(s => tSubjSel.add(new Option(s, s)));
                tSubjSel.disabled = false;
            }
        });

        tSubjSel.addEventListener('change', async function() {
            const className = tClassSel.value;
            const subjectName = this.value;
            chapContainer.innerHTML = '<div style="color:var(--text-muted); font-size:0.8rem; padding:10px;">\u003Ci class="plabSpin">\u003C/i> Loading NCERT Chapters...</div>';
            topicContainer.innerHTML = '<div style="color:var(--text-muted); font-size:0.8rem; padding:10px;">Select chapters and click load...</div>';
            btnLoadTopics.style.display = 'none';
            if(chapCountEl) chapCountEl.innerText = "0 SELECTED";
            if(topicCountEl) topicCountEl.innerText = "0 SELECTED";

            if (className && subjectName) {
                const prompt = `You are SUBA AI, developed by Subhajit Das. Provide the exact chapter names for ${className} ${subjectName}. You MUST strictly follow the latest rationalized NCERT textbook and the current CBSE curriculum. Respond ONLY with a JSON object containing one key "data" which is an array of strings.`;
                const chapters = await fetchSyllabusFromAI(prompt, 'chapter', className, subjectName);
                
                chapContainer.innerHTML = '';
                chapters.forEach((ch, idx) => {
                    const id = `chap_${idx}`;
                    chapContainer.innerHTML += `
                        <label class="smart-label" for="${id}">
                            <input type="checkbox" id="${id}" value="${ch}" class="smart-checkbox test-chapter-cb"> 
                            <span class="icon-unchecked">\u003Ci class="pico">⬜\u003C/i></span>
                            <span class="icon-checked">\u003Ci class="pico">✅\u003C/i></span>
                            ${ch}
                        </label>`;
                });
            }
        });

        // Event Delegation for dynamically injected glowing Chapter pills
        chapContainer.addEventListener('change', (e) => {
            if (e.target.classList.contains('test-chapter-cb')) {
                const checkedCount = chapContainer.querySelectorAll('.test-chapter-cb:checked').length;
                if(chapCountEl) chapCountEl.innerText = `${checkedCount} SELECTED`;
                btnLoadTopics.style.display = checkedCount > 0 ? 'flex' : 'none';
            }
        });

        btnLoadTopics.addEventListener('click', async () => {
            const subjectName = tSubjSel.value;
            const className = tClassSel.value;
            const selectedChapters = Array.from(chapContainer.querySelectorAll('.test-chapter-cb:checked')).map(cb => cb.value);
            if(selectedChapters.length === 0) return;

            topicContainer.innerHTML = '<div style="color:var(--text-muted); font-size:0.8rem; padding:10px;">\u003Ci class="plabSpin">\u003C/i> Loading CBSE Topics...</div>';
            btnLoadTopics.disabled = true;
            btnLoadTopics.innerHTML = '\u003Ci class="plabSpin">\u003C/i> Fetching...';
            if(topicCountEl) topicCountEl.innerText = "0 SELECTED";

            const prompt = `You are SUBA AI, developed by Subhajit Das. Provide exactly 8 to 12 core sub-topics covering these chapters: ${selectedChapters.join(', ')} in ${className} ${subjectName}. You MUST follow the latest rationalized NCERT textbook and current CBSE syllabus. Respond ONLY with a JSON object containing one key "data" which is an array of strings.`;
            const topics = await fetchSyllabusFromAI(prompt, 'topic', className, subjectName);
            
            topicContainer.innerHTML = '';
            topics.forEach((t, idx) => {
                const id = `top_${idx}`;
                topicContainer.innerHTML += `
                    <label class="smart-label" for="${id}">
                        <input type="checkbox" id="${id}" value="${t}" class="smart-checkbox test-topic-cb"> 
                        <span class="icon-unchecked">\u003Ci class="pico">⬜\u003C/i></span>
                        <span class="icon-checked">\u003Ci class="pico">✅\u003C/i></span>
                        ${t}
                    </label>`;
            });
            btnLoadTopics.disabled = false;
            btnLoadTopics.innerHTML = '\u003Ci class="pico">📚\u003C/i> Load Topics for Selected Chapters';
        });

        // Event Delegation for dynamically injected glowing Topic pills
        topicContainer.addEventListener('change', (e) => {
            if (e.target.classList.contains('test-topic-cb')) {
                const checkedCount = topicContainer.querySelectorAll('.test-topic-cb:checked').length;
                if(topicCountEl) topicCountEl.innerText = `${checkedCount} SELECTED`;
            }
        });
    }

    // ⭐ VISION TAB: Drag & Drop Logic
    const dropZone = document.getElementById('drop-zone'), imgInput = document.getElementById('dojo-image-upload');
    let dojoFile = null;
    if (dropZone && imgInput) {
        dropZone.addEventListener('click', (e) => { if (!e.target.closest('#btn-remove-image')) imgInput.click(); });
        dropZone.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest('#btn-remove-image')) { e.preventDefault(); imgInput.click(); } });
        dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.style.borderColor = 'var(--primary)'; });
        dropZone.addEventListener('dragleave', () => { dropZone.style.borderColor = 'var(--border)'; });
        dropZone.addEventListener('drop', (e) => { e.preventDefault(); dropZone.style.borderColor = 'var(--border)'; if (e.dataTransfer.files[0]) handleImageFile(e.dataTransfer.files[0]); });
        imgInput.addEventListener('change', (e) => { if (e.target.files[0]) handleImageFile(e.target.files[0]); });
        document.getElementById('btn-remove-image')?.addEventListener('click', (e) => { 
            e.stopPropagation(); imgInput.value = ''; dojoFile = null;
            document.getElementById('drop-zone-preview').style.display = 'none'; 
            document.getElementById('drop-zone-prompt').style.display = 'block'; 
        });
    }
    
    function handleImageFile(file) {
        const isPDF = file.type === 'application/pdf';
        if (!file.type.startsWith('image/') && !isPDF) return showToast("⚠️ Please upload a valid image or PDF document.");
        if (file.size > 12 * 1024 * 1024) return showToast("⚠️ Keep the upload below 12 MB.");
        dojoFile = file;
        const reader = new FileReader();
        reader.onload = (e) => { 
            if(isPDF) {
                document.getElementById('preview-img').style.display = 'none';
                document.getElementById('preview-pdf-icon').style.display = 'inline-block';
            } else {
                document.getElementById('preview-pdf-icon').style.display = 'none';
                document.getElementById('preview-img').style.display = 'inline-block';
                document.getElementById('preview-img').src = e.target.result; 
            }
            document.getElementById('preview-filename').innerText = file.name; 
            document.getElementById('drop-zone-prompt').style.display = 'none'; 
            document.getElementById('drop-zone-preview').style.display = 'block'; 
        };
        reader.readAsDataURL(file);
    }

    // ⭐ PUTER TTS ENGINE
    let naturalVoice = null;
    window.latestSpokenText = ""; 
    window.currentPuterAudio = null;
    window.puterAudioQueue = []; 

    function loadVoices() {
        const voices = window.speechSynthesis.getVoices();
        naturalVoice = voices.find(v => v.lang === 'en-IN' || v.lang === 'en_IN' || v.name.includes('India'));
        if (!naturalVoice) naturalVoice = voices.find(v => v.lang.startsWith('en'));
    }
    if('speechSynthesis' in window) { window.speechSynthesis.onvoiceschanged = loadVoices; loadVoices(); }

    // ⭐ FIX B4: native TTS fallback extracted so the Puter path can also use it
    function speakWithNativeTTS(scriptText, playBtn) {
        if (!('speechSynthesis' in window)) {
            showToast("⚠️ Voice audio completely unsupported.");
            if (playBtn) { playBtn.disabled = false; playBtn.innerHTML = '\u003Ci class="pico text-primary">🔊\u003C/i> Listen'; }
            return;
        }
        const sentences = scriptText.match(/[^.!?]+[.!?]+/g) || [scriptText];
        window.speechSynthesis.cancel();
        if (playBtn) { playBtn.disabled = false; playBtn.classList.add('active-playing'); playBtn.innerHTML = '\u003Ci class="pico text-accent">⏸\u003C/i> Pause'; }
        sentences.forEach((sentence, index) => {
            const utterance = new SpeechSynthesisUtterance(sentence.trim());
            // ⭐ v2.3: match the voice to the selected answer language
            const langNow = getCurrentLanguage();
            const picked = pickTTSVoice();
            if (picked) utterance.voice = picked; else if (naturalVoice) utterance.voice = naturalVoice;
            utterance.lang = langNow === 'hi' ? 'hi-IN' : langNow === 'bn' ? 'bn-IN' : 'en-IN';
            utterance.pitch = 1.05; utterance.rate = 0.95;
            if (index === sentences.length - 1) {
                utterance.onend = () => { if (playBtn) { playBtn.classList.remove('active-playing'); playBtn.innerHTML = '\u003Ci class="pico text-primary">🔊\u003C/i> Listen'; } };
            }
            window.speechSynthesis.speak(utterance);
        });
    }

    window.toggleSpeech = async function() {
        const playBtn = document.getElementById('btn-tts-play');
        const scriptText = window.latestSpokenText || "I do not have an audio script prepared for this.";

        if (window.speechSynthesis && window.speechSynthesis.speaking) {
            if (window.speechSynthesis.paused) { window.speechSynthesis.resume(); if(playBtn) { playBtn.classList.add('active-playing'); playBtn.innerHTML = '\u003Ci class="pico text-accent">⏸\u003C/i> Pause'; } } 
            else { window.speechSynthesis.pause(); if(playBtn) { playBtn.classList.remove('active-playing'); playBtn.innerHTML = '\u003Ci class="pico text-primary">▶\u003C/i> Resume'; } }
            return;
        }

        if (window.currentPuterAudio) {
            if (!window.currentPuterAudio.paused) { window.currentPuterAudio.pause(); if(playBtn) { playBtn.classList.remove('active-playing'); playBtn.innerHTML = '\u003Ci class="pico text-primary">▶\u003C/i> Resume'; } return; } 
            else { window.currentPuterAudio.play(); if(playBtn) { playBtn.classList.add('active-playing'); playBtn.innerHTML = '\u003Ci class="pico text-accent">⏸\u003C/i> Pause'; } return; }
        }

        if(playBtn) { playBtn.disabled = true; playBtn.classList.remove('active-playing'); playBtn.innerHTML = '\u003Ci class="plabSpin text-accent">\u003C/i> Generating Voice...'; }

        try {
            if (typeof puter === 'undefined' || !puter.ai) throw new Error("Puter blocked.");
            const sentences = scriptText.match(/[^.!?]+[.!?]+/g) || [scriptText];
            window.puterAudioQueue = [...sentences];
            
            async function playNextPuterChunk() {
                if (window.puterAudioQueue.length === 0) {
                    if(playBtn) { playBtn.disabled = false; playBtn.classList.remove('active-playing'); playBtn.innerHTML = '\u003Ci class="pico text-primary">🔊\u003C/i> Listen'; }
                    window.currentPuterAudio = null; return;
                }
                const chunk = window.puterAudioQueue.shift().trim();
                if (!chunk) return playNextPuterChunk();
                
                // ⭐ FIX B4: a failed chunk used to throw inside an event handler (never caught),
                // stalling playback. Now it falls back to native TTS for the rest of the script.
                try {
                    window.currentPuterAudio = await puter.ai.txt2speech(chunk);
                } catch (chunkErr) {
                    window.currentPuterAudio = null;
                    return speakWithNativeTTS(scriptText, playBtn);
                }
                window.currentPuterAudio.onplay = () => { if(playBtn) { playBtn.disabled = false; playBtn.classList.add('active-playing'); playBtn.innerHTML = '\u003Ci class="pico text-accent">⏸\u003C/i> Pause'; } };
                window.currentPuterAudio.onended = () => { playNextPuterChunk(); };
                window.currentPuterAudio.onerror = () => { window.currentPuterAudio = null; playNextPuterChunk(); };
                window.currentPuterAudio.play();
            }
            await playNextPuterChunk();
        } catch (err) {
            // ⭐ FIX B4: shared native-TTS fallback (deduplicated)
            speakWithNativeTTS(scriptText, playBtn);
        }
    };

    window.stopSpeech = function() {
        if (window.speechSynthesis) window.speechSynthesis.cancel();
        window.puterAudioQueue = []; 
        if (window.currentPuterAudio) { window.currentPuterAudio.pause(); window.currentPuterAudio.currentTime = 0; window.currentPuterAudio = null; }
        const playBtn = document.getElementById('btn-tts-play');
        if(playBtn) { playBtn.disabled = false; playBtn.classList.remove('active-playing'); playBtn.innerHTML = '\u003Ci class="pico text-primary">🔊\u003C/i> Listen'; }
    };

    window.copyDojoSolution = function(elementId = null) {
        const body = elementId ? document.getElementById(elementId) : document.querySelector('.solution-body');
        if (!body) return;
        navigator.clipboard.writeText(body.innerText).then(() => showToast("📋 Copied to clipboard!"));
    };

    window.exportDojoPDF = function(elementId = null) {
        showToast("🖨️ Preparing Document... Please select 'Save as PDF' in the print dialog.");
        setTimeout(() => {
            const printStyle = document.createElement('style');
            printStyle.id = 'print-style-injection';
            let targetSelector = elementId ? `#${elementId}` : '.solution-body';
            
            printStyle.innerHTML = `
                @page { margin: 15mm; }
                @media print {
                    body > *:not(#ai-dojo) { display: none !important; }
                    #ai-dojo .section-header, .dojo-controls, .dojo-output-header, .output-tabs, button { display: none !important; }
                    #ai-dojo { padding: 0 !important; border: none !important; margin: 0 !important; }
                    .dojo-workspace { display: block !important; gap: 0 !important; }
                    .dojo-canvas { border: none !important; box-shadow: none !important; padding: 0 !important; margin: 0 !important; width: 100% !important; min-height: auto !important; }
                    #ai-output { display: block !important; width: 100% !important; }
                    .output-pane { display: none !important; }
                    ${targetSelector} { display: block !important; color: black !important; background: white !important; padding: 0 !important; border: none !important; box-shadow: none !important; margin: 0 !important; }
                    ${elementId ? `#${elementId}` : ''} { display: block !important; }
                    ${elementId ? `.output-pane:has(#${elementId})` : ''} { display: block !important; }
                    body { background: white !important; }
                    h1, h2, h3, h4 { page-break-after: avoid; margin-top: 15px; margin-bottom: 10px; }
                    p, li, mjx-container, img, table, tr { page-break-inside: avoid; }
                }
            `;
            document.head.appendChild(printStyle);
            window.print();
            setTimeout(() => {
                const styleToRemove = document.getElementById('print-style-injection');
                if(styleToRemove) document.head.removeChild(styleToRemove);
            }, 1000);
        }, 800);
    };

    const protectMath = str => {
        if (!str) return "";
        let s = str.replace(/\\\(([\s\S]*?)\\\)/g, '$$$1$$');
        s = s.replace(/\\\[([\s\S]*?)\\\]/g, '$$$$$1$$$$');
        return s.replace(/(\$\$[\s\S]*?\$\$|\$[\s\S]*?\$)/g, m => {
            return m.replace(/_/g, '&#95;').replace(/\*/g, '&#42;').replace(/\\/g, '&#92;');
        });
    };

    // ⭐ THE SUBA AI ENGINE LOGIC
    const btnGen = document.getElementById('btn-generate-ai');
    if (btnGen) {
        btnGen.addEventListener('click', async () => {
            window.stopSpeech();

            let promptText = ``;
            let parts = []; let isBossBattle = false;

            if (window.activeDojoMode === 'curriculum') {
                const subject = document.getElementById('syl-subject')?.value || "Science";
                promptText = `SYSTEM INSTRUCTION: You are SUBA AI, an expert, gamified AI Tutor developed by Subhajit Das. You adhere strictly to the recent CBSE curriculum for ${subject}.\n`;
                const targetClass = document.getElementById('syl-class')?.value;
                const targetChap = document.getElementById('syl-chapter')?.value;
                const topic = document.getElementById('syl-topic')?.value || "Full Chapter";
                
                const mode = document.querySelector('input[name="ai-mode"]:checked')?.value || 'explain_5';
                const modeTask = mode === 'cheat_sheet'
                    ? 'Build a rapid-revision sheet with: scope, key ideas, equations with symbol meanings and conditions, units, common traps, three retrieval questions, and a 60-second recap.'
                    : 'Teach a structured concept lesson with: prerequisite check, intuitive meaning, precise model, derivation or reasoning where appropriate, one worked example, one misconception check, and three self-check questions. Do not claim to provide a visual unless you actually create a text-described diagram.';
                isBossBattle = (mode === 'boss_battle');
                if(!targetClass || !targetChap) return showToast("⚠️ Select a Class and Chapter first!");
                
                promptText += `CONTEXT: ${targetClass}, Subject: ${subject}, Chapter: "${targetChap}", Topic: "${topic}".\nACCURACY RULES: Stay inside the selected chapter and current CBSE scope. Do not invent syllabus status, numerical data, quotations or sources. Check equations, signs, units and limiting cases before answering. Clearly label any assumption.\n`;
                const grounding = window.SUBA_ADV && window.SUBA_ADV.ground ? window.SUBA_ADV.ground(targetClass, subject, targetChap, topic) : null;
                window.__subaGrounding = grounding;
                if (grounding) promptText += `GROUNDING — ${grounding.source}: ${grounding.text}\nTreat this as the authoritative syllabus boundary. Do not claim that it is a complete textbook extract.\n`;
                
                if(isBossBattle) {
                    promptText += `TASK: Create exactly 3 multiple choice questions for a Boss Battle based strictly on CBSE guidelines. You MUST return ONLY a valid JSON array of objects.
CRITICAL RULES FOR MATH IN JSON:
1. You MUST use proper LaTeX for all math, equations, and variables.
2. NEVER use round brackets () or \\( \\) for math. ALWAYS wrap math strictly in $ ... $ (e.g. $F = ma$).
3. You MUST double-escape all LaTeX backslashes so the JSON is valid (e.g., write \\\\frac instead of \\frac).
Format exactly like this:
[
  {
    "question": "What is the formula for force?",
    "options": ["$F = m \\\\times a$", "Option B", "Option C", "Option D"],
    "correctIndex": 0,
    "explanation": "Because $a = \\\\frac{F}{m}$..."
  }
]`;
                } else {
                    promptText += `TASK: ${modeTask}
CRITICAL INSTRUCTION: You MUST divide your entire response into EXACTLY two sections using these strict dividers:
====SCREEN====
[Provide the detailed Visual Output here using rich Markdown, bold text, bullet points. MATH RULE: Wrap ALL formulas and variables strictly in $ for inline or $$ for block math. NEVER use \\( or \\)]
====AUDIO====
[Provide the exact same information from the SCREEN section, but rewrite it as a conversational, enthusiastic script. Spell out ALL equations phonetically in plain English. DO NOT use any markdown symbols, asterisks, or LaTeX formulas. Briefly introduce yourself as SUBA AI developed by Subhajit Das.]`;
                }
                parts.push({ text: promptText });

            // ⭐ STRICT CBSE EXAMINER PROMPT
            } else if (window.activeDojoMode === 'test_builder') {
                const subject = document.getElementById('test-subject')?.value || "Science";
                const targetClass = document.getElementById('test-class')?.value;
                const selectedChapters = Array.from(document.querySelectorAll('.test-chapter-cb:checked')).map(cb => cb.value);
                const selectedTopics = Array.from(document.querySelectorAll('.test-topic-cb:checked')).map(cb => cb.value);
                
                if(!targetClass || selectedChapters.length === 0) return showToast("⚠️ Select a Class and at least one Chapter!");

                const targetChap = selectedChapters.join(', ');
                const targetTopic = selectedTopics.length > 0 ? selectedTopics.join(', ') : "All core topics in selected chapters";
                const marks = document.getElementById('test-marks')?.value || 40;
                const time = document.getElementById('test-time')?.value || 60;
                const incScheme = document.querySelector('input[name="test-inc-scheme"]:checked')?.value || "yes";
                const testGroundings = window.SUBA_ADV && window.SUBA_ADV.ground ? selectedChapters.map(ch => window.SUBA_ADV.ground(targetClass, subject, ch, '')).filter(Boolean) : [];
                window.__subaGrounding = testGroundings.length ? { label: 'Official 2026–27 syllabus scope', source: testGroundings.map(g => g.source).join(' · '), text: testGroundings.map(g => g.text).join(' ') } : null;
                const testGroundingText = testGroundings.length ? '\nAUTHORITATIVE SYLLABUS BOUNDARY:\n' + testGroundings.map(g => '- ' + g.source + ': ' + g.text).join('\n') + '\n' : '';

                promptText = `TASK: You are SUBA AI, a careful ${subject} practice-paper designer developed by Subhajit Das. Generate a syllabus-aligned custom practice examination without presenting it as an official CBSE paper.
CONTEXT: ${targetClass} | Subject: ${subject}.
CHAPTERS: ${targetChap}.
TOPIC FOCUS: ${targetTopic}.${testGroundingText}
PARAMETERS: Full Marks: ${marks} | Time Allowed: ${time} Minutes.

CRITICAL PRACTICE-PAPER DIRECTIVES:
1. HONEST LABEL: This is an AI-generated CUSTOM PRACTICE PAPER, not an official CBSE paper. Never claim that a custom marks total reproduces the official board blueprint.
2. MARK STRUCTURE: Make the total EXACTLY ${marks} marks. Use an appropriate mix of 1-mark objective/Assertion-Reason, 2-mark very-short, 3-mark short/numerical/application, 4-mark case/source-based and 5-mark extended/HOTS questions. Use only the section types that make pedagogical sense for this marks total; do not force all five sections into a small paper.
3. COMPETENCY MIX: Aim for Remembering/Understanding (~40%), Applying (~30%), and Analysing/Evaluating/Creating (~30%), while treating these as targets rather than fabricated official certification. Use a sensible easy-to-demanding progression.
4. ACCURACY CHECK: Stay within the selected chapters and topics. Verify every equation, numerical answer, sign, unit, option key and mark total before returning the paper.
5. FORMATTING: Create a formal header: "🎓 **${subject.toUpperCase()} CUSTOM PRACTICE EXAMINATION**" followed by Class, chapters covered, full marks, time and the line "AI-generated syllabus-aligned practice — not an official CBSE paper." Add instructions and state marks clearly (e.g., **[3]**).
6. MATH FORMATTING: Wrap ALL formulas and variables strictly in $ for inline or $$ for block math. NEVER use \\( or \\).\n`;

                if (incScheme === "yes") {
                    promptText += `7. You MUST divide your entire response into EXACTLY THREE sections using these strict dividers:
====QUESTION_PAPER====
[Put the beautifully formatted Question Paper here. Use $...$ for all math formatting.]
====MARKING_SCHEME====
[Provide a CBSE-style step-wise marking guide for this custom paper. Do not call it official. Explicitly show how fractions of marks (e.g., ½ + ½) are awarded for formulas, steps, and final answers with units.]
====AUDIO====
[Write an encouraging audio script. Welcome the student to their custom CBSE exam, state the rules, and wish them luck. Keep it under 60 words. No math or markdown symbols. Briefly mention you are SUBA AI.]`;
                } else {
                    promptText += `7. You MUST divide your entire response into EXACTLY TWO sections using these strict dividers:
====QUESTION_PAPER====
[Put the beautifully formatted Question Paper here. Use $...$ for all math formatting.]
====AUDIO====
[Write an encouraging audio script. Welcome the student to their custom CBSE exam, state the rules, and wish them luck. Keep it under 60 words. No math or markdown symbols. Briefly mention you are SUBA AI.]`;
                }
                parts.push({ text: promptText });

            } else if (window.activeDojoMode === 'visual') {
                const subject = document.getElementById('visual-subject')?.value || "Science";
                const visualClass = document.getElementById('visual-class')?.value || "unspecified level";
                const visualTask = document.getElementById('visual-task')?.value || "solve";
                window.__subaGrounding = null;
                const taskRules = {
                    solve: 'Solve the problem step by step and verify the final result.',
                    check: 'Audit the student working. Preserve correct steps, identify the FIRST error precisely, explain why it is wrong, then continue with the corrected method.',
                    diagram: 'Explain the diagram faithfully: identify visible labels, relationships and governing concept. Do not guess obscured labels.',
                    extract: 'First transcribe the visible question exactly. Mark unreadable text as [unclear] rather than guessing; then solve only what can be supported.'
                };
                promptText = `SYSTEM INSTRUCTION: You are SUBA AI, a careful ${subject} tutor developed by Subhajit Das. Target level: ${visualClass}.\n`;
                const visualPrompt = document.getElementById('dojo-visual-prompt').value;
                if(!dojoFile) return showToast("⚠️ Upload an image or PDF document first!");
                
                promptText += `TASK: ${taskRules[visualTask] || taskRules.solve}
EVIDENCE RULES: Read only what is visible in the attached file. Never invent missing values, labels, diagrams or question text. State assumptions explicitly. Check equations, signs and units. If image quality prevents a reliable answer, say exactly what must be re-uploaded.
REPAIR PIPELINE: (1) reconstruct question number, sections, subparts, options, OR branches, tables and marks; (2) preserve superscripts, subscripts, vectors, Greek symbols, radicals, fractions, chemical formulae and units; (3) associate each visible figure only with the question that references it; (4) mark every uncertain region as [unclear] and list it under Review required. Never silently repair uncertain scientific notation or extraction noise.
CRITICAL INSTRUCTION: You MUST divide your entire response into EXACTLY two sections using these strict dividers:
====SCREEN====
[Use Markdown headings suited to the selected task. For a solution include: ### What is visible, ### Goal, ### Governing ideas, ### Working, ### Verification, ### Final answer. Use $ and $$ ONLY for LaTeX. USER NOTE: ${visualPrompt || "No additional instruction."}]
====AUDIO====
[Provide the same supported conclusion as a concise conversational script. Spell equations phonetically. No markdown or LaTeX.]`;
                
                try {
                    const base64Data = await new Promise((res, rej) => { 
                        const r = new FileReader(); r.readAsDataURL(dojoFile); r.onload = () => res(r.result.split(',')[1]); r.onerror = rej; 
                    });
                    parts.push({ inlineData: { data: base64Data, mimeType: dojoFile.type } });
                } catch (err) {
                    return showToast("⚠️ Failed to parse uploaded file.");
                }
                parts.push({ text: promptText });
            }

            // ⭐ v2.2: remember this request so "Try Another AI" can re-run it later
            window.__lastAIRequest = { promptText, parts, isBossBattle };
            await executeGeneration(promptText, parts, isBossBattle);
        });

        // ⭐ v2.2: EXECUTION PHASE — extracted from the click handler so the very
        // same request can be re-run against a different AI model on demand.
        async function executeGeneration(promptText, parts, isBossBattle, preferredModel = null) {
            if (window.PLAB_CAN_DOJO_RUN && !window.PLAB_CAN_DOJO_RUN()) return;
            if (window.SUBA_NEW_USAGE_TOKEN) window.SUBA_NEW_USAGE_TOKEN();
            const responseMode = document.getElementById('suba-response-mode')?.value || 'verified';
            const responseRules = {
                quick: 'RESPONSE MODE — QUICK EXPLAIN: be concise; preserve the essential physics and one check.',
                verified: 'RESPONSE MODE — VERIFIED SOLVE: state assumptions, recompute numerical work, check equations, signs, dimensions and SI units, and expose uncertainty.',
                exam: 'RESPONSE MODE — EXAM ANSWER: produce a mark-efficient response with complete necessary working and a clearly boxed final result.',
                visual: 'RESPONSE MODE — VISUAL EXPLAIN: use a precise labelled text diagram or graph description where useful; never invent a scientific figure.',
                private: 'RESPONSE MODE — PRIVATE LOCAL: keep the task compact enough for the local engine and clearly state any capability limitation.'
            };
            const modeDirective = responseRules[responseMode] || responseRules.verified;
            if (!promptText.includes('RESPONSE MODE —')) {
                promptText = modeDirective + '\n\n' + promptText;
                const modePart = parts.find(p => p && typeof p.text === 'string');
                if (modePart) modePart.text = modeDirective + '\n\n' + modePart.text;
            }
            // ⭐ v2.3: inject level + language directives (skipped for the English-only
            // Mock Exam; idempotent so "Try another AI" re-runs never double-apply)
            if (window.activeDojoMode !== 'test_builder' && !promptText.includes("STUDENT-CONTEXT")) {
                let dir = getAdaptationDirective();
                if (isBossBattle) dir += "\n• Keep the JSON structure EXACTLY as instructed; the language rule applies only to the text values inside the JSON.";
                promptText = dir + "\n\n" + promptText;
                const tp = parts.find(p => p && typeof p.text === 'string');
                if (tp) tp.text = dir + "\n\n" + tp.text;
            }
            window.__lastFinalText = ""; window.__chatHistory = [];
            document.getElementById('canvas-empty').style.display = 'none'; 
            document.getElementById('ai-output').style.display = 'none'; 
            document.getElementById('ai-loading').style.display = 'flex'; 
            btnGen.disabled = true; 
            btnGen.innerHTML = '\u003Ci class="plabSpin">\u003C/i> Generating Content...';

            try {
                let finalText = "";
                let aiSource = "";
                if (window.activeDojoMode === 'curriculum' && !isBossBattle && window.SUBA_ADV && window.SUBA_ADV.isLocal && window.SUBA_ADV.isLocal()) {
                    try {
                        finalText = await window.SUBA_ADV.localGenerate(promptText);
                        if (finalText) { aiSource = 'Private local WebLLM · on-device'; window.__lastModelUsed = 'local::webllm'; }
                    } catch (e) { finalText = ''; }
                }

                // ⭐ v2.2: UNIFIED MODEL LOOP — tries the student-picked model first
                // ("Try Another AI"), then automatically falls back through the roster.
                for (const m of orderedModels(preferredModel)) {
                    if (finalText) break;
                    if (window.activeDojoMode === 'visual' && m.provider !== 'gemini') continue; // image input needs a configured multimodal Gemini route
                    try {
                        if (m.provider === 'groq' || m.provider === 'openrouter' || m.provider === 'cloudflare') {
                            const textResponse = await secureAIFetch(m.provider, m.id, {
                                model: m.id, messages: [{ role: "user", content: promptText }], temperature: 0.7, max_tokens: 8192
                            });
                            if (textResponse.ok) {
                                const textData = await textResponse.json();
                                finalText = textData?.choices?.[0]?.message?.content || textData?.result?.response || textData?.response || '';
                                if (finalText) {
                                    aiSource = `SUBA AI Engine (${m.provider} · ${m.id})`;
                                    window.__lastModelUsed = m.provider + '::' + m.id;
                                    break;
                                }
                            }
                        } else {
                            let currentPayload = { contents: [{ role: "user", parts: parts }], generationConfig: { temperature: 0.7, maxOutputTokens: 8192 } };
                            if (isBossBattle) currentPayload.generationConfig.responseMimeType = "application/json";

                            let response = await secureAIFetch('gemini', m.id, currentPayload);
                            if (response.status === 503) {
                                await new Promise(r => setTimeout(r, 2000));
                                response = await secureAIFetch('gemini', m.id, currentPayload);
                            }
                            if (response.ok) {
                                const geminiData = await response.json();
                                finalText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;
                                if (finalText) {
                                    aiSource = `SUBA AI Engine (Gemini · ${m.id})`;
                                    window.__lastModelUsed = m.provider + '::' + m.id;
                                    break;
                                }
                            }
                        }
                    } catch (e) {}
                }

                if (!finalText) {
                    const geminiModelsToTry = ['gemini-3.5-flash', 'gemini-3.7-flash', 'gemini-3.5-flash-lite', 'gemini-1.5-flash'];
                    for (let model of geminiModelsToTry) {
                        if (window.activeDojoMode === 'visual' && model.includes('pro')) continue;
                        try {
                            let currentPayload = { contents: [{ role: "user", parts: parts }], generationConfig: { temperature: 0.7, maxOutputTokens: 8192 } };
                            if (isBossBattle) currentPayload.generationConfig.responseMimeType = "application/json";

                            let response = await secureAIFetch("gemini", model, currentPayload);
                            if (response.status === 503) {
                                await new Promise(r => setTimeout(r, 2000));
                                response = await secureAIFetch("gemini", model, currentPayload);
                            }
                            if (response.ok) { 
                                const geminiData = await response.json(); 
                                finalText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;
                                aiSource = "SUBA AI Engine (Gemini)";
                                break; 
                            }
                        } catch(e) {}
                    }
                }
                
                if (!finalText) {
                    // ⭐ HOTFIX v2.1: surface the REAL proxy error (missing secrets, rate limit,
                    // legacy proxy, etc.) instead of a generic "all models timed out".
                    let diag = window.__proxyDiag ? ` Last proxy response → ${window.__proxyDiag}.` : "";
                    if (LEGACY_PROXY_COMPAT && window.__proxyDiag.startsWith("[legacy]")) {
                        diag += " NOTE: You are on the legacy proxy bridge. Deploy the new ai-proxy (FIXES.md) then set LEGACY_PROXY_COMPAT = false.";
                    } else if (!LEGACY_PROXY_COMPAT) {
                        diag += " Ensure the new ai-proxy is deployed: supabase functions deploy ai-proxy (secrets: GROQ_API_KEY, GEMINI_API_KEY).";
                    }
                    throw new Error(`All AI models failed via ai-proxy.${escapeHTML(diag)}`);
                }
                
                document.getElementById('ai-loading').style.display = 'none'; document.getElementById('ai-output').style.display = 'block'; playSound('win');
                window.__lastFinalText = finalText;
                if (window.PLAB_SPEND_DOJO_RUN) window.PLAB_SPEND_DOJO_RUN();

                if(isBossBattle) {
                    window.currentBossHp = 100;
                    let html = `<div class="boss-health-container"><h3 style="margin-bottom:10px; color:var(--text-dark);">\u003Ci class="pico text-primary">👻\u003C/i> Boss Battle Challenge</h3><div class="boss-health-bar"><div id="boss-hp-fill" class="boss-hp-fill"></div></div><div id="boss-hp-text" style="font-weight:700; color:var(--text-muted);">Boss HP: 100% | Generated by: ${aiSource}</div><div style="margin-top:10px; display:flex; gap:8px; align-items:center; flex-wrap:wrap;">${buildModelSwitcherHTML()}<button class="btn-tool sound-click" title="Regenerate with the selected AI" onclick="window.rerunWithAI(document.getElementById('ai-model-switcher').value)">\u003Ci class="pico">🔄\u003C/i> Re-roll</button></div></div>`;
                    try {
                        // ⭐ FIX (report #10): replaced the fragile regex-repair chain with a
                        // clean bracket extraction + progressive repair attempts.
                        const startIndex = finalText.indexOf('[');
                        const endIndex = finalText.lastIndexOf(']');
                        if (startIndex === -1 || endIndex === -1) throw new Error("No array brackets found.");
                        let cleanJson = finalText.substring(startIndex, endIndex + 1).replace(/[\u0000-\u001F]+/g, " ");
                        let questions;
                        try {
                            questions = JSON.parse(cleanJson);
                        } catch (firstPassErr) {
                            // Repair pass: smart quotes to straight quotes, then retry once
                            cleanJson = cleanJson.replace(/[\u201C\u201D]/g, '"').replace(/[\u2018\u2019]/g, "'");
                            questions = JSON.parse(cleanJson);
                        }
                        if (!Array.isArray(questions)) throw new Error("Not an array");

                        window.latestSpokenText = "Hello! I am SUBA AI. The Boss Battle is ready! Answer the questions on the screen to defeat the boss. Good luck!";
                        
                        questions.forEach((q, i) => {
                            html += `<div class="battle-q-card"><h4 style="color:var(--text-dark);">${i+1}. ${safeRenderInline(protectMath(q.question))}</h4><div style="display:flex; flex-direction:column; gap:10px;">`;
                            q.options.forEach((opt, oi) => html += `<button class="quiz-opt-btn" onclick="window.handleBossAttack(this, ${oi === q.correctIndex}, ${q.correctIndex})">${safeRenderInline(protectMath(opt))}</button>`);
                            html += `</div><div style="display:none; margin-top:15px; padding:15px; background:var(--bg-main); color:var(--text-dark); border-radius:12px; border:2px dashed var(--border);">${q.explanation ? safeRender(protectMath(q.explanation)) : ""}</div></div>`;
                        });
                    } catch(parseErr) {
                        html += `<div class="solution-body" style="padding:15px; border-left:4px solid var(--danger);"><strong>⚠️ AI Formatting Error.</strong> Please click Initialize again to generate a new quiz.</div>`;
                    }
                    document.getElementById('ai-output').innerHTML = html;
                
                // ⭐ TEST BUILDER TABS RENDERING
                } else if (window.activeDojoMode === 'test_builder') {
                    let qpText = "", msText = "", audioText = "";
                    
                    if(finalText.includes('====QUESTION_PAPER====')) {
                        const chunks = finalText.split(/====QUESTION_PAPER====|====MARKING_SCHEME====|====AUDIO====/);
                        qpText = chunks[1] ? chunks[1].trim() : "";
                        if(finalText.includes('====MARKING_SCHEME====')) {
                            msText = chunks[2] ? chunks[2].trim() : "";
                            audioText = chunks[3] ? chunks[3].trim() : "";
                        } else {
                            audioText = chunks[2] ? chunks[2].trim() : "";
                        }
                    } else {
                        qpText = finalText;
                    }

                    window.latestSpokenText = audioText || "Here is your customized Question Paper generated by SUBA AI. Best of luck!";
                    
                    let html = `
                    <div class="dojo-output-header">
                        <div class="dojo-output-title">\u003Ci class="pico text-primary">✨\u003C/i> <strong>Custom Practice Examination</strong></div>
                        <div class="dojo-toolbar">
                            <span style="font-size:0.8rem; color:var(--text-muted); font-weight:700; margin-right:10px;">⚡ ${aiSource}</span>
                            ${buildModelSwitcherHTML()}<button class="btn-tool sound-click" title="Regenerate with the selected AI" onclick="window.rerunWithAI(document.getElementById('ai-model-switcher').value)">\u003Ci class="pico">🔄\u003C/i></button>
                            <button id="btn-tts-play" class="btn-tool sound-click" onclick="window.toggleSpeech()">\u003Ci class="pico text-primary">🔊\u003C/i> Listen</button>
                        </div>
                    </div>`;

                    if (msText) {
                        html += `
                        <div class="output-tabs">
                            <button class="output-tab-btn active sound-click" onclick="switchOutputTab('qp', this)">Question Paper</button>
                            <button class="output-tab-btn sound-click" onclick="switchOutputTab('ms', this)">Marking Scheme</button>
                        </div>
                        <div id="tab-content-qp" class="output-pane active">
                            <div style="margin-bottom:15px; display:flex; gap:10px;"><button class="btn btn-outline" onclick="window.copyDojoSolution('qp-body')">\u003Ci class="pico">📋\u003C/i> Copy Paper</button><button class="btn btn-primary" onclick="window.exportDojoPDF('qp-body')">\u003Ci class="pico">🖨️\u003C/i> Print Paper</button></div>
                            <div id="qp-body" class="solution-body exam-paper">${safeRender(protectMath(qpText))}</div>
                        </div>
                        <div id="tab-content-ms" class="output-pane">
                            <div style="margin-bottom:15px; display:flex; gap:10px;"><button class="btn btn-outline" onclick="window.copyDojoSolution('ms-body')">\u003Ci class="pico">📋\u003C/i> Copy Scheme</button><button class="btn btn-primary" style="background:var(--success); border-color:var(--success);" onclick="window.exportDojoPDF('ms-body')">\u003Ci class="pico">🖨️\u003C/i> Print Scheme</button></div>
                            <div id="ms-body" class="solution-body exam-paper" style="border-top:4px solid var(--success);">${safeRender(protectMath(msText))}</div>
                        </div>`;
                        // ⭐ FIX B5: explicit button param instead of the deprecated implicit global `event`
                        window.switchOutputTab = function(tab, btn) {
                            document.querySelectorAll('.output-tab-btn').forEach(b => b.classList.remove('active'));
                            document.querySelectorAll('.output-pane').forEach(p => p.classList.remove('active'));
                            if (btn) btn.classList.add('active');
                            const pane = document.getElementById('tab-content-' + tab);
                            if (pane) pane.classList.add('active');
                        };
                    } else {
                        html += `<div style="margin-bottom:15px; display:flex; gap:10px;"><button class="btn btn-outline" onclick="window.copyDojoSolution('qp-body')">\u003Ci class="pico">📋\u003C/i> Copy Paper</button><button class="btn btn-primary" onclick="window.exportDojoPDF('qp-body')">\u003Ci class="pico">🖨️\u003C/i> Print Paper</button></div><div id="qp-body" class="solution-body exam-paper">${safeRender(protectMath(qpText))}</div>`;
                    }
                    document.getElementById('ai-output').innerHTML = html;
                
                } else {
                    let screenContent = finalText, audioContent = finalText;
                    if (finalText.includes('====SCREEN====') && finalText.includes('====AUDIO====')) {
                        const splitContent = finalText.split('====AUDIO====');
                        screenContent = splitContent[0].replace('====SCREEN====', '').trim();
                        audioContent = splitContent[1].trim();
                    } else if (finalText.includes('====AUDIO====')) {
                        const splitContent = finalText.split('====AUDIO====');
                        screenContent = splitContent[0].trim();
                        audioContent = splitContent[1].trim();
                    }

                    window.latestSpokenText = audioContent;
                    const subjectDisplay = document.getElementById('syl-subject')?.value || "Science";
                    const outputTitle = window.activeDojoMode === 'visual' ? 'SUBA AI Visual Solution' : `${subjectDisplay} Concept Analysis`;
                    
                    let html = `
                    <div class="dojo-output-header">
                        <div class="dojo-output-title">\u003Ci class="pico text-primary">✨\u003C/i> <strong>${outputTitle}</strong></div>
                        <div class="dojo-toolbar">
                            <span style="font-size:0.8rem; color:var(--text-muted); font-weight:700; margin-right:10px;">⚡ ${aiSource}</span>
                            ${buildModelSwitcherHTML()}<button class="btn-tool sound-click" title="Regenerate with the selected AI" onclick="window.rerunWithAI(document.getElementById('ai-model-switcher').value)">\u003Ci class="pico">🔄\u003C/i></button>
                            <button id="btn-tts-play" class="btn-tool sound-click" onclick="window.toggleSpeech()">\u003Ci class="pico text-primary">🔊\u003C/i> Listen</button>
                            <button class="btn-tool sound-click" onclick="window.copyDojoSolution()" title="Copy">\u003Ci class="pico">📋\u003C/i></button>
                            <button class="btn-tool sound-click" onclick="window.exportDojoPDF()" title="Print / PDF">\u003Ci class="pico text-danger">🖨️\u003C/i></button>
                        </div>
                    </div>
                    <div class="solution-body">${safeRender(protectMath(screenContent))}</div>
                    ${buildFollowUpHTML()}`;
                    document.getElementById('ai-output').innerHTML = html;
                }
                const outputHost = document.getElementById('ai-output');
                if (window.__subaGrounding && outputHost) {
                    const gc = document.createElement('div');
                    gc.className = 'suba-ground-chip';
                    gc.textContent = 'Grounded to ' + window.__subaGrounding.label + ' · ' + window.__subaGrounding.source;
                    outputHost.insertBefore(gc, outputHost.firstChild);
                }
                if (!aiSource.includes('Private local') && window.SUBA_ADV && window.SUBA_ADV.auditAndAttach && outputHost) {
                    const auditContext = window.activeDojoMode + ' · ' + (document.getElementById('syl-class')?.value || document.getElementById('visual-class')?.value || '') + ' · ' + (document.getElementById('syl-subject')?.value || document.getElementById('visual-subject')?.value || '');
                    window.SUBA_ADV.auditAndAttach(finalText, auditContext, outputHost);
                }
                if (window.completeSubaMission) {
                    if (window.activeDojoMode === 'test_builder') window.completeSubaMission('test');
                    else if (window.activeDojoMode === 'curriculum') {
                        const completedMode = document.querySelector('input[name="ai-mode"]:checked')?.value || 'explain_5';
                        window.completeSubaMission(completedMode === 'boss_battle' ? 'boss' : (completedMode === 'cheat_sheet' ? 'drill' : 'learn'));
                    }
                }
                if(window.MathJax) window.MathJax.typesetPromise([document.getElementById('ai-output')]);
            } catch(err) {
                document.getElementById('ai-loading').style.display = 'none'; document.getElementById('ai-output').style.display = 'block';
                document.getElementById('ai-output').innerHTML = `<div style="padding:20px; background:rgba(239, 68, 68, 0.1); color:#EF4444; border-radius:12px; border:2px solid #EF4444;">⚠️ <strong>API Diagnostic Error:</strong> ${escapeHTML(err.message)}</div>`;
            } finally {
                btnGen.disabled = false; btnGen.innerHTML = '<span>⚡</span><b>Run SUBA</b><small>One AI run is used only after a result is produced</small>';
            }
        }

        // ⭐ v2.2: "TRY ANOTHER AI" — regenerates the SAME prompt with the chosen model.
        // If that model fails, orderedModels() falls back through the rest of the roster.
        window.rerunWithAI = async function(modelValue) {
            const req = window.__lastAIRequest;
            if (!req) return showToast("⚠️ Generate a solution first!");
            window.stopSpeech();
            await executeGeneration(req.promptText, req.parts, req.isBossBattle, modelValue || null);
        };

        // ⭐ v2.2: the dropdown injected into every AI output header
        function buildModelSwitcherHTML() {
            const current = window.__lastModelUsed || '';
            let opts = '';
            const providers = ['groq', 'gemini'];
            let extraProviders = false;
            try { extraProviders = document.getElementById('suba-free-router-toggle')?.checked; } catch (e) {}
            if (extraProviders) providers.push('openrouter', 'cloudflare');
            for (const p of providers) {
                for (const m of AI_MODELS[p]) {
                    const v = p + '::' + m.id;
                    opts += `<option value="${v}"${v === current ? ' selected' : ''}>${m.label}</option>`;
                }
            }
            return `<details class="suba-engine-details"><summary>Engine details</summary><select id="ai-model-switcher" class="dojo-select" title="Technical model override" onchange="window.rerunWithAI(this.value)"><option value=""${current ? '' : ' selected'} disabled>Automatic routing</option>${opts}</select></details>`;
        }

        // ⭐ v2.3: ONE-CLICK FOLLOW-UP CHIPS — reuse the original request + latest answer
        const FOLLOW_UP_WRAPPERS = {
            simpler: "Identify the single hardest step and explain it more simply without removing the physics. Use one useful analogy. Keep the same ====SCREEN==== / ====AUDIO==== structure.",
            options: "Check every option independently. State why the correct option works and the exact conceptual or numerical failure in each distractor. Recompute before deciding. Keep the same ====SCREEN==== / ====AUDIO==== structure.",
            misconception: "Create a MISCONCEPTION LAB for the central idea: show the correct route, one realistic tempting wrong route, the exact point where it fails, and one diagnostic question that distinguishes understanding from memorisation. Keep the same ====SCREEN==== / ====AUDIO==== structure.",
            exam: "Rewrite this as a concise mark-efficient examination answer. Preserve necessary reasoning, equations, conditions, signs and SI units; include a sensible mark allocation without calling it official. Keep the same ====SCREEN==== / ====AUDIO==== structure.",
            diagram: "Where scientifically useful, describe a precise textbook-style diagram using labelled objects, axes and vectors. Never invent labels or use decorative imagery. Also provide an accessible text description. Keep the same ====SCREEN==== / ====AUDIO==== structure.",
            practice: "Based on your previous answer, create EXACTLY 5 practice questions WITH full answers and steps, increasing difficulty from easy to HOTS. Keep the same ====SCREEN==== / ====AUDIO==== structure.",
            reallife: "Re-explain the same concept through 2-3 detailed real-life Indian examples (cricket, trains, cooking, monsoon, market shopping). Keep the same ====SCREEN==== / ====AUDIO==== structure.",
            mnemonic: "Create memory tricks, mnemonics and a 10-line rapid revision summary for your previous answer. Keep the same ====SCREEN==== / ====AUDIO==== structure.",
            variants: "Transform the central verified idea into a QUESTION FAMILY: one concept check, one numerical variation, one Assertion–Reason item, one error-diagnosis item, one diagram/data-interpretation item and one HOTS transfer problem. Give answers and a one-line learning objective for each. Keep every value internally consistent and stay within the original syllabus scope. Keep the ====SCREEN==== / ====AUDIO==== structure."
        };
        window.handleFollowUp = async function(kind) {
            const req = window.__lastAIRequest;
            if (!req) return showToast("⚠️ Generate a solution first!");
            if (!window.__lastFinalText) return showToast("⚠️ Nothing to build on yet!");
            window.stopSpeech();
            const composed = FOLLOW_UP_WRAPPERS[kind] + "\n\nORIGINAL REQUEST:\n" + req.promptText + "\n\nYOUR PREVIOUS ANSWER:\n" + window.__lastFinalText;
            const newParts = req.parts.map(p => (p && typeof p.text === 'string') ? { text: composed } : p);
            await executeGeneration(composed, newParts, false);
        };

        // ⭐ v2.3: DOUBT BOX — ask questions about THIS solution without starting over
        function buildDoubtBoxHTML() {
            return `<div style="display:flex; gap:8px; margin-top:12px;">
                <input id="doubt-input" class="dojo-select" style="flex:1; margin:0; text-align:left;" placeholder="💬 Ask a doubt about this solution…" onkeydown="if(event.key==='Enter'){event.preventDefault();window.askDoubt();}">
                <button type="button" class="btn btn-primary sound-click" style="padding:8px 16px; margin:0;" title="Ask SUBA AI" onclick="window.askDoubt()">\u003Ci class="pico">📨\u003C/i></button>
            </div>
            <div id="doubt-thread" style="display:none;"></div>`;
        }
        function buildFollowUpHTML() {
            const chips = [['simpler','Explain simpler'],['practice','5 Practice Questions'],['variants','Question Family'],['reallife','Real-life Transfer'],['mnemonic','Memory System']];
            return `<div style="margin-top:16px; padding-top:12px; border-top:1px dashed var(--border);">
                <div style="font-size:0.72rem; font-weight:800; color:var(--text-muted); text-transform:uppercase; margin-bottom:8px;">⚡ What next?</div>
                <div style="display:flex; flex-wrap:wrap; gap:8px;">${chips.map(([k, l]) => `<button type="button" class="btn btn-outline sound-click" style="padding:7px 13px; font-size:0.78rem;" onclick="window.handleFollowUp('${k}')">${l}</button>`).join('')}</div>
                ${buildDoubtBoxHTML()}
            </div>`;
        }
        function renderDoubtThread() {
            const thread = document.getElementById('doubt-thread');
            if (!thread) return;
            thread.style.display = 'block';
            thread.innerHTML = window.__chatHistory.map(m => m.role === 'user'
                ? `<div style="display:flex; justify-content:flex-end; margin:8px 0;"><div style="max-width:85%; background:rgba(79,70,229,0.12); border:1px solid rgba(79,70,229,0.35); border-radius:12px 12px 2px 12px; padding:10px 14px; font-size:0.88rem; color:var(--text-dark); white-space:pre-wrap;">${escapeHTML(m.content)}</div></div>`
                : `<div style="display:flex; justify-content:flex-start; margin:8px 0;"><div class="solution-body" style="max-width:92%; border:1px solid var(--border); border-left:4px solid var(--primary); border-radius:12px 12px 12px 2px; padding:10px 14px; font-size:0.88rem;">${safeRender(protectMath(m.content))}</div></div>`
            ).join('');
            if (window.MathJax) window.MathJax.typesetPromise([thread]).catch(() => {});
            thread.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
        window.askDoubt = async function() {
            const inp = document.getElementById('doubt-input');
            if (!inp) return;
            const q = (inp.value || '').trim();
            if (!q) return showToast("⚠️ Type your doubt first!");
            const req = window.__lastAIRequest;
            if (!req || !window.__lastFinalText) return showToast("⚠️ Generate a solution first!");
            window.stopSpeech();
            inp.value = "";
            window.__chatHistory.push({ role: 'user', content: q });
            renderDoubtThread();
            const thread = document.getElementById('doubt-thread');
            const typing = document.createElement('div');
            typing.id = 'doubt-typing';
            typing.style.cssText = "padding:10px 14px; color:var(--text-muted); font-size:0.85rem; font-style:italic;";
            typing.innerHTML = '\u003Ci class="plabSpin">\u003C/i> SUBA AI is thinking…';
            thread.appendChild(typing);
            const sendBtn = inp.nextElementSibling; if (sendBtn) sendBtn.disabled = true;
            try {
                const convo = [{ role: 'user', content: req.promptText }, { role: 'assistant', content: window.__lastFinalText }, ...window.__chatHistory];
                let answer = "";
                const g = await secureAIFetch('groq', AI_MODELS.groq[0].id, { model: AI_MODELS.groq[0].id, messages: convo, temperature: 0.6, max_tokens: 2048 });
                if (g.ok) answer = (await g.json()).choices?.[0]?.message?.content || "";
                if (!answer) {
                    const transcript = convo.map(m => (m.role === 'user' ? 'STUDENT: ' : 'SUBA AI: ') + m.content).join('\n\n') + "\n\nAnswer the STUDENT's latest doubt concisely (under 180 words). Use $...$ for all math.";
                    const gm = await secureAIFetch('gemini', AI_MODELS.gemini[0].id, { contents: [{ role: 'user', parts: [{ text: transcript }] }], generationConfig: { temperature: 0.6, maxOutputTokens: 2048 } });
                    if (gm.ok) answer = (await gm.json()).candidates?.[0]?.content?.parts?.[0]?.text || "";
                }
                typing.remove();
                if (!answer) {
                    window.__chatHistory.pop(); renderDoubtThread();
                    showToast("⚠️ SUBA AI couldn't answer right now — try again.");
                } else {
                    window.__chatHistory.push({ role: 'assistant', content: answer });
                    if (window.__chatHistory.length > 8) window.__chatHistory = window.__chatHistory.slice(-8);
                    renderDoubtThread();
                }
            } catch (err) {
                typing.remove();
                showToast("⚠️ Doubt failed: " + err.message);
            } finally { if (sendBtn) sendBtn.disabled = false; }
        };
    }
});
