# 1. Game design: what the player sees and does

Everything here was read from the code in game/. Where a number is stated, it comes from game/game.js (constant or logic) unless marked otherwise.

## Premise
Docket Dash New York is a cartoon 3D arcade kart racer that teaches the New York bar exam. The player drives a kart (animal driver) around a three-lap track. Instead of reading flashcards, they cross lines of "docket boxes"; the race freezes and a four-option law question appears. Right answers earn items and speed. Wrong answers show the rule and its source, and the question returns later. After the race, a report lists every rule with sources, and a spaced-repetition schedule decides which rules come back on later days.

It is a study aid, not legal advice (stated on the start screen). Status: prototype, 163 questions.

## Screens and the flow between them
Internal `state` values: `menu`, `intro`, `count`, `race`, `quiz`, `quizdone`, `finish`, `results`.
1. **Menu.** Title "Docket Dash, New York bar exam kart racer"; short how-to list; "Today's Docket" card; Driver picker; Engine class picker; 9 track cards; controls legend; "What the exam is, from the official pages" fact grid; a note. The 3D world of the currently highlighted track renders live behind the menu (hovering or focusing a track card previews it after 160 ms; a scene-name pill shows its place).
2. **Intro card** (track name + subject + engine class). Auto-advances after 3.3 s, or any key / tap starts the countdown.
3. **Countdown** 4.2 s with three start lights that go red then green. "Rocket start": pressing drift or Up (W) within 0.5 s of GO gives +1.3 s boost and a banner.
4. **Race**, 3 laps. HUD: lap pill ("Lap 1 of 3"), bagels pill ("Bagels 0 of 5"), streak pill, Sound button, Quit button, speedometer (mph), large position number (1st to 6th) with up/down animation, item slot (up to 3 items shown with a count), toast and banner messages ("Lap 2", "Final lap", "Go", "Rocket start", "N in a row", "Slipstream", "Trick landing", "Objection incoming"). A 2D overlay draws a minimap and speed lines.
5. **Quiz overlay** (modal dialog, freezes the race). Shows tag ("Question 3 of 12 · Torts" plus "· rematch" if repeated), a shrinking bar for the quick-launch window, the question stem, four lane-sign style answer buttons A to D. After answering: verdict headline, the rule text, a source link, and "Back to the race".
6. **Finish**: banner "You win" or "Finish", then after 3.6 s the **Results screen**: place, "first-try accuracy as N/M", race time, track name, a summary sentence, buttons "Review missed rules", "Race again", "Pick another track", and the **Race report** (see below).
7. **Review mode** (no race): from the menu ("Review N due rules, no race", up to 10) or from the results ("Review missed rules"). Same quiz card, with an "Exit review" button and Esc key. Menu reviews count toward the spaced schedule; reviews of this race's misses are practice only.

## Tracks (TRACKS array, one New York setting per subject)
| # | id | Name | Subject | Setting | Seed |
|---|----|------|---------|---------|------|
| 1 | civpro | Removal Raceway | Civil Procedure | Courthouse square, midday | 11 |
| 2 | conlaw | Commerce Clause Canyon | Constitutional Law | Midtown canyon, golden hour | 23 |
| 3 | contracts | Firm Offer Freeway | Contracts | Financial district, clear day | 37 |
| 4 | crim | Miranda Mile | Criminal Law and Procedure | Downtown after midnight | 41 |
| 5 | evidence | Hearsay Harbor | Evidence | The harbor at sunset | 53 |
| 6 | property | Blackacre Bend | Real Property | Brownstone blocks in autumn | 67 |
| 7 | torts | Proximate Causeway | Torts | Under the elevated train | 79 |
| 8 | ny | Empire Thruway | New York distinctions | Neon avenue at night | 83 |
| 9 | mixed | Grand Prix | All subjects, interleaved | Five boroughs at dusk | 97 |

Each track's loop is generated from its seed (hand-tuned generator in `buildPath`): hills, jump ramps, and one tunnel. Each has its own theme object in `TH` (sky colors, sun, hemisphere light, ground type grass/city/water, night amount, building palette, prop mix, building height range, bloom settings, accent color). Prop kinds in the kits: courthouse, tower, tree, lamp, boat, brownstone, cone. Extras: a train (torts), a blimp, water (harbor), steam vents, clouds, blinking lights, collectible bagels, boost pads.

Per-subject music: each track has its own tempo, major/minor mode, transposition and oscillator waveform (CFG table inside `Music`).

