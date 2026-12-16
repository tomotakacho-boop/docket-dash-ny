/* game/engine-audio.js — kart engine audio (T-054).
   Installs window.DD.engineAudio. Synthesis is Web Audio only (no audio files).
   Nothing is constructed or started until a user gesture, or until unlock()
   runs inside one. Load this script before game.js; this file does not touch it.

   update({ rpm, slip, boost, throttle, air })
     rpm       revolutions per minute. 0 is engine off. Idle is 900, redline 8000.
               Pitch follows rpm. If rpm is omitted, speed (0..1 of top speed, up to
               1.5 while boosting) maps onto idle..redline.
     slip      lateral tire slip. Screech starts near 0.18 and is full near 0.9.
     boost     truthy while a boost is active. The rising edge plays a boost cue.
     throttle  optional 0..1. Opens the exhaust filter. Defaults to 1.
     air       truthy in the air. Cuts the tire screech.
     Partial objects keep the fields they omit. Call once per frame from the race loop.

   cue(name)
     One-shot. Names: nitro, objection, injunction, gavel, stay, boost,
     miniturbo, super, slipstream, shield, hit, spin.
     DDItems ids ('Nitro', 'Objection', ...) are accepted.
     Returns false until audio is unlocked, while muted, or if the name is unknown.

   unlock()   create/resume the context. Also happens on the first pointer, key, or touch.
   mute(on)   mute(true|false) sets it; mute() with no argument returns the flag.
   stop()     silence the loops. The context stays unlocked.
   state()    { unlocked, muted, rpm, slip, boost, hz, screech }.
*/
(function (root) {
  'use strict';
  if (!root || (root.DD && root.DD.engineAudio)) return;

  var IDLE_RPM = 900;
  var REDLINE_RPM = 8000;
  var IDLE_HZ = 58;
  var REDLINE_HZ = 210;
  var SLIP_ON = 0.18;
  var SLIP_FULL = 0.9;
  var SCREECH_GAIN = 0.22;
  var CUE_NAMES = ['nitro', 'objection', 'injunction', 'gavel', 'stay', 'boost', 'miniturbo', 'super', 'slipstream', 'shield', 'hit', 'spin'];

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function num(v, d) { var n = +v; return n === n ? n : d; }
  function has(obj, k) { return Object.prototype.hasOwnProperty.call(obj, k) && obj[k] != null; }
  function prefersReduced() {
    try { return !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches); }
    catch (e) { return false; }
  }

  /* Fundamental in Hz. Idle sits low; redline is a bit under an octave and a half up. */
  function engineHz(rpm) {
    var r = clamp(num(rpm, 0), 0, 12000);
    var t;
    if (r <= 0) return 0;
    if (r < IDLE_RPM) return 46 + (r / IDLE_RPM) * (IDLE_HZ - 46);
    t = (r - IDLE_RPM) / (REDLINE_RPM - IDLE_RPM);
    if (t > 1.25) t = 1.25;
    return IDLE_HZ * Math.pow(REDLINE_HZ / IDLE_HZ, t);
  }

  function playedHz(s) {
    var hz = engineHz(s.rpm);
    if (hz <= 0) return 0;
    return hz * (s.boost ? 1.06 : 1);
  }

  /* 0 = quiet, 1 = full lockup. Negative slip (a slide to the left) uses magnitude. */
  function screechAmount(slip) {
    var s = Math.abs(num(slip, 0));
    if (s <= SLIP_ON) return 0;
    return clamp((s - SLIP_ON) / (SLIP_FULL - SLIP_ON), 0, 1);
  }

  function screechOf(s) {
    var a = s.air ? 0 : screechAmount(s.slip);
    if (prefersReduced()) a = Math.min(a, 0.45);
    return a;
  }

  function loudness(s) {
    var t, base;
    if (s.rpm <= 0) return 0;
    t = clamp((s.rpm - IDLE_RPM) / (REDLINE_RPM - IDLE_RPM), 0, 1);
    base = 0.045 + t * 0.05;
    base *= 0.75 + 0.25 * clamp(s.throttle, 0, 1);
    if (s.boost) base *= 1.2;
    if (prefersReduced()) base *= 0.7;
    return base;
  }

  function cutoff(s, hz) {
    var open = 220 + hz * 5 + clamp(s.throttle, 0, 1) * 400;
    if (s.boost) open += 700;
    if (prefersReduced()) open = Math.min(open, 1800);
    return clamp(open, 180, 4200);
  }

  var cur = { rpm: 0, slip: 0, boost: false, throttle: 1, air: false };
  var muted = false;
  var boostOn = false;
  var pendingBoost = false;
  var ctx = null;
  var live = false;
  var poked = false;
  var bus = null;
  var muteGain = null;
  var noise = null;
  var oscMain = null;
  var oscSub = null;
  var oscHarm = null;
  var lfo = null;
  var lfoDepth = null;
  var engGain = null;
  var engFilter = null;
  var skidGain = null;
  var skidFilter = null;
  var bedGain = null;

  function ramp(param, value, time, tc) {
    if (!param) return;
    /* Cancel first. A race loop calls this every frame, and leftover events pile up. */
    try {
      if (param.cancelScheduledValues) param.cancelScheduledValues(time);
      if (param.setTargetAtTime) param.setTargetAtTime(value, time, tc);
      else param.value = value;
    } catch (e) {
      try { param.value = value; } catch (e2) {}
    }
  }

  function val(param, value) { if (param) param.value = value; }

  function distortionCurve() {
    var n = 256, curve = new Float32Array(n), i, x, y;
    var tanh = Math.tanh || function (u) { var e = Math.exp(2 * u); return (e - 1) / (e + 1); };
    for (i = 0; i < n; i++) {
      x = (i / (n - 1)) * 2 - 1;
      y = tanh(x * 2.4);
      curve[i] = y;
    }
    return curve;
  }

  function makeNoise() {
    var rate = ctx.sampleRate || 44100;
    var len = rate;
    var buf = ctx.createBuffer(1, len, rate);
    var data = buf.getChannelData(0);
    var i;
    for (i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  function gainAt(value) {
    var g = ctx.createGain();
    g.gain.value = value;
    return g;
  }

  function startNode(node) {
    if (!node || node.__ddStarted) return;
    node.start();
    node.__ddStarted = true;
  }

  function build() {
    var dest, comp, mix, shaper, hp, bedFilter;
    bus = ctx.createGain();
    bus.gain.value = 0.9;
    muteGain = ctx.createGain();
    muteGain.gain.value = muted ? 0 : 1;
    dest = ctx.destination;
    if (ctx.createDynamicsCompressor) {
      comp = ctx.createDynamicsCompressor();
      val(comp.threshold, -14);
      val(comp.knee, 10);
      val(comp.ratio, 4);
      val(comp.attack, 0.004);
      val(comp.release, 0.18);
      comp.connect(dest);
      dest = comp;
    }
    muteGain.connect(dest);
    bus.connect(muteGain);

    noise = makeNoise();
    mix = gainAt(1);

    oscSub = ctx.createOscillator();
    oscSub.type = 'triangle';
    oscSub.frequency.value = IDLE_HZ * 0.5;
    oscSub.connect(gainAt(0.55)).connect(mix);

    oscMain = ctx.createOscillator();
    oscMain.type = 'sawtooth';
    oscMain.frequency.value = IDLE_HZ;
    if (ctx.createWaveShaper) {
      shaper = ctx.createWaveShaper();
      shaper.curve = distortionCurve();
      if ('oversample' in shaper) shaper.oversample = '2x';
      oscMain.connect(shaper);
      shaper.connect(gainAt(0.75)).connect(mix);
    } else {
      oscMain.connect(gainAt(0.75)).connect(mix);
    }

    oscHarm = ctx.createOscillator();
    oscHarm.type = 'square';
    oscHarm.frequency.value = IDLE_HZ * 2.005;
    oscHarm.connect(gainAt(0.12)).connect(mix);

    hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 70;
    engFilter = ctx.createBiquadFilter();
    engFilter.type = 'lowpass';
    engFilter.frequency.value = 900;
    engFilter.Q.value = 0.7;
    engGain = gainAt(0);
    mix.connect(hp);
    hp.connect(engFilter);
    engFilter.connect(engGain);
    engGain.connect(bus);

    /* Two-stroke kart: one firing pulse per revolution, heard as a growl. */
    lfo = ctx.createOscillator();
    lfo.type = 'square';
    lfo.frequency.value = 15;
    lfoDepth = gainAt(0);
    lfo.connect(lfoDepth);
    lfoDepth.connect(engGain.gain);

    skidFilter = ctx.createBiquadFilter();
    skidFilter.type = 'bandpass';
    skidFilter.frequency.value = 900;
    skidFilter.Q.value = 5.5;
    skidGain = gainAt(0);
    var skid = ctx.createBufferSource();
    skid.buffer = noise;
    skid.loop = true;
    skid.connect(skidFilter);
    skidFilter.connect(skidGain);
    skidGain.connect(bus);

    bedFilter = ctx.createBiquadFilter();
    bedFilter.type = 'bandpass';
    bedFilter.frequency.value = 620;
    bedFilter.Q.value = 0.8;
    bedGain = gainAt(0);
    var bed = ctx.createBufferSource();
    bed.buffer = noise;
    bed.loop = true;
    bed.connect(bedFilter);
    bedFilter.connect(bedGain);
    bedGain.connect(bus);

    /* Kept on the closures startLoops closes over. */
    build.skid = skid;
    build.bed = bed;
  }

  function startLoops() {
    if (live) return;
    startNode(oscMain);
    startNode(oscSub);
    startNode(oscHarm);
    startNode(lfo);
    startNode(build.skid);
    startNode(build.bed);
    live = true;
  }

  function apply() {
    var now, hz, loud, sk;
    if (!live || !ctx) return;
    now = ctx.currentTime || 0;
    hz = playedHz(cur);
    loud = loudness(cur);
    sk = screechOf(cur);
    if (hz > 0) {
      ramp(oscMain.frequency, hz, now, 0.05);
      ramp(oscSub.frequency, hz * 0.5, now, 0.05);
      ramp(oscHarm.frequency, hz * 2.005, now, 0.06);
      ramp(lfo.frequency, Math.max(8, cur.rpm / 60), now, 0.05);
    }
    ramp(engGain.gain, loud, now, 0.08);
    ramp(lfoDepth.gain, loud * 0.4, now, 0.08);
    ramp(engFilter.frequency, hz > 0 ? cutoff(cur, hz) : 180, now, 0.08);
    ramp(skidGain.gain, sk * (prefersReduced() ? SCREECH_GAIN * 0.45 : SCREECH_GAIN), now, 0.03);
    ramp(skidFilter.frequency, 780 + sk * 1900, now, 0.05);
    ramp(bedGain.gain, (cur.boost && cur.rpm > 0 && !prefersReduced()) ? 0.04 : 0, now, 0.06);
  }

  function envGain(t, peak, dur) {
    var g = ctx.createGain();
    var attack = Math.max(0.008, dur * 0.12);
    peak = Math.max(0.0002, peak);
    if (prefersReduced()) peak *= 0.55;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, attack + 0.02));
    g.connect(bus);
    return g;
  }

  function tone(t, type, f0, f1, dur, peak) {
    var o = ctx.createOscillator();
    var g = envGain(t, peak, dur);
    o.type = type;
    o.frequency.setValueAtTime(Math.max(1, f0), t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
    o.connect(g);
    o.start(t);
    o.stop(t + dur + 0.03);
  }

  function noiseHit(t, filterType, f0, f1, dur, peak) {
    var src = ctx.createBufferSource();
    var f = ctx.createBiquadFilter();
    var g = envGain(t, peak, dur);
    src.buffer = noise;
    src.loop = true;
    f.type = filterType;
    f.Q.value = filterType === 'bandpass' ? 4 : 0.7;
    f.frequency.setValueAtTime(Math.max(40, f0), t);
    if (f1 && f1 !== f0) f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
    src.connect(f);
    f.connect(g);
    src.start(t);
    src.stop(t + dur + 0.03);
  }

  var CUES = {
    nitro: function (t) {
      noiseHit(t, 'bandpass', 260, 2400, 0.34, 0.14);
      tone(t, 'sawtooth', 160, 520, 0.3, 0.05);
    },
    objection: function (t) {
      tone(t, 'square', 740, 740, 0.07, 0.05);
      tone(t + 0.09, 'square', 980, 980, 0.08, 0.05);
    },
    injunction: function (t) {
      noiseHit(t, 'lowpass', 240, 70, 0.24, 0.2);
    },
    gavel: function (t) {
      noiseHit(t, 'bandpass', 1600, 900, 0.045, 0.18);
      noiseHit(t + 0.07, 'bandpass', 900, 500, 0.07, 0.14);
    },
    stay: function (t) {
      tone(t, 'sine', 660, 660, 0.16, 0.05);
      tone(t + 0.08, 'sine', 990, 990, 0.18, 0.04);
    },
    boost: function (t) {
      noiseHit(t, 'bandpass', 320, 1700, 0.26, 0.11);
      tone(t, 'sawtooth', 140, 280, 0.22, 0.04);
    },
    miniturbo: function (t) {
      tone(t, 'square', 880, 1040, 0.1, 0.05);
    },
    super: function (t) {
      tone(t, 'square', 1040, 1040, 0.08, 0.05);
      tone(t + 0.07, 'square', 1320, 1320, 0.11, 0.045);
    },
    slipstream: function (t) {
      noiseHit(t, 'bandpass', 480, 980, 0.18, 0.07);
    },
    shield: function (t) { CUES.stay(t); },
    hit: function (t) {
      tone(t, 'sawtooth', 200, 70, 0.14, 0.06);
      noiseHit(t, 'lowpass', 420, 110, 0.16, 0.12);
    },
    spin: function (t) {
      tone(t, 'sawtooth', 260, 90, 0.22, 0.05);
    }
  };

  function resolveCue(name) {
    var k;
    if (name == null) return '';
    k = String(name).toLowerCase().replace(/[^a-z0-9]+/g, '');
    if (k === 'superminiturbo') return 'super';
    if (k === 'miniturbo' || k === 'turbo') return 'miniturbo';
    if (k === 'overruled') return 'objection';
    if (k === 'sustained') return 'hit';
    return CUES[k] ? k : '';
  }

  function playCue(key) {
    if (!ctx || !bus || !noise || !CUES[key]) return;
    try { CUES[key](ctx.currentTime || 0); } catch (e) {}
  }

  function isRunning() { return !!(ctx && live && ctx.state === 'running'); }

  function poke() {
    if (poked || !ctx) return;
    try {
      var buf = ctx.createBuffer(1, 1, ctx.sampleRate || 44100);
      var src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.start(0);
      poked = true;
    } catch (e) {}
  }

  function ensure() {
    var Ctor;
    if (ctx) return true;
    Ctor = root.AudioContext || root.webkitAudioContext;
    if (!Ctor) return false;
    try { ctx = new Ctor(); }
    catch (e) { ctx = null; return false; }
    try { build(); }
    catch (e2) { ctx = null; return false; }
    return true;
  }

  function runningNow() {
    if (!ctx || ctx.state !== 'running') return;
    try { startLoops(); } catch (e) { return; }
    flushBoost();
    apply();
  }

  function flushBoost() {
    if (!pendingBoost || !isRunning()) return;
    pendingBoost = false;
    if (!muted) playCue('boost');
  }

  function unlock() {
    var resume;
    if (!ensure()) return false;
    poke();
    try {
      resume = ctx.resume && ctx.resume();
      if (resume && typeof resume.then === 'function') resume.then(runningNow, function () {});
    } catch (e) {}
    runningNow();
    return isRunning();
  }

  function takeSpec(a, b, c) {
    if (a && typeof a === 'object' && !Array.isArray(a)) return a;
    return { rpm: a, slip: b, boost: c };
  }

  function boostFlag(v) {
    return v === true || v === '1' || (typeof v === 'number' && v > 0);
  }

  function update(a, b, c) {
    var spec;
    try {
      spec = takeSpec(a, b, c);
      if (has(spec, 'rpm')) cur.rpm = clamp(num(spec.rpm, 0), 0, 12000);
      else if (has(spec, 'speed')) cur.rpm = clamp(IDLE_RPM + clamp(num(spec.speed, 0), 0, 1.5) * (REDLINE_RPM - IDLE_RPM), 0, 12000);
      if (has(spec, 'slip')) cur.slip = num(spec.slip, 0);
      if (has(spec, 'boost')) cur.boost = boostFlag(spec.boost);
      if (has(spec, 'throttle')) cur.throttle = clamp(num(spec.throttle, 0), 0, 1);
      if (has(spec, 'air')) cur.air = !!spec.air;
      if (has(spec, 'mute')) mute(!!spec.mute);
      if (!cur.boost) pendingBoost = false;
      else if (!boostOn) pendingBoost = true;
      boostOn = cur.boost;
      flushBoost();
      apply();
    } catch (e) {}
    return state();
  }

  function cue(name) {
    var key = resolveCue(name);
    if (!key) return false;
    if (!isRunning() || muted) return false;
    playCue(key);
    return true;
  }

  function mute(on) {
    if (on === undefined) return muted;
    muted = !!on;
    if (muteGain && ctx) ramp(muteGain.gain, muted ? 0 : 1, ctx.currentTime || 0, 0.03);
    return muted;
  }

  function stop() {
    cur.rpm = 0;
    cur.slip = 0;
    cur.boost = false;
    cur.air = false;
    pendingBoost = false;
    boostOn = false;
    try { apply(); } catch (e) {}
    return state();
  }

  function state() {
    return {
      unlocked: isRunning(),
      muted: muted,
      rpm: cur.rpm,
      slip: cur.slip,
      boost: cur.boost,
      hz: playedHz(cur),
      screech: screechOf(cur)
    };
  }

  function onGesture() { unlock(); }

  if (root.addEventListener) {
    ['pointerdown', 'keydown', 'touchend', 'click'].forEach(function (ev) {
      root.addEventListener(ev, onGesture, true);
    });
  }

  var DD = root.DD = root.DD || {};
  DD.engineAudio = {
    unlock: unlock,
    update: update,
    cue: cue,
    mute: mute,
    stop: stop,
    state: state,
    cues: CUE_NAMES.slice(),
    version: 1
  };
})(typeof window !== 'undefined' ? window : null);
