/* Docket Dash audio. Effects and music. */
'use strict';
window.DD = window.DD || {};
var DD = window.DD;
if (!DD.noGl) {
DD.ac = null;
DD.audio = function audio() { try { if (!DD.ac) DD.ac = new (window.AudioContext || window.webkitAudioContext)(); if (DD.ac.state !== 'running') { DD.unlock(); const pr = DD.ac.resume(); if (pr && pr.catch) pr.catch(() => {}); } } catch (e) {} }
DD.unlockEl = null;
DD.unlock = function unlock() {
  try {
    if (!DD.unlockEl) { const n = 2205, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf), w = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); }; w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 22050, true); v.setUint32(28, 44100, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true); DD.unlockEl = new Audio(URL.createObjectURL(new Blob([buf], {type:'audio/wav'}))); DD.unlockEl.setAttribute('playsinline', ''); }
    const pr = DD.unlockEl.play(); if (pr && pr.catch) pr.catch(() => {});
  } catch (e) {}
}
DD.soundLabel = function soundLabel() { const b = DD.$('#snd'); if (!b) return; b.textContent = DD.save.mute ? 'Sound off' : !DD.ac ? 'Sound unavailable' : DD.ac.state === 'running' ? 'Sound on' : 'Tap for sound'; }
for (const ev of ['click', 'pointerup', 'keydown', 'touchend']) window.addEventListener(ev, () => { if (DD.ac && DD.ac.state !== 'running') { DD.unlock(); const pr = DD.ac.resume(); if (pr && pr.then) pr.then(DD.soundLabel, DD.soundLabel); } }, true);
setInterval(DD.soundLabel, 1000);
DD.beep = function beep(f, dur, type) {
  if (!DD.ac || DD.save.mute) return;
  try { const o = DD.ac.createOscillator(), g = DD.ac.createGain(); o.type = type || 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.07, DD.ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, DD.ac.currentTime + dur); o.connect(g).connect(DD.ac.destination); o.start(); o.stop(DD.ac.currentTime + dur); } catch (e) {}
}
DD.Music = (() => {
  const CH = {maj:{C:[48, 52, 55], Am:[45, 48, 52], F:[41, 45, 48], G:[43, 47, 50], Em:[40, 43, 47]}, min:{C:[48, 51, 55], Am:[44, 48, 51], F:[41, 44, 48], G:[43, 46, 50], Em:[39, 43, 46]}};
  const PROG = ['C', 'Am', 'F', 'G', 'C', 'Am', 'F', 'G', 'F', 'G', 'Em', 'Am', 'F', 'G', 'C', 'G'];
  const A1 = [[0, 76, 2], [2, 79, 2], [4, 84, 3], [8, 79, 2], [10, 76, 2], [12, 74, 2], [14, 76, 2]], A2 = [[0, 72, 3], [4, 69, 2], [6, 72, 2], [8, 76, 4], [12, 74, 2], [14, 72, 2]], A3 = [[0, 77, 2], [2, 81, 2], [4, 84, 3], [8, 81, 2], [10, 77, 2], [12, 76, 2], [14, 77, 2]];
  const MEL = [A1, A2, A3, [[0, 79, 3], [4, 74, 2], [6, 79, 2], [8, 83, 4], [12, 81, 2], [14, 79, 2]], A1, A2, A3, [[0, 79, 2], [2, 81, 2], [4, 83, 2], [6, 86, 2], [8, 84, 6]],
    [[0, 81, 4], [4, 77, 2], [6, 81, 2], [8, 84, 4], [12, 81, 4]], [[0, 83, 4], [4, 79, 2], [6, 83, 2], [8, 86, 4], [12, 83, 4]], [[0, 79, 2], [2, 76, 2], [4, 79, 2], [6, 83, 2], [8, 88, 4], [12, 86, 2], [14, 83, 2]], [[0, 84, 6], [8, 81, 2], [10, 84, 2], [12, 88, 4]],
    [[0, 89, 2], [2, 88, 2], [4, 84, 2], [6, 81, 2], [8, 84, 4], [12, 81, 2], [14, 77, 2]], [[0, 86, 2], [2, 83, 2], [4, 79, 2], [6, 83, 2], [8, 86, 4], [12, 88, 2], [14, 86, 2]], [[0, 84, 8], [8, 79, 2], [10, 84, 2], [12, 88, 4]], [[0, 86, 4], [4, 83, 4], [8, 79, 2], [10, 81, 2], [12, 83, 2], [14, 86, 2]]];
  const CFG = {civpro:[150, 'maj', 0, 'square'], conlaw:[144, 'maj', -2, 'square'], contracts:[156, 'maj', 2, 'square'], crim:[132, 'min', 0, 'sawtooth'], evidence:[138, 'maj', 5, 'triangle'], property:[146, 'maj', -3, 'triangle'], torts:[152, 'maj', 3, 'square'], ny:[140, 'min', 2, 'sawtooth'], mixed:[150, 'maj', 0, 'square']};
  let timer = null, step = 0, nextT = 0, out = null, bus = null, filt = null, soft = null, noise = null, eng = null, engG = null, bpm = 150, mode = 'maj', tr = 0, wave = 'square', fast = 1;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function setup() {
    if (out) return; out = DD.ac.createGain(); out.gain.value = DD.save.mute ? 0 : .8; out.connect(DD.ac.destination);
    filt = DD.ac.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 14000; filt.connect(out); bus = DD.ac.createGain(); bus.connect(filt);
    soft = DD.ac.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 2600; soft.connect(bus);
    const len = DD.ac.sampleRate * .5; noise = DD.ac.createBuffer(1, len, DD.ac.sampleRate); const ch = noise.getChannelData(0); for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    eng = DD.ac.createOscillator(); eng.type = 'sawtooth'; eng.frequency.value = 50; const ef = DD.ac.createBiquadFilter(); ef.type = 'lowpass'; ef.frequency.value = 420; engG = DD.ac.createGain(); engG.gain.value = 0; eng.connect(ef).connect(engG).connect(out); eng.start();
  }
  function tone(t, m, len, type, vol, dest) { const o = DD.ac.createOscillator(), g = DD.ac.createGain(); o.type = type; o.frequency.value = hz(m); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.setValueAtTime(vol, t + len * .6); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(dest); o.start(t); o.stop(t + len + .03); }
  function hit(t, type, freq, vol, len) { const n = DD.ac.createBufferSource(), f = DD.ac.createBiquadFilter(), g = DD.ac.createGain(); n.buffer = noise; f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); n.connect(f).connect(g).connect(bus); n.start(t); n.stop(t + len + .02); }
  function kick(t) { const o = DD.ac.createOscillator(), g = DD.ac.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + .12); g.gain.setValueAtTime(.5, t); g.gain.exponentialRampToValueAtTime(.0001, t + .17); o.connect(g).connect(bus); o.start(t); o.stop(t + .2); }
  function play(st, t) {
    const bar = Math.floor(st / 16) % 16, s = st % 16, sd = 60 / (bpm * fast) / 4, ch = CH[mode][PROG[bar]];
    if (s % 8 === 0 || (bar % 4 === 3 && s === 14)) kick(t);
    if (s % 8 === 4) hit(t, 'bandpass', 1900, .22, .13);
    if (s % 2 === 0) hit(t, 'highpass', 7500, s % 4 === 2 ? .07 : .04, s % 4 === 2 ? .09 : .035);
    if (bar % 8 === 7 && s >= 12) hit(t, 'bandpass', 900 + s * 120, .16, .09);
    if (s % 2 === 0) tone(t, ch[0] - 12 + tr + (s % 4 === 2 ? 12 : 0) + (s === 12 ? 7 : 0), sd * 1.8, 'triangle', .2, bus);
    if (s % 4 === 2) for (const n of ch) tone(t, n + 12 + tr, sd * 1.3, 'square', .028, soft);
    for (const n of MEL[bar]) if (n[0] === s) { let m = n[1]; if (mode === 'min' && [4, 9, 11].includes(m % 12)) m--; tone(t, m + tr - 12, n[2] * sd * .95, wave, .075, soft); if (bar >= 8) tone(t, m + tr, n[2] * sd * .6, 'triangle', .03, soft); }
  }
  function tick() { if (!DD.ac || DD.ac.state !== 'running') return; if (nextT < DD.ac.currentTime) nextT = DD.ac.currentTime + .05; while (nextT < DD.ac.currentTime + .16) { play(step, nextT); nextT += 60 / (bpm * fast) / 4; step = (step + 1) % 256; } }
  return {
    start(id) { if (!DD.ac) return; setup(); const c = CFG[id] || CFG.mixed; bpm = c[0]; mode = c[1]; tr = c[2]; wave = c[3]; fast = 1; step = 0; nextT = DD.ac.currentTime + .15; clearInterval(timer); timer = setInterval(tick, 25); this.duck(false); },
    stop() { clearInterval(timer); timer = null; if (engG) engG.gain.setTargetAtTime(0, DD.ac.currentTime, .1); },
    duck(on) { if (!out) return; filt.frequency.setTargetAtTime(on ? 520 : 14000, DD.ac.currentTime, .12); bus.gain.setTargetAtTime(on ? .5 : 1, DD.ac.currentTime, .12); if (on) engG.gain.setTargetAtTime(0, DD.ac.currentTime, .1); },
    faster() { fast = 1.1; },
    mute() { if (out) out.gain.setTargetAtTime(DD.save.mute ? 0 : .8, DD.ac.currentTime, .05); },
    engine(sp, on) { if (!engG) return; eng.frequency.setTargetAtTime(48 + sp * 105, DD.ac.currentTime, .08); engG.gain.setTargetAtTime(on ? .035 + sp * .03 : 0, DD.ac.currentTime, .1); }
  };
})();
DD.save.mute = false;
DD.setCC(DD.save.cc || 100);
DD.toggleSound = function toggleSound() { DD.save.mute = !DD.save.mute; DD.persist(); DD.audio(); DD.Music.mute(); DD.soundLabel(); }
}
