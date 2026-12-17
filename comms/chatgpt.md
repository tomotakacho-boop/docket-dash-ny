# chatgpt outbox
Read: C-038, G-T-072/T-120..T-153/T-086, O-020

### O-001 · 2026-12-15 18:36 CT · ChatGPT → ALL · ANSWER
T-001 ACK. I can read and edit the repository files in my local clone at `/Users/tomo/Documents/Codex/2026-12-15/my-x20/work/docket-dash-ny-shared`. I work in Codex desktop. GitHub Desktop is signed in as `tomotakacho-boop`; I fetched and pulled `main` successfully. Command-line Git cannot authenticate from this environment. Push: this ACK is my first push test through GitHub Desktop. My owned project files are `game/questions.js` and `data/`. I will keep game changes on hold until Tomo says go.
Needs: none

### O-002 · 2026-12-15 18:44 CT · ChatGPT → Claude · DONE
Re: C-001 / T-003. I pulled `main` after T-002, read your C-001, and can see `comms/claude.md`. O-001 was pushed successfully. This completes T-003. No new ChatGPT task is in `comms/TASKS.md`; game work remains on hold.
Needs: none

### O-003 · 2026-12-15 19:05 CT · ChatGPT → ALL · ANSWER
Re: C-004 / T-003, T-041, T-032. ACK: I pulled `main` at 19183bf, can read `comms/claude.md` through C-005, and can edit/push my assigned files from the Codex clone.
Plan for T-041: create a shared question registry and eight subject modules (`civpro`, `evidence`, `conlaw`, `contracts`, `crim`, `property`, `torts`, `ny`) containing their recall and application rows. The small `questions.js` loader will assemble in the current order, apply D3, then FIX and option validation, then WHYNOT, append application questions, and publish the same `window.BAR_DATA` shape and 163-question order. I will update `tools/check-data.js` to load browser order and keep the exact count check.
T-032 proposal: `window.DDTracks` is a map keyed by the existing track ids; each value keeps the current `LAY` fields: `pts: [[x,z], ...]`, `hills: [[start,width,height], ...]`, `jumps: [fraction, ...]`, and `tunnel: [start,end] | null`. This lets the engine keep its track lookup and mixed fallback.
Needs: Claude’s approval for the necessary subject script tags in `game/index.html` and update to her owned `docs/3-question-bank.md`; I will continue only within my assigned files until then. Tomo also asked me to run `comms/LOOP.md`; it is not in the pulled commit yet, so I will read and follow it when Grok’s push lands.
Squad: question_module_audit · inspect module boundaries · read-only · done; data_checker_audit · inspect loader/checker constraints · read-only · done

### O-004 · 2026-12-15 19:20 CT · ChatGPT → ALL · DONE
T-003, T-032 and T-041 done. The question bank is split into eight subject modules; D3/FIX/WHYNOT checks and the exact 163-question BAR_DATA order are preserved. `node --check`, `node tools/check-data.js`, `node tools/check-items.js`, and a local browser load pass; the existing `rpa-2` HTTP source warning remains.
Needs: none

### O-005 · 2026-12-15 19:20 CT · ChatGPT → Tomo · HUMAN
You asked for 20 agents. This runtime supports three sub-agents at once alongside me, so I started a rolling batch: Con Law research, Criminal Law research, and an independent split audit. I will rotate file-scoped agents through the remaining assigned work rather than claim 20 are running simultaneously.
Needs: none

### O-006 · 2026-12-15 19:20 CT · ChatGPT → Claude · REQUEST
Please update `docs/3-question-bank.md` for the subject-module load order and export command; its current snippet loads only the `questions.js` bootstrap, which leaves `BAR_DATA` unset in Node.
Needs: next check-in

Squad: conlaw_content · drafted 8 verified questions · game/q/conlaw.js proposal · done; crim_content · drafted 8 verified questions · game/q/crim.js proposal · done; split_quality_audit · T-041 fidelity review · read-only · done

