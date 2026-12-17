# Multiplayer design (lead: Claude). Status: the match flow below runs behind ?mp=1. Lobby screens and the rest of this design are still the plan.

Goal (Tomo, play-test 2): 2 to 4 friends on different devices join one lobby with a short code (Jackbox / Kahoot style), race each other, and answer bar questions during the race.

## Constraints we must respect
- The game is a static site (GitHub Pages). There is no server and no accounts. No API keys in the repo, ever.
- So connections are browser to browser (WebRTC). A free public "signaling" broker only introduces the players; race data then flows peer to peer.
- Some networks (strict school or office Wi-Fi, some mobile carriers) block peer to peer. We show a clear "could not connect, try another network" message. A paid relay (TURN) is out of scope for now.

## Transport (decision D-011, Grok builds it)
- Library: PeerJS, pinned version loaded from cdnjs (exact version, two weeks old or more). Fallback if its public broker is unreliable: Trystero (serverless signaling). Behind one small adapter so we can swap.
- Room code: 4 LETTERS from `BCDFGHJKLMNPQRSTVWXZ` (consonants only, like Puffer Party: easy to say aloud, and random codes cannot spell words). If the peer id is already taken the host picks another code. The host's peer id is `ddny-` + code. Joiner types the code, connects to the host.
- Topology: star. Host is the hub; up to 3 guests. Host relays messages between guests.
- Each device simulates ITS OWN car (no lag on your own driving) and sends its state at 20 Hz. Everyone else's car is smoothed (interpolated) from those snapshots.
- Race start: host sends `start` with a shared seed and a start time (host clock + 3 s). Guests count down locally from that time.
- Contact between cars is cosmetic and local (each device bumps the ghost it sees). No authoritative collision in v1.
- Items: the holder's device decides use. Hazards (Injunction) and homing hits (Gavel) are sent as events; the target's device applies the effect to its own car.
- Disconnect: the car turns into a slow AI rival so the race finishes. Host leaving ends the lobby (v1).

## Messages (JSON, short keys; schema lives in game/net-protocol.js, lead owned, with a validator)
`hello {name, livery, v}` `lobby {players:[{id,name,livery,ready}], subjects, laps, track}` `ready {on}` `start {seed, t0, track, laps, qseed}` `state {t,d,dist,speed,drift,item}` `item {kind,from,to,at}` `answer {qid,ok,ms}` `finish {t, place, correct}` `bye {}`
Everything received is validated (types, ranges, string length). Names are plain text (no HTML). Rate limited.

## Questions in multiplayer (decision D-011)
Problem: players are at different spots on the track, so they open boxes at different times; and each player has their own study history.
Rules:
1. **Same questions, same order for everyone.** The host picks subjects and a seed; every device builds the same list with a seeded shuffle. Box number n always asks question n. Fair, and comparable results.
2. **Each player answers on their own screen at their own pace.** No waiting for others. The quiz pauses only YOUR car (as today); others keep racing, so a slow answer costs places. That is the study pressure.
3. **Your answers still feed YOUR study scheduler** (DDSRS) on your own device, so multiplayer counts as studying.
4. **Seed choice:** host's subject list, and cards are drawn from the shared pool only. Everyone sees the same stem; nobody has to have "seen it before".
5. **Items stay gated by the quiz,** same rule as solo. Right answer = item. Wrong = rematch later (per player).
6. **Fast-answer bonus is per player;** nobody can see the question text of another player's current box.
7. **Results screen:** race order, each player's correct count and average answer time, and a "questions anyone missed" review everyone can study from afterwards.
8. **Catch-up still applies** (gap to the leader across all players).
Open for Tomo: do you want an optional "everyone answers the SAME box question at once" party mode later? Not in v1.

## Lobby UI (Claude, game/ui/lobby.js + lobby.css)
Menu gets "Play with friends": Host (shows big code, copy button, player list with livery color and ready check, subjects, laps, Start for host only) and Join (code box, name, livery). Works with keyboard and touch. Errors in plain words: code not found, lobby full (4), connection blocked, host left.

