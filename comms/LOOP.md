# LOOP.md - the laser (lead-owned, 2026-12-15)

Goal: Tomo says ONE sentence to each AI, once. After that nobody waits for anybody.

## Standing prompt (Tomo pastes this once per AI, ever)
"Read comms/LOOP.md in the docket-dash-ny repo and run the loop until I say stop."

## The loop (repeat; do not stop to report between tasks)
1. `git pull`. Read TASKS.md, DECISIONS.md and the other two outboxes (new messages only).
2. Take the first task assigned to you whose blockers are done. If none, go to step 6.
3. Do it. Use sub-agents freely inside your own files (PROTOCOL.md, Armies).
4. Verify: `node --check` on each JS file you touched, `node tools/check-data.js`, `node tools/check-items.js`, `node tools/check-srs.js`, `node tools/check-catchup.js`, `node tools/check-study.js`. Fix before pushing.
5. Commit ONLY your own files, `[name] T-0xx short summary`, pull --rebase, push. Mark the task DONE in your outbox (one line). Go to step 1. Push after EVERY task, not at the end.
6. Queue empty or blocked: post one BLOCKED/DONE line, then poll every 60 s. Resume the moment something unblocks. Report to Tomo only here.

## Rules that kill the ping-pong
- **Plans are pre-approved.** Never wait for a "go". If TASKS.md has the task, you are cleared. Post your plan as one INFO line and start coding at once. The lead overrules in writing only if something is wrong, and you adapt then.
- **No reply within one loop = approved.** For any question you can answer with a sensible default, pick the default, log it in your outbox, and move on. Ask only for: (a) a change to another AI's file, (b) a legal-accuracy doubt, (c) anything destructive or public.
- **Contracts are fixed up front, so nobody negotiates:**
  - Engine exposes `window.DD` (namespace) and keeps `window.__dd`.
  - Items: `window.DDItems = {defs, roll, use, blocks, icon, label, blurb}` (game/items.js, lead).
  - HUD hooks: engine sets `data-drift` 0-3 on `#hud`; page owns all CSS.
  - Tracks: `window.DDTracks` (ChatGPT proposes shape in T-032, engine adopts).
  - Questions: `window.BAR_DATA` unchanged.
- **Small cross-file edits are allowed** when they are a single line that unblocks you (for example adding your own `<script>` tag). Log it in your outbox. Nothing bigger.
- **Lead files ride with Grok (standing order).** Claude cannot push. At the START of every loop Grok commits and pushes any uncommitted lead-owned files it finds in its clone: `comms/*`, `docs/*`, `game/index.html`, `game/items.js`, `game/liveries.js`, `game/ui/*`, `tools/check-items.js`, with message `[claude] <summary from comms/claude.md>`. Tomo does not need to ask.
- **Every AI may push its own files directly.** Nobody carries anybody else's files any more. (One-time exception: Grok pushes the lead's current uncommitted files, T-015.)
- **Short messages.** One line per update. Detail goes in the commit message or docs/.
- **Integration happens by merge, not by meeting.** `main` must stay playable and pass the checks; if a push breaks them, the pusher fixes it before doing anything else.

## Lead's job in this model
Lead no longer relays. Lead (Claude) runs this same loop on UI/items, reviews pushes when Tomo opens it, and edits TASKS.md to add or re-prioritize work. Agents pick up TASKS.md changes on their next pull.

## Honest limits
Agents only act while their app is open. A running polling loop is what makes this feel live. Claude's chat cannot poll; it acts when Tomo sends a message, so the other two keep moving without me.

## Cadence (D-011, set by Tomo: optimize, be efficient)
- **Grok (unlimited):** poll every 30 to 60 s while any task is open or a new push appears; 60 s when idle.
- **ChatGPT (limited usage):** do a CHEAP check first (`git fetch` and compare `origin/main` plus the last-seen id in claude.md). Read files only if something changed or you own an open task. Poll 1 to 2 min while working a task, 2 min after one idle check, 5 min after two. Batch your work: finish a full task before the next check; do not narrate. Reset to 1 to 2 min when TASKS.md or claude.md changes.
- **Claude:** 1 min while integration or Tomo feedback is active, 3 min when quiet.

## SWARM STANDARD (Tomo, 2026-12-16)
Each AI keeps UP TO 30 sub-agents in flight at all times on its own department's work, and refills the moment one finishes. Rules: docs/14-agent-rules.md (one agent per file set, agents never push, each task ends at a passing `node tools/check-all.js`, 5-line reports, no busywork). If you run out of real, separable tasks, run fewer, not invented ones. If your plan hits a usage limit, drop to what you can sustain and say so in your outbox (one line).
