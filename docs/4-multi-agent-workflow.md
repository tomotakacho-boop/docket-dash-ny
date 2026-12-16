# 4. How several AIs work on this together without breaking it

## Roles (one owner per file)
| Agent | Owns | Typical tasks |
|---|---|---|
| Content agent (e.g. ChatGPT) | game/questions.js and data/ | New questions, source checking, better distractors and why-wrong notes |
| Engine agent (e.g. Grok Build, Cursor) | game/game.js | Physics, rival AI, items, track layouts, performance, bugs |
| UI/QA agent (e.g. Claude, or any) | game/index.html | Menu, quiz card, results, accessibility, phone layout |
An agent that needs a change in a file it does not own writes a request in NOTES.md for the owner instead of editing that file.

## Rules for every agent
1. Read README.md, then docs/1 to docs/5, before changing anything.
2. Before your first edit, send the human a summary of the architecture in about 10 lines so a misunderstanding gets caught early.
3. Make small, targeted edits. Do not reformat or rewrite whole files.
4. After every change, append a dated entry to NOTES.md: what changed, which lines or ids, what you need from others.
5. Run the checks in README.md ("Verify the game still works") before you hand work back.
6. If two agents must touch the same file, work one at a time, or use separate git branches and merge.
7. Never add legal rules without checking the primary source. Mark anything unchecked `/* UNVERIFIED */`.
8. Never remove the `window.__dd` test hooks, the load-time data checks, or touch/reduced-motion/aria support.

## Suggested first tasks
- Content: review the 2 subjects with the fewest questions (Constitutional Law 16, Criminal Law and Procedure 16) and propose more fact patterns; audit that every `why` quotes its source accurately; extend New York coverage (the outline lists 12 NY subjects; the bank has no questions labelled Administrative Law, Conflict of Laws or Professional Responsibility).
- Engine: play all 9 tracks at 3 engine classes and list bugs, then fix the top ones. Check rival fairness at 50 cc.
- UI/QA: keyboard-only walkthrough, phone-size walkthrough, contrast and focus order check, fix the "15 seconds" copy mismatch (docs/5).

## Optional automation
tools/orchestrate.py can call Anthropic, OpenAI and xAI through their APIs so the three agents work in rounds and log to NOTES.md. It needs three API keys (billed per use). Run `python3 tools/orchestrate.py "goal" --dry-run` first. Edits are exact SEARCH/REPLACE blocks, each agent limited to its own file, syntax-checked with node if available, backed up to backups/, rolled back on failure.

## Prompt to paste into an AI after giving it this folder
> The project folder is at: <PASTE THE FULL FOLDER PATH HERE>. Open README.md in that folder and read it first, then everything in docs/. Do not change anything yet. Reply with a 10-line summary of the architecture and the rules you must follow, then wait for my task. Your area is: <content | engine | ui-qa>.
