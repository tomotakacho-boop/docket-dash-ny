/* hud-pos.js - ordinal position, lap chip, up/down flash. Additive to #bigpos. */
(function () {
  'use strict';
  var hud = document.getElementById('hud');
  var big = document.getElementById('bigpos');
  if (!hud || !big) return;
  var DDUI = (window.DDUI = window.DDUI || {});

  var arrow = document.createElement('span');
  arrow.className = 'hp-arrow';
  arrow.setAttribute('aria-hidden', 'true');
  var chip = document.createElement('span');
  chip.className = 'hp-lap';
  big.appendChild(arrow);
  big.appendChild(chip);

  var last = 0, lastLap = 0, lastLaps = 0, timer = 0;

  function ord(n) {
    var m = n % 100;
    if (m >= 11 && m <= 13) return 'th';
    return ({ 1: 'st', 2: 'nd', 3: 'rd' })[n % 10] || 'th';
  }

  function flash(dir) {
    arrow.textContent = dir > 0 ? '▲' : '▼';
    big.removeAttribute('data-hp-flash');
    void big.offsetWidth;
    big.setAttribute('data-hp-flash', dir > 0 ? 'up' : 'down');
    clearTimeout(timer);
    timer = setTimeout(function () { big.removeAttribute('data-hp-flash'); }, 900);
  }

  function set(pos, lap, laps) {
    pos = parseInt(pos, 10);
    lap = parseInt(lap, 10);
    laps = parseInt(laps, 10);
    if (!(laps > 0)) laps = parseInt(hud.getAttribute('data-laps'), 10) || 3;
    if (pos > 0) {
      if (pos !== last) {
        if (last) flash(pos < last ? 1 : -1);
        last = pos;
      }
      big.setAttribute('data-place', pos);
      big.setAttribute('aria-label', pos + ord(pos) + ' place');
    }
    if (lap > 0 && (lap !== lastLap || laps !== lastLaps)) {
      lastLap = lap; lastLaps = laps;
      chip.textContent = 'lap ' + Math.min(lap, laps) + '/' + laps;
    }
  }

  function read() {
    set(hud.getAttribute('data-pos'), hud.getAttribute('data-lap'), hud.getAttribute('data-laps'));
  }

  DDUI.pos = { set: set };
  new MutationObserver(read).observe(hud, { attributes: true, attributeFilter: ['data-pos', 'data-lap', 'data-laps'] });
  read();
})();
