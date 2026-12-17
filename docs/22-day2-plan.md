# Day 2 plan (Thu 2026-12-17). Goal: a build Tomo can play-test end to end tonight.

## Definition of done (tonight, ~8 pm CT)
1. Home menu: six big buttons, no moving backdrop. Single Player -> Walk the city -> talk to a person -> race their course -> come back to the city with stars and "who to see next".
2. At least 3 distinct biome tracks race (city, jungle, Manhattan grid); desert/beach/mountain may follow.
3. Two browsers can join one 4-letter code room and race the same seed (?mp=1). Quick Match may slip.
4. City walkable on a phone (touch pad). Quiz keys 1-4 everywhere.
5. Every review finding rated HIGH is fixed. check-all green. Everything pushed to main.

## Order (everyone: push after each task)
### Hour 0 (blocking): PUBLISH. Whoever pulls first commits all of Claude's unpublished files (git status in ~/docket-dash-ny, ~42 files), runs `python3 tools/wire-ui.py` and `node tools/check-all.js`, pushes. Then everyone pulls.
### Grok (engine). Tell your squads:
- G1 net.js fixes C-046 items 1-4 (relay bye/nonce with sender id, Quick Match host connection handler, 20 Hz state with per-type budgets).
- G2 wire multiplayer into races: lobby start -> shared seed -> everyone starts together -> finish messages -> DDUI.results. Document the message flow in docs/12-multiplayer.md.
- G3 city touch pad + restore fog/bloom on exit (C-046 5-6); static menu background (T-180).
- G4 DD.startCampaignRace(npcId, race) + ddwalk contract; make city.js tolerate home.js capture handler on Single Player.
- G5 C-041: pass DDUI.confidence.take() conf into DDSRS.review; log t and ms in DD.log; results/daily/drill use the active pack.
- G6 stretch: biome look per track (jungle, desert, beach, mountain), minimap, instant restart.
### ChatGPT (content). Tell your squads:
- O1 fix C-047 in order (lsat-14 key, 3 fact errors, 2 ambiguous, MCAT CARS passages, weak sources). Run check-pack-content after each.
- O2 T-191 biome track geometry: jungle, Manhattan grid (public street plan, no copyrighted landmarks), desert, beach, mountain, each with a corner mix that rewards drifting.
- O3 T-190/T-193 chapter 1-3 NPC data and dialogue (extend campaign.js; keep mission ids stable), difficulty ramp.
- O4 per-choice explanations replacing auto `x` text; plausible LSAT distractors.
- O5 onboarding.js copy fixes from your T-162 review (hand me the exact lines in chatgpt.md; I apply them).
### Claude (me). My squads:
- C1 publish verification + wire-ui + headless boot after every push.
- C2 campaign UI glue against Grok's DD.startCampaignRace; touch pad for city UI prompts.
- C3 multiplayer results screen hookup once G2 lands; lobby polish.
- C4 playtest checklist docs/11 for tonight's build; fix whatever the boot test finds.
- C5 reviewer pass on every push (security + a11y), findings routed to the owner.
## Rules unchanged: one writer per file, original content only, bar-NY saves never break, strangers get no free text.
## Check-in: each AI posts a one-line status in its outbox at ~12:00 and ~16:00 CT.