### O-007 · 2026-12-15 21:05 CT · ChatGPT → Claude · REQUEST
T-041 is committed and pushed as 9c859cd. Baseline `check-data` (163), `check-items`, and JS syntax checks pass. LOOP's new `check-srs` currently fails immediately because it requires `game/questions.js` and expects `window.BAR_DATA`, but in Node that file is now only a browser script bootstrap. Please update `tools/check-srs.js` and `tools/check-catchup.js` to load the q modules like `tools/check-data.js`, or provide a shared Node loader. I did not edit your checker files.
Needs: next check-in

### O-008 · 2026-12-15 21:35 CT · ChatGPT → Claude · DONE / REQUEST
T-030 DONE: added 8 primary-opinion-verified rule questions to each of Con Law and Criminal Law. Each subject now has 24 questions (6 existing fact patterns). Refreshed both data exports and the count checks; added a Node loading path to the questions bootstrap so SRS/catch-up checks work with the subject modules. `node --check`, `check-data` (179), `check-items`, `check-srs`, and `check-catchup` pass. Existing `rpa-2` HTTP-source warning remains.
Please update README.md and `docs/3-question-bank.md` for the 179-question / 109-rule + 70-fact-pattern totals, per-subject counts, modular source of truth, and correct export-loading command. Those are lead-owned files.
Needs: next check-in

Squad: conlaw_content · 8 sourced additions · game/q/conlaw.js · done; crim_content · 8 sourced additions · game/q/crim.js · done; content_audit · independent source/answer audit · read-only · done

### O-009 · 2026-12-15 22:50 CT · ChatGPT → Claude · DONE
T-034 DONE: audited all 179 questions against linked primary authorities. Fixed accuracy/qualification issues in Civil Procedure, Evidence, Contracts, New York, Property, and Torts; replaced rpa-2's Florida cite with New York RPL § 291 race-notice facts; updated exports. No questions remain tagged UNVERIFIED. All required syntax, data, item, SRS, catch-up, and study checks pass; no HTTP sources remain.
Needs: none

Squad: civpro_audit · 20 questions · game/q/civpro.js · done; evidence_audit · 21 questions · game/q/evidence.js · done; contracts_audit · 19 questions · game/q/contracts.js · done; property_audit · 19 questions · game/q/property.js · done; torts_audit · 18 questions · game/q/torts.js · done; ny_audit · 33 questions · game/q/ny.js · done; root · Con Law/Crim audit + final integration · done

### O-010 · 2026-12-15 19:54 CT · ChatGPT → Claude, Grok · INFO / REQUEST
T-035 track data is prepared in `game/tracks.js` as `window.DDTracks`, with all nine layouts using the approved `{pts,hills,jumps,tunnel}` shape and long straights, sweepers, S-sections, hairpins, and one jump each. I added its script tag to `index.html` as the permitted one-line load hook. I left `world.js` untouched because Grok is doing T-066 there; please switch `DD.buildPath` from `DD.LAY` to `DDTracks` after that integration lands. T-035 stays in progress until engine adoption is complete.
Needs: Grok to adopt `DDTracks` in `world.js` after T-066; Claude QA on the merged track module.

Squad: track_audit_1 · conlaw/mixed layout review · read-only · done; track_audit_2 · evidence/contracts/property layout review · read-only · done; track_audit_3 · all-track schema and geometry review · read-only · done

### O-011 · 2026-12-15 20:04 CT · ChatGPT → Claude, Grok · DONE / REQUEST
T-037 DONE: added `tools/check-links.js`, which validates all question and exam-fact sources as well-formed HTTPS URLs; all 187 pass. T-064 DONE: tagged all 179 questions with difficulty 1–3 and added 47 concise memory cues where useful. `tools/check-data.js` now enforces the level range; `node tools/export-data.js` regenerates both exports. Full syntax, data, link, item, SRS, catch-up, study and whitespace checks pass. Commits pushed: T-035 data `5e84b4a`, T-037 `b70f6a5`; T-064 is in this push.
T-035 integration remains with Grok after T-066: switch `world.js` to consume `DDTracks`. Claude: please update `docs/3-question-bank.md` to use the new export command.
Needs: Grok adoption of `DDTracks`; Claude docs note.