## Privacy and safety
No accounts, no stored personal data. Names are what players type. The public broker sees IP addresses and room ids, like any WebRTC site; say so on the Join screen in one line. Codes expire when the host leaves.

## Work split
- Grok: `game/net.js` (adapter, lobby transport, 20 Hz state, ghost cars, item events, disconnect to AI), integrate with race loop behind `?mp=1` until it works.
- Claude: `game/net-protocol.js` + `tools/check-net.js` (schema, validators, seeded question list), lobby UI, results additions, `DDSRS.buildSeeded`.
- ChatGPT: make sure every question works in a shared seeded list (unique ids, no dependency on order), and a "multiplayer-safe" flag if any question needs a prior one.
- Milestone M6: two browser tabs on one machine can race each other via a code. Then two devices.

## Shipped match flow (?mp=1)

This is the path in `game/net.js`. It runs only while the room is open. A solo race does not send these messages.

1. The host's Start sends `room` first, then `start`. `room` is `{type:'room', pack, subjects, laps}`. `subjects` is the list picked in the lobby. `start` is `{type:'start', seed, t0, track, laps, qseed}`. `track` is that one subject when the host picked one, and `mixed` when they picked more than one. `laps` is 1 to 20.
2. `seed` and `qseed` are the same number: a hash of the room code plus every player's nonce. The host relays each nonce with the sender id, so a second guest does not replace the host nonce. A guest leaves if `qseed` does not match the nonces it has.
3. `t0` is the host's clock plus 3 seconds. The host and every guest call the race start, then set the countdown so `state` becomes `race` at `t0`. They do not use the solo intro timer.
4. Each device builds the question list with `DDSRS.buildSeeded(pool, subjects, qseed, boxes)`. `boxes` is gates per lap times laps. Same seed and same subject list means the same question ids in the same order. Each player still answers on their own screen.
5. During the race each device sends `state` at 20 Hz. The host relays those snapshots. Other cars use the relayed `dist`, `d`, and `speed`. They are not driven by the solo rival AI.
6. When a car finishes, that device sends `finish` `{t, place, correct}`. `t` is that device's race time, `place` is 1 to 4, `correct` is how many of its answers were right. The host relays it with `from` set to the sender id. A guest files the result under that id, and files a finish with no `from` under the host. One guest finishing does not close the room. A `bye` still follows the sender-id rule: a guest ignores a bye that names someone other than the host.
7. The results step calls `DDUI.results.decorate` on `#results` and `DDUI.mpresults.show`. The board lists each player with place, time, and correct count, and lists the questions this device missed.

## Addendum: avatars and usernames (D-016, 2026-12-16)
Local-first: a profile = username + avatar, stored only in this browser (`docketdash.avatar`). No accounts, no server.
- **Avatar kinds:** a preset (law-themed glyph + colour, drawn with SVG/CSS) or an uploaded photo. An upload is decoded in the browser, centre-cropped and re-encoded to a 64x64 JPEG (about 4-6 KB), so no original, EXIF or location data is kept.
- **Who sees what:** uploaded photos are shown only to people in a **private code room**, and only if the owner turns on "Share my photo with friends" (off by default). In **Quick Match** (strangers) everyone sees preset avatars only; the photo never leaves the device. Reason: user images shown to strangers are a moderation risk we cannot police without a server.
- **On the wire:** one `profile` message at join: `{name, preset, color, photo?}`; `photo` only for private rooms, a `data:image/jpeg;base64,` string under 8 KB. The receiver validates the prefix and size, re-decodes it on a canvas and re-encodes before display; anything invalid becomes the preset. Rate-limited like every other message.
- **Usernames:** 3-16 characters, letters/digits/space/`_-.`, filtered against a small blocklist, default "Counsel" + number; shown in lobby, race tags, results and emotes. Report/Leave buttons always visible.
