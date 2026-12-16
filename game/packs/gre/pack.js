/* Original GRE-style practice pack. */
(function (root) {
  'use strict';
  var reg = typeof module !== 'undefined' && module.exports && typeof require === 'function' ? require('../../packs.js') : root.DDPacks;
  if (!reg || typeof reg.register !== 'function') return;
  reg.register({
    id: 'gre', name: 'GRE Practice', short: 'GRE', kind: 'grad', status: 'beta', accent: '#2f9e8f',
    blurb: 'Original verbal, quantitative, and reading practice using open-source concepts.',
    subjects: [
      { id: 'verbal', label: 'Verbal', short: 'Verbal' },
      { id: 'quant', label: 'Quantitative Reasoning', short: 'Quant' },
      { id: 'reading', label: 'Reading Comprehension', short: 'Reading' }
    ],
    terms: { docket: 'Docket', brief: 'Brief', court: 'Courtroom' },
    questionFiles: ['q-gre.js']
  });
})(typeof window !== 'undefined' ? window : globalThis);
