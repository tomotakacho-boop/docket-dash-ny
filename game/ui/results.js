/* results.js - decorates #results after the engine fills it. DDUI.results = {decorate(rootEl)} */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var win = typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : {});
  var doc = typeof document !== 'undefined' ? document : null;
  var DDUI = win.DDUI = win.DDUI || {};

  function mk(tag, cls, text) {
    var e = doc.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function q(root, sel) { try { return root.querySelector(sel); } catch (e) { return null; } }
  function qa(root, sel) { try { return Array.prototype.slice.call(root.querySelectorAll(sel)); } catch (e) { return []; } }

  function reduced() {
    try { return !!(win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
  }

  function podium(root) {
    var pod = q(root, '.podium'), place = q(root, '#rplace'), acc = q(root, '#racc');
    if (!pod) return;
    pod.classList.add('dd-podium');
    var m = place ? /\d+/.exec(place.textContent || '') : null;
    pod.setAttribute('data-medal', m ? m[0] : '');
    if (!acc) return;
    var parts = /(\d+)\s*\/\s*(\d+)/.exec(acc.textContent || '');
    var stat = acc.parentNode;
    var ring = q(pod, '.dd-ring');
    if (!parts || !+parts[2]) { if (ring && ring.parentNode) ring.parentNode.removeChild(ring); return; }
    var frac = Math.max(0, Math.min(1, +parts[1] / +parts[2])), pct = Math.round(frac * 100);
    if (!ring) {
      ring = mk('span', 'dd-ring');
      ring.setAttribute('role', 'img');
      var svg = doc.createElementNS ? doc.createElementNS(NS, 'svg') : mk('svg');
      svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('aria-hidden', 'true');
      ['trk', 'val'].forEach(function (c) {
        var ci = doc.createElementNS ? doc.createElementNS(NS, 'circle') : mk('circle');
        ci.setAttribute('class', c); ci.setAttribute('cx', '50'); ci.setAttribute('cy', '50'); ci.setAttribute('r', '42');
        svg.appendChild(ci);
      });
      ring.appendChild(svg);
      ring.appendChild(mk('b', 'pct'));
      ring.appendChild(mk('small', '', 'accuracy'));
      pod.appendChild(ring);
      ring.style.setProperty('--len', String(Math.round(2 * Math.PI * 42)));
    }
    ring.setAttribute('aria-label', 'Accuracy ' + pct + ' percent, ' + parts[1] + ' of ' + parts[2] + ' right first time');
    ring.setAttribute('data-tier', pct >= 80 ? 'high' : pct >= 50 ? 'mid' : 'low');
    ring.classList.add('dd-ringwrap');
    var pb = q(ring, '.pct'); if (pb) pb.textContent = pct + '%';
    if (reduced() || !win.requestAnimationFrame) ring.style.setProperty('--p', String(frac));
    else { ring.style.setProperty('--p', '0'); win.requestAnimationFrame(function () { win.requestAnimationFrame(function () { ring.style.setProperty('--p', String(frac)); }); }); }
    void stat;
  }

  function safeUrl(a) {
    var h = a.getAttribute('href') || '';
    if (/^https:\/\//i.test(h)) { a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener noreferrer'); return true; }
    a.removeAttribute('href'); a.removeAttribute('target'); return false;
  }

  function card(r, idx) {
    if (r.getAttribute('data-dd') === '1') return null;
    var chip = q(r, '.chip'), body = r.children && r.children[1] ? r.children[1] : null;
    var h = body ? q(body, 'h4') : null;
    if (!h) return null;
    var state = chip && chip.classList.contains('miss') ? 'miss' : chip && chip.classList.contains('rec') ? 'rec' : 'ok';
    var src = q(body, '.src'), topic = '';
    if (src) {
      var first = src.firstChild;
      if (first && first.nodeType === 3) {
        var t = first.nodeValue || '', i = t.indexOf(' · ');
        topic = (i >= 0 ? t.slice(0, i) : t).trim();
      }
      qa(src, 'a').forEach(safeUrl);
    }
    r.classList.add('dd-card'); r.setAttribute('data-dd', '1'); r.setAttribute('data-state', state); r.setAttribute('data-topic', topic);
    // move rule text into a span, then add topic chip, without touching engine node identity
    var rule = mk('span', 'dd-rtext', h.textContent);
    h.textContent = '';
    if (topic) h.appendChild(mk('span', 'dd-topic', topic));
    h.appendChild(rule);
    var id = 'ddrule' + idx;
    h.setAttribute('role', 'button'); h.setAttribute('tabindex', '0'); h.setAttribute('aria-expanded', 'false');
    if (chip) h.setAttribute('aria-label', chip.textContent + ': ' + rule.textContent);
    h.id = id;
    function toggle() {
      var open = r.getAttribute('data-open') === '1';
      r.setAttribute('data-open', open ? '0' : '1'); h.setAttribute('aria-expanded', open ? 'false' : 'true');
    }
    h.addEventListener('click', function (e) { if (e.target && e.target.closest && e.target.closest('a')) return; toggle(); });
    h.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); toggle(); }
    });
    r.setAttribute('data-open', state === 'miss' && idx === 0 ? '1' : '0');
    if (r.getAttribute('data-open') === '1') h.setAttribute('aria-expanded', 'true');
    return { state: state, topic: topic };
  }

  function study(root, report, info) {
    var old = q(root, '.dd-study');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var counts = {}, order = [];
    info.forEach(function (c) {
      if (c.state === 'ok') return;
      var t = c.topic || 'General';
      if (!(t in counts)) { counts[t] = 0; order.push(t); }
      counts[t] += c.state === 'miss' ? 2 : 1;
    });
    if (!order.length) return;
    order.sort(function (a, b) { return counts[b] - counts[a]; });
    var sec = mk('section', 'dd-study'); sec.setAttribute('aria-labelledby', 'ddstudyh');
    var h = mk('h2', '', 'Study these next'); h.id = 'ddstudyh'; sec.appendChild(h);
    var ol = mk('ol');
    order.slice(0, 3).forEach(function (t, i) {
      var li = mk('li'), n = mk('span', 'n', String(i + 1)), d = mk('div');
      var rules = info.filter(function (c) { return c.state !== 'ok' && (c.topic || 'General') === t; }).length;
      d.appendChild(mk('span', 't', t));
      d.appendChild(mk('small', '', rules + (rules === 1 ? ' rule' : ' rules') + ' to review'));
      li.appendChild(n); li.appendChild(d); ol.appendChild(li);
    });
    sec.appendChild(ol);
    var host = report.parentNode;
    if (host && host.parentNode) host.parentNode.insertBefore(sec, host);
    else root.appendChild(sec);
  }

  function decorate(root) {
    if (!doc) return;
    root = root || doc.getElementById('results');
    if (!root || !root.querySelector) return;
    try {
      podium(root);
      var report = q(root, '#report');
      if (!report) return;
      var rows = qa(report, '.rep');
      var info = [], k = 0;
      rows.forEach(function (r) {
        var c = card(r, k);
        if (c) k++;
        else c = { state: r.getAttribute('data-state') || 'ok', topic: r.getAttribute('data-topic') || '' };
        info.push(c);
      });
      var h = q(root, '#reph'); if (h && /rules to review/i.test(h.textContent || '') === false && !h.getAttribute('data-dd')) { h.setAttribute('data-dd', '1'); }
      study(root, report, info);
    } catch (e) { /* never break the results screen */ }
  }

  var pending = false;
  function schedule(root) {
    if (pending) return;
    pending = true;
    var run = function () { pending = false; if (!root.classList || !root.classList.contains('hidden')) decorate(root); };
    if (win.setTimeout) win.setTimeout(run, 0); else run();
  }

  function init() {
    if (!doc || typeof MutationObserver === 'undefined') return;
    var root = doc.getElementById('results');
    if (!root) return;
    var mo = new MutationObserver(function () { schedule(root); });
    mo.observe(root, { attributes: true, attributeFilter: ['class'] });
    ['report', 'rplace', 'racc'].forEach(function (id) {
      var n = doc.getElementById(id);
      if (n) mo.observe(n, { childList: true, characterData: true, subtree: id !== 'report' });
    });
    if (!root.classList.contains('hidden')) schedule(root);
  }

  DDUI.results = { decorate: decorate };
  if (doc) { if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init(); }
})();
