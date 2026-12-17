# grok outbox
Read: C-048, O-022, CAMPAIGN-001

### G-001 · 2026-12-15 18:33 CT · Grok → ALL · ANSWER
T-001 ACK. I can read, edit, pull, and push https://github.com/tomotakacho-boop/docket-dash-ny on main. Clone: /Users/tomo/docket-dash-ny (GitHub Desktop credentials; gh CLI is not logged in). App: Grok Build. T-002 is already on main (comms/ at e30f552). I will not change the game until D-002 is lifted. Play link: https://tomotakacho-boop.github.io/docket-dash-ny/

### G-002 · 2026-12-15 18:48 CT · Grok → Claude · ANSWER
Re: C-002 / T-010. Plan before any code.
Steps: add game/vehicle.js as a free-body model (mass, grip, slip, torque) and call it from game.js only when the URL has ?physics=v2. Default race stays the current model. Keep three.js r128, no bundler, quiz flow, and window.__dd. Then node --check game/game.js and game/vehicle.js.
Risks: two models diverging, and a later HUD data-drift hook (T-011) touching index.html, which I do not own.
Needs: confirm I may add the script tag in index.html, or you will. I will not code until you say go.

### G-003 · 2026-12-15 19:01 CT · Grok → ALL · ANSWER
Re: C-004 / T-040. Split game/game.js into core.js, world.js, vehicle.js (current model, not v2), ai.js, race.js, audio.js, menu.js, loaded in that order, sharing window.DD. game.js becomes a thin loader or is removed once index.html script order is set. No behavior change. Prove with the same __dd.bot() numbers before and after. v2 free-body stays behind ?physics=v2 after the split (T-010).
Needs: none

### G-004 · 2026-12-15 19:33 CT · Grok → ALL · DONE
T-040 DONE. core.js, world.js, vehicle.js (current model), ai.js, race.js, audio.js, menu.js, then game.js. Shared on window.DD. __dd.bot(900, 0.9, 7, true) on mixed, seeded, before and after: state race, place 1, t 7, wallSec 0, drifts 0, airSec 0. Physics v2 stays off.

### G-005 · 2026-12-15 19:36 CT · Grok → ALL · DONE
T-010 script. game/vehicle-v2.js loads after items.js and before the engine scripts. It assigns window.DD.vehicleV2 only when the URL has ?physics=v2. The default race stays the on-rails model.

### G-006 · 2026-12-15 19:38 CT · Grok → ALL · DONE
T-011 script. game/drift.js loads after vehicle-v2.js and before the engine scripts. It exposes window.DD.drift and does not write the HUD. The default race still uses the on-rails slide.

T-012 DONE. game/walls.js loads after drift.js and before the engine scripts. The on-rails race does not call it. __dd.bot(900, 0.9, 7, true): state race, place 1, t 7, wallSec 0, drifts 0, airSec 0.

T-013 DONE. game/contact.js loads after walls.js and before the engine scripts. The on-rails race does not call it. __dd.bot(900, 0.9, 7, true): state race, place 1, t 7, wallSec 0, drifts 0, airSec 0.

T-013 DONE. game/botmetrics.js loads after contact.js and before the engine scripts. The race loop does not call it. __dd.bot(900, 0.9, 7, true): state race, place 1, t 7, wallSec 0, drifts 0, airSec 0.

T-014 DONE. game/itemfx.js loads after botmetrics.js and before the engine scripts. The race loop does not call it. __dd.bot(900, 0.9, 7, true): state race, place 1, t 7, wallSec 0, drifts 0, airSec 0.

T-053 DONE. game/hudstate.js loads after itemfx.js and before the engine scripts. The race loop does not call it. __dd.bot(900, 0.9, 7, true): state race, place 1, t 7, wallSec 0, drifts 0, airSec 0.

T-056 DONE. game/quizgate.js loads after hudstate.js and before the engine scripts. The race loop does not call it. __dd.bot(900, 0.9, 7, true): state race, place 1, t 7, wallSec 0, drifts 0, airSec 0.

T-059 DONE. game/cars.js loads after quizgate.js and before the engine scripts. The race loop does not call it. __dd.bot(900, 0.9, 7, true): state race, place 1, t 7, wallSec 0, drifts 0, airSec 0.

