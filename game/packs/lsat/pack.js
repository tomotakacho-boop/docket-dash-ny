/* Original LSAT skills practice; beta pack. */
(function (root) {
  'use strict';
  var reg = typeof module !== 'undefined' && module.exports && typeof require === 'function' ? require('../../packs.js') : root.DDPacks;
  if (!reg || typeof reg.register !== 'function') return;
  reg.register({
    id: 'lsat', name: 'LSAT', short: 'LSAT', kind: 'law', status: 'beta', accent: '#7c5cff',
    blurb: 'Original logical-reasoning and reading-comprehension practice. Unofficial and not affiliated with the test makers.',
    subjects: [{ id: 'lr', label: 'Logical Reasoning', short: 'LR' }, { id: 'rc', label: 'Reading Comprehension', short: 'RC' }],
    terms: { docket: 'Docket', brief: 'Brief', court: 'Courtroom' },
    questionFiles: ['q-lsat.js']
  });
})(typeof window !== 'undefined' ? window : globalThis);
