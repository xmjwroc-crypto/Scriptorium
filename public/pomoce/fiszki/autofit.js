// Dopasowanie czcionki do rozmiaru fiszki: tekst na awersie i rewersie zawsze mieści się na karcie
// (zmniejszamy go tylko tyle, ile trzeba; słowa nie są łamane w środku).
(function () {
    'use strict';

    function px(v) { return parseFloat(v) || 0; }

    function fitFace(face) {
        if (!face || face.clientHeight === 0) return;
        var cs = getComputedStyle(face);
        var availH = face.clientHeight - px(cs.paddingTop) - px(cs.paddingBottom);
        var kids = Array.prototype.filter.call(face.children, function (c) { return c.tagName === 'DIV'; });
        if (!kids.length) return;
        kids.forEach(function (k) {
            if (!k.dataset.base) k.dataset.base = String(px(getComputedStyle(k).fontSize) || 24);
        });

        function apply(scale) {
            kids.forEach(function (k) {
                k.style.setProperty('font-size', (px(k.dataset.base) * scale).toFixed(2) + 'px', 'important');
            });
        }
        function fits() {
            var total = 0, ok = true;
            kids.forEach(function (k) {
                var kc = getComputedStyle(k);
                total += k.offsetHeight + px(kc.marginTop) + px(kc.marginBottom);
                if (k.scrollWidth > k.clientWidth + 1) ok = false;   // za długie słowo
            });
            return ok && total <= availH;
        }

        apply(1);
        if (fits()) return;
        var lo = 0.2, hi = 1;
        for (var i = 0; i < 12; i++) {
            var mid = (lo + hi) / 2;
            apply(mid);
            if (fits()) lo = mid; else hi = mid;
        }
        apply(lo);
    }

    function fitAll() {
        fitFace(document.getElementById('front'));
        fitFace(document.getElementById('back'));
    }

    window.fitFlashcard = fitAll;
    window.addEventListener('resize', fitAll);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);
    if (window.ResizeObserver) {
        var ro = new ResizeObserver(fitAll);
        document.addEventListener('DOMContentLoaded', function () {
            ['front', 'back'].forEach(function (id) { var el = document.getElementById(id); if (el) ro.observe(el); });
        });
    }
})();
