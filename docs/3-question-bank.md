> UPDATE 2026-12-15 (T-041/T-030): the bank is now MODULAR and has 179 questions (109 rule-recall + 70 fact patterns). Source of truth: `game/q/<subject>.js` plus `game/q/loader.js` (assembles `window.BAR_DATA`); `game/questions.js` is only a loader that includes them. Per subject: civpro 20, conlaw 24, contracts 19, crim 24, evidence 21, property 19, torts 19, ny 33. The older "how questions.js is assembled" and "adding a question" sections below describe the same steps, but apply them in the subject's `game/q/<subject>.js` file. In Node, `require('./game/questions.js')` loads the modules and sets `window.BAR_DATA`. Regenerate exports with: `node -e "global.window={};require('./game/questions.js');require('fs').writeFileSync('data/question-bank.json',JSON.stringify(window.BAR_DATA,null,1))"` (ChatGPT owns `data/`).

# 3. Question bank

Source of truth: game/questions.js. Complete readable dump: data/question-bank.md. Machine-readable final form: data/question-bank.json (regenerate both with the snippet at the bottom if questions.js changes).

## Totals (verified by loading the file)
163 questions: 93 quick rule-recall plus 70 fact-pattern ("application") questions.
| Track id | Subject | Total | Fact patterns |
|---|---|---|---|
| civpro | Civil Procedure | 20 | 8 |
| conlaw | Constitutional Law | 16 | 6 |
| contracts | Contracts | 19 | 7 |
| crim | Criminal Law and Procedure | 16 | 6 |
| evidence | Evidence | 21 | 8 |
| property | Real Property | 19 | 12 |
| torts | Torts | 19 | 11 |
| ny | New York distinctions | 33 | 12 |
Rule-recall counts only (before fact patterns): civpro 12, conlaw 10, contracts 12, crim 10, evidence 13, property 7, torts 8, ny 21. A race asks 12 questions, so every subject has enough to fill one race, but conlaw and crim (16 each) will repeat soonest.

## Data shape
Every question object: `id` (string, unique), `t` (track id), `topic`, `q` (stem), `a` (the right answer), `d` (array of THREE wrong options), `why` (the rule, with the key statutory words quoted), `src` (source label, e.g. "28 U.S.C. § 1332(a)"), `url` (primary-source link), `x` (array of three notes, one per wrong option, saying why it is wrong, index-aligned with `d`), and `app: true` on fact-pattern questions. The player always sees four shuffled options: the right one plus three wrong.

## How questions.js is assembled (order matters)
1. Helper builders at the top: `frcp(n)`, `fre(n)`, `usc(n)`, `ucc(n)`, `ny(code,label,section)`, `scotus(...)` return `[label, url]` pairs for Cornell LII, nysenate.gov, etc. Constants `CONST`, `BOR`, `AMEND`, `MBE` are archives.gov / NCBE links.
2. `Q(id, t, topic, q, a, d1, d2, why, [src, url])` pushes a rule-recall question with TWO distractors.
3. `outline`: map of subject id -> list of MBE or NY topic names (also `mixed`).
4. `facts`: 8 exam facts for the start screen (exam format, passing 266, MBE, MEE and MPT, New York Law Exam, state differences, other requirements, NextGen in 2028), each with a source link.
5. `D3` table: the third distractor for every rule-recall question, keyed by id (load throws if missing).
6. `FIX` table: audited corrections to stems, answers or distractors, keyed by id.
7. A fix-up pass and a validation pass (throws if a question does not have exactly 3 distractors or if the four options are not all different).
8. `WHYNOT` table: three "why this option is wrong" notes per rule-recall question, assigned to `q.x` (throws if missing or not 3).
9. `APP` array: the 70 fact-pattern questions, complete objects (ids like `cpa-1`), pushed into the bank.
10. `window.BAR_DATA = {questions, outline, facts, note}`.

## Adding a rule-recall question (exact steps)
1. Add a `Q('<new-id>', '<track>', '<topic>', 'question', 'right', 'wrong1', 'wrong2', 'rule text with quoted key words', <helper(...) or ['label','url']>)` line in that subject's section.
2. Add `"<new-id>": "third wrong option"` to `D3`.
3. Add `"<new-id>": ["why wrong 1", "why wrong 2", "why wrong 3"]` to `WHYNOT`. Order: d1, d2, then the D3 option.
4. Load the file (`node tools/check-data.js`) and make sure all checks pass.
## Adding a fact-pattern question
Add one complete object to `APP` (see an existing `cpa-*` entry): `{id, t, topic, q, a, d:[3], why, x:[3], src, url, app:true}`.

## Accuracy rules (non-negotiable; this is a legal study tool)
- Every rule must be checked against the primary source at `url` (statute text, rule text, or Constitution/amendment text). Do NOT add or change a rule from memory or from another AI's memory.
- Exactly one option is correct. The three wrong options must be clearly wrong under the cited source and plausible to a student.
- Quote key statutory words in `why`. Keep `src` and `url` pointing to the section that supports the rule.
- Federal-law questions assume the rules the MBE assumes (FRCP, FRE, UCC Article 2, Constitution). Track 8 covers New York-specific distinctions (CPLR, EPTL, GOL, etc.) from nysenate.gov.
- The header says all rules were checked on 2026-12-14 and a separate audit corrected stems. Anything added later is unverified until a human checks it: tag it with a `/* UNVERIFIED */` comment before the `Q(` call.
- Rules change. The 2028 NextGen exam, annual statute amendments and court decisions can make a question stale. Check dates.

## Regenerating the exports
From the repo root run `node tools/export-data.js`. It writes `data/question-bank.json` and `data/question-bank.md` from the modular bank. Then run `node tools/check-data.js` and `node tools/check-links.js`. Each question can carry `lvl` (1 to 3, difficulty) and an optional `mnemonic` memory cue.
