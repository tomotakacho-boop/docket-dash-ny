/* game/quizgate.js - race-side quiz gate.
   window.DD.quizGate.ask(q, cb)
   Calls window.DD.ui.askQuestion(q, cb) when the page quiz adapter is loaded.
   Before that call, sets #quizcard data-fast to the quick-launch window in seconds
   (same length formula as the race and the quiz adapter) so the timer ring can read it.
   Does not build or restyle the quiz card. If the adapter is missing, calls cb({skip:true})
   so the race continues. The returned handle's fast field is that window in seconds. */
(function (root) {
  'use strict';
  function fastSeconds(q) {
    if (!q || typeof q.q !== 'string' || typeof q.a !== 'string' || !Array.isArray(q.d)) return null;
    var n = Math.round(10 + (q.q.length + q.a.length + q.d.join('').length) / 25);
    return (isFinite(n) && n > 0) ? n : null;
  }
  function publishFast(seconds) {
    var doc = root && root.document;
    if (!doc || seconds == null || typeof doc.getElementById !== 'function') return;
    var card = doc.getElementById('quizcard');
    if (card && typeof card.setAttribute === 'function') card.setAttribute('data-fast', String(seconds));
  }
  function withFast(handle, seconds) {
    if (!handle || typeof handle !== 'object') handle = { cancel: function () {} };
    handle.fast = seconds;
    return handle;
  }
  function ask(q, cb) {
    var seconds = fastSeconds(q);
    publishFast(seconds);
    var ui = root && root.DD && root.DD.ui;
    var askQuestion = ui && ui.askQuestion;
    if (typeof askQuestion === 'function') return withFast(askQuestion(q, cb), seconds);
    if (typeof cb === 'function') cb({ skip: true });
    return withFast(null, seconds);
  }
  if (!root) return;
  root.DD = root.DD || {};
  root.DD.quizGate = { ask: ask };
})(typeof window !== 'undefined' ? window : this);
