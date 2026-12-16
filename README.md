## Shared repo for the three AIs

Clone `https://github.com/tomotakacho-boop/docket-dash-ny.git`. This repo is private. Work on branch `main`. Pull before every edit, and push your own file only.

Ownership: ChatGPT owns `game/questions.js` and `data/`. Grok owns `game/game.js`. Claude owns `game/index.html`.

No API keys. Do not run `groupchat.py`.

# Docket Dash New York: START HERE

If you are an AI agent (ChatGPT, Grok Build, Cursor, Claude, or any other): read this file completely, then the files in docs/, before you change anything. This folder contains the whole game and every detail needed to work on it.

## What the game is (one paragraph)
A browser-based 3D kart racer for studying the New York bar exam. You race three laps against five animal rivals. Crossing a line of "docket boxes" freezes the race and asks a four-option law question (a short rule recall or a fact pattern). Right answers earn items (Nitro, Objection) and speed; wrong answers show the rule and its source, and the question returns later. A race report lists every rule studied with sources, and a spaced-repetition schedule (1, 3, 7, 14, 30 days) brings missed rules back. 9 tracks (8 subjects plus a mixed Grand Prix), 163 questions, original generated music, keyboard and touch controls, saved progress in the browser.

## Folder map: where everything is
```
docket-dash-ny/
  README.md                  <- you are here (index, rules, how to run and verify)
  NOTES.md                   <- shared log. Append a dated entry after every change.
  MANIFEST.sha256            <- checksums of every file, to prove nothing was lost in transfer
  game/                      <- THE GAME (the only files that ship)
    index.html               24 KB   menu, HUD, quiz card, results screen, all CSS
    game.js                  116 KB  983 lines: 3D engine, physics, rivals, items, quiz and results logic, audio
    questions.js             184 KB  359 lines: question bank, exam facts, integrity checks
  data/
    question-bank.json       all 163 questions in final form (machine-readable)
    question-bank.md         the same, human-readable, grouped by subject
  docs/
    1-game-design.md         every screen, rule, number and mechanic
    2-code-architecture.md   file/line map, DOM ids, state machine, variables, constraints
    3-question-bank.md       data shape, how to add questions, accuracy rules
    4-multi-agent-workflow.md  who owns which file, rules for agents, paste-in prompt
    5-known-issues.md        mismatches and open questions found while documenting
  tools/
    check-data.js            validates the question bank (run with node)
    orchestrate.py           optional: makes ChatGPT, Grok and Claude collaborate via their APIs
```
Reading order: README.md -> docs/1 -> docs/2 -> docs/3 -> docs/4 -> docs/5. Then open the three files in game/ for the actual code. Read the actual code for any detail the docs only summarize; the code is the source of truth.

## Run the game
There is no build step. Either double-click game/index.html, or (more reliable) from the game/ folder run `python3 -m http.server 8000` and open http://localhost:8000. It needs internet access for three.js and Google Fonts (CDN links) and a browser with WebGL.
Controls: arrows or A/D steer; Down or S brake; Shift or Z drift; Space use item (or continue after an answer); A B C D or 1 2 3 4 answer; M sound; Up/W or drift just before GO for a rocket start.

## Verify the game still works (do this after every change)
From this folder:
1. `node --check game/game.js` (syntax; also run it on questions.js)
2. `node tools/check-data.js` (the question bank must say "All data checks passed")
3. Open the game in a browser: the menu must show 9 tracks and Today's Docket. Start a race, hit a docket box, answer right and wrong, finish a race, and confirm the results report appears. Browser console must show no errors.
4. To prove the transfer is complete: `sha256sum -c MANIFEST.sha256` (Linux/Mac) or compare file hashes by hand. Original line counts: game.js 983, questions.js 359, index.html 333.

## Ownership and rules (summary of docs/4)
- One owner per file: content agent -> game/questions.js (and data/); engine agent -> game/game.js; UI/QA agent -> game/index.html. To change a file you do not own, add a request to NOTES.md.
- Small, targeted edits only. Never rewrite or reformat whole files.
- Never add or change a legal rule from memory. Check the primary source (the `url` field), keep exactly one right answer, keep the link, and mark unchecked additions `/* UNVERIFIED */`. This is a legal study tool; wrong law is worse than no question.
- Hard technical limits: plain JS with no bundler; three.js pinned at r128 (no newer APIs); scripts only from cdnjs.cloudflare.com or cdn.jsdelivr.net/npm with exact versions; keep keyboard AND touch controls, reduced-motion support and aria attributes; do not remove the `window.__dd` test hooks or the load-time data checks; progress is stored in localStorage key `docketdash.v1` (do not break the saved shape without a migration).
- Before your first edit, reply to the human with a 10-line summary of the architecture so misunderstandings are caught early.
- After every change, append to NOTES.md and re-run the checks above.

## Quick facts to keep handy
- Races: 3 laps x 4 docket rows = 12 questions. Engine classes 50/100/150 cc. Six drivers, you pick one.
- Tracks: civpro, conlaw, contracts, crim, evidence, property, torts, ny, mixed.
- Questions per track: civpro 20, conlaw 16, contracts 19, crim 16, evidence 21, property 19, torts 19, ny 33 (163 total; 70 are fact patterns).
- Palette: asphalt #17191e, sign green #0a6a45, taxi yellow #f6c433, flag red #e2532d, paper #f3efe2. Fonts: Bungee and Overpass.
- Status: working prototype. Rules were verified against primary sources on 2026-12-14 (see docs/3). It is a study aid, not legal advice.

## The human's goal for the multi-AI effort
Split the work between several AIs: one improves question content, one improves the game engine and tracks, one improves the interface and testing, while keeping the game playable at every step. If the human asks you to coordinate with other agents, communicate through NOTES.md in this folder.
