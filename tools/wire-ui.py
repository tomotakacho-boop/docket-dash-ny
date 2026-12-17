#!/usr/bin/env python3
"""Re-applies the lead's wiring to game/index.html. Idempotent: safe to run any number of times.
Use it if index.html was reset or merged badly:  python3 tools/wire-ui.py"""
import os, re
p = os.path.join(os.path.dirname(__file__), '..', 'game', 'index.html')
s = open(p, encoding='utf-8').read()

def after(s, anchor, add, marker):
    if marker in s: return s
    assert anchor in s, 'anchor missing: ' + anchor
    return s.replace(anchor, anchor + '\n' + add, 1)

# styles, in cascade order, appended after the last ui/*.css link that exists
css = ['ui/base.css','ui/menu.css','ui/hud.css','ui/quiz.css','ui/hud-speedo.css','ui/hud-drift.css','ui/hud-item.css','ui/hud-pos.css','ui/quiz-timer.css','ui/quiz-explain.css','ui/garage.css','ui/carpreview.css','ui/menu-polish.css','ui/results.css','ui/study.css','ui/phone.css','ui/a11y.css','ui/controls-hint.css','ui/garage2.css','ui/drill.css','ui/profile.css','ui/settings.css','ui/onboarding.css','ui/plan.css','ui/daily.css','ui/sharecard.css','ui/mp-results.css','ui/quickmatch.css','ui/emotes.css','ui/lobby.css','ui/hub.css','ui/packs.css','ui/home.css','ui/dialogue.css','ui/campaign.css','ui/tutorial.css','ui/menutour.css','ui/avatar.css','ui/review.css','ui/streak.css','ui/confidence.css','ui/dialogue.css','ui/campaign.css']
prev = 'ui/base.css'
for c in css[1:]:
    tag = '<link rel="stylesheet" href="%s">' % c
    if tag not in s: s = after(s, '<link rel="stylesheet" href="%s">' % prev, tag, tag)
    prev = c
# scripts after ui/ui.js
js = ['ui/hud-speedo.js','ui/hud-drift.js','ui/hud-item.js','ui/hud-pos.js','ui/quiz.js','ui/quiz-timer.js','ui/quiz-explain.js','ui/garage.js','ui/carpreview.js','ui/results.js','ui/study.js','ui/controls-hint.js','ui/garage2.js','ui/drill.js','ui/profile.js','ui/settings.js','ui/onboarding.js','ui/plan.js','ui/daily.js','ui/sharecard.js','ui/mp-results.js','ui/quickmatch.js','ui/emotes.js','ui/lobby.js','ui/packs.js','ui/avatar.js','ui/review.js','ui/streak.js','ui/confidence.js','ui/dialogue.js','ui/campaign.js','ui/campaign-glue.js','ui/hub.js','ui/home.js','ui/tutorial.js','ui/menutour.js','ui/bridge.js']
prev = 'ui/ui.js'
for j in js[:]:
    tag = '<script src="%s"></script>' % j
    if tag not in s: s = after(s, '<script src="%s"></script>' % prev, tag, tag)
    prev = j
# engine-side libraries lead owns
for lib, anchor in (('liveries.js', 'items.js'), ('srs.js', 'liveries.js'), ('progression.js', 'srs.js'), ('cosmetics.js', 'progression.js'), ('net-protocol.js', 'cosmetics.js'), ('packs.js', 'net-protocol.js'), ('packs/bar-ny/pack.js', 'packs.js'), ('campaign-compat.js', 'campaign.js')):
    tag = '<script src="%s"></script>' % lib
    if tag not in s: s = after(s, '<script src="%s"></script>' % anchor, tag, tag)
# viewport, canvas focus target, quiz result semantics, study section, touch hint
s = s.replace('<meta name="viewport" content="width=device-width, initial-scale=1">', '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">')
s = s.replace('<canvas id="cv" aria-label="Race track">', '<canvas id="cv" tabindex="-1" aria-label="Race track">')
s = s.replace('<div id="quizout" class="hidden">', '<div id="quizout" class="hidden" role="group" aria-labelledby="quizhead" aria-describedby="quizwhy">')
if 'id="study"' not in s:
    s = s.replace('<section id="daily" aria-label="Today\'s Docket"></section>', '<section id="daily" aria-label="Today\'s Docket"></section>\n      <section id="study" aria-label="Study progress"></section>', 1)
if 'keys-touch' not in s:
    s = s.replace('<div class="keys" aria-label="Controls">\n', '<div class="keys" aria-label="Controls">\n      <span class="keys-touch">Touch: left and right to steer, DRIFT to hop and hold, ITEM to use, BRAKE to slow, tap an answer.</span>\n', 1)
s = s.replace('<kbd>A</kbd> <kbd>B</kbd> <kbd>C</kbd> <kbd>D</kbd> answer', '<kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> <kbd>4</kbd> answer')
for a, b in zip('ABCD', '1234'): s = s.replace('<b>%s</b><span></span>' % a, '<b>%s</b><span></span>' % b)   # answers use keys 1-4 (Tomo)
open(p, 'w', encoding='utf-8').write(s)
print('index.html wiring applied')
