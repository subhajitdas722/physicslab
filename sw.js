// PhysicsLab Service Worker (v5.0) — makes the site installable + offline-friendly.
// v9.82: ONE question page — Question Arena (simulations/mcqs.html) now carries MCQ practice + PYQ year papers together; pyqs.html is retired and removed from the precache.
// v9.80: the Import/Export sheet is gone from student pages too - Arena/Vault are now pure study views (questions come from questions/my-bank.js only) — students get them offline.
// Strategy (v9.0): PAGE NAVIGATIONS ARE NETWORK-FIRST (fresh HTML on every
// visit when online — no more one-deploy-behind pages). Static assets stay
// stale-while-revalidate; never caches Supabase / CDN calls.
const CACHE = 'physicslab-v666';
const CORE = [
    'simulations/geometrical_optics_instruments.html', 'assets/eye-optics.css', 'assets/eye-optics.js', 'assets/eye/eye-cross-section-2d.jpg', 'assets/eye/eye-anatomy.glb', 'assets/eye/myopia-textbook-reference.png', 'assets/vendor/three.module.min.js', 'assets/vendor/three.core.min.js', 'assets/vendor/GLTFLoader.js', 'assets/vendor/OrbitControls.js', 'assets/vendor/DRACOLoader.js', 'assets/vendor/BufferGeometryUtils.js', 'assets/vendor/draco/draco_decoder.js', 'assets/vendor/draco/draco_wasm_wrapper.js', 'assets/vendor/draco/draco_decoder.wasm',
    'simulation-lab.css', 'simulation-lab.js', 'simulations/electrostatics.html', 'assets/electrostatics.css', 'assets/electrostatics.js', 'assets/electrostatics-derivations.js', 'simulations/electric_dipole_axial.html', 'assets/dipole-axial-3d.css', 'assets/dipole-axial-3d.js', 'assets/vendor/katex/katex.min.css', 'assets/vendor/katex/katex.min.js',
    'index.html', 'progress.html', 'login.html', 'register.html', 'profile.html', 'staff-profile.html', 'teacher.html', 'admin.html', 'admin.css', 'admin.js', 'portal.html', 'toppers.html', 'admission.html', 'attendance.html', 'access.js',
        'cbse-unified.css', 'cbse/cbse-sample-paper-catalog.js', 'cbse/cbse-sample-paper-library.js', 'cbse/cbse-premium-workspace.js', 'cbse/cbse-sample-figure-catalog.js', 'cbse/cbse-sample-document-catalog.js', 'cbse/cbse-sample-document-viewer.js', 'cbse/cbse-current-sample-questions.js', 'cbse/cbse-current-sample-reader.js',                                                                                                                                                                                                                                                                                                           'simulations/mcqs.html', 'simulations/neet.html', 'simulations/jee.html', 'simulations/reader-advanced.js', 'simulations/reader-advanced.css', 'simulations/question-focus.css', 'simulations/question-focus.js', 'simulations/reader-formulas.js', 'simulations/cbse-papers.html', 'simulations/cbse-competency.html', 'simulations/class10-competency.html', 'simulations/class11-competency.html', 'questions/class10-competency.js', 'questions/class11-competency.js', 'simulations/physics-chapter-papers.html', 'simulations/cbse-class10-science.html', 'cbse/cbse-paper-catalog.js', 'cbse/cbse-bank.js','cbse/figures/class10-light-lens-001.svg','cbse/figures/class10-eye-myopia-001.svg','cbse/figures/class10-electricity-circuit-001.svg','cbse/figures/class10-magnetic-wire-001.svg','cbse/figures/class11-velocity-time-001.svg','cbse/figures/class11-projectile-001.svg','cbse/figures/class11-rotational-001.svg','cbse/figures/class11-standing-wave-001.svg', 'cbse10/cbse10-catalog.js', 'cbse10/cbse10-preview-catalog.js', 'cbse10/cbse10-question-previews.js', 'cbse10/cbse10-bank.js',           'questions/index.js', 'questions/chapter-papers-data.js', 'questions/my-bank.js', 'questions/theory-bank.js',
'vendor/supabase.js', 'supabase-config.js', 'account-core.js', 'account-auth.css', 'account-auth.js', 'student-profile-modern.css', 'vendor/purify.min.js', 'vendor/marked.min.js', 'theme-sync.js', 'style.css', 'plab-redesign.css', 'plab-redesign.js', 'student-home-v578.css', 'progress.css', 'quick-revision.css', 'reading-mode.css', 'lab-catalog.css', 'homepage-upgrade.css', 'homepage-colour-system.css', 'student-home-v578.js', 'learning-progress.js', 'chapter-progress.js', 'mistake-revision.js', 'quick-revision.js', 'reading-mode.js', 'lab-catalog-v576.js', 'archived-labs.js', 'script.js', 'suba-advanced.js', 'suba-intelligence.js', 'secure-paper-ai.js', 'secure-ai-client.js', 'teacher-question-editor.css', 'teacher-question-editor.js', 'auth.js', 'dashboard-upgrade.css', 'profile-studio.css', 'dashboard-upgrade.js', 'masterclasses.js', 'simulations/gravitation.html', 'manifest.json',
    'icons/icon-192.png', 'icons/icon-512.png',
  'assets/space/yale-bright-stars.js',
  'assets/space/SOURCES.md',
  
  
  
  
  
];

self.addEventListener('install', (e) => {
    e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE).catch(() => null)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (e) => {
    const req = e.request;
    if (req.method !== 'GET') return;
    const url = new URL(req.url);
    if (url.origin !== location.origin) return; // Supabase / CDNs: always network
    // v9.99b: question-bank scripts are NETWORK-FIRST so corrected figures never remain one refresh behind.
    if (url.pathname.indexOf('/questions/') !== -1 && /\.js$/.test(url.pathname)) {
        e.respondWith(
            fetch(req).then((res) => {
                if (res && res.ok) caches.open(CACHE).then((c) => c.put(req, res.clone())).catch(() => null);
                return res;
            }).catch(() => caches.match(req, { ignoreSearch: true }))
        );
        return;
    }
    // v9.0: page navigations = NETWORK-FIRST with cache fallback (offline only)
    if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) {
        e.respondWith(
            fetch(req).then((res) => {
                caches.open(CACHE).then((c) => c.put(req, res.clone())).catch(() => null);
                return res;
            }).catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('index.html')))
        );
        return;
    }
    e.respondWith(
        caches.open(CACHE).then(async (cache) => {
            const cached = await cache.match(req);
            const fallback = cached || await cache.match(req, { ignoreSearch: true });
            const network = fetch(req).then((res) => {
                if (res && res.ok) cache.put(req, res.clone());
                return res;
            }).catch(() => fallback);
            return cached || network;
        })
    );
});
