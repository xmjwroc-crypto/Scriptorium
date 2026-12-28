// Zastępuje atrybuty onclick (zablokowane przez zabezpieczenia programu) delegowanym obsługiwaniem kliknięć.
(function () {
  function args(s) {
    var r = [], cur = '', q = null, i, c;
    for (i = 0; i < s.length; i++) {
      c = s[i];
      if (q) { if (c === q) q = null; else cur += c; }
      else if (c === "'" || c === '"') q = c;
      else if (c === ',') { r.push(cur.trim()); cur = ''; }
      else cur += c;
    }
    if (cur.trim() || r.length) r.push(cur.trim());
    return r.map(function (a) { return a !== '' && !isNaN(a) ? Number(a) : a; });
  }
  function run(code, e) {
    code.split(';').forEach(function (st) {
      st = st.trim();
      if (!st) return;
      var m;
      if (st === 'event.stopPropagation()') return;
      if ((m = st.match(/^document\.getElementById\('([^']+)'\)\.style\.display='([^']*)'$/))) {
        var el = document.getElementById(m[1]); if (el) el.style.display = m[2]; return;
      }
      if ((m = st.match(/^([A-Za-z_$][\w$]*)\(([\s\S]*)\)$/)) && typeof window[m[1]] === 'function') {
        window[m[1]].apply(window, args(m[2])); return;
      }
      console.warn('Nieobsłużone polecenie:', st);
    });
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-act]');
    if (el) run(el.getAttribute('data-act'), e);
  });
})();