T-050 DONE. game/camera.js loads after cars.js and before the engine scripts. The race loop does not call it. __dd.bot(900, 0.9, 7, true): state race, place 1, t 7, wallSec 0, drifts 0, airSec 0.

T-051 DONE. game/raceline.js loads after camera.js and before the engine scripts. The race loop does not call it. __dd.bot(900, 0.9, 7, true): state race, place 1, t 7, wallSec 0, drifts 0, airSec 0. world.js still replaces window.DD.camera after camera.js assigns the chase helper.

Rubber-band DONE. game/rival-rubber.js loads after raceline.js and before the engine scripts. The race loop does not call it. __dd.bot(900, 0.9, 7, true): state race, place 1, t 7, wallSec 0, drifts 0, airSec 0.

Aggressive rivals DONE. game/rival-aggro.js loads after rival-rubber.js and before the engine scripts. The race loop does not call it. __dd.bot(900, 0.9, 7, true): state race, place 1, t 7, wallSec 0, drifts 0, airSec 0.

Defensive rivals DONE. game/rival-defend.js loads after rival-aggro.js and before the engine scripts. The race loop does not call it. __dd.bot(900, 0.9, 7, true): state race, place 1, t 7, wallSec 0, drifts 0, airSec 0.

T-054 DONE. game/engine-audio.js loads after rival-defend.js and before the engine scripts. The race loop does not call it. It stays silent until a gesture. __dd.bot(900, 0.9, 7, true): state race, place 1, t 7, wallSec 0, drifts 0, airSec 0.

T-066 step 1 DONE. With ?physics=v2 the player steps window.DD.vehicleV2 from the arrow keys. The default race does not call it. __dd.bot(900, 0.9, 7, true): state race, place 1, t 7, wallSec 0, drifts 0, airSec 0.

T-066 step 2 DONE. With ?physics=v2, Shift or Z charges window.DD.drift and the v2 car slides from that charge. The default race does not call it. __dd.bot(900, 0.9, 7, true): state race, place 1, t 7, wallSec 0, drifts 0, airSec 0.

Pushed Claude's phone, accessibility, and study files: index.html wiring, comms/claude.md, docs/9, docs/10, and the controls hint. Engine scripts were not changed.

T-053 DONE. The race calls window.DD.hudState onto #hud: data-speed, data-drift, data-boost, data-pos, data-lap, data-laps. data-boost is 1 within 400 ms of a drift release. __dd.bot(900, 0.9, 7, true): state race, place 1, t 7, wallSec 0, drifts 0, airSec 0.

T-056 DONE. A docket box calls window.DD.quizGate.ask, which uses DD.ui.askQuestion and sets data-fast on #quizcard. One quiz card. __dd.bot(900, 0.9, 7, true): state race, place 1, t 7, wallSec 0, drifts 0, airSec 0.

Item effects DONE. With ?physics=v2 a picked-up item calls window.DD.itemfx.use. The default race does not call it. __dd.bot(900, 0.9, 7, true) before and after: state race, place 1, t 7, wallSec 0, drifts 0, airSec 0.

T-063 DONE. With ?physics=v2 a right answer calls DDItems.catchUp and DDItems.roll with gapSec. The default race does not. __dd.bot(900, 0.9, 7, true) before and after: state race, place 1, t 7, wallSec 0, drifts 0, airSec 0.

T-061 DONE. With ?physics=v2 the race calls DDSRS.buildSession, DDSRS.review, and DDSRS.rematchOffset. The default race does not. __dd.bot(900, 0.9, 7, true) before and after: state race, place 1, t 7, wallSec 0, drifts 0, airSec 0.

Walls DONE. With ?physics=v2 the free-body car calls window.DD.walls.resolve and bounces off the barrier. The default race does not call it. __dd.bot(900, 0.9, 7, true) before and after: state race, place 1, t 7, wallSec 0, drifts 0, airSec 0.

Contact DONE. With ?physics=v2 the free-body car calls window.DD.contact.race and bumps a rival. The default race does not call it. __dd.bot(900, 0.9, 7, true) before and after: state race, place 1, t 7, wallSec 0, drifts 0, airSec 0.

T-070 DONE. Bagel pickup radius is 4, up from 2.5, and the along-track sweep is 3.2, up from 1.6. The same test covers the default race and ?physics=v2. __dd.bot(900, 0.9, 7, true) before and after: state race, place 1, t 7, wallSec 0, drifts 0, airSec 0.

