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
  if (!DD.ac || DD.save.mute || DD.sfxVol === 0) return;
  try { const o = DD.ac.createOscillator(), g = DD.ac.createGain(); o.type = type || 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.07 * (DD.sfxVol == null ? 1 : DD.sfxVol), DD.ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, DD.ac.currentTime + dur); o.connect(g).connect(DD.ac.destination); o.start(); o.stop(DD.ac.currentTime + dur); } catch (e) {}
}
DD.Music = (() => {
  const CH = {maj:{C:[48, 52, 55], Am:[45, 48, 52], F:[41, 45, 48], G:[43, 47, 50], Em:[40, 43, 47]}, min:{C:[48, 51, 55], Am:[45, 48, 52], Dm:[38, 41, 45], F:[41, 44, 48], G:[43, 46, 50], Em:[40, 43, 47]}};
  const PROG = ['Am', 'Dm', 'Am', 'Em', 'Am', 'Dm', 'F', 'Em', 'Am', 'Dm', 'Am', 'Em', 'Am', 'F', 'Em', 'Am'];
  const PH = [[0, 57, 2], [6, 60, 2], [8, 55, 4], [14, 52, 2]], PH2 = [[0, 60, 2], [4, 58, 2], [8, 55, 6]];
  const MEL = [PH, [], PH2, [], PH, [], PH2, [], PH, [], PH2, [], PH, [], [], PH2];
  const CFG = {civpro:[108, 'min', 0, 'triangle'], conlaw:[104, 'min', -2, 'sine'], contracts:[110, 'min', 0, 'triangle'], crim:[100, 'min', -3, 'sine'], evidence:[106, 'min', -1, 'triangle'], property:[102, 'min', -2, 'sine'], torts:[112, 'min', 0, 'triangle'], ny:[98, 'min', -4, 'sine'], mixed:[108, 'min', 0, 'triangle']};
  let timer = null, step = 0, nextT = 0, out = null, bus = null, filt = null, soft = null, noise = null, eng = null, engG = null, bpm = 150, mode = 'maj', tr = 0, wave = 'square', fast = 1;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function setup() {
    if (out) return; out = DD.ac.createGain(); out.gain.value = DD.save.mute ? 0 : .8; out.connect(DD.ac.destination);
    filt = DD.ac.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 14000; filt.connect(out); bus = DD.ac.createGain(); bus.connect(filt);
    soft = DD.ac.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 1400; soft.connect(bus);
    const len = DD.ac.sampleRate * .5; noise = DD.ac.createBuffer(1, len, DD.ac.sampleRate); const ch = noise.getChannelData(0); for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    eng = DD.ac.createOscillator(); eng.type = 'sawtooth'; eng.frequency.value = 50; const ef = DD.ac.createBiquadFilter(); ef.type = 'lowpass'; ef.frequency.value = 420; engG = DD.ac.createGain(); engG.gain.value = 0; eng.connect(ef).connect(engG).connect(out); eng.start();
  }
  function tone(t, m, len, type, vol, dest) { const o = DD.ac.createOscillator(), g = DD.ac.createGain(); o.type = type; o.frequency.value = hz(m); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.setValueAtTime(vol, t + len * .6); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(dest); o.start(t); o.stop(t + len + .03); }
  function hit(t, type, freq, vol, len) { const n = DD.ac.createBufferSource(), f = DD.ac.createBiquadFilter(), g = DD.ac.createGain(); n.buffer = noise; f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); n.connect(f).connect(g).connect(bus); n.start(t); n.stop(t + len + .02); }
  function kick(t) { const o = DD.ac.createOscillator(), g = DD.ac.createGain(); o.frequency.setValueAtTime(88, t); o.frequency.exponentialRampToValueAtTime(40, t + .06); g.gain.setValueAtTime(.28, t); g.gain.exponentialRampToValueAtTime(.0001, t + .12); o.connect(g).connect(bus); o.start(t); o.stop(t + .14); }
  function play(st, t) {
    const bar = Math.floor(st / 16) % 16, s = st % 16, sd = 60 / (bpm * fast) / 4, ch = CH[mode][PROG[bar]];
    if (s === 0 || s === 8) kick(t);
    if (s === 4 || s === 12) hit(t, 'bandpass', 1100, .07, .08);
    if (s % 4 === 2) hit(t, 'highpass', 4000, .02, .03);
    if (s === 0 || s === 7 || s === 8 || s === 14) tone(t, ch[0] - 12 + tr, sd * 1.7, 'sine', .16, bus);
    if (s === 10) tone(t, ch[2] - 12 + tr, sd * 1.2, 'sine', .1, bus);
    for (const n of MEL[bar]) if (n[0] === s) tone(t, n[1] + tr, n[2] * sd * .9, 'triangle', .035, soft);
  }
  function tick() { if (!DD.ac || DD.ac.state !== 'running') return; if (nextT < DD.ac.currentTime) nextT = DD.ac.currentTime + .05; while (nextT < DD.ac.currentTime + .16) { play(step, nextT); nextT += 60 / (bpm * fast) / 4; step = (step + 1) % 256; } }
  return {
    start(id) { if (!DD.ac) return; setup(); const c = CFG[id] || CFG.mixed; bpm = c[0]; mode = c[1]; tr = c[2]; wave = c[3]; if (DD.musicMode === 'night') { bpm = Math.max(72, bpm - 18); mode = 'min'; } fast = 1; step = 0; nextT = DD.ac.currentTime + .15; clearInterval(timer); if (DD.musicMode !== 'off') timer = setInterval(tick, 25); this.mute(); this.duck(false); },
    stop() { clearInterval(timer); timer = null; if (engG) engG.gain.setTargetAtTime(0, DD.ac.currentTime, .1); },
    duck(on) { if (!out) return; const open = DD.musicMode === 'night' ? 900 : 14000; filt.frequency.setTargetAtTime(on ? 520 : open, DD.ac.currentTime, .12); bus.gain.setTargetAtTime(on ? .5 : 1, DD.ac.currentTime, .12); if (on) engG.gain.setTargetAtTime(0, DD.ac.currentTime, .1); },
    faster() { fast = 1.1; },
    mute() { if (!out || !DD.ac) return; const g = (DD.save.mute || DD.musicMode === 'off') ? 0 : (typeof DD.musicVol === 'number' ? DD.musicVol : .28); out.gain.setTargetAtTime(g, DD.ac.currentTime, .05); },
    engine(sp, on) { if (!engG) return; eng.frequency.setTargetAtTime(48 + sp * 105, DD.ac.currentTime, .08); engG.gain.setTargetAtTime(on ? .035 + sp * .03 : 0, DD.ac.currentTime, .1); }
  };
})();
DD.save.mute = false;
DD.setCC(DD.save.cc || 100);
DD.toggleSound = function toggleSound() { DD.save.mute = !DD.save.mute; DD.persist(); DD.audio(); DD.Music.mute(); DD.soundLabel(); }
}
DD.musicMode = 'street';
DD.musicVol = 0.28;
DD.sfxVol = 1;
DD.applyMusic = function applyMusic(s) {
  if (!s || typeof s !== 'object') return;
  DD.musicMode = s.music === 'night' || s.music === 'off' ? s.music : 'street';
  const mv = typeof s.musicVolume === 'number' ? s.musicVolume : 35;
  DD.musicVol = DD.musicMode === 'off' ? 0 : Math.max(0, Math.min(1, mv / 100)) * 0.8;
  const sv = typeof s.sfxVolume === 'number' ? s.sfxVolume : 80;
  DD.sfxVol = Math.max(0, Math.min(1, sv / 80));
  if (DD.Music && DD.Music.mute) DD.Music.mute();
};
window.addEventListener('ddsettings', (e) => { if (e && e.detail) DD.applyMusic(e.detail); });
setTimeout(() => { try { if (window.DDUI && DDUI.settings && DDUI.settings.get) DD.applyMusic(DDUI.settings.get()); } catch (e) {} }, 0);
