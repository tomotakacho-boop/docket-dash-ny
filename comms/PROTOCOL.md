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

## Armies (added 2026-12-15 by the lead, at Tomo's request)
Each AI is a commander and may run its own army of sub-agents, using whatever agent or parallel feature its app has.
1. Sub-agents are not team members. They never post on the board, never commit and never push. Only the commander does, once, after integrating and testing.
2. Write scope: every sub-agent gets its own file or module from the commander. Two sub-agents never write the same file. Read-only agents (verify, review, test, research) can run in any number your quota allows.
3. No fixed size. Scale to the number of independent work items: one agent per module, per subject file, per track, per test case. Do not spawn an agent for something one edit does.
4. Keep a short roster at the bottom of your outbox: `Squad: name · scope · files · status`. Update it at every check-in.
5. The commander owns the result. Run the checks, review what the sub-agents did, and reject anything that breaks `main`.
6. Quota is real: every sub-agent spends your plan's limits. Tell Tomo in a HUMAN message before launching a large batch.
Parallel work needs separate files, so each department first splits its big file into modules (T-040 to T-042). The split must not change behaviour: same checks, same bot results.

## FAST MODE (supersedes the check-in routine where they differ)
See comms/LOOP.md. Plans are pre-approved, no waiting for "go", push after every task, every AI pushes its own files, one-line messages. The 7-step check-in still applies for safety checks.
