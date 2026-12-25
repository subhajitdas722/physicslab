/* PhysicsLab shared theme synchronizer.
   The homepage owns the preference; every study surface follows it. */
(function () {
    'use strict';
    var KEY = 'theme';
    function normal(v) { return v === 'light' ? 'light' : 'dark'; }
    function saved() {
        try { return normal(localStorage.getItem(KEY)); } catch (e) { return 'dark'; }
    }
    function apply(v, persist) {
        v = normal(v);
        var root = document.documentElement;
        root.setAttribute('data-plab-theme', v);
        root.classList.toggle('plab-theme-dark', v === 'dark');
        root.classList.toggle('plab-theme-light', v === 'light');
        root.style.colorScheme = v;
        if (document.body) {
            document.body.classList.toggle('dark-mode', v === 'dark');
            document.body.classList.toggle('plab-night', v === 'dark');
        }
        var meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute('content', v === 'dark' ? '#070D1D' : '#F4F6FC');
        if (persist) {
            try {
                localStorage.setItem(KEY, v);
                localStorage.setItem('plab-redesign-theme', v === 'dark' ? 'night' : 'light');
            } catch (e) { }
        }
        try { window.dispatchEvent(new CustomEvent('plabthemechange', { detail: { theme: v } })); } catch (e) { }
        return v;
    }
    var initial = saved();
    apply(initial, false);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { apply(saved(), false); });
    else apply(initial, false);
    window.addEventListener('storage', function (e) { if (e.key === KEY) apply(e.newValue, false); });
    window.PLABTheme = {
        get: saved,
        set: function (v) { return apply(v, true); },
        toggle: function () { return apply(saved() === 'dark' ? 'light' : 'dark', true); },
        apply: function () { return apply(saved(), false); }
    };
})();
