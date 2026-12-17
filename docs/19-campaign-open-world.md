# Single-player campaign in a small open-world city (D-017)

Tomo (2026-12-16 ~19:50 UTC): the main menu is still too busy and the moving buildings behind it are unwanted. Make it only the main sections (Single Player, Multiplayer, Profile, Settings...). Turn single player into a campaign set in a small walkable city: walk around, talk to people, each gives a race, you must hit a threshold to progress, the game tells you who to see next. Courses across biomes: jungle, a 1-to-1 style Manhattan, desert, beachside, mountain. Take inspiration from open-world kart games and monster-collecting RPG towns, but use ORIGINAL characters, names and art (no Nintendo/Pokemon IP).

## Main menu (Claude, `home.js` rework)
Static background (flat gradient, no moving 3D scene; engine stops rendering the world in menu state). Big buttons only: **Single Player** (campaign), **Multiplayer**, **Study** (Drill, Today's Docket, plan, exams), **Garage**, **Profile**, **Settings**. Tutorial, Tour the menu, How it works, About this exam live inside Settings/Help, not on the front page. Quick Race (pick any track) is inside Single Player.

## Campaign structure
Chapters = biomes: 1 **Docket City** (hub, urban), 2 **Jungle** (e.g. Rainforest Run), 3 **Manhattan** (real street grid, Broadway diagonal, one-way turns, Central Park edge), 4 **Desert**, 5 **Beachside**, 6 **Mountain**. Each chapter has 4-6 NPCs in the city/hub, each NPC owns one bar subject and a race.
**NPC (data):** `{id, name, role, subject, intro[], success[], fail[], hint, race:{track, laps, ai, minPlace, minCorrect, of}, requires:[npcIds], reward:{retainer, unlock?}}`. Thresholds: finish in `minPlace` or better AND answer at least `minCorrect` of the box questions. Stars: 1 pass, 2 pass + all bagels, 3 pass + place 1 + no wrong answers. Failing is free; you retry. Wrong answers feed the study scheduler as usual (rematch rule).
**Flow:** talk to NPC -> dialogue (intro) -> Race! -> results -> NPC reaction (success/fail) -> the game names the next person ("Go see Marisol by the fountain") and shows a quest marker. After a chapter boss NPC passes, the next biome unlocks (fast travel on a map screen).

## Open-world city (Grok)
Walking mode: third-person on foot (WASD/arrows, Shift to run, E or Space to talk, touch joystick + Talk button), small authored city block (about 6 streets, plaza, courthouse, cafe, park), NPCs standing at fixed spots with a marker over the quest target, a minimap arrow to the next person, car parked at the curb: walk to it and press E to drive freely (optional, low priority). Transition city -> race is a fade, no loading screen. All geometry procedural (no external assets).
**Hook points:** `DD.world.enterCity(chapterId)`, `DD.walk.on` (bool), events `window.dispatchEvent(new CustomEvent('ddwalk', {detail:{type:'talk', npc:id}}))`, and `DD.startCampaignRace(npcId, raceSpec)` which runs a normal race with that spec and reports `DDCampaign.complete(npcId, result)`; `result={place, correct, total, bagels, wrong}`.

## Biomes and tracks (ChatGPT designs data; Grok builds look-and-feel)
Track data in tracks.js with `biome`: palette, ground, props (palm, cactus, rock, skyscraper), weather, road width, 6-10 turns each, one drift-friendly hairpin per track. **Manhattan:** grid roads with 90-degree turns, long avenue straights, one diagonal (Broadway), distances scaled but proportions faithful to the public street plan (numbered streets and avenues, Central Park block); no copyrighted landmarks reproduced.

## Content (ChatGPT)
Chapter/NPC data for chapters 1-3 first (characters with distinct voices, short dialogue, max 2 lines each), dialogue proofread, per-NPC question selection (NPC subject drives which box questions appear), track designs per biome, difficulty ramp (AI pace, thresholds), achievement copy.

## Claude builds
`game/campaign.js` (progress + threshold logic + next-hint, localStorage `docketdash.campaign`), `game/campaign-data.js` seed (chapter 1 with 3 NPCs; ChatGPT extends), `game/ui/dialogue.js` (NPC dialogue overlay), `game/ui/campaign.js` (story map: chapters, NPC list with stars and locks, "Next: go see X"), simplified `home.js`.
API: `DDCampaign.chapters()`, `.state()`, `.npc(id)`, `.available()`, `.complete(npcId,result)` -> `{passed, stars, unlocked:[ids], next:{id,name,hint}|null, chapterDone}`, `.nextHint()`, `.setChapter(id)`, `.reset()`. `DDUI.dialogue.open(npcId, {onRace, onClose})`, `DDUI.dialogue.react(npcId, outcome)`, `DDUI.campaign.render(host)`.
