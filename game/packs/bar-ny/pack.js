/* Bar exam, New York: the flagship pack. Storage keys stay docketdash.* (no migration). */
(function (root) {
  'use strict';
  const reg = (typeof module !== 'undefined' && module.exports && typeof require === 'function') ? require('../../packs.js') : root.DDPacks;
  if (!reg || typeof reg.register !== 'function') return;
  reg.register({
    id: 'bar-ny', name: 'New York Bar Exam', short: 'NY Bar', kind: 'law', jurisdiction: 'NY', status: 'ready', accent: '#f2b632',
    blurb: 'MBE subjects plus New York distinctions. 179 questions, each with a statute or rule source.',
    terms: { docket: 'Docket', brief: 'Brief', court: 'Courtroom' },
    subjects: [
      { id: 'civpro', label: 'Civil Procedure', short: 'Civ Pro' },
      { id: 'conlaw', label: 'Constitutional Law', short: 'Con Law' },
      { id: 'contracts', label: 'Contracts', short: 'Contracts' },
      { id: 'crim', label: 'Criminal Law', short: 'Crim' },
      { id: 'evidence', label: 'Evidence', short: 'Evidence' },
      { id: 'property', label: 'Real Property', short: 'Property' },
      { id: 'torts', label: 'Torts', short: 'Torts' },
      { id: 'ny', label: 'New York distinctions', short: 'NY' }
    ],
    questionFiles: ['q/core.js', 'q/civpro.js', 'q/evidence.js', 'q/conlaw.js', 'q/contracts.js', 'q/crim.js', 'q/property.js', 'q/torts.js', 'q/ny.js', 'q/loader.js']
  });
})(typeof window !== 'undefined' ? window : globalThis);
