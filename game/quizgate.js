/* game/quizgate.js - race-side quiz gate.
   window.DD.quizGate.ask(q, cb)
   Forwards to window.DD.ui.askQuestion(q, cb) when the page quiz adapter is loaded.
   If it is missing, calls cb({skip:true}) so the race continues instead of waiting. */
(function (root) {
  'use strict';
  function ask(q, cb) {
    var ui = root && root.DD && root.DD.ui;
    var askQuestion = ui && ui.askQuestion;
    if (typeof askQuestion === 'function') return askQuestion(q, cb);
    if (typeof cb === 'function') cb({ skip: true });
    return { cancel: function () {} };
  }
  if (!root) return;
  root.DD = root.DD || {};
  root.DD.quizGate = { ask: ask };
})(typeof window !== 'undefined' ? window : this);
