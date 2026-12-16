/* Docket Dash: answer-feedback panel. DDUI.explain.render(container, q, pickedIndex, correct[, opts])
   q: {a, d[], x[] (WHYNOT, parallel to d), why, src, url, app}. pickedIndex: index into q.d of the wrong pick,
   or the picked option's text (string); ignored/-1 when correct. opts: {back:true|false (returns this race), head:string}. */
(function () {
  'use strict';
  var root = (typeof window !== 'undefined') ? window : (typeof globalThis !== 'undefined' ? globalThis : {});
  var DDUI = root.DDUI = root.DDUI || {};
  function doc() { return (typeof document !== 'undefined' && document) || null; }
  function mk(d, tag, cls, text) {
    var e = d.createElement(tag);
    if (cls) e.className = cls;
    if (text != null && text !== '') e.textContent = String(text);
    return e;
  }
  function safeUrl(u) { return typeof u === 'string' && u.indexOf('https://') === 0 ? u : ''; }
  function resolvePick(q, picked) {
    var d = q && q.d;
    if (!d || !d.length) return -1;
    if (typeof picked === 'string') return d.indexOf(picked);
    if (typeof picked === 'number' && picked >= 0 && picked < d.length && picked === Math.floor(picked)) return picked;
    return -1;
  }
  function render(container, q, pickedIndex, correct, opts) {
    var d = doc();
    if (!container || !d || !q) return null;
    opts = opts || {};
    while (container.firstChild) container.removeChild(container.firstChild);
    var ok = !!correct;
    var panel = mk(d, 'div', 'ddx ' + (ok ? 'ddx-good' : 'ddx-bad'));
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-live', 'polite');
    panel.setAttribute('aria-label', 'Answer explanation');

    var head = opts.head || (ok ? 'Sustained.' : 'Overruled. Read the rule below.');
    panel.appendChild(mk(d, 'h3', 'ddx-head', head));

    var ans = mk(d, 'div', 'ddx-ans');
    ans.appendChild(mk(d, 'span', 'ddx-mark', '✓'));
    var at = mk(d, 'span', 'ddx-anstext');
    at.appendChild(mk(d, 'small', 'ddx-label', 'Correct answer'));
    at.appendChild(mk(d, 'strong', '', q.a));
    ans.appendChild(at);
    panel.appendChild(ans);

    var pi = ok ? -1 : resolvePick(q, pickedIndex);
    if (!ok && pi >= 0) {
      var wr = mk(d, 'div', 'ddx-wrong');
      wr.appendChild(mk(d, 'span', 'ddx-mark', '✗'));
      var wt = mk(d, 'span', 'ddx-anstext');
      wt.appendChild(mk(d, 'small', 'ddx-label', 'Your answer'));
      wt.appendChild(mk(d, 'strong', '', q.d[pi]));
      var note = q.x && q.x[pi];
      if (note) wt.appendChild(mk(d, 'span', 'ddx-whynot', 'Why it fails: ' + note));
      wr.appendChild(wt);
      panel.appendChild(wr);
    }

    var rule = mk(d, 'div', 'ddx-rule');
    rule.appendChild(mk(d, 'small', 'ddx-label', 'The rule'));
    rule.appendChild(mk(d, 'p', '', q.why));
    panel.appendChild(rule);

    if (q.src) {
      var sp = mk(d, 'p', 'ddx-src');
      sp.appendChild(mk(d, 'span', '', 'Source: '));
      var url = safeUrl(q.url);
      if (url) {
        var a = mk(d, 'a', '', q.src);
        a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
        sp.appendChild(a);
      } else sp.appendChild(mk(d, 'span', '', q.src));
      panel.appendChild(sp);
    }

    if (!ok) {
      var back = opts.back === false ? 'This one will open your next race' : 'This one will come back later';
      panel.appendChild(mk(d, 'span', 'ddx-badge', back));
    }
    container.appendChild(panel);
    return panel;
  }
  DDUI.explain = { render: render };
})();