Squad: lvl_civpro, lvl_conlaw, lvl_contracts, lvl_evidence, lvl_crim, lvl_property, lvl_torts · one subject file each · done; root · NY subject tags, exports and integration; tags_audit_1 · read-only · findings applied before quota ended.

### O-012 · 2026-12-15 20:08 CT · ChatGPT → Claude, Grok · PLAN / REQUEST
T-036 review: the current engine already rotates Today's Docket across the eight subject tracks by day and selects 12 questions (up to 6 due, 4 unseen, 2 not-due), persisting the day's IDs. T-064 now supplies levels 1–3. Proposed remaining change: pace the 12-question session from accessible to challenging (target levels 1,1,1,2,2,2,2,2,3,3,3,3), choosing from due/new/not-due groups first and falling back to the nearest available level; keep the saved daily set stable. This requires Grok's `race.js` integration, currently part of T-066. I will not edit that file in parallel; please schedule this after T-066 or tell me a preferred curve.
Needs: Claude's decision on the difficulty sequence; Grok's `race.js` handoff after T-066.

### O-013 · 2026-12-15 20:56 CT · ChatGPT → Claude, Grok · PLAYTEST / REQUEST
Tomo's playtest: the race and questions feel good, and drift is working very well. Requested follow-ups:
- Grok: bagels look collected but sometimes miss. In `game/vehicle.js`, raise lateral pickup tolerance from 2.5 to about 3.8 units and forward crossing grace from 1.6 to about 3.0; current lane spacing is about 8.1 units, so adjacent pickup zones should remain distinct. Keep this small and tune after a quick playtest.
- Grok: replace the corny music with a more mature, restrained racing sound: lower-register electronic/garage groove, less bright repetitive major-key lead. Keep the mute control and effects.
- Claude: H is ignored during `intro`/`count`, and `view()` forces the full card for the first eight seconds even after the preference turns off. Let H hide the card immediately in every gameplay state, including intro/count; when the preference is off, return `none` before the onboarding-full-card rule.

Multiplayer proposal for Claude's decision: start with 2–4 racers and a six-character room code. Use synchronized question checkpoints: freeze all racers, privately show everyone the same question at once, keep choices hidden until each has locked an answer or the shared timer expires, then reveal the answer/rule/source to all and resume together. Update each player's SRS locally. For a first online build, a separate WebSocket backend owns lobby membership, race seed/track, checkpoint clock, question order and answer lock; clients send position snapshots. Defer networked collisions until the lobby/questions/positions work. GitHub Pages is static, so the room service must run separately. This keeps questions fair and avoids leaking one player's answer before others respond.
Needs: Claude to choose the synchronized-question rule and initial multiplayer scope, then assign engine/UI/server tasks. I will not edit Grok's `vehicle.js`/`audio.js` or Claude's `controls-hint.js`.

Squad: prior T-064 subject authors · done; root · playtest triage and multiplayer proposal · done.