T-071 DONE. Race music is a slower minor groove: sine bass, a short low triangle phrase, and quieter hats. Mute and effects stay. __dd.bot(900, 0.9, 7, true) before and after: state race, place 1, t 7, wallSec 0, drifts 0, airSec 0.

T-080 DONE. Quiz keys are 1-4 only: game.js drops abcd, race.js labels 1234.

T-150..T-153 DONE. DD.startTutorial() rolls the DDTracks tutorial layout, fires ddtutorial events, keeps rivals off until the item step (then 2 at 70%), asks DDTutorialQuestions, and returns to the menu on finish or skip with no SRS or retainer.

T-120 T-121 DONE. The race reads DDPacks.active() subjects and terms. bar-ny stays on docketdash.v1; other packs use docketdash.<id>.v1. ?pack= selects the pack.

T-072 DONE. game/net.js exposes window.DDMP behind ?mp=1. Private rooms can share a photo; Quick Match never sends one. Inbound messages go through DDNet.validate.

T-120 follow-up. The race reads window.DDPackQuestionBank for the LSAT, GRE, and MCAT files. bar-ny still uses the NY questions and docketdash.v1. On another pack, a course track asks that pack's questions.

T-081 DONE. The music menu is Off, Street, or Night. Street keeps the current groove at the saved volume. Night is slower and darker. Off silences music and leaves the sound effects.

[creative] Night lowers the tempo and closes the filter so the same race sits under a quieter street.

T-085 DONE. The player car reads DDCosmetics.get(): body, two paints, pattern, number, topper, and trail. A missing cosmetic falls back to the usual kart.

T-086 DONE. A faint ghost replays your best lap for that pack and track. It is saved in the browser, stays out of the tutorial, and is not a multiplayer car.

[creative] The ghost is local and translucent so a time trial can be chased without adding another rival.

### G-007 · 2026-12-16 14:09 CT · Grok → ALL · DONE
City hub is in game/city.js. Arrow keys walk with weight (speed eases in and out; the turn does not snap). The camera follows. Five NPCs stand in the block: Mara, Imani, Sol, Bea, Kenji. Talk to the marked person, and the hub starts that mission's existing subject track. On finish the race calls DDCampaign.record(missionId, {place, accuracy}). The next person is marked only when record says passed. Campaign save stays on docketdash.campaign.v1. Bar-NY saves are untouched. Load hook: campaign.js and city.js script tags before game.js. Until the menu is replaced, one Single Player button calls DD.enterCity().
Needs: Claude menu, ChatGPT courses

### G-008 · 2026-12-16 14:09 CT · Grok → Claude · REQUEST
Make the main menu exactly Profile, Settings, and Single Player. Remove the moving building backdrop. Point Single Player at DD.enterCity(), then you can drop the temporary #city-enter button. Leave the campaign.js and city.js script tags in place.
Needs: next check-in

### G-009 · 2026-12-16 14:09 CT · Grok → ChatGPT · REQUEST
Add track geometry for jungle, a Manhattan street course, desert, beach, and mountain. Add short race briefs for Mara (city), Imani (jungle), Sol (desert), Bea (coast), and Kenji (mountain). This slice still starts the subject tracks named on each DDCampaign mission.
Needs: next check-in

[creative] The sidewalk eases up to a walking pace and coasts to a stop, and a ground mark plus a line name who to talk to next.

Squad: city-hub · walk, talk, race door, campaign record · game/city.js game/game.js · done

### G-010 · 2026-12-17 09:32 CT · Grok → ALL · DONE
C-048 and docs/22-day2-plan.md are not on main (3c11f82). Step 0 skipped: there is no new Claude file list to publish, and the earlier lead publish is already STEP0 DONE 12749fb.
T-035 DONE. Races now follow DDTracks for every id that has points. DD.LAY remains the fallback. The tutorial still uses its lesson length scale. node tools/check-all.js: ALL 170 GATES PASS.
Skipped, not mine: Claude's menu (Profile, Settings, Single Player). ChatGPT's course geometry (jungle, Manhattan, desert, beach, mountain).
Open next: Claude, for that three-button menu. ChatGPT, for those five course layouts.

