#!/usr/bin/env python3
"""Docket Dash swarm: Claude, ChatGPT and Grok work on the game in a shared folder.
Usage:  python3 orchestrate.py "your goal for this run" [--rounds 2] [--dry-run]
Needs only Python 3.8+ (no installs). Keys come from environment variables.
Each agent may edit ONLY its own file. Edits are applied as exact SEARCH/REPLACE blocks,
syntax-checked with node (if installed), backed up first, and rolled back on failure."""
import os, sys, json, re, shutil, subprocess, time, argparse, urllib.request, urllib.error
ROOT = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(ROOT)  # project root (this script lives in tools/)
PROJ = ROOT
GAMEFILES = ("index.html", "game.js", "questions.js")
def P(f): return os.path.join(PROJ, "game", f) if f in GAMEFILES else os.path.join(PROJ, f)

AGENTS = {
  "chatgpt": dict(provider="openai", model=os.environ.get("OPENAI_MODEL", "gpt-5"), owns="questions.js",
    role="CONTENT agent. You own questions.js. Add/improve bar-exam questions in the exact existing Q(...) format, "
         "plus D3, WHYNOT entries for each new id. You have NO internet here, so you cannot verify rules against sources: "
         "put the comment /* UNVERIFIED */ right before every new Q( line so a human can audit them. Never invent source URLs; "
         "reuse the helper functions (frcp, fre, usc, ny, ...) only when you are sure of the section."),
  "grok": dict(provider="xai", model=os.environ.get("XAI_MODEL", "grok-4"), owns="game.js",
    role="ENGINE agent. You own game.js: kart physics, rival AI, items, track layouts, performance, bugs. "
         "Keep three.js r128 APIs only. Make small, safe, targeted edits."),
  "claude": dict(provider="anthropic", model=os.environ.get("ANTHROPIC_MODEL", "claude-sonnet-5-5"), owns="index.html",
    role="UI/QA agent. You own index.html (menu, HUD, quiz card, results, CSS, accessibility, mobile). "
         "Make small, safe, targeted edits."),
}
FORMAT = """Reply in this exact format:
NOTES:
<2-6 lines for teammates: what you changed, what you need from the other agents>
EDITS:
<<<<<<< SEARCH
<exact existing text, copied verbatim, must appear exactly once in YOUR file>
=======
<replacement text>
>>>>>>> REPLACE
(repeat the block for each edit; use as many as needed; keep each SEARCH short but unique)
If you have no safe edit, write EDITS: none."""

def http(url, headers, body):
    req = urllib.request.Request(url, json.dumps(body).encode(), {**headers, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=900) as r: return json.load(r)
    except urllib.error.HTTPError as e:
        raise SystemExit(f"API error {e.code} from {url}: {e.read().decode()[:600]}")

def call(agent, system, user, dry):
    if dry:
        return f"NOTES:\n(dry run) {agent} would work on its file.\nEDITS: none"
    p = AGENTS[agent]["provider"]; m = AGENTS[agent]["model"]
    if p == "anthropic":
        k = os.environ.get("ANTHROPIC_API_KEY") or sys.exit("Set ANTHROPIC_API_KEY")
        r = http("https://api.anthropic.com/v1/messages", {"x-api-key": k, "anthropic-version": "2023-06-01"},
                 {"model": m, "max_tokens": 16000, "system": system, "messages": [{"role": "user", "content": user}]})
        return "".join(b.get("text", "") for b in r["content"])
    url, key = (("https://api.openai.com/v1/chat/completions", "OPENAI_API_KEY") if p == "openai"
                else ("https://api.x.ai/v1/chat/completions", "XAI_API_KEY"))
    k = os.environ.get(key) or sys.exit(f"Set {key}")
    r = http(url, {"Authorization": f"Bearer {k}"},
             {"model": m, "messages": [{"role": "system", "content": system}, {"role": "user", "content": user}]})
    return r["choices"][0]["message"]["content"]

def read(f): return open(P(f), encoding="utf-8").read()

def context_for(agent, goal):
    own = AGENTS[agent]["owns"]
    parts = [f"GOAL FOR THIS RUN: {goal}\n", "=== README.md and workflow ===\n" + read("README.md")+"\n\n"+read("docs/4-multi-agent-workflow.md"),
             "=== NOTES.md (shared log) ===\n" + read("NOTES.md")[-6000:],
             f"=== YOUR FILE (full): {own} ===\n" + read(own)]
    for f in ("index.html", "game.js", "questions.js"):
        if f != own: parts.append(f"=== {f} (read-only, first 2500 chars) ===\n" + read(f)[:2500])
    return "\n\n".join(parts)

BLOCK = re.compile(r"<<<<<<< SEARCH\n(.*?)\n=======\n(.*?)\n>>>>>>> REPLACE", re.S)

def apply(agent, reply, backup_dir):
    own = AGENTS[agent]["owns"]; path = P(own)
    notes = reply.split("EDITS:")[0].replace("NOTES:", "").strip()
    old = read(own); new = old; applied = 0
    for s, r in BLOCK.findall(reply.split("EDITS:", 1)[-1]):
        if new.count(s) != 1: print(f"  [{agent}] skipped an edit: SEARCH text found {new.count(s)} times"); continue
        new = new.replace(s, r, 1); applied += 1
    if applied:
        os.makedirs(backup_dir, exist_ok=True); shutil.copy(path, os.path.join(backup_dir, own))
        open(path, "w", encoding="utf-8").write(new)
        if own.endswith(".js") and shutil.which("node"):
            if subprocess.run(["node", "--check", path], capture_output=True).returncode:
                open(path, "w", encoding="utf-8").write(old); print(f"  [{agent}] syntax check FAILED, rolled back"); applied = 0
    with open(P("NOTES.md"), "a", encoding="utf-8") as n:
        n.write(f"\n## {agent} ({time.strftime('%Y-%m-%d %H:%M')}), {applied} edit(s) applied\n{notes}\n")
    print(f"  [{agent}] {applied} edit(s) applied to {own}")

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("goal"); ap.add_argument("--rounds", type=int, default=1)
    ap.add_argument("--dry-run", action="store_true"); a = ap.parse_args()
    bk = os.path.join(ROOT, "backups", time.strftime("%Y%m%d-%H%M%S"))
    for rnd in range(1, a.rounds + 1):
        print(f"Round {rnd}")
        for agent in ("chatgpt", "grok", "claude"):
            sysmsg = f"You are the {AGENTS[agent]['role']}\nYou are one of three AI agents (ChatGPT, Grok, Claude) building the same game. " \
                     f"You may only edit {AGENTS[agent]['owns']}. Legal rules must never be added from memory without the UNVERIFIED tag.\n{FORMAT}"
            apply(agent, call(agent, sysmsg, context_for(agent, a.goal), a.dry_run), os.path.join(bk, f"r{rnd}-{agent}"))
    print("Done. Read NOTES.md. Originals are in backups/. Audit every /* UNVERIFIED */ question before shipping.")
