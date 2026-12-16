# Play-test checklist for Tomo (lead, T-068)
Use this once Grok's integration (T-066) is on `main`. Open `game/index.html` with `?physics=v2` added to the address (for example `.../index.html?physics=v2`). Without the flag you get the old driving. Say what felt wrong in plain words; "feels floaty", "too grabby", "can't tell when I'm drifting" are all useful.

## 1. Driving feel (new physics)
- Straight road: does the car feel heavy and stable, not on rails? Does it keep drifting sideways a little when you turn hard at speed?
- Steering: tight at low speed, wider at high speed? Any twitchiness?
- Drift: hold Shift or Z in a turn above about 40% speed. Does the car slide at a controllable angle (about 35-45 degrees)? Does the speed loss feel small? Release: do you get a mini-turbo, and does the meter show blue then orange then purple?
- Walls: scrape along one (should glance off, small speed loss) vs hit head-on (bigger loss). Any getting stuck?
- Jumps and landings: anything strange?

## 2. Car-to-car bounce
- Ram a rival from the side and from behind. Do both cars bounce apart with a squash, sparks and a short shake, without a spin-out? Can you chain-bounce back and forth (should not)?

## 3. Catch-up
- Deliberately fall to 5th or 6th. Answer questions correctly. Do you get stronger items (Gavel, Nitro) and a longer boost? Can you reach 3rd or better within the race?
- Get a question wrong: you should get no item and nothing extra bad. Does the question come back about 3 questions later, then again after about 8 more? Answer the rematch right: a bonus boost.
- Does the lead car ever feel like it cheats (sudden slowdown or speed-up)?

## 4. Item box and quiz
- Docket box freezes the race, four answers, keys 1-4 or A-D work, a thin ring drains for the fast bonus (no time limit).
- Wrong answer: you see the rule, why your pick fails and the source link.
- Items: Nitro, Objection, Injunction (oil), Gavel (homing hit), Stay (shield), up to 3 held, HUD item slot shows them and animates on use.

## 5. HUD and menu
- Speedometer in mph, position and lap chip, drift meter. Anything overlapping or unreadable?
- Menu: Today's Docket, Study panel (subject bars, due count, exam date), car and livery picker (if wired), cc picker.
- Phone (if you can): landscape and portrait, DRIFT button reachable, quiz fits without scrolling.

## 6. Studying
- After a race: the report lists missed rules with sources. Come back later in the day: do the missed ones appear first? Does the Study panel's memory bar move?

## What to send back
Three lines is plenty: the one thing that felt best, the one thing that felt worst, and anything broken (what you pressed, what happened). Lead triages it into TASKS.md.
