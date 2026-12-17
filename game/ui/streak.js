/* Streak panel (owner: Claude). Compact streak flame + freezes + 7-day dots + weekly report, from DDProgress.
   API: DDUI.streak = { render(host), badge() }. DOM via createElement/textContent only. Every dependency is optional. */
(function (root) {
  'use strict';
  var doc = root.document; if (!doc) return;
  var DDUI = root.DDUI = root.DDUI || {};
  var NAMES = { civpro: 'Civil Procedure', conlaw: 'Constitutional Law', contracts: 'Contracts', crim: 'Criminal Law', evidence: 'Evidence', ny: 'New York Practice', property: 'Property', torts: 'Torts' };

  function mk(tag, cls, text) { var e = doc.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function report() {
    try {
      var P = root.DDProgress;
      if (P && typeof P.weeklyReport === 'function') {
        var r = P.weeklyReport();
        if (r && typeof r === 'object' && Array.isArray(r.days)) return r;
      }
    } catch (e) { /* fall through */ }
    return null;
  }
  function num(v) { return typeof v === 'number' && isFinite(v) && v > 0 ? Math.floor(v) : 0; }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  function subj(k) { return typeof k === 'string' && k ? (NAMES[k] || k) : 'none yet'; }
  function dayLabel(offset) {
    var names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], d;
    try { d = new Date(Date.now() - offset * 864e5).getUTCDay(); } catch (e) { d = 0; }
    return names[d];
  }
  function flame() {
    var f = mk('span', 'ds-flame'); f.setAttribute('aria-hidden', 'true'); f.textContent = '▲'; return f;
  }

  function badge() {
    var r = report(), s = r ? num(r.streak) : 0, fz = r ? num(r.freezes) : 0;
    var b = mk('span', 'ds-badge' + (s > 0 ? ' ds-on' : ''));
    b.appendChild(flame());
    b.appendChild(mk('span', 'ds-badge-n', String(s)));
    b.setAttribute('role', 'img');
    b.setAttribute('aria-label', plural(s, 'day') + ' study streak' + (fz ? ', ' + plural(fz, 'freeze') + ' held' : ''));
    return b;
  }

  function render(host) {
    if (!host || typeof host.appendChild !== 'function') return null;
    try {
      host.textContent = '';
      var r = report(), box = mk('section', 'ds-panel');
      box.setAttribute('aria-label', 'Study streak');
      if (!r) { box.appendChild(mk('p', 'ds-line', 'Streak is not available yet.')); host.appendChild(box); return box; }
      var s = num(r.streak), fz = num(r.freezes);
      var head = mk('div', 'ds-head');
      head.appendChild(flame());
      head.appendChild(mk('strong', 'ds-count', plural(s, 'day') + ' streak'));
      box.appendChild(head);
      box.appendChild(mk('p', 'ds-line ds-freeze', 'Streak freezes: ' + fz + ' of 2. ' + (fz ? 'One missed day will not break your streak.' : 'Earn one for every 7 days in a row.')));
      var dots = mk('ul', 'ds-dots'); dots.setAttribute('aria-label', 'Last 7 days');
      for (var i = 0; i < 7; i++) {
        var on = r.days[i] === true, li = mk('li', 'ds-dot' + (on ? ' ds-done' : ''));
        var lab = dayLabel(6 - i);
        li.appendChild(mk('span', 'ds-mark', on ? '✓' : '–'));
        li.appendChild(mk('span', 'ds-day', lab));
        li.setAttribute('aria-label', lab + (i === 6 ? ' (today)' : '') + ': ' + (on ? 'studied' : 'not studied'));
        dots.appendChild(li);
      }
      box.appendChild(dots);
      var ans = num(r.answered), cor = num(r.correct);
      box.appendChild(mk('h3', 'ds-h', 'This week'));
      var dl = mk('dl', 'ds-report');
      [['Answered', String(ans)], ['Correct', String(cor)], ['Accuracy', (ans ? num(r.accuracy) : 0) + '%'],
        ['Best subject', subj(r.bestSubject)], ['Weakest subject', subj(r.weakestSubject)], ['Retainer earned', String(num(r.retainerEarned))]
      ].forEach(function (p) { dl.appendChild(mk('dt', 'ds-dt', p[0])); dl.appendChild(mk('dd', 'ds-dd', p[1])); });
      box.appendChild(dl);
      host.appendChild(box);
      return box;
    } catch (e) { return null; }
  }

  DDUI.streak = { render: render, badge: badge };
})(typeof window !== 'undefined' ? window : globalThis);
