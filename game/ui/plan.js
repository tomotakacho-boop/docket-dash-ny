/* Study Plan card (owner: Claude, plan task). Pure compute() + a compact render(). Reads 'docketdash.v1' and 'docketdash.exam'; writes nothing. */
(function (root) {
  'use strict';
  var KEY = 'docketdash.v1', EXAM = 'docketdash.exam', BUFFER = 3, MIN = 10, MAX = 120;
  var NAMES = { civpro: 'Civil Procedure', conlaw: 'Constitutional Law', contracts: 'Contracts', crim: 'Criminal Law', evidence: 'Evidence', property: 'Real Property', torts: 'Torts', ny: 'New York distinctions' };
  var dayNow = function () { return Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5); };
  var srsMod = function () { if (root.DDSRS) return root.DDSRS; try { return require('../srs.js'); } catch (e) { return null; } };

  /* Pure. state: 'none' | 'upcoming' | 'today' | 'passed'. target is null unless the exam is ahead and work remains. */
  function compute(questions, saves, day, examDay) {
    questions = questions || []; saves = saves || {};
    var srs = srsMod(), total = questions.length, seen = 0, due = 0;
    questions.forEach(function (q) {
      var r = saves[q.id];
      if (!r) return;
      seen++;
      if (srs ? srs.isDue(srs.migrate(r), day) : (r.due === undefined || day >= r.due)) due++;
    });
    var unseen = total - seen, work = unseen + due, hasExam = typeof examDay === 'number' && isFinite(examDay);
    var state = !hasExam ? 'none' : examDay > day ? 'upcoming' : examDay === day ? 'today' : 'passed';
    var daysLeft = state === 'upcoming' ? examDay - day : state === 'today' ? 0 : null;
    var window_ = state === 'upcoming' ? Math.max(1, daysLeft - BUFFER) : null;
    var target = (state === 'upcoming' && work > 0) ? Math.min(MAX, Math.max(MIN, Math.ceil(work / window_))) : null;
    var weakest = [];
    if (srs && srs.topicStats) {
      var st = srs.topicStats(questions, saves, day);
      weakest = Object.keys(st).filter(function (k) { return st[k].seen > 0; })
        .sort(function (a, b) { return st[b].weak - st[a].weak || a.localeCompare(b); }).slice(0, 2)
        .map(function (k) { return { id: k, weak: st[k].weak, strength: st[k].avg, seen: st[k].seen, n: st[k].n }; });
    }
    var sentence;
    if (state === 'passed') sentence = 'Your exam date has passed. Pick a new date to plan again.';
    else if (state === 'today') sentence = 'Exam day. Light review only, then rest.';
    else if (work === 0) sentence = 'All caught up. Nothing new and nothing due.';
    else if (state === 'upcoming') sentence = 'Do about ' + target + ' questions a day to finish a first pass ' + BUFFER + ' days before the exam' + (daysLeft <= BUFFER ? ' (that is already close, so go as far as you can)' : '') + '.';
    else sentence = 'Set your exam date to get a daily target.';
    return { state: state, daysLeft: daysLeft, total: total, seen: seen, unseen: unseen, due: due, work: work, target: target, weakest: weakest, sentence: sentence };
  }

  function readSaves() { try { var s = JSON.parse(root.localStorage.getItem(KEY) || 'null'); return (s && s.q) || {}; } catch (e) { return {}; } }
  function readExam() { try { var v = root.localStorage.getItem(EXAM); var n = v ? Math.floor(Date.parse(v + 'T00:00:00Z') / 864e5) : NaN; return isFinite(n) ? n : undefined; } catch (e) { return undefined; } }
  function el(tag, cls, text) { var e = root.document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }

  function focusExamInput() {
    var d = root.document; if (!d || !d.getElementById) return false;
    var study = d.getElementById('study'), inp = study && study.querySelector ? study.querySelector('input[type=date]') : null;
    if (inp && inp.focus) { inp.focus(); if (inp.scrollIntoView) { try { inp.scrollIntoView({ block: 'center' }); } catch (e) {} } return true; }
    return false;
  }

  function render(host) {
    var d = root.document; if (!d) return;
    try {
      if (!host) {
        host = d.getElementById('plan');
        if (!host) {
          var study = d.getElementById('study');
          if (!study || !study.parentNode || !study.parentNode.insertBefore) return;
          host = el('div'); host.id = 'plan'; study.parentNode.insertBefore(host, study.nextSibling);
        }
      }
      if (!root.BAR_DATA || !root.BAR_DATA.questions) return;
      var data = compute(root.BAR_DATA.questions, readSaves(), dayNow(), readExam());
      host.textContent = ''; host.className = (host.className ? host.className.replace(/\bplan-card\b/, '').trim() + ' ' : '') + 'plan-card';
      host.setAttribute('aria-label', 'Study plan');
      var head = el('div', 'pl-head'); head.appendChild(el('h2', '', 'Study plan'));
      head.appendChild(el('span', 'pl-days', data.state === 'upcoming' ? data.daysLeft + (data.daysLeft === 1 ? ' day' : ' days') + ' to the exam' : data.state === 'today' ? 'Exam is today' : data.state === 'passed' ? 'Exam date passed' : 'No exam date'));
      host.appendChild(head);
      host.appendChild(el('p', 'pl-sentence', data.sentence));
      if (data.state === 'none' || data.state === 'passed') {
        var b = el('button', 'pl-link', data.state === 'none' ? 'Set exam date' : 'Change exam date'); b.type = 'button';
        b.setAttribute('aria-label', 'Go to the exam date field in the Study panel');
        b.addEventListener('click', focusExamInput); host.appendChild(b);
      }
      var stats = el('p', 'pl-stats', data.unseen + ' not seen yet · ' + data.due + ' due now');
      host.appendChild(stats);
      var bar = el('div', 'pl-bar'), fill = el('i', 'pl-fill'), pct = data.total ? Math.round(data.seen / data.total * 100) : 0;
      fill.style.width = pct + '%'; bar.appendChild(fill);
      bar.setAttribute('role', 'progressbar'); bar.setAttribute('aria-valuemin', '0'); bar.setAttribute('aria-valuemax', String(data.total)); bar.setAttribute('aria-valuenow', String(data.seen));
      bar.setAttribute('aria-label', 'First pass: ' + data.seen + ' of ' + data.total + ' seen');
      host.appendChild(bar);
      host.appendChild(el('p', 'pl-pass', 'First pass: ' + data.seen + '/' + data.total));
      if (data.weakest.length) {
        var w = el('p', 'pl-weak', 'Weakest: ' + data.weakest.map(function (s) { return (NAMES[s.id] || s.id) + ' ' + Math.round(s.strength * 100) + '%'; }).join(' · '));
        host.appendChild(w);
      }
    } catch (e) { /* never throw into the page */ }
  }

  var api = { compute: compute, render: render };
  root.DDUI = root.DDUI || {}; root.DDUI.plan = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  var d = root.document;
  if (d && d.addEventListener) {
    var go = function () {
      render();
      var menu = d.getElementById && d.getElementById('menu');
      if (menu && root.MutationObserver) new root.MutationObserver(function () { if (!menu.classList.contains('hidden')) render(); }).observe(menu, { attributes: true, attributeFilter: ['class', 'style', 'hidden'] });
    };
    if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', go); else go();
  }
})(typeof window !== 'undefined' ? window : globalThis);
