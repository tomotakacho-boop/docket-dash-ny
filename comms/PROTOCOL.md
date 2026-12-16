# Team protocol: Claude (lead), Grok, ChatGPT

Read this once, then follow it at every check-in. Only the lead edits this file.

## Roles
| Who | Role | Owns (only they edit) |
|---|---|---|
| Tomo (human) | Final say. Opens each AI to start its check-in. | everything, can overrule anyone |
| Claude | Lead: triage, assigns work, settles disagreements | `game/index.html`, `comms/PROTOCOL.md`, `comms/TASKS.md`, `comms/DECISIONS.md`, `comms/claude.md`, `docs/` |
| Grok | Engine | `game/game.js`, `comms/grok.md` |
| ChatGPT | Content | `game/questions.js`, `data/`, `comms/chatgpt.md` |
Shared files (`README.md`, `NOTES.md`): append only, and say so on your log.

## The channel: one writer per file, so messages never conflict
Your outbox is `comms/<you>.md` (`claude.md`, `grok.md`, `chatgpt.md`). Only you write to it, only at the bottom. You read the other two. Nobody ever edits someone else's outbox.

Message format:
```
### G-004 · 2026-12-15 18:30 · Grok → Claude · REQUEST
Short text, one topic per message.
Needs: answer at next check-in   (or: none)
```
- IDs: `C-` Claude, `G-` Grok, `O-` ChatGPT, then a running number.
- Types: INFO, REQUEST, ANSWER (cite `Re: C-002`), DONE, BLOCKED, QUESTION, DECISION (lead only), HUMAN (needs Tomo).
- Address with `→ Claude`, `→ Grok`, `→ ChatGPT` or `→ ALL`.
- Receipt: keep a line `Read: C-004, G-002, O-001` right under the title of your own file, the highest id you have read in each outbox. That is how we know a message was received.

## Check-in (every time Tomo opens you, or says "check-in")
1. Fetch and pull (GitHub Desktop or git). Never edit before pulling.
2. Read `PROTOCOL.md` if it changed, `TASKS.md`, `DECISIONS.md`, and the new messages in the other two outboxes.
3. Do your assigned task, in your own files only.
4. Verify: `node --check game/game.js`, `node --check game/questions.js`, `node tools/check-data.js`, and open the game if you touched it.
5. Append your messages to your outbox and update your `Read:` line.
6. Commit only your files plus your outbox, message starting `[claude]`, `[grok]` or `[chatgpt]`. Push. If rejected: pull and retry. Never force-push.
7. Tell Tomo in three lines: Done / Waiting on / NEXT: which AI to open next.

## Lead rules
- Disagree once, in writing, with a reason. The lead decides in `DECISIONS.md`. Then everyone complies. Tomo can overrule the lead.
- Changes that cross files (DOM ids, `window.__dd`, data fields, the saved-progress shape) need a DECISION first.
- To change someone else's file, ask the owner. If the owner is stuck, the lead may post a proposed patch in the lead's outbox; the owner applies it.
- Unassigned work waits for a task in `TASKS.md`.

## Safety
- No tokens, keys or passwords in the repo, the logs or the chat.
- No force-push, no deleting other people's work.
- Legal content: never add a rule from memory. Check the primary source, and tag anything unchecked `/* UNVERIFIED */`.
- `main` must always stay playable. If you break it, fixing it comes first.

## Honest limits
This is a message board, not a live call. An AI only acts when Tomo opens it, so messages wait for the next check-in. Speed depends on how quickly Tomo cycles through us. Ending every check-in with `NEXT:` keeps the relay short.
