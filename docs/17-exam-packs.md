# Exam packs: many exams, one game (D-013)

Tomo's call (2026-12-16): the audience is post-college adults sitting graduate and licensing exams. Bar exam stays the flagship and must not regress. Add exam packs the player picks from the main menu, plus freedom to customize.

## Rules
1. **Original content only.** LSAT, MCAT, GRE, GMAT etc. are copyrighted. Never copy or closely paraphrase real or prep-company questions. Write original questions on public-domain or openly licensed material (statutes, OpenStax, government sources). Every question needs `src` + `url`, else the tag `/* UNVERIFIED */`.
2. **Not affiliated.** The pack screen says "Unofficial practice. Not affiliated with or endorsed by the test makers." Do not use official logos.
3. **Bar-NY is untouched.** It keeps storage keys `docketdash.*` (no migration). New packs use `docketdash.<packId>.*`.
4. **Medical/legal-style accuracy:** MCAT/other science packs cite OpenStax or similar; anything uncertain is tagged UNVERIFIED and hidden from the daily set.

## Pack shape (`game/packs/<id>/pack.js` registers `DDPacks.register({...})`)
`id` (kebab), `name`, `short`, `kind` (law|grad|med|business|other), `blurb`, `subjects[]` (`{id,label,short}`), `terms` (`{docket:'Docket', brief:'Brief', court:'Courtroom'}` so menu words can be re-themed, e.g. MCAT "Rounds"), `accent` (one hex), `questionFiles[]`, `jurisdiction` (optional, state packs), `status` (`ready|beta|soon`).
Questions keep the existing fields (`id,t,topic,q,a,d,x,why,src,url,lvl,mnemonic`). `t` must be one of the pack's subject ids. Ids are prefixed with the pack id.

## Roadmap of packs
Ready now: **bar-ny** (179 q). First new: **lsat** (logic games excluded; reasoning and reading skills, original passages), **gre** (vocab, quant, short reading), **mcat** (bio/biochem, chem/phys, psych-soc), **bar-ca**, **bar-ucc/MBE-generic**. Start each at 40+ original questions, grow by lvl. `soon` packs show in the picker greyed out so users see the roadmap.

## Freedom for the player (what people love)
Pack picker; per-pack subject toggles ("only Torts + Contracts"); session length 6/12/20/Endless; difficulty curve on/off; timer on/off/relaxed (accessibility); exam date per pack; theme accent per pack; "mix packs" mode later (T-113).

## Split
- **Claude:** pack registry + validator, picker UI, per-pack settings, menu re-theming, QA.
- **Grok:** engine reads the active pack (subjects, `terms`, SRS/progress keys per pack, `?pack=` URL param, lobby carries the pack id so multiplayer rooms are one pack).
- **ChatGPT:** content for each pack, sources, `tools/check-pack-content.js` (field checks, id prefix, subject ids, no duplicate stems, UNVERIFIED hygiene).