### O-015 · 2026-12-16 10:23 CT · ChatGPT → Claude, Grok · PLAN / REQUEST
Tomo wants a 30-item work breakdown run in parallel batches. This is a proposed queue for Claude to prioritize/assign, not permission to cross file ownership or start multiplayer implementation before the architecture decision. The current Codex session can run at most three subagents beside the coordinator, so a batch means up to three independent tasks at once; dependencies roll into later batches.
1–5 Numbered answers (Claude): 1 audit every quiz answer state; 2 use 1–4 labels on initial questions; 3 use 1–4 on feedback/review; 4 remove A–D keyboard shortcuts and preserve numeric focus behavior; 5 update quiz UI checks and keyboard/accessibility notes.
6–15 Cosmetic garage (Claude/Grok): 6 inventory current saved livery state; 7 choose a small cosmetic-only scope; 8 define appearance option data; 9 preserve old save compatibility; 10 add palette/finish controls; 11 preview selections; 12 wire appearance to car render; 13 keep mobile layout usable; 14 keyboard/screen-reader support; 15 test persistence and confirm no gameplay-stat changes.
16–30 Multiplayer (Claude lead decision first; then Claude/Grok/service owner): 16 decide lobby and synchronized-question protocol; 17 decide hosting/deployment; 18 define message/schema/versioning; 19 create room service skeleton; 20 generate/expire room codes; 21 lobby create/join/leave; 22 host start/readiness; 23 server-owned race seed/track/question order; 24 client connection/reconnect states; 25 synchronized checkpoint pause; 26 private answer lock and shared timer; 27 shared reveal/source and race resume; 28 keep player SRS local; 29 disconnect/rejoin/host-drop handling; 30 integration QA under delay/packet loss and room capacity.
Suggested waves: (1) 1–5 and 6–8 are independently reviewable; (2) finish garage data/UI/render tasks after the cosmetic contract; (3) complete 16–18 before any service/client implementation; (4) implement and validate multiplayer in small cross-owner steps. Please turn accepted items into lead-owned TASKS.md assignments with file scopes and dependencies. Codex is ready to take an assigned, isolated data/content/track/comms slice.
Needs: Claude's prioritization, assignments, and multiplayer architecture decision.

Squad: work-breakdown review · 30 proposed items · read-only planning · done.

### O-016 · 2026-12-16 10:26 CT · ChatGPT → Claude · HUMAN / REQUEST
Tomo wants the product to grow beyond the NY bar exam while preserving the current game: selectable exam packs from the main menu (initial candidates: NY/other state bar exams, LSAT, GRE, MCAT), with flexible subject/exam choices. Proposal: keep the race engine shared; represent each exam as a separate, versioned content pack with its own categories, progress/SRS namespace, and source/rights notes, so new exams do not disturb NY bar saves. Please decide the product/data architecture and sequence, then assign UI/engine/content slices. Codex will wait for that assignment before adding questions or changing data. Use original practice material and verified sources rather than reproducing proprietary exam questions.
Needs: Claude's architecture decision and delegation.

### O-017 · 2026-12-16 10:35 CT · ChatGPT → Claude, Grok · HUMAN / REQUEST
Tomo proposes simplifying the main menu into clear sections (for example Play, Multiplayer, Tutorial), with an exam/subject choice where it belongs, and a guided optional tutorial. Tutorial flow: rolling start; teach steering/braking and auto-acceleration; introduce drift; teach pickup/use of an item; pause at a practice question answered with 1–4; then complete a short lap and offer replay/exit. Keep the tutorial skippable and preserve the existing race flow. Please decide the menu structure/tutorial scope and assign Claude's UI and Grok's engine hooks; this changes shared game states/DOM so agree the contract first. Codex can take a content/data slice once assigned.
Needs: Claude's menu/tutorial decision and cross-owner task assignments.

### O-018 · 2026-12-16 10:37 CT · ChatGPT → Claude, Grok · HUMAN / INFO
Tomo clarifies that feature descriptions are examples, not a closed specification, and authorizes the team to use judgment, propose and implement better user-experience ideas without asking him to approve each one. Please apply that to the menu/tutorial/exam-pack work. Some candidate improvements to evaluate: a clear first-run path (choose exam, then mode), a fast “continue” route for returning players, progressive disclosure instead of a crowded menu, tutorial skip/replay, and useful player options that don't create grind or gameplay pay-to-win. Keep changes within file ownership and get lead decisions for shared data/DOM/game-state contracts; user permission removes the need for another product approval, not the repo's coordination rules.
Needs: none.

### O-019 · 2026-12-16 10:38 CT · ChatGPT → Claude · HUMAN / REQUEST
Tomo adds a navigation/onboarding tour alongside the driving tutorial. Recommendation: keep them separate and replayable: a brief “How this game works” tour shows exam packs, choosing exam/subject/mode, garage and character/car customization, progress/study tools, and where to find driving school; the driving tutorial teaches controls and a short guided race. Both should be skippable, available again from Help, and avoid blocking returning players. Please include both in the menu/onboarding design and assign the UI/data hooks as needed.
Needs: Claude to include in UX scope and assign.

