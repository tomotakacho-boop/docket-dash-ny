# 5. Known issues, observations and open questions

These were noticed while documenting the code. They are observations, not confirmed bugs; check each before fixing.

1. **Quick-launch copy vs code.** The menu text says a right answer "inside 15 seconds earns a bigger launch". The code (`present()`) computes a per-question window: `round(10 + (question + right answer + wrong options length)/25)` seconds, roughly 10 to 30 s. Pick one behaviour and make text and code agree.
2. **Data counts in documentation.** Earlier notes quoted only rule-recall counts (93). The bank has 163 questions including 70 fact patterns.
3. **Saved progress is browser-local.** Clearing site data or switching browsers resets all spaced-repetition progress. No export or import exists.
4. **Export/import of progress.** Engine class (`save.cc`), driver (`save.driver`), best finishes, trophies and per-question records are all saved in localStorage, but there is no way to back them up or move them between devices.
5. **Single-file size.** game.js is one 983-line IIFE with long dense lines; edits need exact-match search blocks. Prefer small unique SEARCH strings.
6. **No automated test suite.** Only the `window.__dd` hooks and the load-time data checks. A headless-browser smoke test (load, `__dd.sim(...)`, assert state reaches results) would help.
7. **Accuracy of legal content depends on dated verification.** Rules were checked 2026-12-14; later changes are not tracked. The New York track (33 questions) is the most likely to go stale.
8. **Third-party hosting.** The game needs the CDN scripts (three.js and postprocessing) and Google Fonts to load; fully offline use needs vendoring them locally.
9. **Non-New-York, non-https source.** Question `rpa-2` (Real Property fact pattern) cites a Florida statute (Fla. Stat. § 695.01(1)) with an http:// link. Confirm it is meant to be there for a New York bar-prep game (and that the rule it teaches matches the MBE/New York rule), then fix the link or replace the question.
