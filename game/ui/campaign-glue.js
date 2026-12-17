/* Campaign glue (owner: Claude): connects story map, dialogue and the engine's race hook.
   Engine contract (docs/19): DD.startCampaignRace(npcId, raceSpec) runs a race and calls DDCampaign.complete(npcId, result).
   Until the engine ships that, Race! says so instead of failing. */
(function (root) {
  'use strict';
  var DDUI = root.DDUI = root.DDUI || {};
  var pending = null, wrapped = false;

  function say(text) { try { if (DDUI.hub && root.document) { var s = root.document.getElementById('dh-status'); if (s) s.textContent = text; } } catch (e) {} }

  function wrapComplete() {
    var C = root.DDCampaign;
    if (wrapped || !C || typeof C.complete !== 'function') return;
    var orig = C.complete; wrapped = true;
    C.complete = function (npcId, result) {
      var out = orig.apply(C, arguments);
      pending = { npc: npcId, outcome: out };   /* shown when the player is back at the menu */
      return out;
    };
  }

  /* city.js has no public start function. It records any race run while DD.cityRace is set and DD.cityMission names a mission
     (DD.finish hook -> DDCampaign.record), so we set those flags and call DD.startRace like city.js's own startMission does. */
  function trackFor(id) { var L = root.DD && root.DD.TRACKS || []; for (var i = 0; i < L.length; i++) if (L[i] && L[i].id === id) return L[i]; return null; }
  function cityStart(npcId, race) {
    try {
      var DD = root.DD, C = root.DDCampaign;
      if (!DD || !C || typeof DD.startRace !== 'function' || typeof DD._cityStart !== 'function' || typeof C.getMission !== 'function') return false;
      var mid = race && race.mission, m = mid && C.getMission(mid), track = m && trackFor(m.track);
      if (!m || !track || !C.isUnlocked(mid)) return false;
      DD.cityMission = mid; DD.cityRace = true; DD.cityRecorded = false; DD.cityOutcome = null;
      DD.startRace(track, false);
      watchCity(npcId);
      return true;
    } catch (e) { try { root.DD.cityRace = false; root.DD.cityMission = null; } catch (x) {} return false; }
  }
  /* when the race is recorded, show the person's reaction at the menu instead of dropping into the city */
  function watchCity(npcId) {
    var DD = root.DD, tries = 0;
    var t = root.setInterval ? root.setInterval(function () {
      try {
        tries++;
        if (DD.cityRecorded && DD.cityOutcome) {
          var rec = DD.cityOutcome, C = root.DDCampaign;
          pending = { npc: npcId, outcome: { passed: !!rec.passed, stars: rec.stars || 0, unlocked: [], next: C && C.nextHint ? C.nextHint() : null } };
          DD.cityRace = false; DD.cityMission = null; root.clearInterval(t);
        } else if (tries > 7200 || DD.state === 'menu' || DD.state === 'city') { if (!DD.cityRecorded) { DD.cityRace = false; DD.cityMission = null; } root.clearInterval(t); }
      } catch (e) { try { root.clearInterval(t); } catch (x) {} }
    }, 250) : null;
  }

  function startRace(npcId, race) {
    try { if (DDUI.dialogue && DDUI.dialogue.close) DDUI.dialogue.close(); } catch (e) {}
    try { if (DDUI.hub && DDUI.hub.close) DDUI.hub.close(); } catch (e) {}
    wrapComplete();
    var DD = root.DD;
    if (DD && typeof DD.startCampaignRace === 'function') { try { DD.startCampaignRace(npcId, race); return; } catch (e) {} }
    if (cityStart(npcId, race)) return;
    say('Campaign races arrive with the next engine update.');
    try { if (DDUI.hub && DDUI.hub.open) DDUI.hub.open('Campaign', function (h) { var p = root.document.createElement('p'); p.textContent = 'The race engine for campaign missions is not connected yet. Quick Race still works.'; h.appendChild(p); }); } catch (e) {}
  }

  function talk(npcId) {
    wrapComplete();
    var DD = root.DD;
    try { if (DDUI.hub && DDUI.hub.close) DDUI.hub.close(); } catch (e) {}
    if (DD && DD.world && typeof DD.world.enterCity === 'function' && DD.walk && DD.walk.on === false) { /* walking city owns the conversation */ }
    if (DDUI.dialogue && DDUI.dialogue.open) DDUI.dialogue.open(npcId, { onRace: startRace });
  }

  /* open the story map on the player's current chapter (compat layer's currentChapter) */
  try {
    if (DDUI.campaign && typeof DDUI.campaign.render === 'function' && !DDUI.campaign._glued) {
      var rend = DDUI.campaign.render; DDUI.campaign._glued = true;
      DDUI.campaign.render = function () {
        var out = rend.apply(this, arguments);
        try { var C = root.DDCampaign; if (out && out.select && C && typeof C.currentChapter === 'function') { var id = C.currentChapter(); if (id) out.select(id); } } catch (e) {}
        return out;
      };
    }
  } catch (e) {}

  DDUI.campaignApi = function () {
    return {
      onTalk: talk,
      onQuickRace: function () { try { if (DDUI.hub && DDUI.hub.close) DDUI.hub.close(); if (DDUI.home && DDUI.home.showSetup) DDUI.home.showSetup(); } catch (e) {} },
      onBack: function () { try { if (DDUI.hub && DDUI.hub.close) DDUI.hub.close(); } catch (e) {} }
    };
  };

  /* walking city: talk events open the dialogue */
  if (root.addEventListener) root.addEventListener('ddwalk', function (e) {
    var d = e && e.detail; if (d && d.type === 'talk' && d.npc) talk(d.npc);
  });

  /* after a campaign race, when the menu is back, show the NPC's reaction */
  if (root.setInterval) root.setInterval(function () {
    try {
      if (!pending || !root.DD || root.DD.state !== 'menu') return;
      var p = pending; pending = null;
      if (DDUI.dialogue && DDUI.dialogue.react) DDUI.dialogue.react(p.npc, p.outcome);
    } catch (e) {}
  }, 500);

  if (typeof module !== 'undefined' && module.exports) module.exports = { _talk: talk };
})(typeof window !== 'undefined' ? window : globalThis);
