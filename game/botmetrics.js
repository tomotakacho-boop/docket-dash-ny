/* Docket Dash bot metrics.
   Records lap time, wall seconds, and drift count for window.__dd.bot.
   Does not change bot(n, pOk, react, noDrift) in game.js.
   record() accepts those three numbers, or a bot() result
   ({ t, wallSec, drifts } — t is the lap/race clock).
   run() forwards the same four arguments, stores the reading, and
   returns the bot result unchanged. */
(function () {
  'use strict';

  var log = [];

  function num(v) {
    return Number.isFinite(+v) ? +v : 0;
  }

  function row(lapTime, wallSec, driftCount) {
    return { lapTime: num(lapTime), wallSec: num(wallSec), driftCount: num(driftCount) };
  }

  function copy(sample) {
    return { lapTime: sample.lapTime, wallSec: sample.wallSec, driftCount: sample.driftCount };
  }

  /* record(lapTime, wallSec, driftCount) or record(botResult). */
  function record(lapTime, wallSec, driftCount) {
    var sample;
    if (lapTime !== null && typeof lapTime === 'object') {
      var driftCountFromBot = lapTime.driftCount != null ? lapTime.driftCount : lapTime.drifts;
      var lapFromBot = lapTime.lapTime != null ? lapTime.lapTime : lapTime.t;
      sample = row(lapFromBot, lapTime.wallSec, driftCountFromBot);
    } else {
      sample = row(lapTime, wallSec, driftCount);
    }
    log.push(sample);
    return copy(sample);
  }

  function last() {
    return log.length ? copy(log[log.length - 1]) : null;
  }

  function all() {
    return log.map(copy);
  }

  function reset() {
    log.length = 0;
  }

  /* Same signature as window.__dd.bot. Records lap time (t), wall seconds, drift count. */
  function run(n, pOk, react, noDrift) {
    var api = window.__dd;
    if (!api || typeof api.bot !== 'function') throw new Error('window.__dd.bot is not available');
    var result = api.bot(n, pOk, react, noDrift);
    record(result);
    return result;
  }

  window.DD = window.DD || {};
  window.DD.botMetrics = {
    record: record,
    run: run,
    last: last,
    all: all,
    reset: reset
  };
})();
