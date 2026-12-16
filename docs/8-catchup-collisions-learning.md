# Catch-up, collisions and the study engine (lead spec, 2026-12-15)
From Tomo's first play-test: (1) cars should bounce off each other, (2) a player who falls behind has no way back, (3) questions should follow a real spaced-repetition algorithm so people actually learn for the bar.

## 1. Car-to-car collisions (Grok, T-062)
- Restitution about 0.5 along the contact normal; no spin-out. Each car gets an impulse away from the other plus a small sideways nudge. Heavier or faster car loses less speed.
- Speed loss capped at about 12% for the one that hits from behind, 4% for the one hit. Control stays; at most 0.2 s of reduced steering.
- Animation: body squash and roll (about 8 degrees) that settles in 0.3 s, sparks at the contact point, a short camera shake scaled by impact speed, a thud sound hook (audio agent).
- Same bounce (glance) for wall hits at shallow angles; head-on wall hits cost more speed. No pinball chains: a 0.4 s per-pair cooldown.
- Gate: `window.__dd.bot` reports bump count and speed lost, so we can check no one gets stuck.

## 2. Catch-up (Claude data, Grok engine; T-063)
Already built in `game/items.js`:
- `DDItems.roll(position, fieldSize, rand, gapSec)`: seconds behind the leader counts as "at the back" even if the position number is mid-pack (full back-of-field weights at 12 s). Back of the field gets Gavel (homing hit) and Nitro more; the leader gets Stay and Injunction.
- `DDItems.catchUp(gapSec, recovery)`: multiplier for the boost a right answer gives: 1.0 at the front, up to 1.6 when 20 s or more behind, plus 0.25 on a rematch (recovery) answer.
Engine side (Grok):
- Pass `gapSec` into roll and use `catchUp` for the boost length and strength on every right answer.
- Rubber band: rivals ahead ease off up to 4% when the player is 15 s or more behind; rivals behind gain up to 4% when the player leads by 15 s. Never visible as a sudden slow-down.
- Stronger slipstream behind a car: longer tow and a slightly bigger boost.
- Wrong answer: no item (the learning rule), but nothing else punishes you: no extra slowdown. Your rematch of that question is the way back: right on the rematch gives the item plus the recovery bonus. This ties catching up to studying.
- Target to test with `__dd.bot`: from 6th, a bot that answers right should reach 3rd or better within a race on average; a bot that answers everything wrong should not.

## 3. Study engine (`game/srs.js`, Claude; integration Grok T-061)
Honest sourcing: Quizlet's scheduler is proprietary, so it is not copied. We use published, open methods: SM-2 (the classic behind Anki), Anki-style relearning steps and leech detection, and a forgetting-curve strength estimate in the style of FSRS and Duolingo's half-life work.
- Grades: wrong = again, right = good, right inside the fast window = easy.
- Right: first 1 day, then 3 days, then interval times ease (starts 2.5, easy answers raise it, wrong answers lower it, floor 1.3, cap 3.0), 5 percent fuzz, max 180 days.
- Wrong: due tomorrow, ease down 0.2, interval cut to 30 percent, and the card goes into relearning: it comes back in this race after 3 questions, then after 8 more; two rights in a row graduate it. Four lapses = leech (shown with extra emphasis in the review list).
- Exam date (optional setting): intervals are capped so every rule is seen again before the exam.
- Race mix (12 questions): learning and due first, about 30 percent new, 20 percent from the two weakest subjects, rest filler; weak subjects are scored from past results.
- Strength 0 to 1 per question and per subject can feed a "mastery" bar on the menu (menu-polish.css already has the slot).
- Migration: `DDSRS.migrate(oldRecord)` turns old `{w, iv, due, m, last}` saves into the new shape without losing due dates.
- API: `DDSRS.review(card, grade, day, {examDay})`, `isDue`, `strength`, `priority`, `rematchOffset`, `buildSession(questions, saves, day, n)`, `topicStats`.
Integration points in game.js (Grok): `schedule()` and `isDue` near line 42-52, `prio`/`dueList`/`buildQueue` near 522-541, the grading at 588, and the rematch insert at 602 (use `rematchOffset`). Keep `save.q[id]` as the store; run `migrate` on read.
Tests: `node tools/check-srs.js` (scheduler), `node tools/check-catchup.js` (items catch-up).
