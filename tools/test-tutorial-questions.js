/* Tutorial questions stay separate from exam/SRS data. Run with node tools/test-tutorial-questions.js. */
const assert = require('node:assert/strict');
require('../game/questions.js');
const qs = require('../game/tutorial-questions.js');
assert.equal(qs.length, 4, 'four tutorial questions');
assert.equal(new Set(qs.map(q => q.id)).size, 4, 'unique tutorial ids');
assert.ok(qs.every(q => /^tut-/.test(q.id) && q.t === 'tutorial'), 'tutorial id prefix and subject');
assert.ok(qs.every(q => q.d.length === 3 && q.x.length === 3 && q.a && q.why && q.src && /^https:\/\//.test(q.url)), 'four-choice questions have explanations and source');
const ids = new Set(qs.map(q => q.id));
assert.ok(!global.window.BAR_DATA.questions.some(q => ids.has(q.id)), 'tutorial questions are excluded from BAR_DATA/SRS');
assert.equal(global.window.DDTutorialQuestions, qs, 'browser global is exposed for the tutorial engine');
console.log('tutorial questions ok');
