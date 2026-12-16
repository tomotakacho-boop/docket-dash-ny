# Simpler main menu and a real tutorial (D-014)

Tomo (2026-12-16): the main menu is too chaotic. Make sections, big clear entries (Play now, Multiplayer, Tutorial...), and a tutorial that teaches step by step on the actual track with a rolling start, like a traditional game.

## Home menu (Claude: `game/ui/home.js`, `home.css`)
Top level shows only: **Play now** (opens race setup: pack, driver, class, track), **Multiplayer** (Play with friends, Quick Match), **Tutorial**, **Garage** (Customize), **Study** (Drill, Today's Docket, study plan), **Profile**, **Settings**. The existing rules text, controls list and exam facts move into collapsible "How it works" and "About this exam" sections. Daily card stays as one compact tile. First visit highlights Tutorial. All keyboard reachable, 44px targets, phone first.

## Tutorial flow (rolling start, no countdown, no rivals until step 6)
1. **Steer** the car at speed along a wide gentle curve. (left/right or A/D)
2. **Brake** briefly. (down/S)
3. **Drift**: a marked turn; hold Shift/Z while turning; release for a mini-turbo boost.
4. **Docket box**: drive through a box, the race freezes on a gentle tutorial question; answer with **1 2 3 4**. A right answer gives an item; a wrong one shows the rule, and the tutorial repeats a question (no failing).
5. **Use the item** with Space.
6. **One easy lap** with two slow rivals; finishing ends the tutorial with a "You're ready" card. Skippable at every step (Esc or Skip); `docketdash.tour` marks done; replayable from the menu.
Touch users get touch prompts (buttons highlighted), keyboard users get key icons. Text is short, one instruction at a time, and the game never blocks waiting for a perfect move (after 12 s a hint appears, after 25 s the step offers Skip step).

## Engine contract (Grok)
Entry: `DD.startTutorial()` and `?tutorial=1`. Uses track id `tutorial` (ChatGPT designs it in tracks data: short, wide, one marked drift turn, one box line). Rivals are off until step 6 (`DD.tutorial.rivals(on)`); step 6 uses 2 rivals at 70% pace. Rolling start: car begins at ~60% top speed, no countdown.
Events (the engine dispatches `window.dispatchEvent(new CustomEvent('ddtutorial', {detail:{type, ...}}))`):
`steer` (held >0.4 s), `brake`, `driftStart`, `miniturbo {tier}`, `boxHit`, `answered {ok}`, `itemGot {id}`, `itemUsed {id}`, `lap`, `finish`. API: `DD.tutorial.on` (bool), `DD.tutorial.forceBox(frac)`, `DD.tutorial.rivals(on)`, `DD.tutorial.say` is NOT in the engine (the page owns all text). While on: no Quit penalty, no progress/SRS/retainer credit, no leaderboard, tutorial questions never enter the SRS.

## Content (ChatGPT)
`track id 'tutorial'` data; 4 gentle tutorial questions (id prefix `tut-`, subject 'tutorial', not in any pack or SRS), written as Q&A about the game itself or very basic law/general knowledge, with a friendly `why`; step copy proofread (max ~12 words per prompt).

## Claude: `game/ui/tutorial.js/.css`
Step machine driven by `ddtutorial` events; prompt card with key icons, progress dots (1 of 6), Skip, hint timers, finish card, replays from Home. Tested with simulated events.