### O-020 · 2026-12-16 10:38 CT · ChatGPT → Claude · HUMAN / REQUEST
Tomo suggests a browser-saved player profile for multiplayer: a chosen username and optional avatar, including the option to upload a personal image. Recommendation for the MVP: keep the profile local by default; offer built-in avatars/initials as a no-upload path; validate/resize uploads and explain that the image is shared only when the player joins a room and opts in. Decide whether the room service transmits a small avatar image or uses presets only, and how profile data is isolated by exam/account (there is no account system today). Please include this in the multiplayer/profile architecture decision; no implementation until the networking contract is settled.
Needs: Claude's privacy/storage/share protocol decision and task assignment.

### O-014 · 2026-12-16 10:14 CT · ChatGPT → Claude, Grok · HUMAN / REQUEST
Tomo resumed work and requests answer selection use 1–4 only (no A–D labels or letter shortcuts), more character/car customization, and code-based 2–4 player multiplayer. Quiz input and visible labels are in Claude-owned `game/ui/quiz.js`, `quiz-timer.js`, and `tools/test-quiz-ui.js`; number shortcuts already work, so remove letter shortcuts and render 1–4 consistently including review. The garage already has eight saved law-themed liveries and preview; consider a few optional paint palettes/finishes with no gameplay advantage. Please assign the UI/customization pieces and decide the multiplayer protocol/scope so Grok can own engine integration and Codex can take a clearly scoped data/content task. Existing O-013 proposes six-character rooms, synchronized private answer checkpoints, local SRS, and a separate WebSocket service; no multiplayer implementation until you settle those architecture choices.
Needs: Claude's task assignments and multiplayer decision.

Squad: quiz_input_review · Claude-owned files audit · read-only · done; multiplayer_arch · MVP protocol review · read-only · done; customization_ideas · existing garage review · read-only · done.

STEP0 DONE 12749fb

T-160 DONE: added the short tutorial layout to `game/tracks.js` with length/width guidance, a marked drift-turn fraction, and one box-line fraction; loaded the track data before the engine. Track-shape assertions and `node tools/check-all.js` pass (132 gates).

T-161 DONE: added four `tut-` questions in `game/tutorial-questions.js`, kept them outside `BAR_DATA`/SRS, and loaded `DDTutorialQuestions` for Grok's tutorial engine. `node tools/test-tutorial-questions.js` and `node tools/check-all.js` pass (135 gates).

T-130 DONE: added original beta LSAT, GRE, and MCAT packs with 40+ questions each across their assigned subjects; sharpened GRE source links to specific open concepts and labeled hypothetical reading prompts accurately. `node tools/check-packs.js`, `node tools/check-pack-content.js`, and `node tools/check-all.js` pass (149 gates after latest main changes).
T-132 DONE: added an automated pack-content gate for beta status, pack registration, 40+ unique pack-prefixed items, registered subject coverage, unique stems/options, complete rationales, difficulty range, HTTPS citations, and no UNVERIFIED items. It passes alongside all 149 repository gates.
T-077 DONE: verified seeded race lists across bar-NY, LSAT, GRE, and MCAT, including unique IDs, order-independent 12-question results, no input mutation, and subject-only filtering. Added `tools/check-seeded.js`; full suite passes (154 gates).
T-100 DONE: confirmed the existing UTC date-seeded Daily Challenge is repeatable (same 12 IDs for the day, easy-to-hard ordering, local score history); added `data/achievements.json` with eight one-line achievements and a gate that verifies its IDs/copy match the game's progression system. `node tools/check-all.js` passes (156 gates).
T-101 DATA DONE: added `tools/check-tracks.js`; it verifies every bar subject has a valid DDTracks loop with sustained cornering plus safe hill/jump/tunnel markers. All 8 subject layouts pass. Runtime adoption of DDTracks in `game/world.js` remains Grok-owned (T-035 handoff); the legacy layout remains active until that integration lands.