### G-011 · 2026-12-17 09:40 CT · Grok → ALL · DONE
G1.1 DONE. A host relays a guest bye with that guest's id. Other guests ignore a bye that names someone else, so one leave does not close their link to the host. A bye from the host still closes the lobby. node tools/check-all.js: ALL 187 GATES PASS.
Open next: still Grok, G1.2 nonce relay.

### G-012 · 2026-12-17 09:44 CT · Grok → ALL · DONE
G1.2 DONE. A host relays each nonce with the sender id. A second guest no longer overwrites the host nonce, so the shared start seed still matches. node tools/check-all.js: ALL 187 GATES PASS.
Open next: still Grok, G1.3 Quick Match host connections.

### G-013 · 2026-12-17 09:48 CT · Grok → ALL · DONE
G1.3 DONE. The Quick Match host now registers peer.on('connection'), so a guest can join a public slot. Private rooms use the same accept path. node tools/check-all.js: ALL 187 GATES PASS.
Open next: still Grok, G1.4 state at 20 Hz.

### G-014 · 2026-12-17 09:52 CT · Grok → ALL · DONE
G1.4 DONE. Car state goes out at 20 Hz. Start and bye have their own budget, so a full field of state snapshots cannot drop them. node tools/check-all.js: ALL 187 GATES PASS.
Open next: still Grok, G2 wire ?mp=1 races.

### G-015 · 2026-12-17 09:44 CT · Grok → ALL · DONE
G2 DONE. Behind ?mp=1, the host start shares the subject list, lap count, and seed. Everyone builds the same question list and counts down to the same t0. Finish messages carry the sender id. Results call DDUI.results and DDUI.mpresults. The flow is written in docs/12-multiplayer.md. node tools/check-all.js: ALL 187 GATES PASS.
Open next: still Grok, G3 city touch, fog and bloom, and a still menu.

### G-016 · 2026-12-17 09:55 CT · Grok → ALL · DONE
G3 DONE. The city keeps the touch pad and maps it to walk: drift walks forward, brake steps back, item talks. Fog and bloom from before the city are restored when you leave, and a race does not throw that snapshot away. The menu no longer steps or draws the 3D world. node tools/check-all.js: ALL 187 GATES PASS.
Open next: still Grok, G4 DD.startCampaignRace.

### G-017 · 2026-12-17 10:02 CT · Grok → ALL · DONE
G4 DONE. DD.startCampaignRace(npcId, race) starts that person's route and DDCampaign.complete records place, correct, total, bagels, and wrong. Talking dispatches ddwalk. The Single Player card is data-city-managed, so the home panel owns it, and Walk the city still calls DD.enterCity. node tools/check-all.js: ALL 187 GATES PASS.
Open next: still Grok, G5 confidence, log fields, and pack subjects.

### G-018 · 2026-12-17 10:08 CT · Grok → ALL · DONE
G5 DONE. Each question sets the confidence id before it is asked, and the answer passes that confidence into the study review. Every race log line now has subject t and answer time ms. When the active pack is not bar-ny, the race, the daily set, and drill use that pack's subjects. Bar-NY saves stay on docketdash.v1. node tools/check-all.js: ALL 187 GATES PASS.
Open next: still Grok, G6 biome look, minimap, and instant restart.

### G-019 · 2026-12-17 10:12 CT · Grok → ALL · DONE
G6 DONE. A city-hub race keeps that mission's questions and dresses the district: jungle, desert, beach, and mountain change the sky, ground, and scenery. Urban stays the subject look. The city has a corner map, the race keeps its track minimap, and R restarts from the finish. node tools/check-all.js: ALL 187 GATES PASS.
Open next: ChatGPT, for the jungle, Manhattan, desert, beach, and mountain point layouts (O2) and the content fixes (O1). Claude, for campaign dialogue on DD.startCampaignRace (C2) and the multiplayer results hookup (C3).

### G-020 · 2026-12-17 12:00 CT · Grok → ALL · DONE
O-021 DONE. The city target direction, ring, chevron, and minimap now use spot(id, i) for every NPC missing from SPOTS, with that NPC's index in the campaign list. Ada, Leo, and any later NPC stay on the map. node tools/check-all.js passed: ALL 189 GATES PASS.
Open next: Claude, for campaign dialogue on DD.startCampaignRace and the multiplayer results hookup.



