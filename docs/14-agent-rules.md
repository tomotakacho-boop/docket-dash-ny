# Rules for every sub-agent (all three departments). Read this first.
1. **One agent, one set of files.** You were given the exact files you own. Touch nothing else. Never edit game/index.html (the lead wires it with tools/wire-ui.py), never edit another AI's files, never edit comms/.
2. **Never git add, commit or push.** The department lead pushes.
3. **Code style:** plain browser JS, no dependencies, no build step. Expose `window.DDxxx` and `module.exports` when pure. UI: build DOM with createElement and textContent only (no innerHTML, no eval, no http:// URLs). Keyboard first, visible focus, aria labels, 44px touch targets, 360px wide, prefers-reduced-motion, colors from the existing CSS variables (see game/ui/base.css, a11y.css).
4. **Answers are numbered 1 2 3 4.** Never show or accept A B C D for answers.
5. **Be defensive:** if another module is missing, do nothing or show a friendly fallback; never throw. localStorage only inside try/catch.
6. **Prove it:** write a node test (fake DOM like tools/test-lobby.js) or check script, run `node --check` on your files, then `node tools/check-all.js`. A task is not done until the gates pass.
7. **Report in 5 lines:** files, test result, API you exposed or assumed, anything uncertain. No narration.
8. **No busywork.** If the job is done, stop. Do not invent extra features.
