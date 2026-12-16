/* Study panel (owner: Claude, T-065). Reads progress from localStorage 'docketdash.v1' and game/srs.js; writes only 'docketdash.exam'. */
(function (root) {
  'use strict';
  var KEY = 'docketdash.v1', EXAM = 'docketdash.exam';
  var NAMES = { civpro: 'Civil Procedure', conlaw: 'Constitutional Law', contracts: 'Contracts', crim: 'Criminal Law', evidence: 'Evidence', property: 'Real Property', torts: 'Torts', ny: 'New York distinctions' };
  var dayNow = function () { return Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5); };

  /* Pure: numbers for the panel. saves = {id: record}. */
  function compute(questions, saves, day, examDay, srs) {
    var subj = {}, due = 0, leeches = 0, seen = 0, sum = 0;
    questions.forEach(function (q) {
      var s = subj[q.t] || (subj[q.t] = { id: q.t, n: 0, seen: 0, sum: 0, due: 0, leech: 0 }), r = saves[q.id];
      s.n++;
      if (!r) return;
      var c = srs.migrate(r), st = srs.strength(c, day);
      s.seen++; s.sum += st; seen++; sum += st;
      if (srs.isDue(c, day)) { s.due++; due++; }
      if (srs.isLeech(c)) { s.leech++; leeches++; }
    });
    var list = Object.keys(subj).map(function (k) { var s = subj[k]; s.strength = s.seen ? s.sum / s.seen : 0; s.coverage = s.n ? s.seen / s.n : 0; return s; })
      .sort(function (a, b) { return a.strength - b.strength; });
    return { subjects: list, due: due, leeches: leeches, total: questions.length, seen: seen, strength: seen ? sum / seen : 0, daysLeft: examDay > day ? examDay - day : null };
  }

  function readSaves() { try { var s = JSON.parse(root.localStorage.getItem(KEY) || 'null'); return (s && s.q) || {}; } catch (e) { return {}; } }
  function readExam() { try { var v = root.localStorage.getItem(EXAM); return v ? Math.floor(Date.parse(v + 'T00:00:00Z') / 864e5) : undefined; } catch (e) { return undefined; } }

  function el(tag, cls, text) { var e = root.document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }

  function render(host) {
    var d = root.document; host = host || (d && d.getElementById('study')); if (!host || !root.DDSRS || !root.BAR_DATA) return;
    var data = compute(root.BAR_DATA.questions, readSaves(), dayNow(), readExam(), root.DDSRS);
    host.textContent = '';
    var head = el('div', 'st-head'); head.appendChild(el('h2', '', 'Study'));
    var sum = el('p', 'st-sum', data.seen ? data.due + ' due now · ' + data.leeches + ' tough · memory ' + Math.round(data.strength * 100) + '%' : 'Race to start building your memory map.');
    head.appendChild(sum); host.appendChild(head);
    var grid = el('div', 'st-grid');
    data.subjects.forEach(function (s) {
      var row = el('div', 'st-row'), nm = el('span', 'st-name', NAMES[s.id] || s.id), bar = el('span', 'st-bar'), fill = el('i', 'st-fill');
      fill.style.width = Math.round(s.strength * 100) + '%'; fill.dataset.level = s.strength >= .75 ? 'high' : s.strength >= .45 ? 'mid' : 'low';
      bar.appendChild(fill); row.appendChild(nm); row.appendChild(bar);
      row.appendChild(el('span', 'st-meta', s.seen + '/' + s.n + (s.due ? ' · ' + s.due + ' due' : '') + (s.leech ? ' · ' + s.leech + ' tough' : '')));
      row.title = NAMES[s.id] || s.id; grid.appendChild(row);
    });
    host.appendChild(grid);
    var foot = el('div', 'st-foot'), lab = el('label', '', 'Exam date '), inp = el('input'); inp.type = 'date';
    try { inp.value = root.localStorage.getItem(EXAM) || ''; } catch (e) {}
    inp.addEventListener('change', function () { try { if (inp.value) root.localStorage.setItem(EXAM, inp.value); else root.localStorage.removeItem(EXAM); } catch (e) {} render(host); });
    lab.appendChild(inp); foot.appendChild(lab);
    foot.appendChild(el('span', 'st-days', data.daysLeft !== null ? data.daysLeft + ' days to go; reviews are scheduled to land before it.' : 'Set it and reviews are paced to finish before the exam.'));
    host.appendChild(foot);
  }

  var api = { compute: compute, render: render };
  root.DDUI = root.DDUI || {}; root.DDUI.study = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  var d = root.document;
  if (d && d.addEventListener) {
    var go = function () {
      render();
      var menu = d.getElementById('menu');
      if (menu && root.MutationObserver) new root.MutationObserver(function () { if (!menu.classList.contains('hidden')) render(); }).observe(menu, { attributes: true, attributeFilter: ['class', 'style', 'hidden'] });
    };
    if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', go); else go();
  }
})(typeof window !== 'undefined' ? window : globalThis);
