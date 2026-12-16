/* Race to progress bridge (owner: Claude). Read-only: watches DD.state and, once per finished race, tells DDProgress / DDUI.daily / DDUI.profile
   what happened. It never changes engine state. Also adds a Share card button to #results. */
(function (root) {
  'use strict';
  var doc = root.document; if (!doc) return;
  var DDUI = root.DDUI = root.DDUI || {}, prev = '', last = null;
  function summarize() {
    var D = root.DD || {}, log = Array.isArray(D.log) ? D.log : [], ids = [], seen = {}, first = {}, rec = 0, i, l;
    for (i = 0; i < log.length; i++) { l = log[i]; if (!l || !l.q) continue; var id = l.q.id; if (!seen[id]) { seen[id] = 1; ids.push(id); first[id] = !!l.ok; } else if (l.ok && !first[id] && !seen[id + '#r']) { seen[id + '#r'] = 1; rec++; } }
    var correct = 0; for (i = 0; i < ids.length; i++) if (first[ids[i]]) correct++;
    return { place: D.finalPlace | 0, laps: D.LAPS | 0, bagels: D.bagels | 0, correct: correct, total: ids.length, rematchOk: rec > 0, track: D.raceDaily ? "Today's Docket" : (D.track && D.track.name) || '', daily: !!D.raceDaily, answers: log.map(function (x) { return !!(x && x.ok); }) };
  }
  function onFinish() {
    var r = summarize(); last = r; DDUI.lastResult = r;
    try { if (root.DDProgress) { r.answers.forEach(function (ok) { root.DDProgress.recordAnswer(ok); }); var out = root.DDProgress.recordRace({ place: r.place, bagels: r.bagels, correct: r.correct, total: r.total, laps: r.laps, rematchOk: r.rematchOk });
      if (out && out.earned && DDUI.profile && DDUI.profile.toast) DDUI.profile.toast('+' + out.earned + ' retainer'); } } catch (e) {}
    try { if (r.daily && DDUI.daily && DDUI.daily.record) DDUI.daily.record({ correct: r.correct, total: r.total }); } catch (e) {}
  }
  function addShare() {
    var res = doc.getElementById('results'); if (!res || !DDUI.sharecard || doc.getElementById('sharebtn')) return;
    var b = doc.createElement('button'); b.id = 'sharebtn'; b.type = 'button'; b.className = 'hub-btn'; b.textContent = 'Share card';
    b.addEventListener('click', function () { try { DDUI.sharecard.show(last || summarize()); } catch (e) {} });
    var host = res.querySelector('.card') || res; host.appendChild(b);
  }
  setInterval(function () { var s = root.DD && root.DD.state; if (s === prev) return; if (s === 'finish') onFinish(); if (s === 'results') addShare(); if (s === 'menu' && prev && prev !== 'menu') { try { if (DDUI.home && DDUI.home.show) DDUI.home.show(); } catch (e) {} } prev = s; }, 250);
  DDUI.bridge = { summarize: summarize };
})(typeof window !== 'undefined' ? window : globalThis);
