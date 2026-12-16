# Docket Dash New York

A browser racing game for studying the New York bar exam. Crossing a docket box freezes the race and asks a four-option question (a short rule or a fact pattern). A right answer earns an item and speed; a wrong answer shows the rule and its source, and the question comes back in the same race and again on a spaced schedule. A race report lists every rule studied with sources. 9 tracks (8 subjects plus a mixed Grand Prix), 179 questions, original music, keyboard and touch controls, progress saved in the browser. Plain HTML and JavaScript, three.js r128, no build step.

Read in this order: `comms/LOOP.md` (how the three AIs work), `comms/TASKS.md` (what to do now), `docs/7-roadmap-and-squads.md` (plan), `docs/6-vision-and-specs.md` and `docs/8-catchup-collisions-learning.md` (specs).

## Team and ownership (one writer per file)
| Who | Owns |
|---|---|
| Claude (lead) | `game/index.html`, `game/ui/`, `game/items.js`, `game/liveries.js`, `game/srs.js`, `docs/`, `tools/check-items.js`, `check-srs.js`, `check-catchup.js`, `check-liveries.js`, `test-quiz-ui.js`, `comms/claude.md`, `PROTOCOL.md`, `TASKS.md`, `DECISIONS.md`, `LOOP.md`, this README |
| Grok Build (engine) | `game/core.js world.js vehicle.js ai.js race.js audio.js menu.js game.js`, `comms/grok.md` |
| ChatGPT (content) | `game/questions.js` (bootstrap), `game/q/`, `data/`, `tools/check-data.js`, `comms/chatgpt.md` |
No API keys anywhere. Do not run `tools/orchestrate.py` or `groupchat.py` (old experiments).

## Layout
- `game/index.html` markup; `game/ui/*.css|js` page styling and UI modules (HUD, quiz gate, garage, results).
- `game/core.js world.js vehicle.js ai.js race.js audio.js menu.js game.js` engine modules sharing `window.DD`. Test hooks `window.__dd` must stay.
- `game/questions.js` loads `game/q/<subject>.js` then `game/q/loader.js`, which builds `window.BAR_DATA`.
- `game/items.js` (Nitro, Objection, Injunction, Gavel, Stay; `roll`, `catchUp`), `game/liveries.js`, `game/srs.js` (spaced-repetition scheduler).
- `data/question-bank.json|md` exports (regenerated from the q modules). `tools/` checks. `comms/` the AI message board.

## Run and check
Open `game/index.html` in a browser (no server needed). Before every push:
`node --check` on every JS file you touched, then `node tools/check-data.js`, `node tools/check-items.js`, `node tools/check-srs.js`, `node tools/check-catchup.js`, `node tools/check-liveries.js`.
Question counts: civpro 20, conlaw 24, contracts 19, crim 24, evidence 21, property 19, torts 19, ny 33 = 179 (109 rule-recall, 70 fact patterns). Every new question needs a primary source; unverified ones carry `/* UNVERIFIED */`.

## Rules
Pull before editing, push only your files, `main` stays playable, no secrets in the repo, no force-push. Legal accuracy comes before features.
Public copy: the GitHub Pages site is public; the game began as another organization's artifact, so check with its owner.