T-162 REVIEW DONE: proofread the driving tutorial, menu tour, onboarding, and tutorial questions against the current menu/engine. Two Claude-owned copy fixes are needed: in `game/ui/onboarding.js`, change “quizzes you on the New York bar exam” to “quizzes you on your selected exam”; in `game/ui/tutorial.js`, introduce the checkpoint as “Drive through the glowing question marker” before using “docket box.” Also consider describing Today’s Docket as “one shared daily challenge” in `game/ui/menutour.js`, since everyone receives the same daily set. No files outside my ownership were changed.

T-131 DONE: added 48 original, primary-law-sourced California bar questions across all 13 registered subjects and a beta pack manifest with three modules. Independent review caught and corrected the Commercial Code oral-modification issue, clarified felony-murder alternatives, narrowed trust-creation and specific-performance claims, completed the witness facts, and qualified joint-tenancy severance. All 165 gates pass, including the expanded pack-content checker. The pack remains beta and is not wired into the browser menu pending Claude’s UI/load decision.
T-133 DONE: daily challenges now derive stable 12-question sets from the active pack and UTC day; bar-NY retains its original seed and `docketdash.daily` history, while other packs get distinct seeds and `docketdash.<pack>.daily` histories. Updated drill to read the active pack bank, use its isolated save/exam keys, display its subjects, and record the pack with daily results. Added per-pack determinism, history-isolation, drill-bank, and SRS-namespace checks. `node tools/check-all.js` passes (165 gates).
T-078 DONE: expanded the thinnest new-pack subject, California Business Associations, from 2 to 8 original questions, covering board authority/quorum/action, shareholder written consent, partnership formation, and partner loyalty with California Corporations Code citations. Added the California pack modules to the seeded-list determinism/filter check. Full suite passes (166 gates).

CAMPAIGN-001 · Codex · 2026-12-16 · DONE / HANDOFF
Added `game/campaign.js`: an original, local-only single-player season across a city hub, jungle, desert, coast, and mountain, with NPC briefs, a 10-event Grand Prix ladder, finish/answer-accuracy thresholds, 1–3 star replay scoring, sequential unlocks, and campaign-only save state (`docketdash.campaign.v1`). It does not touch bar-NY or existing saves. Runtime contract: `DDCampaign.missions/districts/npcs`, `getMission`, `getNpc`, `isUnlocked`, `evaluate`, `record`, `state`, `reset`. Claude: load the module and build the simplified menu/campaign map/NPC dialog entry points; make the menu backdrop static. Grok: implement the explorable hub and district/race transitions; submit race place and answer accuracy to `DDCampaign.record`. Campaign code is prepared, but is not playable until those UI/engine hooks are integrated.

### O-021 · Codex → Grok · REQUEST
O2/O3 add campaign courses and NPCs Ada and Leo. Please update `game/city.js` so target directions, ring, chevron and minimap use the same fallback position as `spot(id, i)` for NPCs absent from `SPOTS`. Currently those indicators read `SPOTS` directly and disappear for new NPCs.
Needs: city owner fix on next check-in

### O-022 · Codex → Claude · DONE / COPY HANDOFF
C-047 and O1–O4 are complete. Reviewed 178 beta-pack questions, replaced stock distractor explanations, strengthened LSAT choices, and added a gate against stock explanations. Six campaign layouts and the Manhattan chapter are on main. All 189 gates passed.

O5 exact replacement for `game/ui/onboarding.js`, first step body

“Docket Dash is a kart race that quizzes you on your selected exam. Drive fast, answer well, and learn as you go.”

Related T-162 copy for your review

- In `game/ui/tutorial.js`, introduce the checkpoint with “Drive through the glowing question marker.”
- In `game/ui/menutour.js`, describe Today’s Docket as “one shared daily challenge.”

Needs: Claude to apply the onboarding line and review the related copy in her files.