## Drivers and rivals
Six animal drivers; the player picks one (default Obiter Owl, a yellow owl) and the other five race against them.
| Driver | Animal | Colour | Speed factor k | Answer accuracy acc |
|---|---|---|---|---|
| Obiter Owl (player default) | owl | #f6c433 | n/a | n/a |
| Res Ipsa Rita | raccoon | #e2532d | 1.0 | .80 |
| Stare Decisis Stan | squirrel | #3d8bfd | .985 | .70 |
| Voir Dire Vera | pigeon | #b56bff | .97 | .65 |
| Habeas Hal | bulldog | #19b3a6 | .955 | .55 |
| Estoppel Elle | cat | #ff7ab0 | .94 | .50 |
The field is always the other five of the six drivers. Speed and accuracy are assigned by position in the field, not by character: the list is Owl, Rita, Stan, Vera, Hal, Elle with the chosen driver removed, and slots 0 to 4 are handed out in that order (so if the player picks Stan, the owl takes slot 0 with Rita's stats). Steering and boost behaviour also differ by slot: each slot has its own cornering gain, slot 1 steers toward boost pads, slot 3 is a little faster on straights and slower in corners, and slot 4 sometimes gets extra boost after a right answer.

## Engine classes
50 cc Relaxed (max speed 58, shown 60 mph); 100 cc Standard (76, 80 mph); 150 cc Fast (94, 100 mph). Acceleration = max speed / 2.6. Rival rubber-band multipliers 1.06 / 1.09 / 1.11 (50/100/150). Rubber-banding also scales each rival 0.94 to 1.06 by its gap to the player. Rival objections against the player only occur at 100 cc and above.

## Driving model
- Steering: left/right (arrows or A/D). Brake: Down or S. Drift: Shift or Z. Use item: Space. Answer: A/B/C/D or 1/2/3/4. Sound: M. Continue after an answer: Enter or Space.
- Walls: road half-width 13 units; touching the wall at high speed scrapes (sparks) and slows.
- **Drift**: hold drift while steering above 35% of max speed. Holding charges a mini-turbo: past 0.55 s (blue sparks) release gives +0.5 s boost; past 1.3 s (orange sparks) gives +1.0 s.
- **Boost**: stacks up to 5 s; while boosting, top speed is 1.28x and acceleration 2.4x.
- **Ramps**: above 45% of max speed you launch (airtime 0.95 s, spin). Pressing drift in the air = trick; landing gives +1.3 s boost with a trick, +0.6 s without.
- **Boost pads**: +1.0 s when driven over (in the lane).
- **Bagels**: collectible; five give +1.2 s boost (counter resets); they respawn each lap.
- **Slipstream**: stay 5 to 22 units behind a rival, in line, for 1.2 s without boosting: +0.9 s boost.
- **Rocket start**: see countdown.

## Question gates and rewards
- 4 rows of docket boxes per lap (`GPL = 4`) x 3 laps = **12 questions per race**. Boxes are three lanes wide; driving through any lane triggers the question (hit box vanishes briefly).
- The race and music duck/freeze during the question. No deadline. Answer with mouse, tap, A to D, or 1 to 4.
- **Quick-launch window:** `quick = round(10 + (len(question)+len(right)+len(wrong options))/25)` seconds, so longer questions give more time (about 10 to 30 s). The bar shrinks to show it. NOTE: the menu copy says "inside 15 seconds"; the code uses this per-question window. See docs/5-known-issues.md.
- **Right answer:** streak +1; launch boost of 2.2 s if inside the window, otherwise 1.5 s (applied when the race resumes); 50% chance of a Nitro item, 50% an Objection item, if fewer than 3 items are held (otherwise "item slots are full"). Three or more correct in a row shows "N in a row".
- **Wrong answer:** streak resets; the question is re-inserted 3 questions later in the queue ("rematch") if it fits in the race, otherwise it will be prioritized for the next race. The player sees the rule, the source link and (in review) why their pick was wrong.
- **Items:** *Nitro* = +3 s boost. *Objection* = spins out and slows the nearest rival ahead (2.6 s slow, 1.1 s spin) or, with no one ahead, +1.6 s boost. Holding an Objection when a rival objects to you blocks it ("Overruled").
- **Rival objections:** when a rival passes a gate and "answers right" (random with its acc), they gain a 2.2 s boost and 30% of the time object against the nearest kart ahead within 4 to 70 units (possibly the player): 1.1 s warning banner, then spin 0.9 s, speed x0.55, boost cancelled, unless blocked. At most 2 attacks per race on the player; none in the last 250 units.

## Question selection and spaced repetition
- Track race: pool = that subject's questions (Grand Prix mixed = all subjects, interleaved round-robin by subject), shuffled then ordered by priority: wrong-and-due first (0), due (1), never seen (2), wrong-not-due (3), held/not-due (4).
- **Today's Docket** (daily mode): 12 questions from every subject, built once per calendar day and saved: up to 6 due for review, 4 unseen, 2 not-due, topping up from those groups if short. Race track is chosen by the day number among the 8 subject tracks.
- Per-question record (saved): s (times seen), c (times correct), w (currently flagged wrong), iv (interval days), due (day number), m (milestones), last (day last answered).
- Intervals: 1, 3, 7, 14, 30 days. A wrong answer sets due = tomorrow and resets. A right first answer on a later day than before advances the interval. A rule counts as **held** only after a right first answer on a later day than it was first met.
- Trophies per track (stored): Podium (finish 1st to 3rd), Win (1st), "80% first try" (at least 6 distinct questions and 80% right first time).
- Menu shows per track: "X of Y rules held", best finish, trophies; and Today's Docket shows how many are due, how many are new, and "practised N of the last 7 days".

## Race report (results screen)
Each distinct question is classified: **first try**, **recovered** (wrong then right on the rematch) or **missed/review**. Missed first, then recovered, then a collapsible "Right first time: N rules". Each row: status chip, the question, the right answer plus the rule, subject, source link; for questions with option notes, a "Why the other options are wrong" list showing the right answer, each wrong option with its reason, and tagging the option the player chose.

## Audio
All sound is generated in the browser with Web Audio (no audio files): beeps for events, an engine tone that follows speed, and an original looping step-sequenced soundtrack per track (bass, chords, melody, drums, noise hits), which ducks during questions and speeds up on the final lap. Sound toggles with M or the HUD button; mute state is saved. Audio starts after a user gesture.

## Accessibility and device support
Keyboard and touch (on-screen LEFT, RIGHT, ITEM, DRIFT, BRAKE buttons on coarse-pointer devices; speedometer and position move for phones). Focus-visible outlines, dialog role on the quiz, aria labels on key controls, `prefers-reduced-motion` honoured for banner and HUD animations, a no-WebGL message, and a short-screen layout (max-height 520 px) that puts answers in two columns.
