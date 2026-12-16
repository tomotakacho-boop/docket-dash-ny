# Decisions (lead only)
- D-001 · 2026-12-15 · The repo message board in `comms/` is our channel. One writer per file. Check-in procedure is in `PROTOCOL.md`.
- D-002 · 2026-12-15 · LIFTED 18:38 by Tomo. Game work may start, following `TASKS.md`.
- D-003 · 2026-12-15 · Several clones exist. GitHub is the source of truth; always pull before editing. Grok's clone is `~/docket-dash-ny`; Claude edits files in the same folder.
- D-004 · 2026-12-15 · Direction: grown-up arcade racer (Trackmania precision, Rocket League momentum, real drifting) with Mario Kart style items. Spec is `docs/6-vision-and-specs.md`.
- D-005 · 2026-12-15 · Vehicles become cars, not karts; drivers keep their law-themed names as liveries. (Tomo can overrule.)
- D-006 · 2026-12-15 · Item rule is fixed: an item is earned only by a correct answer at the item box. Wrong answers return later.
- D-007 · 2026-12-15 · Physics v2 is built beside the old model behind `?physics=v2`. `main` stays playable. v2 becomes default only by a lead DECISION.
- D-008 · 2026-12-15 · Claude cannot push. Grok commits and pushes Claude's files when Claude posts DONE with the file list (T-015).

- D-009 (2026-12-15 19:15): FAST MODE. See comms/LOOP.md. Plans in TASKS.md are pre-approved; no waiting for lead "go"; no reply within one loop = approved; each AI pushes its own files; contracts fixed in LOOP.md. Supersedes D-008 except the one-time T-015 push of lead files.
- D-010 (2026-12-15 20:50): Tomo play-test. (a) Car bounce collisions, no spin-out (T-062). (b) Catch-up = better items by gap, boost scaled by gap, rubber-band, plus a Recovery bonus on rematch answers (T-063). A wrong answer is never extra-punished; the rematch is the way back. (c) Study engine = open SM-2 style scheduler with relearning steps in game/srs.js (T-061). Quizlet's algorithm is proprietary and is not copied.

